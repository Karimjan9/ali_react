"""
URL configuration for AI Engine app.
"""
from django.urls import path
from .views import get_skill_matches, evaluate_skill, get_recommendations

app_name = 'ai_engine'

urlpatterns = [
    path('matches/', get_skill_matches, name='skill-matches'),
    path('recommendations/', get_recommendations, name='recommendations'),
    path('evaluate/<int:skill_id>/', evaluate_skill, name='evaluate-skill'),
]


