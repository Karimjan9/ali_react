"""
Celery tasks for AI Engine.
"""
from celery import shared_task


@shared_task
def evaluate_skill_task(skill_id):
    """Async task to evaluate a skill."""
    from .evaluation import evaluate_skill_by_id
    
    result = evaluate_skill_by_id(skill_id)
    if result:
        return f"Skill {skill_id} evaluated: {result['score']}/100"
    return f"Skill {skill_id} not found"


@shared_task
def find_matches_task(user_id):
    """Async task to find matches for a user."""
    from .matching import find_skill_matches_for_user
    
    matches = find_skill_matches_for_user(user_id)
    return f"Found {len(matches)} matches for user {user_id}"


@shared_task
def update_all_skill_scores():
    """Update AI scores for all active skills."""
    from apps.skills.models import Skill
    from .evaluation import evaluate_skill_by_id
    
    skills = Skill.objects.filter(is_active=True)
    count = 0
    
    for skill in skills:
        try:
            evaluate_skill_by_id(skill.id)
            count += 1
        except Exception as e:
            print(f"Error evaluating skill {skill.id}: {e}")
    
    return f"Updated {count} skill scores"


