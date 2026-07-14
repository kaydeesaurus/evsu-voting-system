import logging
import os
import tempfile
from typing import List, Optional, Tuple

from django.conf import settings
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from biometrics.models import FaceVerificationLog, UserFaceProfile

logger = logging.getLogger(__name__)


class FaceServiceError(Exception):
    pass


def face_scan_enabled() -> bool:
    return bool(getattr(settings, 'FACE_SCAN_ENABLED', True))


def _distance(a: List[float], b: List[float]) -> float:
    import numpy as np

    va = np.array(a, dtype=np.float64)
    vb = np.array(b, dtype=np.float64)
    denom = (np.linalg.norm(va) * np.linalg.norm(vb)) or 1.0
    return float(1.0 - np.dot(va, vb) / denom)


def _represent_image_bytes(image_bytes: bytes) -> List[float]:
    try:
        from deepface import DeepFace
    except ImportError as exc:
        raise FaceServiceError(
            'DeepFace is not installed. Run: pip install deepface tf-keras '
            'or set FACE_SCAN_ENABLED=false in .env'
        ) from exc

    suffix = '.jpg'
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(image_bytes)
            tmp_path = tmp.name

        try:
            result = DeepFace.represent(
                img_path=tmp_path,
                model_name=settings.FACE_SCAN_MODEL,
                enforce_detection=True,
                detector_backend=settings.FACE_SCAN_DETECTOR,
            )
        except ValueError as exc:
            # deepface.modules.exceptions.FaceNotDetected extends ValueError
            raise FaceServiceError(
                'No face detected. Center your face in the frame, use good lighting, '
                'and remove masks or sunglasses.'
            ) from exc
        except Exception as exc:
            logger.exception('DeepFace.represent failed')
            raise FaceServiceError(
                'Could not process the face image. Try again with better lighting.'
            ) from exc

        if not result:
            raise FaceServiceError(
                'No face detected. Center your face in the frame and try again.'
            )
        return result[0]['embedding']
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


def compute_embedding_from_bytes(image_bytes: bytes) -> List[float]:
    return _represent_image_bytes(image_bytes)


def _average_embeddings(embeddings: List[List[float]]) -> List[float]:
    import numpy as np

    if not embeddings:
        raise FaceServiceError('No embeddings to average.')
    arr = np.array(embeddings, dtype=np.float64)
    return arr.mean(axis=0).tolist()


def enroll_user_faces(user, image_files) -> UserFaceProfile:
    if not face_scan_enabled():
        profile, _ = UserFaceProfile.objects.get_or_create(
            user=user,
            defaults={
                'embedding': [],
                'model_name': settings.FACE_SCAN_MODEL,
                'is_active': True,
            },
        )
        profile.last_verified_at = timezone.now()
        profile.is_active = True
        profile.save(update_fields=['last_verified_at', 'is_active'])
        return profile

    embeddings = []
    for uploaded in image_files:
        embeddings.append(compute_embedding_from_bytes(uploaded.read()))

    template = _average_embeddings(embeddings)
    profile, _ = UserFaceProfile.objects.update_or_create(
        user=user,
        defaults={
            'embedding': template,
            'model_name': settings.FACE_SCAN_MODEL,
            'is_active': True,
            'last_verified_at': timezone.now(),
        },
    )
    return profile


def verify_user_face(user, image_files, ip_address: Optional[str] = None) -> Tuple[bool, float, float]:
    """
    Returns (success, distance, confidence_score).
    confidence_score is 0-1 (higher = more similar).
    """
    if not face_scan_enabled():
        return True, 0.0, 1.0

    profile = UserFaceProfile.objects.filter(
        user=user,
        is_active=True,
    ).first()
    if not profile or not profile.embedding:
        raise FaceServiceError('Face not enrolled. Complete enrollment first.')

    probe_embeddings = []
    for uploaded in image_files:
        probe_embeddings.append(compute_embedding_from_bytes(uploaded.read()))

    probe = _average_embeddings(probe_embeddings)
    distance = _distance(profile.embedding, probe)
    threshold = settings.FACE_SCAN_THRESHOLD
    success = distance <= threshold
    confidence = max(0.0, min(1.0, 1.0 - distance))

    FaceVerificationLog.objects.create(
        user=user,
        success=success,
        confidence_score=confidence,
        distance=distance,
        ip_address=ip_address,
        note='verify',
    )

    if success:
        profile.last_verified_at = timezone.now()
        profile.save(update_fields=['last_verified_at'])

    return success, distance, confidence


def get_face_status(user) -> dict:
    if not face_scan_enabled():
        return {
            'enabled': False,
            'enrolled': True,
            'verified': True,
            'verified_until': None,
            'message': 'Face scan is disabled (FACE_SCAN_ENABLED=false).',
        }

    profile = UserFaceProfile.objects.filter(user=user, is_active=True).first()
    enrolled = bool(profile and profile.embedding)
    verified = bool(profile and profile.is_verified_now)
    verified_until = None
    if profile and profile.last_verified_at and verified:
        verified_until = (
            profile.last_verified_at
            + timezone.timedelta(minutes=settings.FACE_SCAN_VERIFY_MINUTES)
        ).isoformat()

    return {
        'enabled': True,
        'enrolled': enrolled,
        'verified': verified,
        'verified_until': verified_until,
        'verify_window_minutes': settings.FACE_SCAN_VERIFY_MINUTES,
        'message': None,
    }


def assert_face_verified_for_vote(user):
    if not face_scan_enabled():
        return

    status = get_face_status(user)
    if not status['enrolled']:
        raise ValidationError(
            'Face enrollment required before voting. Go to Enroll Face Scan.'
        )
    if not status['verified']:
        raise ValidationError(
            'Face verification expired or missing. Complete face scan before '
            'finalizing your vote.'
        )


def reset_user_face(user):
    UserFaceProfile.objects.filter(user=user).delete()
    FaceVerificationLog.objects.filter(user=user).delete()
