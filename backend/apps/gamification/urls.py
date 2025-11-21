"""URL configuration for gamification app."""
from django.urls import path
from . import views

app_name = 'gamification'

urlpatterns = [
    # Daily Rewards
    path('daily-reward/claim/', views.claim_daily_reward, name='claim_daily_reward'),
    path('daily-reward/status/', views.daily_reward_status, name='daily_reward_status'),
    
    # Spin Wheel
    path('spin-wheel/play/', views.spin_wheel, name='spin_wheel'),
    path('spin-wheel/status/', views.spin_wheel_status, name='spin_wheel_status'),
    
    # Universal Game Endpoint (NEW!)
    path('play-game/', views.play_game, name='play_game'),
    
    # Quiz (legacy, kept for compatibility)
    path('quiz/play/', views.play_quiz, name='play_quiz'),
    
    # Game History
    path('games/history/', views.game_history, name='game_history'),
    
    # Referrals
    path('referral/my-code/', views.my_referral_code, name='my_referral_code'),
    
    # Achievements
    path('achievements/', views.achievements_list, name='achievements_list'),
    
    # Overall Stats
    path('stats/', views.gamification_stats, name='gamification_stats'),
]

