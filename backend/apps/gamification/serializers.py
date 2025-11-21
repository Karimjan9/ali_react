"""Serializers for gamification app."""
from rest_framework import serializers
from .models import (
    DailyLoginReward, GameSession, SpinWheelConfig, 
    Referral, Achievement, UserAchievement
)


class DailyLoginRewardSerializer(serializers.ModelSerializer):
    """Serializer for daily login rewards."""
    
    class Meta:
        model = DailyLoginReward
        fields = ['last_login_date', 'current_streak', 'longest_streak', 'total_rewards_claimed']
        read_only_fields = fields


class GameSessionSerializer(serializers.ModelSerializer):
    """Serializer for game sessions."""
    
    game_type_display = serializers.CharField(source='get_game_type_display', read_only=True)
    
    class Meta:
        model = GameSession
        fields = ['id', 'game_type', 'game_type_display', 'credits_won', 'played_at']
        read_only_fields = fields


class SpinWheelConfigSerializer(serializers.ModelSerializer):
    """Serializer for spin wheel configuration."""
    
    class Meta:
        model = SpinWheelConfig
        fields = ['spins_remaining', 'last_spin_date', 'total_spins']
        read_only_fields = fields


class ReferralSerializer(serializers.ModelSerializer):
    """Serializer for referrals."""
    
    referrer_name = serializers.CharField(source='referrer.full_name', read_only=True)
    referred_user_name = serializers.CharField(source='referred_user.full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Referral
        fields = [
            'id', 'referrer_name', 'referred_user_name', 'referral_code', 
            'status', 'status_display', 'credits_earned', 'created_at', 'completed_at'
        ]
        read_only_fields = fields


class AchievementSerializer(serializers.ModelSerializer):
    """Serializer for achievements."""
    
    class Meta:
        model = Achievement
        fields = ['id', 'code', 'name', 'description', 'icon', 'credits_reward', 'required_value']


class UserAchievementSerializer(serializers.ModelSerializer):
    """Serializer for user achievements."""
    
    achievement_details = AchievementSerializer(source='achievement', read_only=True)
    percentage = serializers.SerializerMethodField()
    
    class Meta:
        model = UserAchievement
        fields = ['id', 'achievement_details', 'progress', 'is_unlocked', 'unlocked_at', 'percentage']
        read_only_fields = fields
    
    def get_percentage(self, obj):
        """Calculate completion percentage."""
        if obj.achievement.required_value == 0:
            return 100
        return min(100, int((obj.progress / obj.achievement.required_value) * 100))

