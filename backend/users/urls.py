from django.urls import path
from .views import (
    CollegeListView,
    ProgramListView,
    LoginView,
    RegisterView,
    UserListView,
    MeView,
)

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', MeView.as_view(), name='me'),
    path('colleges/', CollegeListView.as_view(), name='college-list'),
    path('programs/', ProgramListView.as_view(), name='program-list'),
    path('users/', UserListView.as_view(), name='user-list'),
]