from django.contrib import admin

from biometrics.models import FaceVerificationLog, UserFaceProfile


@admin.register(UserFaceProfile)
class UserFaceProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'model_name', 'enrolled_at', 'last_verified_at', 'is_active')
    search_fields = ('user__username',)


@admin.register(FaceVerificationLog)
class FaceVerificationLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'success', 'confidence_score', 'distance', 'created_at')
    list_filter = ('success',)
