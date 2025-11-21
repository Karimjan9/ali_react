"""
Serializers for Swaps app.
"""
from rest_framework import serializers
from django.utils import timezone
from .models import SwapRequest, Review, SwapCalendarEvent
from apps.users.serializers import UserSerializer
from apps.skills.serializers import SkillSerializer


class ReviewSerializer(serializers.ModelSerializer):
    """Serializer for reviews."""
    
    reviewer = UserSerializer(read_only=True)
    reviewee = UserSerializer(read_only=True)
    skill_reviewed = SkillSerializer(read_only=True)
    reviewer_name = serializers.CharField(source='reviewer.full_name', read_only=True)
    reviewee_name = serializers.CharField(source='reviewee.full_name', read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'id', 'swap', 'reviewer', 'reviewer_name', 'reviewee', 'reviewee_name',
            'skill_reviewed', 'rating', 'comment', 'knowledge_rating',
            'communication_rating', 'punctuality_rating', 'tags', 'is_public',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'reviewer', 'reviewee', 'created_at', 'updated_at']


class ReviewCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating reviews."""
    
    class Meta:
        model = Review
        fields = [
            'rating', 'comment', 'knowledge_rating', 'communication_rating',
            'punctuality_rating', 'tags', 'is_public'
        ]
    
    def validate_rating(self, value):
        """Validate rating is between 1 and 5."""
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value


class SwapCalendarEventSerializer(serializers.ModelSerializer):
    """Serializer for calendar events."""
    
    class Meta:
        model = SwapCalendarEvent
        fields = [
            'id', 'title', 'description', 'start_time', 'end_time',
            'location', 'google_event_id', 'reminder_sent_24h',
            'reminder_sent_1h', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'google_event_id', 'reminder_sent_24h',
            'reminder_sent_1h', 'created_at', 'updated_at'
        ]


class SwapRequestSerializer(serializers.ModelSerializer):
    """Serializer for swap requests with full details."""
    
    sender_details = UserSerializer(source='sender', read_only=True)
    receiver_details = UserSerializer(source='receiver', read_only=True)
    skill_offered_details = SkillSerializer(source='skill_offered', read_only=True)
    skill_requested_details = SkillSerializer(source='skill_requested', read_only=True)
    
    # Shorthand fields for compatibility
    learner = serializers.IntegerField(source='sender.id', read_only=True)
    teacher = serializers.IntegerField(source='receiver.id', read_only=True)
    learner_details = UserSerializer(source='sender', read_only=True)
    teacher_details = UserSerializer(source='receiver', read_only=True)
    requested_skill_name = serializers.CharField(source='skill_requested.name', read_only=True)
    learner_skill_offer = serializers.CharField(source='skill_offered.name', read_only=True)
    
    reviews = ReviewSerializer(many=True, read_only=True)
    calendar_event = SwapCalendarEventSerializer(read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    is_upcoming = serializers.BooleanField(read_only=True)
    
    # Duration in hours for frontend
    duration = serializers.SerializerMethodField()
    preferred_time = serializers.DateTimeField(source='proposed_date', read_only=True)
    
    class Meta:
        model = SwapRequest
        fields = [
            'id', 'sender_details', 'receiver_details', 'skill_offered_details', 'skill_requested_details',
            'learner', 'teacher', 'learner_details', 'teacher_details',
            'requested_skill_name', 'learner_skill_offer',
            'message', 'status', 'proposed_date', 'confirmed_date',
            'duration_minutes', 'duration', 'preferred_time',
            'meeting_link', 'meeting_notes',
            'credits_amount', 'platform_fee', 'completed_at',
            'both_confirmed_completion', 'sender_confirmed', 'receiver_confirmed',
            'created_at', 'updated_at', 'expires_at', 'reviews',
            'calendar_event', 'is_expired', 'is_upcoming'
        ]
        read_only_fields = [
            'id', 'platform_fee', 'completed_at',
            'both_confirmed_completion', 'sender_confirmed', 'receiver_confirmed',
            'created_at', 'updated_at', 'expires_at'
        ]
    
    def get_duration(self, obj):
        """Return duration in hours."""
        return obj.duration_minutes / 60


class SwapRequestCreateSerializer(serializers.Serializer):
    """Serializer for creating swap requests from frontend."""
    
    skill_id = serializers.IntegerField(required=True)
    message = serializers.CharField(required=True, max_length=1000)
    your_skill_offer = serializers.CharField(required=True, max_length=200)
    duration = serializers.DecimalField(max_digits=4, decimal_places=2, required=False, default=1)
    preferred_time = serializers.DateTimeField(required=False, allow_null=True)
    
    def validate_skill_id(self, value):
        """Validate skill exists."""
        from apps.skills.models import Skill
        if not Skill.objects.filter(id=value).exists():
            raise serializers.ValidationError("Skill not found.")
        return value
    
    def create(self, validated_data):
        """Create swap request."""
        from apps.skills.models import Skill
        from apps.users.models import User
        from datetime import timedelta
        
        # Get the requested skill and its owner (teacher/receiver)
        skill_requested = Skill.objects.select_related('user').get(id=validated_data['skill_id'])
        receiver = skill_requested.user
        sender = self.context['request'].user
        
        # Create or get sender's skill based on the offer
        skill_offered, created = Skill.objects.get_or_create(
            user=sender,
            name=validated_data['your_skill_offer'],
            defaults={
                'level': 'intermediate',
                'description': f"Offered skill for swap",
                'can_teach': True
            }
        )
        
        # Convert duration from hours to minutes
        duration_minutes = int(float(validated_data.get('duration', 1)) * 60)
        
        # Create swap request
        swap = SwapRequest.objects.create(
            sender=sender,
            receiver=receiver,
            skill_offered=skill_offered,
            skill_requested=skill_requested,
            message=validated_data['message'],
            proposed_date=validated_data.get('preferred_time'),
            duration_minutes=duration_minutes,
            expires_at=timezone.now() + timedelta(days=7)
        )
        
        return swap
    
    def to_representation(self, instance):
        """Use SwapRequestSerializer for output."""
        return SwapRequestSerializer(instance, context=self.context).data


class SwapScheduleSerializer(serializers.Serializer):
    """Serializer for scheduling a swap."""
    
    confirmed_date = serializers.DateTimeField(required=True)
    meeting_link = serializers.URLField(required=False, allow_blank=True)
    
    def validate_confirmed_date(self, value):
        """Validate date is in the future."""
        if value < timezone.now():
            raise serializers.ValidationError("Scheduled date must be in the future.")
        return value


class SwapConfirmCompletionSerializer(serializers.Serializer):
    """Serializer for confirming swap completion."""
    
    notes = serializers.CharField(required=False, allow_blank=True, max_length=500)
