"""
Views for AI Engine app.
"""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .matching import find_skill_matches_for_user
from .evaluation import evaluate_skill_by_id
from apps.skills.serializers import SkillSerializer
from apps.users.serializers import UserSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_skill_matches(request):
    """Get AI-powered skill match recommendations for current user."""
    user = request.user
    limit = int(request.query_params.get('limit', 10))
    
    matches = find_skill_matches_for_user(user.id, limit=limit)
    
    # Format response
    formatted_matches = []
    for match in matches:
        formatted_matches.append({
            'user': UserSerializer(match['user']).data,
            'match_score': round(match['score'] * 100, 1),
            'reasons': match['reasons'],
            'complementary_skills': match['complementary_skills']
        })
    
    return Response({
        'matches': formatted_matches,
        'count': len(formatted_matches)
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def evaluate_skill(request, skill_id):
    """Trigger AI evaluation for a specific skill."""
    from apps.skills.models import Skill
    
    try:
        skill = Skill.objects.get(id=skill_id, user=request.user)
    except Skill.DoesNotExist:
        return Response(
            {'error': 'Skill not found or you do not have permission.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Evaluate skill
    result = evaluate_skill_by_id(skill_id)
    
    if result:
        return Response({
            'message': 'Skill evaluated successfully',
            'evaluation': result,
            'skill': SkillSerializer(skill).data
        })
    
    return Response(
        {'error': 'Evaluation failed'},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recommendations(request):
    """Get personalized recommendations for the user."""
    user = request.user
    
    # Get skill matches
    matches = find_skill_matches_for_user(user.id, limit=5)
    
    # Format recommendations
    recommendations = {
        'suggested_partners': [],
        'suggested_skills_to_learn': [],
        'suggested_skills_to_teach': []
    }
    
    for match in matches[:5]:
        recommendations['suggested_partners'].append({
            'user': UserSerializer(match['user']).data,
            'match_score': round(match['score'] * 100, 1),
            'reason': match['reasons'][0] if match['reasons'] else 'Good match'
        })
    
    # Get popular skills to learn (simplified)
    from apps.skills.models import Skill
    from django.db.models import Count
    
    popular_teaching = Skill.objects.filter(
        can_teach=True,
        is_active=True
    ).exclude(
        user=user
    ).values('name').annotate(
        count=Count('id')
    ).order_by('-count')[:5]
    
    recommendations['suggested_skills_to_learn'] = [
        {'name': skill['name'], 'popularity': skill['count']}
        for skill in popular_teaching
    ]
    
    return Response(recommendations)


