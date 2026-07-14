from django.shortcuts import render
from users.models import College, Program, User
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from rest_framework.permissions import AllowAny
from .serializers import (
    CollegeSerializer,
    ProgramSerializer,
    UserSerializer,
    RegisterSerializer,
    UserDetailSerializer,
    MeSerializer,
    MeProfileUpdateSerializer,
)
from django.db.models import Q

# Create your views here.
class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(username=username, password=password)

        if not user:
            return Response({'error': 'Invalid credentials'}, status=401)

        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': MeSerializer(user).data,
        })

class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data,
            }, status=201)
        return Response(serializer.errors, status=400)
    
class CollegeListView(APIView):
    def get(self, request):
        colleges = College.objects.all()
        serializer = CollegeSerializer(colleges, many=True)
        return Response(serializer.data)
    
class ProgramListView(APIView):
    def get(self, request):
        programs = Program.objects.all()
        serializer = ProgramSerializer(programs, many=True)
        return Response(serializer.data)

class MeView(APIView):
    def _user_with_program(self, user):
        return User.objects.select_related('program__college').get(pk=user.pk)

    def get(self, request):
        user = self._user_with_program(request.user)
        serializer = MeSerializer(user)
        return Response(serializer.data)

    def patch(self, request):
        user = self._user_with_program(request.user)
        role = request.user.role

        if role == 'voter':
            if set(request.data.keys()) == {'program_id'}:
                serializer = MeSerializer(
                    user,
                    data=request.data,
                    partial=True,
                )
            else:
                serializer = MeProfileUpdateSerializer(
                    user,
                    data=request.data,
                    partial=True,
                )
            serializer.is_valid(raise_exception=True)
            serializer.save()
        elif role in ('admin', 'superadmin'):
            serializer = MeProfileUpdateSerializer(
                user,
                data=request.data,
                partial=True,
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
        else:
            return Response(
                {'detail': 'Profile updates are not allowed for this account.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(MeSerializer(self._user_with_program(request.user)).data)


class UserListView(APIView):
    """GET /api/auth/users/ — admin voter search and listing."""

    def get(self, request):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        search = (request.query_params.get('search') or '').strip()
        program_confirmed = request.query_params.get('program_confirmed')
        active_only = request.query_params.get('active_only', 'true')

        users = User.objects.filter(role='voter').select_related('program__college')

        if active_only != 'false':
            users = users.filter(is_active=True)

        if program_confirmed == 'true':
            users = users.filter(program__isnull=False)
        elif program_confirmed == 'false':
            users = users.filter(program__isnull=True)

        if search:
            users = users.filter(
                Q(username__icontains=search)
                | Q(first_name__icontains=search)
                | Q(middle_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(email__icontains=search)
                | Q(program__name__icontains=search)
                | Q(program__college__name__icontains=search)
            )

        users = users.order_by('last_name', 'first_name', 'username')[:50]
        serializer = UserDetailSerializer(users, many=True)
        return Response(serializer.data)