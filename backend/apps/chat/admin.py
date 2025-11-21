"""
Admin configuration for Chat app.
"""
from django.contrib import admin
from .models import ChatRoom, Message, FileAttachment


@admin.register(ChatRoom)
class ChatRoomAdmin(admin.ModelAdmin):
    """Admin interface for ChatRoom model."""
    
    list_display = ['id', 'name', 'swap', 'is_active', 'created_at', 'updated_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'swap__sender__email', 'swap__receiver__email']
    ordering = ['-updated_at']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    """Admin interface for Message model."""
    
    list_display = ['id', 'room', 'sender', 'message_type', 'is_read', 'created_at']
    list_filter = ['message_type', 'is_read', 'created_at']
    search_fields = ['content', 'sender__email', 'sender__full_name']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at', 'read_at']


@admin.register(FileAttachment)
class FileAttachmentAdmin(admin.ModelAdmin):
    """Admin interface for FileAttachment model."""
    
    list_display = ['id', 'file_name', 'file_type', 'file_size', 'message', 'created_at']
    list_filter = ['file_type', 'created_at']
    search_fields = ['file_name', 'message__content']
    ordering = ['-created_at']
    readonly_fields = ['created_at']


