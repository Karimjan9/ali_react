"""
Swaps models for SkillSwap platform.
"""
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User
from apps.skills.models import Skill


class SwapRequest(models.Model):
    """Swap request between two users."""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('expired', 'Expired'),
    ]
    
    # Participants
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_swap_requests'
    )
    receiver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='received_swap_requests'
    )
    
    # Skills being exchanged
    skill_offered = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='offered_in_swaps',
        help_text="Skill that sender will teach"
    )
    skill_requested = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='requested_in_swaps',
        help_text="Skill that sender wants to learn"
    )
    
    # Request details
    message = models.TextField(blank=True, max_length=1000)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Scheduling
    proposed_date = models.DateTimeField(null=True, blank=True)
    confirmed_date = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.IntegerField(default=60, validators=[MinValueValidator(15)])
    meeting_link = models.URLField(blank=True)
    meeting_notes = models.TextField(blank=True)
    
    # Credits
    credits_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=1.00,
        validators=[MinValueValidator(0)]
    )
    platform_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0.00
    )
    
    # Completion tracking
    completed_at = models.DateTimeField(null=True, blank=True)
    both_confirmed_completion = models.BooleanField(default=False)
    sender_confirmed = models.BooleanField(default=False)
    receiver_confirmed = models.BooleanField(default=False)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField()
    
    class Meta:
        db_table = 'swap_requests'
        verbose_name = 'Swap Request'
        verbose_name_plural = 'Swap Requests'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['sender', 'status']),
            models.Index(fields=['receiver', 'status']),
            models.Index(fields=['status', 'confirmed_date']),
        ]
    
    def __str__(self):
        return f"{self.sender.full_name} <-> {self.receiver.full_name}: {self.skill_offered.name} for {self.skill_requested.name}"
    
    def save(self, *args, **kwargs):
        """Set expiration date and calculate platform fee."""
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(days=7)
        
        if not self.platform_fee:
            from django.conf import settings
            fee_percentage = settings.PLATFORM_FEE_PERCENTAGE / 100
            self.platform_fee = float(self.credits_amount) * fee_percentage
        
        super().save(*args, **kwargs)
    
    def accept(self):
        """Accept the swap request."""
        self.status = 'accepted'
        self.save()
    
    def decline(self):
        """Decline the swap request."""
        self.status = 'declined'
        self.save()
    
    def schedule(self, date_time, meeting_link=''):
        """Schedule the swap."""
        self.confirmed_date = date_time
        self.meeting_link = meeting_link
        self.status = 'scheduled'
        self.save()
    
    def start(self):
        """Mark swap as in progress."""
        self.status = 'in_progress'
        self.save()
    
    def confirm_completion(self, user):
        """Confirm completion by one party."""
        if user == self.sender:
            self.sender_confirmed = True
        elif user == self.receiver:
            self.receiver_confirmed = True
        
        if self.sender_confirmed and self.receiver_confirmed:
            self.complete()
        
        self.save()
    
    def complete(self):
        """Complete the swap and process credits."""
        self.status = 'completed'
        self.completed_at = timezone.now()
        self.both_confirmed_completion = True
        
        # Transfer credits
        hours = self.duration_minutes / 60
        self.receiver.add_credits(float(self.credits_amount))
        self.sender.deduct_credits(float(self.credits_amount) + float(self.platform_fee))
        
        # Update statistics
        self.sender.completed_swaps_as_teacher += 1
        self.sender.total_teaching_hours += hours
        self.sender.save()
        
        self.receiver.completed_swaps_as_learner += 1
        self.receiver.total_learning_hours += hours
        self.receiver.save()
        
        # Update skill statistics
        self.skill_offered.times_taught += 1
        self.skill_offered.save()
        
        self.skill_requested.times_learned += 1
        self.skill_requested.save()
        
        self.save()
    
    def cancel(self):
        """Cancel the swap."""
        self.status = 'cancelled'
        self.save()
    
    @property
    def is_expired(self):
        """Check if swap request has expired."""
        return timezone.now() > self.expires_at and self.status == 'pending'
    
    @property
    def is_upcoming(self):
        """Check if swap is scheduled and upcoming."""
        if self.confirmed_date and self.status == 'scheduled':
            return self.confirmed_date > timezone.now()
        return False


class Review(models.Model):
    """Review after completing a swap."""
    
    swap = models.ForeignKey(
        SwapRequest,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    reviewer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='given_reviews'
    )
    reviewee = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='received_reviews'
    )
    skill_reviewed = models.ForeignKey(
        Skill,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    
    # Rating (1-5 stars)
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    
    # Review content
    comment = models.TextField(blank=True, max_length=1000)
    
    # Specific ratings
    knowledge_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5
    )
    communication_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5
    )
    punctuality_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        default=5
    )
    
    # Tags
    tags = models.JSONField(default=list, blank=True)  # e.g., ["helpful", "patient", "clear"]
    
    # Metadata
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'reviews'
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'
        unique_together = ['swap', 'reviewer']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['reviewee', 'rating']),
            models.Index(fields=['skill_reviewed']),
        ]
    
    def __str__(self):
        return f"{self.reviewer.full_name} -> {self.reviewee.full_name}: {self.rating}★"
    
    def save(self, *args, **kwargs):
        """Update user and skill ratings."""
        is_new = self.pk is None
        super().save(*args, **kwargs)
        
        if is_new:
            # Update user rating
            self.reviewee.update_rating(self.rating)
            
            # Update skill rating
            self.skill_reviewed.update_rating(self.rating)


class SwapCalendarEvent(models.Model):
    """Calendar events for swaps."""
    
    swap = models.OneToOneField(
        SwapRequest,
        on_delete=models.CASCADE,
        related_name='calendar_event'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    location = models.CharField(max_length=500, blank=True)  # Online meeting link or physical location
    
    # Calendar integration
    google_event_id = models.CharField(max_length=255, blank=True)
    
    # Reminders
    reminder_sent_24h = models.BooleanField(default=False)
    reminder_sent_1h = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'swap_calendar_events'
        verbose_name = 'Calendar Event'
        verbose_name_plural = 'Calendar Events'
        ordering = ['start_time']
    
    def __str__(self):
        return f"{self.title} - {self.start_time.strftime('%Y-%m-%d %H:%M')}"


