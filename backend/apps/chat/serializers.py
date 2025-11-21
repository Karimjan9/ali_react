"""
Serializers for Chat app.
"""
from rest_framework import serializers
from .models import ChatRoom, Message, FileAttachment
from apps.users.serializers import UserSerializer


class FileAttachmentSerializer(serializers.ModelSerializer):
    """Serializer for file attachments."""
    
    class Meta:
        model = FileAttachment
        fields = ['id', 'file', 'file_name', 'file_size', 'file_type', 'created_at']
        read_only_fields = ['id', 'created_at']


class MessageSerializer(serializers.ModelSerializer):
    """Serializer for messages."""
    
    sender = UserSerializer(read_only=True)
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    attachments = FileAttachmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Message
        fields = [
            'id', 'room', 'sender', 'sender_name', 'message_type', 'content',
            'file_url', 'file_name', 'is_read', 'read_at', 'metadata',
            'attachments', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'sender', 'is_read', 'read_at', 'created_at', 'updated_at']


class MessageCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating messages."""
    
    class Meta:
        model = Message
        fields = ['message_type', 'content', 'file_url', 'file_name', 'metadata']


class ChatRoomSerializer(serializers.ModelSerializer):
    """Serializer for chat rooms."""
    
    swap_details = serializers.SerializerMethodField()
    participants = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = [
            'id', 'swap', 'swap_details', 'name', 'participants',
            'last_message', 'unread_count', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_swap_details(self, obj):
        """Get basic swap details."""
        return {
            'id': obj.swap.id,
            'status': obj.swap.status,
            'skill_offered': obj.swap.skill_offered.name,
            'skill_requested': obj.swap.skill_requested.name,
        }
    
    def get_participants(self, obj):
        """Get participant details."""
        return [
            {
                'id': user.id,
                'name': user.full_name,
                'email': user.email,
                'avatar': user.avatar.url if user.avatar else None
            }
            for user in obj.participants
        ]
    
    def get_last_message(self, obj):
        """Get last message in room."""
        last_message = obj.messages.last()
        if last_message:
            return {
                'content': last_message.content[:100],
                'sender': last_message.sender.full_name,
                'created_at': last_message.created_at
            }
        return None
    
    def get_unread_count(self, obj):
        """Get unread message count for current user."""
        request = self.context.get('request')
        if request and request.user:
            return obj.messages.filter(
                is_read=False
            ).exclude(sender=request.user).count()
        return 0


