"""
User models for SkillSwap platform.
"""
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.translation import gettext_lazy as _


class UserManager(BaseUserManager):
    """Custom user manager for email-based authentication."""
    
    def create_user(self, email, password=None, **extra_fields):
        """Create and save a regular user."""
        if not email:
            raise ValueError(_('The Email field must be set'))
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        """Create and save a superuser."""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError(_('Superuser must have is_staff=True.'))
        if extra_fields.get('is_superuser') is not True:
            raise ValueError(_('Superuser must have is_superuser=True.'))
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """Extended User model with SkillSwap-specific fields."""
    
    # Override username to make email primary
    username = None
    email = models.EmailField(_('email address'), unique=True)
    
    # Profile fields
    full_name = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True, max_length=1000)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    location = models.CharField(max_length=100, blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    phone_number = models.CharField(max_length=20, blank=True)
    
    # Skill economy fields
    skill_credits = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        default=5.00,  # Starting credits
        validators=[MinValueValidator(0)]
    )
    total_earned_credits = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    total_spent_credits = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    
    # Rating and reputation
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0), MaxValueValidator(5)]
    )
    total_ratings = models.IntegerField(default=0)
    
    # Statistics
    completed_swaps_as_teacher = models.IntegerField(default=0)
    completed_swaps_as_learner = models.IntegerField(default=0)
    total_teaching_hours = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0.00
    )
    total_learning_hours = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0.00
    )
    
    # Premium membership
    is_premium = models.BooleanField(default=False)
    premium_until = models.DateTimeField(null=True, blank=True)
    
    # Account settings
    email_notifications = models.BooleanField(default=True)
    push_notifications = models.BooleanField(default=True)
    is_available_for_swaps = models.BooleanField(default=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_active = models.DateTimeField(auto_now=True)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['rating']),
            models.Index(fields=['is_premium']),
        ]
    
    def __str__(self):
        return self.email
    
    def get_full_name(self):
        """Return the full name or email."""
        return self.full_name or self.email
    
    def update_rating(self, new_rating):
        """Update user's average rating."""
        total_score = self.rating * self.total_ratings
        self.total_ratings += 1
        self.rating = (total_score + new_rating) / self.total_ratings
        self.save()
    
    def add_credits(self, amount):
        """Add skill credits to user account."""
        self.skill_credits += amount
        self.total_earned_credits += amount
        self.save()
    
    def deduct_credits(self, amount):
        """Deduct skill credits from user account."""
        if self.skill_credits >= amount:
            self.skill_credits -= amount
            self.total_spent_credits += amount
            self.save()
            return True
        return False
    
    @property
    def completion_rate(self):
        """Calculate percentage of completed swaps."""
        total = self.completed_swaps_as_teacher + self.completed_swaps_as_learner
        return (total / max(total, 1)) * 100
    
    @property
    def is_verified(self):
        """Check if user has completed at least 3 swaps with good rating."""
        return (
            (self.completed_swaps_as_teacher + self.completed_swaps_as_learner >= 3) 
            and self.rating >= 4.0
        )


class UserAvailability(models.Model):
    """User's weekly availability for skill swaps."""
    
    WEEKDAYS = [
        (0, 'Monday'),
        (1, 'Tuesday'),
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='availability')
    day_of_week = models.IntegerField(choices=WEEKDAYS)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'user_availability'
        verbose_name = 'User Availability'
        verbose_name_plural = 'User Availabilities'
        unique_together = ['user', 'day_of_week', 'start_time']
        ordering = ['day_of_week', 'start_time']
    
    def __str__(self):
        return f"{self.user.email} - {self.get_day_of_week_display()}: {self.start_time}-{self.end_time}"


