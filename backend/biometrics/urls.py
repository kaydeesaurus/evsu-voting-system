from django.urls import path

from biometrics.views import (
    FaceAdminResetView,
    FaceConfigView,
    FaceEnrollView,
    FaceLogListView,
    FaceStatusView,
    FaceVerifyView,
)

urlpatterns = [
    path('face/status/', FaceStatusView.as_view(), name='face-status'),
    path('face/enroll/', FaceEnrollView.as_view(), name='face-enroll'),
    path('face/verify/', FaceVerifyView.as_view(), name='face-verify'),
    path('face/logs/', FaceLogListView.as_view(), name='face-logs'),
    path('face/config/', FaceConfigView.as_view(), name='face-config'),
    path('face/admin/reset/', FaceAdminResetView.as_view(), name='face-admin-reset'),
]
