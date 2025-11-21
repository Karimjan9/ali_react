"""
Gamification models for earning credits through games and activities.
"""
from django.db import models
from django.utils import timezone
from apps.users.models import User
import json


class DailyLoginReward(models.Model):
    """Track daily login streaks and rewards."""
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='daily_reward')
    last_login_date = models.DateField(null=True, blank=True)
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    total_rewards_claimed = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'daily_login_rewards'
        verbose_name = 'Daily Login Reward'
        verbose_name_plural = 'Daily Login Rewards'
    
    def __str__(self):
        return f"{self.user.email} - Streak: {self.current_streak}"
    
    def check_and_claim(self):
        """Check if user can claim daily reward and process it."""
        today = timezone.now().date()
        
        # First time login
        if not self.last_login_date:
            self.last_login_date = today
            self.current_streak = 1
            self.longest_streak = 1
            self.total_rewards_claimed = 1
            self.save()
            return {'claimed': True, 'credits': 1, 'streak': 1, 'message': 'Welcome bonus!'}
        
        # Already claimed today
        if self.last_login_date == today:
            return {'claimed': False, 'credits': 0, 'streak': self.current_streak, 
                   'message': 'Already claimed today!'}
        
        # Check if consecutive day
        yesterday = today - timezone.timedelta(days=1)
        if self.last_login_date == yesterday:
            self.current_streak += 1
        else:
            self.current_streak = 1
        
        # Calculate reward based on streak
        credits = min(self.current_streak, 7)  # Max 7 credits per day
        
        # Update user credits
        self.user.add_credits(credits)
        
        # Update streak
        self.last_login_date = today
        if self.current_streak > self.longest_streak:
            self.longest_streak = self.current_streak
        self.total_rewards_claimed += 1
        self.save()
        
        return {
            'claimed': True, 
            'credits': credits, 
            'streak': self.current_streak,
            'message': f'{credits} kredits earned! Streak: {self.current_streak} days!'
        }


class GameSession(models.Model):
    """Track mini game sessions."""
    
    GAME_TYPES = [
        ('spin_wheel', 'Spin Wheel'),
        ('quiz', 'Quiz Game'),
        ('memory', 'Memory Game'),
        ('scratch', 'Scratch Card'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='game_sessions')
    game_type = models.CharField(max_length=20, choices=GAME_TYPES)
    credits_won = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    game_data = models.TextField(blank=True)  # JSON data about the game
    played_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'game_sessions'
        verbose_name = 'Game Session'
        verbose_name_plural = 'Game Sessions'
        ordering = ['-played_at']
    
    def __str__(self):
        return f"{self.user.email} - {self.get_game_type_display()} - {self.credits_won} credits"


class SpinWheelConfig(models.Model):
    """Configuration for spin wheel game."""
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='spin_config')
    spins_remaining = models.IntegerField(default=3)  # 3 free spins per day
    last_spin_date = models.DateField(null=True, blank=True)
    total_spins = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'spin_wheel_config'
        verbose_name = 'Spin Wheel Config'
        verbose_name_plural = 'Spin Wheel Configs'
    
    def __str__(self):
        return f"{self.user.email} - {self.spins_remaining} spins left"
    
    def reset_daily_spins(self):
        """Reset spins if it's a new day."""
        today = timezone.now().date()
        if self.last_spin_date != today:
            self.spins_remaining = 3
            self.last_spin_date = today
            self.save()
    
    def can_spin(self):
        """Check if user can spin."""
        self.reset_daily_spins()
        return self.spins_remaining > 0
    
    def use_spin(self):
        """Use one spin."""
        if self.can_spin():
            self.spins_remaining -= 1
            self.total_spins += 1
            self.save()
            return True
        return False


class Referral(models.Model):
    """Track referrals for bonus credits."""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('expired', 'Expired'),
    ]
    
    referrer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='referrals_made')
    referred_user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='referred_by')
    referral_code = models.CharField(max_length=20, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    credits_earned = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'referrals'
        verbose_name = 'Referral'
        verbose_name_plural = 'Referrals'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.referrer.email} -> {self.referred_user.email}"
    
    def complete_referral(self):
        """Complete referral and award credits."""
        if self.status == 'pending':
            # Award 10 credits to referrer
            self.referrer.add_credits(10)
            # Award 5 credits to referred user
            self.referred_user.add_credits(5)
            
            self.status = 'completed'
            self.credits_earned = 10
            self.completed_at = timezone.now()
            self.save()
            return True
        return False


class Achievement(models.Model):
    """Achievements that users can unlock."""
    
    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='🏆')  # Emoji or icon class
    credits_reward = models.IntegerField(default=5)
    required_value = models.IntegerField(default=1)  # Number needed to unlock
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'achievements'
        verbose_name = 'Achievement'
        verbose_name_plural = 'Achievements'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.icon} {self.name}"


class UserAchievement(models.Model):
    """Track user achievements."""
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    unlocked_at = models.DateTimeField(auto_now_add=True)
    progress = models.IntegerField(default=0)
    is_unlocked = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'user_achievements'
        verbose_name = 'User Achievement'
        verbose_name_plural = 'User Achievements'
        unique_together = ['user', 'achievement']
        ordering = ['-unlocked_at']
    
    def __str__(self):
        status = "✅" if self.is_unlocked else "🔒"
        return f"{status} {self.user.email} - {self.achievement.name}"
    
    def check_and_unlock(self):
        """Check if achievement should be unlocked."""
        if not self.is_unlocked and self.progress >= self.achievement.required_value:
            self.is_unlocked = True
            self.user.add_credits(self.achievement.credits_reward)
            self.save()
            return True
        return False

