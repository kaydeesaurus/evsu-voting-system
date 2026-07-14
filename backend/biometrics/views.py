from django.conf import settings
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from biometrics.models import FaceVerificationLog, UserFaceProfile
from biometrics.serializers import FaceVerificationLogSerializer
from biometrics.services import (
    FaceServiceError,
    enroll_user_faces,
    face_scan_enabled,
    get_face_status,
    reset_user_face,
    verify_user_face,
)


def _client_ip(request):
    forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')


def _get_images(request):
    files = request.FILES.getlist('images')
    if not files:
        single = request.FILES.get('image')
        if single:
            files = [single]
    return files


class FaceStatusView(APIView):
    def get(self, request):
        return Response(get_face_status(request.user))


class FaceEnrollView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if request.user.role != 'voter':
            return Response(
                {'detail': 'Only voters can enroll face scan.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        images = _get_images(request)
        if len(images) < 1:
            return Response(
                {'detail': 'Upload at least one face image (field: images).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            profile = enroll_user_faces(request.user, images)
        except FaceServiceError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        status_data = get_face_status(request.user)
        return Response(
            {
                'message': (
                    'Face enrolled successfully.'
                    if face_scan_enabled()
                    else 'Face scan disabled — enrollment skipped (dev mode).'
                ),
                'enrolled_at': profile.enrolled_at,
                **status_data,
            },
            status=status.HTTP_201_CREATED,
        )


class FaceVerifyView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if request.user.role != 'voter':
            return Response(
                {'detail': 'Only voters can verify face scan.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        images = _get_images(request)
        if len(images) < 1:
            return Response(
                {'detail': 'Upload at least one face image (field: images).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            success, distance, confidence = verify_user_face(
                request.user,
                images,
                ip_address=_client_ip(request),
            )
        except FaceServiceError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        status_data = get_face_status(request.user)
        if not success:
            return Response(
                {
                    'detail': 'Face does not match enrolled profile. Try again.',
                    'distance': distance,
                    'confidence': confidence,
                    **status_data,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(
            {
                'message': 'Face verified successfully.',
                'distance': distance,
                'confidence': confidence,
                **status_data,
            },
        )


class FaceLogListView(APIView):
    def get(self, request):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        qs = FaceVerificationLog.objects.select_related('user').order_by('-created_at')
        success_filter = request.query_params.get('success')
        if success_filter in ('true', 'false'):
            qs = qs.filter(success=success_filter == 'true')

        total = qs.count()
        qs = qs[:500]
        serializer = FaceVerificationLogSerializer(qs, many=True)
        return Response({'results': serializer.data, 'total': total})


class FaceAdminResetView(APIView):
    """POST /api/face/admin/reset/  body: { "user_id": 123 } — clears enrollment."""

    def post(self, request):
        if request.user.role not in ('admin', 'superadmin'):
            return Response(
                {'detail': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        user_id = request.data.get('user_id')
        if not user_id:
            return Response(
                {'detail': 'user_id is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from users.models import User

        try:
            target = User.objects.get(pk=user_id, role='voter')
        except User.DoesNotExist:
            return Response({'detail': 'Voter not found.'}, status=status.HTTP_404_NOT_FOUND)

        reset_user_face(target)
        return Response({'message': f'Face profile reset for {target.username}.'})


class FaceConfigView(APIView):
    def get(self, request):
        return Response({
            'enabled': face_scan_enabled(),
            'model': settings.FACE_SCAN_MODEL if face_scan_enabled() else None,
            'threshold': settings.FACE_SCAN_THRESHOLD if face_scan_enabled() else None,
        })
