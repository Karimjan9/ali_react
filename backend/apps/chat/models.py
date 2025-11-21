"""
Chat models for SkillSwap platform.
"""
from django.db import models
from apps.users.models import User
from apps.swaps.models import SwapRequest


class ChatRoom(models.Model):
    """Chat room for a swap."""
    
    swap = models.OneToOneField(
        SwapRequest,
        on_delete=models.CASCADE,
        related_name='chat_room'
    )
    name = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'chat_rooms'
        verbose_name = 'Chat Room'
        verbose_name_plural = 'Chat Rooms'
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"Chat: {self.name}"
    
    @property
    def participants(self):
        """Get list of participants."""
        return [self.swap.sender, self.swap.receiver]


class Message(models.Model):
    """Message in a chat room."""
    
    MESSAGE_TYPES = [
        ('text', 'Text'),
        ('file', 'File'),
        ('image', 'Image'),
        ('code', 'Code Snippet'),
        ('system', 'System Message'),
    ]
    
    room = models.ForeignKey(
        ChatRoom,
        on_delete=models.CASCADE,
        related_name='messages'
    )
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_messages'
    )
    message_type = models.CharField(
        max_length=20,
        choices=MESSAGE_TYPES,
        default='text'
    )
    content = models.TextField()
    file_url = models.URLField(blank=True)
    file_name = models.CharField(max_length=255, blank=True)
    
    # Read status
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    
    # Metadata
    metadata = models.JSONField(default=dict, blank=True)  # For code language, file size, etc.
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'messages'
        verbose_name = 'Message'
        verbose_name_plural = 'Messages'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['room', 'created_at']),
            models.Index(fields=['sender']),
        ]
    
    def __str__(self):
        return f"{self.sender.full_name}: {self.content[:50]}"
    
    def mark_as_read(self):
        """Mark message as read."""
        if not self.is_read:
            from django.utils import timezone
            self.is_read = True
            self.read_at = timezone.now()
            self.save()


class FileAttachment(models.Model):
    """File attachments for messages."""
    
    message = models.ForeignKey(
        Message,
        on_delete=models.CASCADE,
        related_name='attachments'
    )
    file = models.FileField(upload_to='chat_files/')
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()  # Size in bytes
    file_type = models.CharField(max_length=100)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'file_attachments'
        verbose_name = 'File Attachment'
        verbose_name_plural = 'File Attachments'
        ordering = ['created_at']
    
    def __str__(self):
        return self.file_name


