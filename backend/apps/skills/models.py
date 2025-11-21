"""
Skills models for SkillSwap platform.
"""
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.users.models import User


class SkillCategory(models.Model):
    """Categories for organizing skills."""
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, blank=True)  # Icon name for frontend
    color = models.CharField(max_length=7, default='#2563eb')  # Hex color
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'skill_categories'
        verbose_name = 'Skill Category'
        verbose_name_plural = 'Skill Categories'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Skill(models.Model):
    """Skills that users can teach or learn."""
    
    SKILL_LEVELS = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
        ('expert', 'Expert'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='skills')
    name = models.CharField(max_length=100)
    category = models.ForeignKey(
        SkillCategory,
        on_delete=models.SET_NULL,
        null=True,
        related_name='skills'
    )
    description = models.TextField(blank=True, max_length=500)
    level = models.CharField(max_length=20, choices=SKILL_LEVELS, default='intermediate')
    
    # AI-based evaluation
    ai_score = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    ai_evaluation = models.TextField(blank=True)  # AI-generated description
    last_evaluated = models.DateTimeField(null=True, blank=True)
    
    # Type: teaching or learning
    can_teach = models.BooleanField(default=False)
    want_to_learn = models.BooleanField(default=False)
    
    # Portfolio
    portfolio_url = models.URLField(blank=True)
    certificates = models.JSONField(default=list, blank=True)  # List of certificate URLs
    
    # Statistics
    times_taught = models.IntegerField(default=0)
    times_learned = models.IntegerField(default=0)
    avg_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    total_ratings = models.IntegerField(default=0)
    
    # Metadata
    is_verified = models.BooleanField(default=False)  # Admin or AI verified
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'skills'
        verbose_name = 'Skill'
        verbose_name_plural = 'Skills'
        ordering = ['-ai_score', '-avg_rating']
        indexes = [
            models.Index(fields=['user', 'can_teach']),
            models.Index(fields=['user', 'want_to_learn']),
            models.Index(fields=['category']),
            models.Index(fields=['name']),
        ]
        unique_together = ['user', 'name', 'can_teach', 'want_to_learn']
    
    def __str__(self):
        return f"{self.user.full_name or self.user.email} - {self.name}"
    
    def update_rating(self, new_rating):
        """Update skill's average rating."""
        total_score = self.avg_rating * self.total_ratings
        self.total_ratings += 1
        self.avg_rating = (total_score + new_rating) / self.total_ratings
        self.save()
    
    @property
    def level_score(self):
        """Convert level to numeric score."""
        level_scores = {
            'beginner': 25,
            'intermediate': 50,
            'advanced': 75,
            'expert': 100
        }
        return level_scores.get(self.level, 50)


class SkillEndorsement(models.Model):
    """Endorsements from other users for a skill."""
    
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='endorsements')
    endorser = models.ForeignKey(User, on_delete=models.CASCADE, related_name='given_endorsements')
    comment = models.TextField(blank=True, max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'skill_endorsements'
        verbose_name = 'Skill Endorsement'
        verbose_name_plural = 'Skill Endorsements'
        unique_together = ['skill', 'endorser']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.endorser.full_name} endorsed {self.skill.name}"


class SkillPortfolioItem(models.Model):
    """Portfolio items to showcase skills."""
    
    ITEM_TYPES = [
        ('project', 'Project'),
        ('certificate', 'Certificate'),
        ('article', 'Article'),
        ('video', 'Video'),
        ('github', 'GitHub Repository'),
        ('other', 'Other'),
    ]
    
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='portfolio_items')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    item_type = models.CharField(max_length=20, choices=ITEM_TYPES, default='project')
    url = models.URLField(blank=True)
    image = models.ImageField(upload_to='portfolio/', null=True, blank=True)
    tags = models.JSONField(default=list, blank=True)  # List of tags
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'skill_portfolio_items'
        verbose_name = 'Portfolio Item'
        verbose_name_plural = 'Portfolio Items'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.skill.name} - {self.title}"


