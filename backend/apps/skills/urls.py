"""
URL configuration for Skills app.
"""
from django.urls import path
from .views import (
    SkillCategoryListView, UserSkillListView, SkillDetailView,
    SkillSearchView, TeachableSkillsView, LearningSkillsView,
    SkillEndorsementListView, SkillPortfolioItemListView,
    SkillPortfolioItemDetailView, trigger_skill_evaluation,
    DeletedSkillsListView, restore_skill, permanent_delete_skill
)

app_name = 'skills'

urlpatterns = [
    # Categories
    path('categories/', SkillCategoryListView.as_view(), name='category-list'),
    
    # User skills
    path('my-skills/', UserSkillListView.as_view(), name='my-skills'),
    path('my-skills/<int:pk>/', SkillDetailView.as_view(), name='skill-detail'),
    
    # Search and browse
    path('search/', SkillSearchView.as_view(), name='skill-search'),
    path('teachable/', TeachableSkillsView.as_view(), name='teachable-skills'),
    path('learning/', LearningSkillsView.as_view(), name='learning-skills'),
    
    # Endorsements
    path('<int:skill_id>/endorsements/', SkillEndorsementListView.as_view(), name='skill-endorsements'),
    
    # Portfolio
    path('<int:skill_id>/portfolio/', SkillPortfolioItemListView.as_view(), name='portfolio-list'),
    path('portfolio/<int:pk>/', SkillPortfolioItemDetailView.as_view(), name='portfolio-detail'),
    
    # AI Evaluation
    path('<int:skill_id>/evaluate/', trigger_skill_evaluation, name='evaluate-skill'),
    
    # Trash / Recycle Bin
    path('trash/', DeletedSkillsListView.as_view(), name='deleted-skills'),
    path('trash/<int:skill_id>/restore/', restore_skill, name='restore-skill'),
    path('trash/<int:skill_id>/permanent-delete/', permanent_delete_skill, name='permanent-delete-skill'),
]


