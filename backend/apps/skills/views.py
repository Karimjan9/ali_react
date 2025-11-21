"""
Views for Skills app.
"""
from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.shortcuts import get_object_or_404
from .models import SkillCategory, Skill, SkillEndorsement, SkillPortfolioItem
from .serializers import (
    SkillCategorySerializer, SkillSerializer, SkillCreateSerializer,
    SkillEndorsementSerializer, SkillPortfolioItemSerializer
)


class SkillCategoryListView(generics.ListAPIView):
    """List all skill categories."""
    
    queryset = SkillCategory.objects.filter(is_active=True)
    serializer_class = SkillCategorySerializer
    permission_classes = [IsAuthenticated]


class UserSkillListView(generics.ListCreateAPIView):
    """List and create skills for the current user."""
    
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Return appropriate serializer."""
        if self.request.method == 'POST':
            return SkillCreateSerializer
        return SkillSerializer
    
    def get_queryset(self):
        """Get skills for current user."""
        return Skill.objects.filter(user=self.request.user, is_active=True)
    
    def perform_create(self, serializer):
        """Create skill for current user."""
        serializer.save(user=self.request.user)


class SkillDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a specific skill."""
    
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get skills for current user."""
        return Skill.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        """Return appropriate serializer."""
        if self.request.method in ['PUT', 'PATCH']:
            return SkillCreateSerializer
        return SkillSerializer
    
    def destroy(self, request, *args, **kwargs):
        """Soft delete by setting is_active to False."""
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class SkillSearchView(generics.ListAPIView):
    """Search for skills across all users."""
    
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter skills by search parameters."""
        queryset = Skill.objects.filter(is_active=True)
        
        # Search query
        query = self.request.query_params.get('q', '')
        if query:
            queryset = queryset.filter(
                Q(name__icontains=query) |
                Q(description__icontains=query) |
                Q(user__full_name__icontains=query)
            )
        
        # Filter by category
        category = self.request.query_params.get('category', '')
        if category:
            queryset = queryset.filter(category_id=category)
        
        # Filter by level
        level = self.request.query_params.get('level', '')
        if level:
            queryset = queryset.filter(level=level)
        
        # Filter by type (can_teach or want_to_learn)
        skill_type = self.request.query_params.get('type', '')
        if skill_type == 'teach':
            queryset = queryset.filter(can_teach=True)
        elif skill_type == 'learn':
            queryset = queryset.filter(want_to_learn=True)
        
        # Exclude current user's skills if specified
        exclude_mine = self.request.query_params.get('exclude_mine', 'false')
        if exclude_mine.lower() == 'true':
            queryset = queryset.exclude(user=self.request.user)
        
        return queryset


class TeachableSkillsView(generics.ListAPIView):
    """List all skills that users can teach."""
    
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get all teachable skills."""
        return Skill.objects.filter(
            can_teach=True,
            is_active=True
        ).exclude(user=self.request.user)


class LearningSkillsView(generics.ListAPIView):
    """List all skills that users want to learn."""
    
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get all learning skills."""
        return Skill.objects.filter(
            want_to_learn=True,
            is_active=True
        ).exclude(user=self.request.user)


class SkillEndorsementListView(generics.ListCreateAPIView):
    """List and create endorsements for a skill."""
    
    serializer_class = SkillEndorsementSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get endorsements for a specific skill."""
        skill_id = self.kwargs.get('skill_id')
        return SkillEndorsement.objects.filter(skill_id=skill_id)
    
    def perform_create(self, serializer):
        """Create endorsement for a skill."""
        skill_id = self.kwargs.get('skill_id')
        skill = Skill.objects.get(id=skill_id)
        
        # Check if user has already endorsed this skill
        if SkillEndorsement.objects.filter(
            skill=skill,
            endorser=self.request.user
        ).exists():
            return Response(
                {'error': 'You have already endorsed this skill.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer.save(skill=skill, endorser=self.request.user)


class SkillPortfolioItemListView(generics.ListCreateAPIView):
    """List and create portfolio items for a skill."""
    
    serializer_class = SkillPortfolioItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get portfolio items for a specific skill."""
        skill_id = self.kwargs.get('skill_id')
        return SkillPortfolioItem.objects.filter(
            skill_id=skill_id,
            skill__user=self.request.user
        )
    
    def perform_create(self, serializer):
        """Create portfolio item for a skill."""
        skill_id = self.kwargs.get('skill_id')
        skill = Skill.objects.get(id=skill_id, user=self.request.user)
        serializer.save(skill=skill)


class SkillPortfolioItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a portfolio item."""
    
    serializer_class = SkillPortfolioItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get portfolio items for current user's skills."""
        return SkillPortfolioItem.objects.filter(skill__user=self.request.user)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def trigger_skill_evaluation(request, skill_id):
    """Trigger AI evaluation for a skill."""
    try:
        skill = Skill.objects.get(id=skill_id, user=request.user)
        
        # Import and call AI evaluation task
        from apps.ai_engine.tasks import evaluate_skill_task
        evaluate_skill_task.delay(skill.id)
        
        return Response({
            'message': 'Skill evaluation initiated. This may take a few moments.',
            'skill_id': skill.id
        })
    except Skill.DoesNotExist:
        return Response(
            {'error': 'Skill not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


class DeletedSkillsListView(generics.ListAPIView):
    """List soft-deleted skills for current user (trash bin)."""
    
    serializer_class = SkillSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get deleted skills for current user."""
        return Skill.objects.filter(user=self.request.user, is_active=False)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def restore_skill(request, skill_id):
    """Restore a soft-deleted skill."""
    try:
        skill = get_object_or_404(Skill, id=skill_id, user=request.user, is_active=False)
        skill.is_active = True
        skill.save()
        
        serializer = SkillSerializer(skill)
        return Response({
            'message': 'Ko\'nikma muvaffaqiyatli qayta tiklandi!',
            'skill': serializer.data
        })
    except Skill.DoesNotExist:
        return Response(
            {'error': 'Ko\'nikma topilmadi yoki allaqachon faol.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def permanent_delete_skill(request, skill_id):
    """Permanently delete a skill from database."""
    try:
        skill = get_object_or_404(Skill, id=skill_id, user=request.user, is_active=False)
        skill_name = skill.name
        skill.delete()  # Actually delete from database
        
        return Response({
            'message': f'{skill_name} butunlay o\'chirildi!',
            'skill_id': skill_id
        }, status=status.HTTP_200_OK)
    except Skill.DoesNotExist:
        return Response(
            {'error': 'Ko\'nikma topilmadi yoki faol (o\'chirilmagan).'},
            status=status.HTTP_404_NOT_FOUND
        )


