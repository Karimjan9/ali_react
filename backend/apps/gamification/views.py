"""Views for gamification features."""
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
import random
from .models import (
    DailyLoginReward, GameSession, SpinWheelConfig,
    Referral, Achievement, UserAchievement
)
from .serializers import (
    DailyLoginRewardSerializer, GameSessionSerializer,
    SpinWheelConfigSerializer, ReferralSerializer,
    AchievementSerializer, UserAchievementSerializer
)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def claim_daily_reward(request):
    """Claim daily login reward."""
    user = request.user
    
    # Get or create daily reward tracker
    daily_reward, created = DailyLoginReward.objects.get_or_create(user=user)
    
    # Check and claim reward
    result = daily_reward.check_and_claim()
    
    # Serialize updated data
    serializer = DailyLoginRewardSerializer(daily_reward)
    
    return Response({
        **result,
        'daily_reward': serializer.data,
        'new_balance': float(user.skill_credits)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daily_reward_status(request):
    """Get current daily reward status."""
    user = request.user
    daily_reward, created = DailyLoginReward.objects.get_or_create(user=user)
    
    serializer = DailyLoginRewardSerializer(daily_reward)
    today = timezone.now().date()
    can_claim = daily_reward.last_login_date != today
    
    return Response({
        'daily_reward': serializer.data,
        'can_claim': can_claim,
        'current_credits': float(user.skill_credits)
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def spin_wheel(request):
    """Play spin wheel game."""
    user = request.user
    
    # Get or create spin config
    spin_config, created = SpinWheelConfig.objects.get_or_create(user=user)
    
    # Check if can spin
    if not spin_config.can_spin():
        return Response({
            'error': 'No spins remaining today!',
            'spins_remaining': spin_config.spins_remaining
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Use a spin
    spin_config.use_spin()
    
    # Generate random reward (weighted probability)
    rewards = [
        {'credits': 0.5, 'weight': 20, 'color': '#3B82F6', 'label': '0.5 💎'},
        {'credits': 1, 'weight': 20, 'color': '#10B981', 'label': '1 💎'},
        {'credits': 2, 'weight': 15, 'color': '#F59E0B', 'label': '2 💎'},
        {'credits': 3, 'weight': 10, 'color': '#EF4444', 'label': '3 💎'},
        {'credits': 5, 'weight': 5, 'color': '#8B5CF6', 'label': '5 💎'},
        {'credits': 10, 'weight': 2, 'color': '#EC4899', 'label': '10 💎'},
    ]
    
    # Weighted random selection
    total_weight = sum(r['weight'] for r in rewards)
    rand = random.uniform(0, total_weight)
    current_weight = 0
    
    selected_reward = rewards[0]  # Default
    for reward in rewards:
        current_weight += reward['weight']
        if rand <= current_weight:
            selected_reward = reward
            break
    
    # Award credits
    credits_won = selected_reward['credits']
    user.add_credits(credits_won)
    
    # Record game session
    GameSession.objects.create(
        user=user,
        game_type='spin_wheel',
        credits_won=credits_won,
        game_data=f"Reward: {selected_reward['label']}"
    )
    
    return Response({
        'success': True,
        'credits_won': credits_won,
        'reward': selected_reward,
        'spins_remaining': spin_config.spins_remaining,
        'new_balance': float(user.skill_credits)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def spin_wheel_status(request):
    """Get spin wheel status."""
    user = request.user
    spin_config, created = SpinWheelConfig.objects.get_or_create(user=user)
    spin_config.reset_daily_spins()
    
    serializer = SpinWheelConfigSerializer(spin_config)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def play_quiz(request):
    """Play quiz game."""
    user = request.user
    answers = request.data.get('answers', [])
    correct_count = request.data.get('correct_count', 0)
    
    # Award credits based on correct answers (0.5 credits per correct answer)
    credits_won = correct_count * 0.5
    user.add_credits(credits_won)
    
    # Record game session
    GameSession.objects.create(
        user=user,
        game_type='quiz',
        credits_won=credits_won,
        game_data=f"Correct: {correct_count}/10"
    )
    
    return Response({
        'success': True,
        'correct_count': correct_count,
        'credits_won': credits_won,
        'new_balance': float(user.skill_credits)
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def play_game(request):
    """Universal endpoint for all games - awards credits to user profile."""
    user = request.user
    game_type = request.data.get('game_type', 'unknown')
    credits_won = float(request.data.get('credits_won', 0))
    game_data = request.data.get('game_data', '')
    
    print(f"\n{'='*60}")
    print(f"[GAME API] User: {user.email}")
    print(f"[GAME API] Game Type: {game_type}")
    print(f"[GAME API] Credits Won: {credits_won}")
    print(f"[GAME API] Old Balance: {user.skill_credits}")
    
    # Award credits to user's profile
    user.add_credits(credits_won)
    
    # Refresh from database to get latest balance
    user.refresh_from_db()
    
    print(f"[GAME API] New Balance: {user.skill_credits}")
    print(f"[GAME API] ✅ Credits qo'shildi!")
    
    # Record game session
    game_session = GameSession.objects.create(
        user=user,
        game_type=game_type,
        credits_won=credits_won,
        game_data=game_data or f"Credits won: {credits_won}"
    )
    
    print(f"[GAME API] Game Session ID: {game_session.id}")
    print(f"{'='*60}\n")
    
    return Response({
        'success': True,
        'game_type': game_type,
        'credits_won': credits_won,
        'new_balance': float(user.skill_credits),
        'message': f'Tabriklaymiz! +{credits_won} kredit profil balansiga qo\'shildi! 💎'
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def game_history(request):
    """Get user's game history."""
    user = request.user
    sessions = GameSession.objects.filter(user=user)[:20]
    serializer = GameSessionSerializer(sessions, many=True)
    
    return Response({
        'sessions': serializer.data,
        'total_credits_won': sum(s.credits_won for s in sessions)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_referral_code(request):
    """Get or generate user's referral code."""
    user = request.user
    
    # Generate unique referral code based on user ID
    referral_code = f"SKILL{user.id:06d}"
    
    # Get referrals made by this user
    referrals = Referral.objects.filter(referrer=user)
    serializer = ReferralSerializer(referrals, many=True)
    
    total_earned = sum(r.credits_earned for r in referrals if r.status == 'completed')
    
    return Response({
        'referral_code': referral_code,
        'total_referrals': referrals.count(),
        'completed_referrals': referrals.filter(status='completed').count(),
        'total_credits_earned': float(total_earned),
        'referrals': serializer.data
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def achievements_list(request):
    """Get all achievements and user progress."""
    user = request.user
    achievements = Achievement.objects.filter(is_active=True)
    
    # Get or create user achievements
    user_achievements = []
    for achievement in achievements:
        user_achievement, created = UserAchievement.objects.get_or_create(
            user=user,
            achievement=achievement
        )
        user_achievements.append(user_achievement)
    
    serializer = UserAchievementSerializer(user_achievements, many=True)
    
    unlocked_count = sum(1 for ua in user_achievements if ua.is_unlocked)
    
    return Response({
        'achievements': serializer.data,
        'total_achievements': achievements.count(),
        'unlocked_count': unlocked_count,
        'completion_percentage': int((unlocked_count / max(achievements.count(), 1)) * 100)
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def gamification_stats(request):
    """Get overall gamification statistics."""
    user = request.user
    
    # Daily reward
    daily_reward, _ = DailyLoginReward.objects.get_or_create(user=user)
    
    # Spin wheel
    spin_config, _ = SpinWheelConfig.objects.get_or_create(user=user)
    spin_config.reset_daily_spins()
    
    # Game sessions
    total_games = GameSession.objects.filter(user=user).count()
    total_won = sum(s.credits_won for s in GameSession.objects.filter(user=user))
    
    # Referrals
    referrals = Referral.objects.filter(referrer=user)
    referral_credits = sum(r.credits_earned for r in referrals if r.status == 'completed')
    
    # Achievements
    achievements = UserAchievement.objects.filter(user=user, is_unlocked=True)
    achievement_credits = sum(a.achievement.credits_reward for a in achievements)
    
    return Response({
        'daily_streak': daily_reward.current_streak,
        'longest_streak': daily_reward.longest_streak,
        'spins_remaining': spin_config.spins_remaining,
        'total_games_played': total_games,
        'total_game_credits': float(total_won),
        'total_referrals': referrals.filter(status='completed').count(),
        'referral_credits': float(referral_credits),
        'achievements_unlocked': achievements.count(),
        'achievement_credits': achievement_credits,
        'current_balance': float(user.skill_credits)
    })

