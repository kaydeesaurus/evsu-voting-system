from django.conf import settings
from django.db import models
from django.utils import timezone


class UserFaceProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='face_profile',
    )
    embedding = models.JSONField(help_text='Averaged face embedding vector')
    model_name = models.CharField(max_length=64, default='Facenet512')
    enrolled_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_verified_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f'FaceProfile({self.user.username})'

    @property
    def is_verified_now(self):
        if not self.last_verified_at:
            return False
        window = timezone.timedelta(minutes=settings.FACE_SCAN_VERIFY_MINUTES)
        return self.last_verified_at >= timezone.now() - window


class FaceVerificationLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='face_verification_logs',
    )
    success = models.BooleanField(default=False)
    confidence_score = models.FloatField(null=True, blank=True)
    distance = models.FloatField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        status = 'ok' if self.success else 'fail'
        return f'{self.user.username} {status} @ {self.created_at}'
