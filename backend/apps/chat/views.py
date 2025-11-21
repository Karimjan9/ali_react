"""
Views for Chat app.
"""
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.shortcuts import get_object_or_404
from .models import ChatRoom, Message
from .serializers import (
    ChatRoomSerializer, MessageSerializer, MessageCreateSerializer
)


class ChatRoomListView(generics.ListAPIView):
    """List all chat rooms for current user."""
    
    serializer_class = ChatRoomSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get chat rooms where user is a participant."""
        user = self.request.user
        return ChatRoom.objects.filter(
            Q(swap__sender=user) | Q(swap__receiver=user),
            is_active=True
        ).select_related('swap').prefetch_related('messages')


class ChatRoomDetailView(generics.RetrieveAPIView):
    """Get details of a specific chat room."""
    
    serializer_class = ChatRoomSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Get chat rooms where user is a participant."""
        user = self.request.user
        return ChatRoom.objects.filter(
            Q(swap__sender=user) | Q(swap__receiver=user)
        )


class MessageListView(generics.ListCreateAPIView):
    """List and create messages in a chat room."""
    
    permission_classes = [IsAuthenticated]
    
    def get_serializer_class(self):
        """Return appropriate serializer."""
        if self.request.method == 'POST':
            return MessageCreateSerializer
        return MessageSerializer
    
    def get_queryset(self):
        """Get messages for a specific chat room."""
        room_id = self.kwargs.get('room_id')
        room = get_object_or_404(ChatRoom, id=room_id)
        
        # Check if user is participant
        user = self.request.user
        if user not in [room.swap.sender, room.swap.receiver]:
            return Message.objects.none()
        
        return Message.objects.filter(room=room).select_related('sender')
    
    def perform_create(self, serializer):
        """Create message in chat room."""
        room_id = self.kwargs.get('room_id')
        room = get_object_or_404(ChatRoom, id=room_id)
        
        # Check if user is participant
        user = self.request.user
        if user not in [room.swap.sender, room.swap.receiver]:
            return Response(
                {'error': 'You are not a participant in this chat.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        message = serializer.save(room=room, sender=user)
        
        # Update room timestamp
        room.save()
        
        return message


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_messages_as_read(request, room_id):
    """Mark all messages in a room as read."""
    room = get_object_or_404(ChatRoom, id=room_id)
    
    # Check if user is participant
    if request.user not in [room.swap.sender, room.swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this chat.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Mark unread messages as read
    unread_messages = Message.objects.filter(
        room=room,
        is_read=False
    ).exclude(sender=request.user)
    
    from django.utils import timezone
    count = unread_messages.update(is_read=True, read_at=timezone.now())
    
    return Response({'message': f'{count} messages marked as read.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_or_create_chat_room(request, swap_id):
    """Get or create chat room for a swap."""
    from apps.swaps.models import SwapRequest
    
    swap = get_object_or_404(SwapRequest, id=swap_id)
    
    # Check if user is participant
    if request.user not in [swap.sender, swap.receiver]:
        return Response(
            {'error': 'You are not a participant in this swap.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Get or create chat room
    chat_room, created = ChatRoom.objects.get_or_create(
        swap=swap,
        defaults={
            'name': f"{swap.sender.full_name} ↔ {swap.receiver.full_name}"
        }
    )
    
    serializer = ChatRoomSerializer(chat_room, context={'request': request})
    
    return Response({
        'chat_room': serializer.data,
        'created': created
    })


