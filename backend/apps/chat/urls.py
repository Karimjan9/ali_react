"""
URL configuration for Chat app.
"""
from django.urls import path
from .views import (
    ChatRoomListView, ChatRoomDetailView, MessageListView,
    mark_messages_as_read, get_or_create_chat_room
)

app_name = 'chat'

urlpatterns = [
    # Chat Rooms
    path('rooms/', ChatRoomListView.as_view(), name='room-list'),
    path('rooms/<int:pk>/', ChatRoomDetailView.as_view(), name='room-detail'),
    path('rooms/swap/<int:swap_id>/', get_or_create_chat_room, name='get-or-create-room'),
    
    # Messages
    path('rooms/<int:room_id>/messages/', MessageListView.as_view(), name='message-list'),
    path('rooms/<int:room_id>/mark-read/', mark_messages_as_read, name='mark-read'),
]


