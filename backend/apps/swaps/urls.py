"""
URL configuration for Swaps app.
"""
from django.urls import path
from .views import (
    SwapRequestListView, SwapRequestDetailView, accept_swap, decline_swap,
    schedule_swap, start_swap, confirm_completion, cancel_swap,
    ReviewListView, UserReviewsView, UpcomingSwapsView, SwapHistoryView
)

app_name = 'swaps'

urlpatterns = [
    # Swap Requests
    path('', SwapRequestListView.as_view(), name='swap-list'),
    path('<int:pk>/', SwapRequestDetailView.as_view(), name='swap-detail'),
    path('<int:pk>/accept/', accept_swap, name='accept-swap'),
    path('<int:pk>/decline/', decline_swap, name='decline-swap'),
    path('<int:pk>/schedule/', schedule_swap, name='schedule-swap'),
    path('<int:pk>/start/', start_swap, name='start-swap'),
    path('<int:pk>/confirm/', confirm_completion, name='confirm-completion'),
    path('<int:pk>/cancel/', cancel_swap, name='cancel-swap'),
    
    # Views
    path('upcoming/', UpcomingSwapsView.as_view(), name='upcoming-swaps'),
    path('history/', SwapHistoryView.as_view(), name='swap-history'),
    
    # Reviews
    path('reviews/', ReviewListView.as_view(), name='review-list'),
    path('reviews/user/<int:user_id>/', UserReviewsView.as_view(), name='user-reviews'),
]


