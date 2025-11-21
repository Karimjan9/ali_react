"""
Views for Swaps app.
"""
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.shortcuts import get_object_or_404
from .models import SwapRequest, Review, SwapCalendarEvent
from .serializers import (
    SwapRequestSerializer, SwapRequestCreateSerializer, SwapScheduleSerializer,
    SwapConfirmCompletionSerializer, ReviewSerializer, ReviewCreateSerializer,
    SwapCalendarEventSerializer
)


class SwapRequestListView(generics.ListCreateAPIView):
    """List and create swap requests."""
    
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Return appropriate serializer."""
        if self.request.method == 'POST':
            return SwapRequestCreateSerializer
        return SwapRequestSerializer
    
    def get_queryset(self):
        """Get swap requests for current user."""
        user = self.request.user
        
        # Check for as_teacher or as_learner filters
        as_teacher = self.request.query_params.get('as_teacher', '').lower() == 'true'
        as_learner = self.request.query_params.get('as_learner', '').lower() == 'true'
        
        if as_teacher:
            # User is receiver (teacher) - requests where they teach
            queryset = SwapRequest.objects.filter(receiver=user)
        elif as_learner:
            # User is sender (learner) - requests they sent
            queryset = SwapRequest.objects.filter(sender=user)
        else:
            # Legacy filter
            filter_type = self.request.query_params.get('type', 'all')
            
            if filter_type == 'sent':
                queryset = SwapRequest.objects.filter(sender=user)
            elif filter_type == 'received':
                queryset = SwapRequest.objects.filter(receiver=user)
            else:
                queryset = SwapRequest.objects.filter(
                    Q(sender=user) | Q(receiver=user)
                )
        
        # Filter by status
        status_filter = self.request.query_params.get('status', '')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        return queryset.select_related(
            'sender', 'receiver', 'skill_offered', 'skill_requested'
        ).prefetch_related('reviews', 'calendar_event').order_by('-created_at')
    
    def perform_create(self, serializer):
        """Create swap request."""
        serializer.save(sender=self.request.user)


class SwapRequestDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete a swap request."""
    
    serializer_class = SwapRequestSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get swap requests for current user."""
        user = self.request.user
        return SwapRequest.objects.filter(
            Q(sender=user) | Q(receiver=user)
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_swap(request, pk):
    """Accept a swap request."""
    swap = get_object_or_404(SwapRequest, pk=pk, receiver=request.user, status='pending')
    swap.accept()
    serializer = SwapRequestSerializer(swap)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def decline_swap(request, pk):
    """Decline a swap request."""
    swap = get_object_or_404(SwapRequest, pk=pk, receiver=request.user, status='pending')
    swap.decline()
    serializer = SwapRequestSerializer(swap)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def schedule_swap(request, pk):
    """Schedule a swap."""
    swap = get_object_or_404(
        SwapRequest,
        pk=pk,
        status='accepted'
    )
    
    # Check user is participant
    if request.user not in [swap.sender, swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this swap.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    serializer = SwapScheduleSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    confirmed_date = serializer.validated_data['confirmed_date']
    meeting_link = serializer.validated_data.get('meeting_link', '')
    
    swap.schedule(confirmed_date, meeting_link)
    
    # Create calendar event
    from datetime import timedelta
    end_time = confirmed_date + timedelta(minutes=swap.duration_minutes)
    
    SwapCalendarEvent.objects.create(
        swap=swap,
        title=f"Skill Swap: {swap.skill_offered.name} ↔ {swap.skill_requested.name}",
        description=f"Swap between {swap.sender.full_name} and {swap.receiver.full_name}",
        start_time=confirmed_date,
        end_time=end_time,
        location=meeting_link or "To be determined"
    )
    
    response_serializer = SwapRequestSerializer(swap)
    return Response(response_serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def start_swap(request, pk):
    """Mark swap as in progress."""
    swap = get_object_or_404(
        SwapRequest,
        pk=pk,
        status='scheduled'
    )
    
    if request.user not in [swap.sender, swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this swap.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    swap.start()
    serializer = SwapRequestSerializer(swap)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def confirm_completion(request, pk):
    """Confirm swap completion."""
    swap = get_object_or_404(
        SwapRequest,
        pk=pk,
        status='in_progress'
    )
    
    if request.user not in [swap.sender, swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this swap.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    swap.confirm_completion(request.user)
    
    serializer = SwapRequestSerializer(swap)
    
    if swap.both_confirmed_completion:
        message = 'Swap completed! Credits have been transferred.'
    else:
        message = 'Completion confirmed. Waiting for the other participant.'
    
    return Response({
        'message': message,
        'swap': serializer.data
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_swap(request, pk):
    """Cancel a swap request."""
    swap = get_object_or_404(SwapRequest, pk=pk)
    
    if request.user not in [swap.sender, swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this swap.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    if swap.status in ['completed', 'cancelled']:
        return Response(
            {'error': f'Cannot cancel a {swap.status} swap.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    swap.cancel()
    serializer = SwapRequestSerializer(swap)
    return Response(serializer.data)


class ReviewListView(generics.ListCreateAPIView):
    """List and create reviews."""
    
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Return appropriate serializer."""
        if self.request.method == 'POST':
            return ReviewCreateSerializer
        return ReviewSerializer
    
    def get_queryset(self):
        """Get reviews."""
        user_id = self.request.query_params.get('user_id', '')
        skill_id = self.request.query_params.get('skill_id', '')
        
        queryset = Review.objects.filter(is_public=True)
        
        if user_id:
            queryset = queryset.filter(reviewee_id=user_id)
        
        if skill_id:
            queryset = queryset.filter(skill_reviewed_id=skill_id)
        
        return queryset.select_related('reviewer', 'reviewee', 'skill_reviewed')
    
    def perform_create(self, serializer):
        """Create review for a completed swap."""
        swap_id = self.request.data.get('swap_id')
        
        try:
            swap = SwapRequest.objects.get(
                id=swap_id,
                status='completed'
            )
        except SwapRequest.DoesNotExist:
            return Response(
                {'error': 'Swap not found or not completed.'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check user is participant
        if self.request.user not in [swap.sender, swap.receiver]:
            return Response(
                {'error': 'You are not a participant in this swap.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Determine reviewee and skill
        if self.request.user == swap.sender:
            reviewee = swap.receiver
            skill_reviewed = swap.skill_requested
        else:
            reviewee = swap.sender
            skill_reviewed = swap.skill_offered
        
        # Check if already reviewed
        if Review.objects.filter(swap=swap, reviewer=self.request.user).exists():
            return Response(
                {'error': 'You have already reviewed this swap.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer.save(
            swap=swap,
            reviewer=self.request.user,
            reviewee=reviewee,
            skill_reviewed=skill_reviewed
        )


class UserReviewsView(generics.ListAPIView):
    """Get reviews for a specific user."""
    
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get reviews for the specified user."""
        user_id = self.kwargs.get('user_id')
        return Review.objects.filter(
            reviewee_id=user_id,
            is_public=True
        ).select_related('reviewer', 'reviewee', 'skill_reviewed')


class UpcomingSwapsView(generics.ListAPIView):
    """List upcoming scheduled swaps."""
    
    serializer_class = SwapRequestSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get upcoming swaps for current user."""
        from django.utils import timezone
        user = self.request.user
        
        return SwapRequest.objects.filter(
            Q(sender=user) | Q(receiver=user),
            status='scheduled',
            confirmed_date__gte=timezone.now()
        ).order_by('confirmed_date')


class SwapHistoryView(generics.ListAPIView):
    """List completed swap history."""
    
    serializer_class = SwapRequestSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get completed swaps for current user."""
        user = self.request.user
        
        return SwapRequest.objects.filter(
            Q(sender=user) | Q(receiver=user),
            status='completed'
        ).order_by('-completed_at')


