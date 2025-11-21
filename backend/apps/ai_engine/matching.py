"""
AI-based skill matching algorithm.
"""
import numpy as np
from datetime import datetime, timedelta
from django.db.models import Q


class SkillMatcher:
    """AI-powered skill matching engine."""
    
    def __init__(self):
        self.weights = {
            'skill_complementarity': 0.4,
            'availability_overlap': 0.3,
            'rating_compatibility': 0.2,
            'timezone_match': 0.1
        }
    
    def find_matches(self, user, limit=10):
        """
        Find matching swap partners for a user.
        
        Args:
            user: User instance
            limit: Maximum number of matches to return
        
        Returns:
            List of match dictionaries with scores and reasons
        """
        from apps.users.models import User
        from apps.skills.models import Skill
        
        # Get user's skills
        teaching_skills = Skill.objects.filter(
            user=user,
            can_teach=True,
            is_active=True
        )
        
        learning_skills = Skill.objects.filter(
            user=user,
            want_to_learn=True,
            is_active=True
        )
        
        if not teaching_skills.exists() or not learning_skills.exists():
            return []
        
        # Find potential matches
        matches = []
        
        # Get users who can teach what this user wants to learn
        # AND want to learn what this user can teach
        potential_partners = User.objects.filter(
            skills__name__in=learning_skills.values_list('name', flat=True),
            skills__can_teach=True,
            is_active=True,
            is_available_for_swaps=True
        ).exclude(id=user.id).distinct()
        
        for partner in potential_partners:
            # Check if partner wants to learn what user can teach
            partner_learning = Skill.objects.filter(
                user=partner,
                want_to_learn=True,
                is_active=True,
                name__in=teaching_skills.values_list('name', flat=True)
            )
            
            if partner_learning.exists():
                # Calculate match score
                score, reasons = self.calculate_match_score(
                    user, partner,
                    teaching_skills, learning_skills,
                    partner_learning
                )
                
                matches.append({
                    'user': partner,
                    'score': score,
                    'reasons': reasons,
                    'complementary_skills': {
                        'you_teach': list(teaching_skills.values('id', 'name', 'level')),
                        'they_teach': list(
                            Skill.objects.filter(
                                user=partner,
                                can_teach=True,
                                name__in=learning_skills.values_list('name', flat=True)
                            ).values('id', 'name', 'level')
                        )
                    }
                })
        
        # Sort by score and return top matches
        matches.sort(key=lambda x: x['score'], reverse=True)
        return matches[:limit]
    
    def calculate_match_score(self, user1, user2, user1_teaching, user1_learning, user2_learning):
        """
        Calculate match score between two users.
        
        Returns:
            tuple: (score, reasons_list)
        """
        reasons = []
        
        # 1. Skill Complementarity (40%)
        skill_score = self._calculate_skill_complementarity(
            user1_teaching, user1_learning, user2
        )
        reasons.append(f"Skill match: {skill_score*100:.0f}%")
        
        # 2. Availability Overlap (30%)
        availability_score = self._calculate_availability_overlap(user1, user2)
        reasons.append(f"Schedule compatibility: {availability_score*100:.0f}%")
        
        # 3. Rating Compatibility (20%)
        rating_score = self._calculate_rating_compatibility(user1, user2)
        reasons.append(f"Rating alignment: {rating_score*100:.0f}%")
        
        # 4. Timezone Match (10%)
        timezone_score = self._calculate_timezone_match(user1, user2)
        if timezone_score > 0.5:
            reasons.append(f"Same timezone")
        
        # Calculate weighted total
        total_score = (
            skill_score * self.weights['skill_complementarity'] +
            availability_score * self.weights['availability_overlap'] +
            rating_score * self.weights['rating_compatibility'] +
            timezone_score * self.weights['timezone_match']
        )
        
        return total_score, reasons
    
    def _calculate_skill_complementarity(self, teaching_skills, learning_skills, partner):
        """Calculate how well skills complement each other."""
        from apps.skills.models import Skill
        
        # Count matching skills
        partner_can_teach = Skill.objects.filter(
            user=partner,
            can_teach=True,
            name__in=learning_skills.values_list('name', flat=True)
        ).count()
        
        partner_wants_to_learn = Skill.objects.filter(
            user=partner,
            want_to_learn=True,
            name__in=teaching_skills.values_list('name', flat=True)
        ).count()
        
        total_possible = max(
            learning_skills.count() + teaching_skills.count(),
            1
        )
        
        match_count = partner_can_teach + partner_wants_to_learn
        
        return min(match_count / total_possible, 1.0)
    
    def _calculate_availability_overlap(self, user1, user2):
        """Calculate availability overlap between users."""
        from apps.users.models import UserAvailability
        
        user1_availability = UserAvailability.objects.filter(user=user1, is_active=True)
        user2_availability = UserAvailability.objects.filter(user=user2, is_active=True)
        
        if not user1_availability.exists() or not user2_availability.exists():
            return 0.5  # Neutral score if no availability set
        
        overlapping_slots = 0
        total_slots = 0
        
        for slot1 in user1_availability:
            total_slots += 1
            for slot2 in user2_availability:
                if (slot1.day_of_week == slot2.day_of_week and
                    self._time_overlap(slot1.start_time, slot1.end_time,
                                     slot2.start_time, slot2.end_time)):
                    overlapping_slots += 1
                    break
        
        if total_slots == 0:
            return 0.5
        
        return min(overlapping_slots / total_slots, 1.0)
    
    def _time_overlap(self, start1, end1, start2, end2):
        """Check if two time ranges overlap."""
        return start1 < end2 and start2 < end1
    
    def _calculate_rating_compatibility(self, user1, user2):
        """Calculate rating compatibility."""
        # Users with similar ratings work better together
        if user1.rating == 0 or user2.rating == 0:
            return 0.7  # Neutral score for new users
        
        rating_diff = abs(float(user1.rating) - float(user2.rating))
        
        # Normalize: max difference is 5, convert to 0-1 score
        score = 1 - (rating_diff / 5)
        
        return max(score, 0)
    
    def _calculate_timezone_match(self, user1, user2):
        """Calculate timezone compatibility."""
        if user1.timezone == user2.timezone:
            return 1.0
        
        # Could extend this to calculate actual time difference
        # For now, different timezone gets lower score
        return 0.3


def find_skill_matches_for_user(user_id, limit=10):
    """
    Convenience function to find matches for a user by ID.
    
    Args:
        user_id: User ID
        limit: Maximum matches to return
    
    Returns:
        List of match dictionaries
    """
    from apps.users.models import User
    
    try:
        user = User.objects.get(id=user_id)
        matcher = SkillMatcher()
        return matcher.find_matches(user, limit=limit)
    except User.DoesNotExist:
        return []


