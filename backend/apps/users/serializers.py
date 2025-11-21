"""
Serializers for User app.
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User, UserAvailability


class UserAvailabilitySerializer(serializers.ModelSerializer):
    """Serializer for user availability."""
    
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)
    
    class Meta:
        model = UserAvailability
        fields = ['id', 'day_of_week', 'day_name', 'start_time', 'end_time', 'is_active']


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model."""
    
    availability = UserAvailabilitySerializer(many=True, read_only=True)
    is_verified = serializers.BooleanField(read_only=True)
    completion_rate = serializers.FloatField(read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'bio', 'avatar', 'location', 'timezone',
            'phone_number', 'skill_credits', 'total_earned_credits', 'total_spent_credits',
            'rating', 'total_ratings', 'completed_swaps_as_teacher', 'completed_swaps_as_learner',
            'total_teaching_hours', 'total_learning_hours', 'is_premium', 'premium_until',
            'email_notifications', 'push_notifications', 'is_available_for_swaps',
            'created_at', 'updated_at', 'last_active', 'availability', 'is_verified',
            'completion_rate'
        ]
        read_only_fields = [
            'id', 'skill_credits', 'total_earned_credits', 'total_spent_credits',
            'rating', 'total_ratings', 'completed_swaps_as_teacher', 'completed_swaps_as_learner',
            'total_teaching_hours', 'total_learning_hours', 'created_at', 'updated_at',
            'last_active', 'is_verified', 'completion_rate'
        ]


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ['email', 'full_name', 'password', 'password2', 'location', 'timezone', 'bio']
        extra_kwargs = {
            'full_name': {'required': True}
        }
    
    def validate(self, attrs):
        """Validate password match."""
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs
    
    def create(self, validated_data):
        """Create user with validated data."""
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        """Validate credentials."""
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            user = authenticate(
                request=self.context.get('request'),
                email=email,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError('Unable to log in with provided credentials.')
            
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
        else:
            raise serializers.ValidationError('Must include "email" and "password".')
        
        attrs['user'] = user
        return attrs


class PasswordChangeSerializer(serializers.Serializer):
    """Serializer for password change."""
    
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    new_password2 = serializers.CharField(write_only=True, required=True)
    
    def validate(self, attrs):
        """Validate password match."""
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({"new_password": "Password fields didn't match."})
        return attrs
    
    def validate_old_password(self, value):
        """Validate old password."""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user profile."""
    
    class Meta:
        model = User
        fields = [
            'full_name', 'bio', 'avatar', 'location', 'timezone', 'phone_number',
            'email_notifications', 'push_notifications', 'is_available_for_swaps'
        ]


