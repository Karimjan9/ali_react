"""
Views for User app.
"""
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import logout
from django.shortcuts import redirect
from django.conf import settings
from .models import User, UserAvailability
from .serializers import (
    UserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    PasswordChangeSerializer, UserProfileUpdateSerializer, UserAvailabilitySerializer
)


def index_view(request):
    """Redirect root URL to frontend."""
    frontend_url = settings.FRONTEND_URL
    return redirect(frontend_url)


class RegisterView(generics.CreateAPIView):
    """User registration endpoint."""
    
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer
    
    def create(self, request, *args, **kwargs):
        """Create user and return tokens."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        # Serialize user data
        user_serializer = UserSerializer(user)
        
        return Response({
            'user': user_serializer.data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            'message': 'Registration successful!'
        }, status=status.HTTP_201_CREATED)


class LoginView(generics.GenericAPIView):
    """User login endpoint."""
    
    permission_classes = [AllowAny]
    serializer_class = UserLoginSerializer
    
    def post(self, request):
        """Authenticate user and return tokens."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        # Serialize user data
        user_serializer = UserSerializer(user)
        
        # Update last active
        user.save(update_fields=['last_active'])
        
        return Response({
            'user': user_serializer.data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            'message': 'Login successful!'
        })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Logout user by blacklisting refresh token."""
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        
        logout(request)
        return Response({'message': 'Logout successful!'})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """Get and update user profile."""
    
    permission_classes = [IsAuthenticated]
    serializer_class = UserProfileUpdateSerializer
    
    def get_object(self):
        """Return current user."""
        return self.request.user
    
    def retrieve(self, request, *args, **kwargs):
        """Get full user profile."""
        instance = self.get_object()
        serializer = UserSerializer(instance)
        return Response(serializer.data)


class UserDetailView(generics.RetrieveAPIView):
    """View other user's public profile."""
    
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]


class ChangePasswordView(generics.UpdateAPIView):
    """Change user password."""
    
    permission_classes = [IsAuthenticated]
    serializer_class = PasswordChangeSerializer
    
    def update(self, request, *args, **kwargs):
        """Update password."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({'message': 'Password updated successfully!'})


class UserAvailabilityView(generics.ListCreateAPIView):
    """List and create user availability."""
    
    serializer_class = UserAvailabilitySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get availability for current user."""
        return UserAvailability.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        """Create availability for current user."""
        serializer.save(user=self.request.user)


class UserAvailabilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete specific availability."""
    
    serializer_class = UserAvailabilitySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get availability for current user."""
        return UserAvailability.objects.filter(user=self.request.user)


class UserSearchView(generics.ListAPIView):
    """Search for users."""
    
    queryset = User.objects.filter(is_active=True, is_available_for_swaps=True)
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter users by search query."""
        from django.db.models import Q
        queryset = super().get_queryset()
        query = self.request.query_params.get('q', '')
        
        if query:
            queryset = queryset.filter(
                Q(full_name__icontains=query) |
                Q(email__icontains=query) |
                Q(location__icontains=query) |
                Q(bio__icontains=query)
            )
        
        return queryset.exclude(id=self.request.user.id)
