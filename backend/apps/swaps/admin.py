"""
Admin configuration for Swaps app.
"""
from django.contrib import admin
from .models import SwapRequest, Review, SwapCalendarEvent


@admin.register(SwapRequest)
class SwapRequestAdmin(admin.ModelAdmin):
    """Admin interface for SwapRequest model."""
    
    list_display = [
        'id', 'sender', 'receiver', 'skill_offered', 'skill_requested',
        'status', 'confirmed_date', 'credits_amount', 'created_at'
    ]
    list_filter = ['status', 'created_at', 'confirmed_date']
    search_fields = [
        'sender__email', 'sender__full_name',
        'receiver__email', 'receiver__full_name',
        'skill_offered__name', 'skill_requested__name'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at', 'completed_at', 'platform_fee']
    
    fieldsets = (
        ('Participants', {
            'fields': ('sender', 'receiver')
        }),
        ('Skills', {
            'fields': ('skill_offered', 'skill_requested')
        }),
        ('Request Details', {
            'fields': ('message', 'status')
        }),
        ('Scheduling', {
            'fields': (
                'proposed_date', 'confirmed_date', 'duration_minutes',
                'meeting_link', 'meeting_notes'
            )
        }),
        ('Credits', {
            'fields': ('credits_amount', 'platform_fee')
        }),
        ('Completion', {
            'fields': (
                'completed_at', 'both_confirmed_completion',
                'sender_confirmed', 'receiver_confirmed'
            )
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'expires_at')
        }),
    )


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Admin interface for Review model."""
    
    list_display = [
        'id', 'reviewer', 'reviewee', 'skill_reviewed', 'rating',
        'is_public', 'created_at'
    ]
    list_filter = ['rating', 'is_public', 'created_at']
    search_fields = [
        'reviewer__email', 'reviewer__full_name',
        'reviewee__email', 'reviewee__full_name',
        'skill_reviewed__name', 'comment'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(SwapCalendarEvent)
class SwapCalendarEventAdmin(admin.ModelAdmin):
    """Admin interface for SwapCalendarEvent model."""
    
    list_display = ['id', 'title', 'start_time', 'end_time', 'reminder_sent_24h', 'reminder_sent_1h']
    list_filter = ['start_time', 'reminder_sent_24h', 'reminder_sent_1h']
    search_fields = ['title', 'description', 'swap__sender__email']
    ordering = ['start_time']
    readonly_fields = ['created_at', 'updated_at']


