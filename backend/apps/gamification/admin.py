"""Admin configuration for gamification app."""
from django.contrib import admin
from .models import (
    DailyLoginReward, GameSession, SpinWheelConfig,
    Referral, Achievement, UserAchievement
)


@admin.register(DailyLoginReward)
class DailyLoginRewardAdmin(admin.ModelAdmin):
    list_display = ['user', 'current_streak', 'longest_streak', 'last_login_date', 'total_rewards_claimed']
    search_fields = ['user__email', 'user__full_name']
    list_filter = ['last_login_date']


@admin.register(GameSession)
class GameSessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'game_type', 'credits_won', 'played_at']
    list_filter = ['game_type', 'played_at']
    search_fields = ['user__email']
    date_hierarchy = 'played_at'


@admin.register(SpinWheelConfig)
class SpinWheelConfigAdmin(admin.ModelAdmin):
    list_display = ['user', 'spins_remaining', 'last_spin_date', 'total_spins']
    search_fields = ['user__email']


@admin.register(Referral)
class ReferralAdmin(admin.ModelAdmin):
    list_display = ['referrer', 'referred_user', 'referral_code', 'status', 'credits_earned', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['referrer__email', 'referred_user__email', 'referral_code']


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ['icon', 'name', 'credits_reward', 'required_value', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name', 'code']


@admin.register(UserAchievement)
class UserAchievementAdmin(admin.ModelAdmin):
    list_display = ['user', 'achievement', 'progress', 'is_unlocked', 'unlocked_at']
    list_filter = ['is_unlocked', 'unlocked_at']
    search_fields = ['user__email', 'achievement__name']
    date_hierarchy = 'unlocked_at'

