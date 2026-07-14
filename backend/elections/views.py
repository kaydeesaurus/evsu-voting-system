from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404
from django.db.models import Q

from .models import (
    Election,
    ElectionPosition,
    Party,
    Candidate,
    Position
)

from .serializers import (
    ElectionSerializer,
    ElectionPositionSerializer,
    CandidateSerializer,
    PartySerializer,
    PositionSerializer
)
from .services.ballot_scope import filter_candidates_for_voter


# =========================
# ELECTION VIEWSET
# =========================
class ElectionViewSet(viewsets.ModelViewSet):
    queryset = Election.objects.all().order_by('-created_at')
    serializer_class = ElectionSerializer
    # throttle_classes = [UserRateThrottle]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            "results": serializer.data,
            "total": queryset.count()
        })

    # --- Actions ---
    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        election = self.get_object()
        if not election.is_active:
            raise ValidationError({'detail': 'Cannot activate an inactive election.'})
        election.is_activated = True
        election.status = 'ACTIVE'
        election.save()
        return Response(self.get_serializer(election).data)

    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        """Admin closes voting — only manual end, not by calendar dates."""
        election = self.get_object()
        election.is_activated = False
        election.status = 'ENDED'
        election.save(update_fields=['is_activated', 'status', 'updated_at'])
        return Response(self.get_serializer(election).data)

    @action(detail=True, methods=['post'])
    def background(self, request, pk=None):
        election = self.get_object()
        election.is_background = True
        election.save()
        return Response(self.get_serializer(election).data)

    @action(detail=False, methods=['get'], url_path='current-background')
    def current_background(self, request):
        election = Election.objects.filter(is_background=True).first()
        if not election:
            return Response({"detail": "No background election"}, status=404)

        return Response(self.get_serializer(election).data)

    @action(detail=False, methods=['get'], url_path='current-activated')
    def current_activated(self, request):
        election = Election.objects.filter(is_activated=True, is_active=True).first()
        if not election:
            return Response({"detail": "No activated election"}, status=404)

        return Response(self.get_serializer(election).data)

    # =========================
    # POSITIONS (ElectionPosition)
    # =========================
    @action(detail=True, methods=['get'])
    def positions(self, request, pk=None):
        from .services.ballot_scope import position_applies_to_voter

        election = self.get_object()
        election_positions = list(
            election.election_positions.select_related(
                'position', 'position__program', 'position__college'
            )
        )
        if (
            request.user.is_authenticated
            and getattr(request.user, 'role', None) == 'voter'
        ):
            election_positions = [
                ep
                for ep in election_positions
                if position_applies_to_voter(ep.position, request.user)
            ]

        serializer = ElectionPositionSerializer(election_positions, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def add_position(self, request, pk=None):
        election = self.get_object()

        serializer = ElectionPositionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        position = serializer.validated_data['position']

        # duplicate
        if ElectionPosition.objects.filter(
            election=election,
            position=position
        ).exists():
            raise ValidationError({
                "detail": "This position already exists in this election."
            })

        serializer.save(election=election)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(
        detail=True,
        methods=['delete'],
        url_path='delete-position/(?P<position_id>[^/.]+)'
    )
    def delete_position(self, request, pk=None, position_id=None):
        election = self.get_object()

        election_position = get_object_or_404(
            ElectionPosition,
            pk=position_id,
            election=election
        )

        election_position.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(
        detail=True,
        methods=['patch'],
        url_path='positions/(?P<election_position_id>[^/.]+)'
    )
    def update_election_position(self, request, pk=None, election_position_id=None):
        election = self.get_object()
        election_position = get_object_or_404(
            ElectionPosition,
            pk=election_position_id,
            election=election
        )

        max_votes = request.data.get('max_votes')
        if max_votes is not None:
            if int(max_votes) < 1:
                raise ValidationError({"max_votes": "Must be at least 1."})
            election_position.max_votes = int(max_votes)
            election_position.save()

        serializer = ElectionPositionSerializer(election_position)
        return Response(serializer.data)


# =========================
# POSITION VIEWSET
# =========================
class PositionViewSet(viewsets.ModelViewSet):
    queryset = Position.objects.all().order_by('-created_at')
    serializer_class = PositionSerializer
    # throttle_classes = [UserRateThrottle]

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)

        return Response({
            "results": serializer.data,
            "total": queryset.count()
        })


# =========================
# PARTY VIEWSET
# =========================
class PartyViewSet(viewsets.ModelViewSet):
    queryset = Party.objects.all().order_by('created_at')
    serializer_class = PartySerializer
    # throttle_classes = [UserRateThrottle]

    def get_queryset(self):
        queryset = super().get_queryset()
        election_id = self.request.query_params.get('election_id')

        if election_id:
            queryset = queryset.filter(election_id=election_id)

        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)

        return Response({
            "results": serializer.data,
            "total": queryset.count()
        })


# =========================
# CANDIDATE VIEWSET
# =========================
class CandidateViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all().order_by('-created_at')
    serializer_class = CandidateSerializer

    def get_queryset(self):
        queryset = super().get_queryset().filter(is_active=True)

        position_id = self.request.query_params.get('position')
        if position_id:
            queryset = queryset.filter(position_id=position_id)

        party_id = self.request.query_params.get('party')
        if party_id:
            queryset = queryset.filter(party_id=party_id)

        election_id = self.request.query_params.get('election_id')
        if election_id:
            queryset = queryset.filter(election_id=election_id)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search)
                | Q(user__last_name__icontains=search)
                | Q(user__username__icontains=search)
                | Q(position__name__icontains=search)
                | Q(party__name__icontains=search)
            )

        if (
            self.request.user.is_authenticated
            and getattr(self.request.user, 'role', None) == 'voter'
        ):
            queryset = filter_candidates_for_voter(queryset, self.request.user)

        return queryset

    def perform_create(self, serializer):
        election = Election.objects.filter(
            is_background=True,
            is_active=True
        ).first()

        if not election:
            raise ValidationError({
                "detail": "No active background election found."
            })

        user = serializer.validated_data.get('user')
        position = serializer.validated_data.get('position')

        # auto-create election-position
        ElectionPosition.objects.get_or_create(
            election=election,
            position=position,
            defaults={"max_votes": 1}
        )

        if Candidate.objects.filter(
            user=user,
            position=position,
            election=election,
            is_active=True
        ).exists():
            raise ValidationError({
                "detail": "Duplicate candidate."
            })

        serializer.save(election=election)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset().select_related(
            'election',
            'position',
            'position__program',
            'position__college',
            'party',
            'user',
        )

        serializer = self.get_serializer(queryset, many=True)

        return Response({
            "results": serializer.data,
            "total": queryset.count()
        })