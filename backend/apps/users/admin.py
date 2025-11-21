"""
Admin configuration for User app.
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _
from .models import User, UserAvailability


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin interface for User model."""
    
    list_display = ['email', 'full_name', 'rating', 'skill_credits', 'is_premium', 'is_active', 'created_at']
    list_filter = ['is_active', 'is_premium', 'is_staff', 'is_superuser', 'created_at']
    search_fields = ['email', 'full_name', 'location']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        (_('Personal info'), {
            'fields': ('full_name', 'bio', 'avatar', 'location', 'timezone', 'phone_number')
        }),
        (_('Skill Economy'), {
            'fields': (
                'skill_credits', 'total_earned_credits', 'total_spent_credits',
                'rating', 'total_ratings'
            )
        }),
        (_('Statistics'), {
            'fields': (
                'completed_swaps_as_teacher', 'completed_swaps_as_learner',
                'total_teaching_hours', 'total_learning_hours'
            )
        }),
        (_('Premium'), {
            'fields': ('is_premium', 'premium_until')
        }),
        (_('Settings'), {
            'fields': ('email_notifications', 'push_notifications', 'is_available_for_swaps')
        }),
        (_('Permissions'), {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
        }),
        (_('Important dates'), {
            'fields': ('last_login', 'last_active', 'created_at', 'updated_at')
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'full_name', 'password1', 'password2'),
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at', 'last_active', 'last_login']


@admin.register(UserAvailability)
class UserAvailabilityAdmin(admin.ModelAdmin):
    """Admin interface for UserAvailability model."""
    
    list_display = ['user', 'day_of_week', 'start_time', 'end_time', 'is_active']
    list_filter = ['day_of_week', 'is_active']
    search_fields = ['user__email', 'user__full_name']
    ordering = ['user', 'day_of_week', 'start_time']


