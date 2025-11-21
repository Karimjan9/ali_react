"""
Admin configuration for Skills app.
"""
from django.contrib import admin
from .models import SkillCategory, Skill, SkillEndorsement, SkillPortfolioItem


@admin.register(SkillCategory)
class SkillCategoryAdmin(admin.ModelAdmin):
    """Admin interface for SkillCategory model."""
    
    list_display = ['name', 'color', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    ordering = ['name']


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    """Admin interface for Skill model."""
    
    list_display = [
        'name', 'user', 'category', 'level', 'ai_score', 'avg_rating',
        'can_teach', 'want_to_learn', 'is_verified', 'is_active'
    ]
    list_filter = [
        'level', 'can_teach', 'want_to_learn', 'is_verified',
        'is_active', 'category', 'created_at'
    ]
    search_fields = ['name', 'user__email', 'user__full_name', 'description']
    ordering = ['-ai_score', '-avg_rating']
    readonly_fields = ['created_at', 'updated_at', 'last_evaluated']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('user', 'name', 'category', 'description', 'level')
        }),
        ('Type', {
            'fields': ('can_teach', 'want_to_learn')
        }),
        ('AI Evaluation', {
            'fields': ('ai_score', 'ai_evaluation', 'last_evaluated')
        }),
        ('Portfolio', {
            'fields': ('portfolio_url', 'certificates')
        }),
        ('Statistics', {
            'fields': ('times_taught', 'times_learned', 'avg_rating', 'total_ratings')
        }),
        ('Status', {
            'fields': ('is_verified', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )


@admin.register(SkillEndorsement)
class SkillEndorsementAdmin(admin.ModelAdmin):
    """Admin interface for SkillEndorsement model."""
    
    list_display = ['skill', 'endorser', 'created_at']
    list_filter = ['created_at']
    search_fields = ['skill__name', 'endorser__email', 'endorser__full_name', 'comment']
    ordering = ['-created_at']


@admin.register(SkillPortfolioItem)
class SkillPortfolioItemAdmin(admin.ModelAdmin):
    """Admin interface for SkillPortfolioItem model."""
    
    list_display = ['title', 'skill', 'item_type', 'created_at']
    list_filter = ['item_type', 'created_at']
    search_fields = ['title', 'description', 'skill__name']
    ordering = ['-created_at']


