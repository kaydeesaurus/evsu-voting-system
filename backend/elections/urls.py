from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import ElectionViewSet, PartyViewSet, CandidateViewSet, PositionViewSet
from .dashboard_views import AdminDashboardView
from .vote_views import (
    VoteLogListView,
    VoteStatusView,
    VoteSubmitView,
    VotingAuditLogListView,
)

router = DefaultRouter()

router.register(r'elections', ElectionViewSet, basename='election')
router.register(r'position', PositionViewSet, basename='position')
router.register(r'party', PartyViewSet, basename='party')
router.register(r'candidates', CandidateViewSet, basename='candidate')

urlpatterns = [
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('votes/submit/', VoteSubmitView.as_view(), name='vote-submit'),
    path('votes/status/', VoteStatusView.as_view(), name='vote-status'),
    path('votes/', VoteLogListView.as_view(), name='vote-logs'),
    path('audit/voting/', VotingAuditLogListView.as_view(), name='voting-audit-logs'),
    *router.urls,
]