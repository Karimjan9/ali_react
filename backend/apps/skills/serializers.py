"""
Serializers for Skills app.
"""
from rest_framework import serializers
from .models import SkillCategory, Skill, SkillEndorsement, SkillPortfolioItem
from apps.users.serializers import UserSerializer


class SkillCategorySerializer(serializers.ModelSerializer):
    """Serializer for skill categories."""
    
    skill_count = serializers.SerializerMethodField()
    
    class Meta:
        model = SkillCategory
        fields = ['id', 'name', 'description', 'icon', 'color', 'is_active', 'skill_count', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def get_skill_count(self, obj):
        """Get count of active skills in this category."""
        return obj.skills.filter(is_active=True).count()


class SkillPortfolioItemSerializer(serializers.ModelSerializer):
    """Serializer for portfolio items."""
    
    class Meta:
        model = SkillPortfolioItem
        fields = [
            'id', 'title', 'description', 'item_type', 'url', 'image',
            'tags', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SkillEndorsementSerializer(serializers.ModelSerializer):
    """Serializer for skill endorsements."""
    
    endorser = UserSerializer(read_only=True)
    endorser_name = serializers.CharField(source='endorser.full_name', read_only=True)
    
    class Meta:
        model = SkillEndorsement
        fields = ['id', 'endorser', 'endorser_name', 'comment', 'created_at']
        read_only_fields = ['id', 'endorser', 'created_at']


class SkillSerializer(serializers.ModelSerializer):
    """Serializer for skills."""
    
    user_details = UserSerializer(source='user', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_details = SkillCategorySerializer(source='category', read_only=True)
    level_score = serializers.IntegerField(read_only=True)
    endorsements = SkillEndorsementSerializer(many=True, read_only=True)
    endorsement_count = serializers.SerializerMethodField()
    portfolio_items = SkillPortfolioItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Skill
        fields = [
            'id', 'user', 'user_details', 'name', 'category', 'category_name',
            'category_details', 'description', 'level', 'level_score', 'ai_score',
            'ai_evaluation', 'last_evaluated', 'can_teach', 'want_to_learn',
            'portfolio_url', 'certificates', 'times_taught', 'times_learned',
            'avg_rating', 'total_ratings', 'is_verified', 'is_active',
            'endorsements', 'endorsement_count', 'portfolio_items',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user', 'ai_score', 'ai_evaluation', 'last_evaluated',
            'times_taught', 'times_learned', 'avg_rating', 'total_ratings',
            'is_verified', 'created_at', 'updated_at'
        ]
    
    def get_endorsement_count(self, obj):
        """Get count of endorsements."""
        return obj.endorsements.count()


class SkillCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating skills."""
    
    class Meta:
        model = Skill
        fields = [
            'name', 'category', 'description', 'level', 'can_teach',
            'want_to_learn', 'portfolio_url', 'certificates'
        ]
    
    def validate(self, attrs):
        """Validate that at least one of can_teach or want_to_learn is True."""
        if not attrs.get('can_teach') and not attrs.get('want_to_learn'):
            raise serializers.ValidationError(
                "Skill must be marked as either 'can_teach' or 'want_to_learn' (or both)."
            )
        return attrs


class SkillMatchSerializer(serializers.Serializer):
    """Serializer for skill matching results."""
    
    skill = SkillSerializer()
    user = UserSerializer()
    match_score = serializers.FloatField()
    complementary_skill = SkillSerializer()
    reasons = serializers.ListField(child=serializers.CharField())


