"""
WebSocket consumers for real-time chat.
"""
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone


class ChatConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for chat rooms."""
    
    async def connect(self):
        """Handle WebSocket connection."""
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        
        # Check if user is authenticated
        self.user = self.scope['user']
        if not self.user.is_authenticated:
            await self.close()
            return
        
        # Check if user is participant in this chat room
        is_participant = await self.check_participant()
        if not is_participant:
            await self.close()
            return
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        # Send user join notification
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_join',
                'user_id': self.user.id,
                'user_name': self.user.full_name or self.user.email
            }
        )
    
    async def disconnect(self, close_code):
        """Handle WebSocket disconnection."""
        # Leave room group
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
            
            # Send user leave notification
            if hasattr(self, 'user') and self.user.is_authenticated:
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'user_leave',
                        'user_id': self.user.id,
                        'user_name': self.user.full_name or self.user.email
                    }
                )
    
    async def receive(self, text_data):
        """Receive message from WebSocket."""
        data = json.loads(text_data)
        message_type = data.get('type', 'text')
        content = data.get('content', '')
        metadata = data.get('metadata', {})
        
        # Save message to database
        message = await self.save_message(
            message_type=message_type,
            content=content,
            metadata=metadata
        )
        
        # Send message to room group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': {
                    'id': message.id,
                    'sender_id': self.user.id,
                    'sender_name': self.user.full_name or self.user.email,
                    'sender_avatar': self.user.avatar.url if self.user.avatar else None,
                    'message_type': message.message_type,
                    'content': message.content,
                    'metadata': message.metadata,
                    'created_at': message.created_at.isoformat(),
                }
            }
        )
    
    async def chat_message(self, event):
        """Receive message from room group."""
        await self.send(text_data=json.dumps({
            'type': 'message',
            'message': event['message']
        }))
    
    async def user_join(self, event):
        """Handle user join notification."""
        await self.send(text_data=json.dumps({
            'type': 'user_join',
            'user_id': event['user_id'],
            'user_name': event['user_name']
        }))
    
    async def user_leave(self, event):
        """Handle user leave notification."""
        await self.send(text_data=json.dumps({
            'type': 'user_leave',
            'user_id': event['user_id'],
            'user_name': event['user_name']
        }))
    
    async def typing_indicator(self, event):
        """Handle typing indicator."""
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_id': event['user_id'],
            'user_name': event['user_name'],
            'is_typing': event['is_typing']
        }))
    
    @database_sync_to_async
    def check_participant(self):
        """Check if user is participant in chat room."""
        from .models import ChatRoom
        try:
            room = ChatRoom.objects.get(id=self.room_id)
            return self.user in [room.swap.sender, room.swap.receiver]
        except ChatRoom.DoesNotExist:
            return False
    
    @database_sync_to_async
    def save_message(self, message_type, content, metadata):
        """Save message to database."""
        from .models import ChatRoom, Message
        
        room = ChatRoom.objects.get(id=self.room_id)
        message = Message.objects.create(
            room=room,
            sender=self.user,
            message_type=message_type,
            content=content,
            metadata=metadata
        )
        
        # Update room timestamp
        room.save()
        
        return message


