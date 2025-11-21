"""
AI-based skill evaluation.
"""
import os
from django.conf import settings


class SkillEvaluator:
    """AI-powered skill evaluation engine."""
    
    def __init__(self):
        self.openai_key = settings.OPENAI_API_KEY
    
    def evaluate_skill(self, skill):
        """
        Evaluate a skill using AI and various metrics.
        
        Args:
            skill: Skill instance
        
        Returns:
            dict: Evaluation results with score and description
        """
        # Base score from various factors
        scores = []
        
        # 1. Endorsements (0-25 points)
        endorsement_score = min(skill.endorsements.count() * 5, 25)
        scores.append(endorsement_score)
        
        # 2. Reviews (0-30 points)
        if skill.total_ratings > 0:
            review_score = (float(skill.avg_rating) / 5) * 30
            scores.append(review_score)
        
        # 3. Experience (swaps completed) (0-25 points)
        experience_score = min(skill.times_taught * 2.5, 25)
        scores.append(experience_score)
        
        # 4. Portfolio (0-20 points)
        portfolio_score = min(skill.portfolio_items.count() * 5, 20)
        if skill.portfolio_url:
            portfolio_score += 5
        if skill.certificates:
            portfolio_score += min(len(skill.certificates) * 3, 10)
        portfolio_score = min(portfolio_score, 20)
        scores.append(portfolio_score)
        
        # Calculate total base score
        base_score = sum(scores)
        
        # 5. AI Enhancement (if OpenAI key available)
        ai_adjustment = 0
        ai_description = ""
        
        if self.openai_key:
            try:
                ai_adjustment, ai_description = self._get_ai_evaluation(skill)
            except Exception as e:
                print(f"AI evaluation failed: {e}")
        
        # Final score (capped at 100)
        final_score = min(base_score + ai_adjustment, 100)
        
        # Generate description
        level = self._score_to_level(final_score)
        description = self._generate_description(skill, level, final_score, ai_description)
        
        return {
            'score': round(final_score, 2),
            'level': level,
            'description': description,
            'breakdown': {
                'endorsements': endorsement_score,
                'reviews': scores[1] if len(scores) > 1 else 0,
                'experience': scores[2] if len(scores) > 2 else 0,
                'portfolio': scores[3] if len(scores) > 3 else 0,
                'ai_adjustment': ai_adjustment
            }
        }
    
    def _get_ai_evaluation(self, skill):
        """Get AI-based evaluation using OpenAI."""
        try:
            import openai  # pyright: ignore[reportMissingImports]
            openai.api_key = self.openai_key
            
            prompt = f"""
            Evaluate this skill profile on a scale of -10 to +10 points:
            
            Skill: {skill.name}
            Level: {skill.level}
            Description: {skill.description or 'No description'}
            Times taught: {skill.times_taught}
            Average rating: {skill.avg_rating}/5
            Endorsements: {skill.endorsements.count()}
            
            Provide:
            1. A score adjustment (-10 to +10)
            2. A brief professional evaluation (2-3 sentences)
            
            Format: SCORE|DESCRIPTION
            """
            
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a professional skill evaluator."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=150,
                temperature=0.7
            )
            
            result = response.choices[0].message.content.strip()
            
            # Parse response
            if '|' in result:
                score_str, description = result.split('|', 1)
                try:
                    adjustment = float(score_str.strip())
                    adjustment = max(-10, min(10, adjustment))  # Clamp to range
                    return adjustment, description.strip()
                except ValueError:
                    pass
            
            return 0, result
            
        except Exception as e:
            print(f"OpenAI evaluation error: {e}")
            return 0, ""
    
    def _score_to_level(self, score):
        """Convert numerical score to skill level."""
        if score >= 80:
            return 'expert'
        elif score >= 60:
            return 'advanced'
        elif score >= 35:
            return 'intermediate'
        else:
            return 'beginner'
    
    def _generate_description(self, skill, level, score, ai_description=''):
        """Generate skill evaluation description."""
        if ai_description:
            return ai_description
        
        descriptions = {
            'expert': f"Exceptional proficiency in {skill.name}. Demonstrated through extensive teaching experience and outstanding peer reviews.",
            'advanced': f"Strong expertise in {skill.name}. Consistently delivers quality instruction with positive feedback.",
            'intermediate': f"Solid understanding of {skill.name}. Building experience through active teaching and learning.",
            'beginner': f"Developing skills in {skill.name}. Eager to share knowledge and grow through practice."
        }
        
        base_desc = descriptions.get(level, descriptions['beginner'])
        
        # Add specific achievements
        achievements = []
        if skill.times_taught >= 10:
            achievements.append(f"{skill.times_taught}+ successful sessions")
        if skill.avg_rating >= 4.5:
            achievements.append(f"{skill.avg_rating}★ average rating")
        if skill.endorsements.count() >= 3:
            achievements.append(f"{skill.endorsements.count()} peer endorsements")
        
        if achievements:
            base_desc += " " + ", ".join(achievements) + "."
        
        return base_desc


def evaluate_skill_by_id(skill_id):
    """
    Convenience function to evaluate a skill by ID.
    
    Args:
        skill_id: Skill ID
    
    Returns:
        dict: Evaluation results
    """
    from apps.skills.models import Skill
    from django.utils import timezone
    
    try:
        skill = Skill.objects.get(id=skill_id)
        evaluator = SkillEvaluator()
        result = evaluator.evaluate_skill(skill)
        
        # Update skill with evaluation results
        skill.ai_score = result['score']
        skill.ai_evaluation = result['description']
        skill.level = result['level']
        skill.last_evaluated = timezone.now()
        skill.save()
        
        return result
    except Skill.DoesNotExist:
        return None


