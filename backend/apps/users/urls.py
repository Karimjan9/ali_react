"""
URL configuration for User app.
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, logout_view, UserProfileView,
    UserDetailView, ChangePasswordView, UserAvailabilityView,
    UserAvailabilityDetailView, UserSearchView
)

app_name = 'users'

urlpatterns = [
    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', logout_view, name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Profile
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('users/<int:pk>/', UserDetailView.as_view(), name='user-detail'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    
    # Availability
    path('availability/', UserAvailabilityView.as_view(), name='availability-list'),
    path('availability/<int:pk>/', UserAvailabilityDetailView.as_view(), name='availability-detail'),
    
    # Search
    path('search/', UserSearchView.as_view(), name='user-search'),
]


