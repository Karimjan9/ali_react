'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { Send, ArrowLeft, Video, Phone, MoreVertical, Smile, Paperclip, Image as ImageIcon, Mic, Check, CheckCheck, X, User, Users, Grid3x3, Sparkles, FileText, Download, Play, Pause, Edit2, Trash2, Save, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showCallTypeModal, setShowCallTypeModal] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  const [hoveredMessageId, setHoveredMessageId] = useState<number | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<number | null>(null);
  const [audioProgress, setAudioProgress] = useState<{ [key: number]: number }>({});
  const audioRefs = useRef<{ [key: number]: HTMLAudioElement }>({});
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);
  const [chatBackground, setChatBackground] = useState<{ type: 'color' | 'image' | 'emoji'; value: string }>({ type: 'color', value: '#E0F2FE' });
  const [isGroup, setIsGroup] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    fetchChatData();
    markChatAsRead();
    loadChatBackground();
    
    // Real-time updates disabled - use localStorage only for persistence
    // In production, use WebSocket instead of polling
    // const interval = setInterval(fetchMessages, 3000);
    // return () => clearInterval(interval);
  }, [router, userId]);

  const loadChatBackground = () => {
    // Load background settings from localStorage
    const allChats = localStorage.getItem('all_chats');
    if (allChats) {
      const chats = JSON.parse(allChats);
      const currentChat = chats.find((c: any) => 
        (c.id === parseInt(userId) || c.user?.id === parseInt(userId))
      );
      
      if (currentChat) {
        setIsGroup(currentChat.is_group || false);
        
        if (currentChat.background) {
          setChatBackground(currentChat.background);
        }
      }
    }
  };

  // Mark this specific chat as read
  const markChatAsRead = () => {
    console.log('[Chat] 📖 Marking chat as read for user:', userId);
    
    // Update unread count for this chat in localStorage
    const allChats = JSON.parse(localStorage.getItem('all_chats') || '[]');
    const updatedChats = allChats.map((chat: any) => 
      chat.user.id === parseInt(userId) ? { ...chat, unread_count: 0 } : chat
    );
    localStorage.setItem('all_chats', JSON.stringify(updatedChats));
    
    // Dispatch notification update event
    window.dispatchEvent(new Event('notificationsUpdated'));
    
    console.log('[Chat] ✅ Chat marked as read');
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  // Demo: Press 'T' to trigger typing indicator
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 't' || e.key === 'T') {
        if (e.target instanceof HTMLInputElement) return; // Ignore if typing in input
        
        setPartnerTyping(true);
        setTimeout(() => setPartnerTyping(false), 3000);
      }
    };
    
    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, []);

  const fetchChatData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      console.log('[Chat] Fetching partner info for user ID:', userId);
      
      // Check if this is a group chat first
      const allChats = localStorage.getItem('all_chats');
      let groupChat = null;
      
      if (allChats) {
        const chats = JSON.parse(allChats);
        groupChat = chats.find((c: any) => c.id === parseInt(userId) && c.is_group);
        
        if (groupChat) {
          console.log('[Chat] This is a group chat:', groupChat);
          setIsGroup(true);
          setPartner({
            id: groupChat.id,
            full_name: groupChat.group_name || groupChat.user.full_name,
            group_name: groupChat.group_name || groupChat.user.full_name,
            email: '',
            bio: groupChat.group_description || '',
            location: '',
            skill_credits: 0,
            is_group: true,
            group_members: groupChat.group_members,
            group_admin: groupChat.group_admin,
            avatar: groupChat.group_image || null,
            group_image: groupChat.group_image || null
          });
          
          // Fetch messages
          await fetchMessages();
          setLoading(false);
          return;
        }
      }
      
      // Fetch partner info (for individual chat)
      try {
        const userRes = await fetch(`http://127.0.0.1:8000/api/auth/users/${userId}/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (userRes.ok) {
          const userData = await userRes.json();
          console.log('[Chat] Partner data received:', userData);
          setPartner(userData);
        } else {
          console.warn('[Chat] Partner API failed, using fallback');
          // Use fallback partner data
          setPartner({
            id: userId,
            full_name: 'Chat Partner',
            email: 'partner@skillswap.com',
            bio: 'Swapskil foydalanuvchisi',
            location: '',
            skill_credits: 0
          });
        }
      } catch (err) {
        console.error('[Chat] Error fetching partner:', err);
        // Use fallback
        setPartner({
          id: userId,
          full_name: 'Chat Partner',
          email: 'partner@skillswap.com',
          bio: 'Swapskil foydalanuvchisi',
          location: '',
          skill_credits: 0
        });
      }

      // Fetch messages
      await fetchMessages();
    } catch (error) {
      console.error('[Chat] Failed to fetch chat data:', error);
    } finally {
      setLoading(false);
      console.log('[Chat] Loading complete!');
    }
  };

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('[Chat] Fetching messages...');
      
      // Try to get messages from localStorage first (for demo)
      const localMessages = localStorage.getItem(`chat_messages_${userId}`);
      if (localMessages) {
        const parsed = JSON.parse(localMessages);
        console.log('[Chat] ✅ Messages loaded from localStorage:', parsed.length);
        setMessages(parsed);
        return;
      }
      
      // Note: This endpoint needs to be created in backend
      const res = await fetch(`http://127.0.0.1:8000/api/chat/messages/?partner=${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        console.log('[Chat] Messages received from backend:', data.length || 0);
        const messagesList = data.results || data || [];
        setMessages(messagesList);
        // Save to localStorage
        localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(messagesList));
      } else {
        console.warn('[Chat] Chat API not available, starting with empty chat');
        // Start with empty messages, user can send first
        setMessages([]);
      }
    } catch (error) {
      console.error('[Chat] Failed to fetch messages:', error);
      console.warn('[Chat] Starting with empty chat');
      // Start with empty messages
      setMessages([]);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    const messageToSend = newMessage.trim(); // Save before clearing
    
    try {
      const token = localStorage.getItem('token');
      
      console.log('[Chat] 📤 Sending message:', messageToSend);
      
      // Optimistic update
      const tempMessage = {
        id: Date.now(),
        sender: user.id,
        content: messageToSend,
        timestamp: new Date().toISOString(),
        is_read: false
      };
      
      // Add to state and save to localStorage
      setMessages(prev => {
        const updated = [...prev, tempMessage];
        // Save to localStorage for persistence
        localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
        console.log('[Chat] 💾 Messages saved to localStorage:', updated.length);
        return updated;
      });
      
      setNewMessage(''); // Clear input immediately for better UX
      
      console.log('[Chat] ✅ Message added to UI:', messageToSend);

      // Send to backend (if endpoint exists)
      try {
        const response = await fetch('http://127.0.0.1:8000/api/chat/messages/', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            receiver: userId,
            content: messageToSend
          })
        });
        
        if (response.ok) {
          console.log('[Chat] ✅ Message sent to backend');
        } else {
          console.warn('[Chat] ⚠️ Backend not available, message saved locally');
        }
      } catch (err) {
        console.log('[Chat] ⚠️ Chat endpoint not available, using local messages only');
      }

      // Simulate partner typing response (demo)
      setTimeout(() => {
        setPartnerTyping(true);
        setTimeout(() => {
          setPartnerTyping(false);
        }, 2000);
      }, 1000);
    } catch (error) {
      console.error('[Chat] ❌ Failed to send message:', error);
      alert('❌ Xabar yuborishda xatolik');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Emoji picker
  const emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '💯', '✅', '🙏', '👏', '💪', '🎯'];
  
  const handleEmojiClick = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Image upload
  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        console.log('[Chat] 🖼️ Image selected:', file.name, file.size);

        // Create preview
        const reader = new FileReader();
        reader.onload = () => {
          const imageUrl = reader.result as string;
          
          // Create temp message with image
          const tempMessage = {
            id: Date.now(),
            sender: user.id,
            content: `[Rasm: ${file.name}]`,
            image: imageUrl,
            imageName: file.name,
            timestamp: new Date().toISOString(),
            is_read: false
          };

          setMessages(prev => {
            const updated = [...prev, tempMessage];
            localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
            return updated;
          });

          console.log('[Chat] ✅ Image message added');
        };
        reader.readAsDataURL(file);

        // In production, upload to server:
        // const formData = new FormData();
        // formData.append('image', file);
        // formData.append('receiver', userId);
        // await fetch('/api/chat/upload-image/', { method: 'POST', body: formData });

      } catch (error) {
        console.error('[Chat] ❌ Image upload error:', error);
        alert('❌ Rasm yuklashda xatolik');
      }
    };
    input.click();
  };

  // File upload
  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        console.log('[Chat] 📎 File selected:', file.name, file.size);

        // Read file as base64 for better download compatibility
        const reader = new FileReader();
        reader.onload = () => {
          const fileDataUrl = reader.result as string;
          const fileSizeKB = (file.size / 1024).toFixed(1);
          const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);
          const displaySize = file.size > 1024 * 1024 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`;

          // Create file message with base64 data URL for reliable download
          const tempMessage = {
            id: Date.now(),
            sender: user.id,
            content: `[Fayl: ${file.name}]`,
            file: fileDataUrl, // Use base64 instead of blob URL
            fileName: file.name,
            fileSize: displaySize,
            timestamp: new Date().toISOString(),
            is_read: false
          };

          setMessages(prev => {
            const updated = [...prev, tempMessage];
            localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
            return updated;
          });

          console.log('[Chat] ✅ File message added:', file.name, displaySize);
          console.log('[Chat] 💾 File stored as base64 for reliable download');
        };
        
        reader.readAsDataURL(file);
        console.log('[Chat] 📖 Reading file as base64...');

        // In production, upload to server:
        // const formData = new FormData();
        // formData.append('file', file);
        // formData.append('receiver', userId);
        // await fetch('/api/chat/upload-file/', { method: 'POST', body: formData });

      } catch (error) {
        console.error('[Chat] ❌ File upload error:', error);
        alert('❌ Fayl yuklashda xatolik');
      }
    };
    input.click();
  };

  // Voice recording
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  const handleVoiceRecord = async () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorder) {
        mediaRecorder.stop();
        setIsRecording(false);
        console.log('[Chat] 🎤 Recording stopped');
      }
    } else {
      // Start recording
      try {
        console.log('[Chat] 🎤 Requesting microphone access...');
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: Blob[] = [];

        recorder.ondataavailable = (e) => {
          chunks.push(e.data);
        };

        recorder.onstop = () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          const duration = Math.floor(chunks.length / 2); // Rough estimate

          console.log('[Chat] 🎤 Recording complete, size:', audioBlob.size);

          // Convert to base64 for reliable download
          const reader = new FileReader();
          reader.onloadend = () => {
            const audioDataUrl = reader.result as string;
            
            // Create voice message with base64 audio
            const tempMessage = {
              id: Date.now(),
              sender: user.id,
              content: `🎤 Ovozli xabar (${duration}s)`,
              audio: audioDataUrl, // Base64 data URL
              timestamp: new Date().toISOString(),
              is_read: false
            };

            setMessages(prev => {
              const updated = [...prev, tempMessage];
              localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
              return updated;
            });

            console.log('[Chat] ✅ Voice message added (base64)');
          };
          
          reader.readAsDataURL(audioBlob);
          console.log('[Chat] 📖 Converting audio to base64...');

          // Stop all tracks
          stream.getTracks().forEach(track => track.stop());

          // In production, upload to server:
          // const formData = new FormData();
          // formData.append('audio', audioBlob, 'voice.webm');
          // formData.append('receiver', userId);
          // await fetch('/api/chat/upload-audio/', { method: 'POST', body: formData });
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
        console.log('[Chat] ✅ Recording started');

      } catch (error: any) {
        console.error('[Chat] ❌ Microphone access error:', error);
        
        let errorMsg = 'Mikrofonga kirish imkonsiz!';
        if (error.name === 'NotAllowedError') {
          errorMsg = '⚠️ Mikrofon ruxsati rad etildi! Browser sozlamalarida ruxsat bering.';
        } else if (error.name === 'NotFoundError') {
          errorMsg = '❌ Mikrofon topilmadi!';
        }
        
        alert(errorMsg);
      }
    }
  };

  // Profile modal
  const handleProfileClick = () => {
    setShowProfileModal(true);
  };

  // Video call
  const handleVideoCall = () => {
    if (!partner) {
      alert('❌ Partner ma\'lumotlari yuklanmagan!');
      return;
    }
    
    // Show custom modal instead of confirm
    setShowCallTypeModal(true);
  };

  const handleCallTypeSelect = (participantCount: number) => {
    setShowCallTypeModal(false);
    
    // Open video call in new window
    const callWindow = window.open(
      `/call/${userId}?type=video&participants=${participantCount}`,
      '_blank',
      'width=1200,height=800,resizable=yes'
    );
    
    if (!callWindow) {
      alert('⚠️ Pop-up blocker faol! Iltimos, pop-up\'larga ruxsat bering.');
    }
  };

  // Audio call
  const handleAudioCall = () => {
    if (!partner) {
      alert('❌ Partner ma\'lumotlari yuklanmagan!');
      return;
    }
    
    // Open audio call in new window
    const callWindow = window.open(
      `/call/${userId}?type=audio`,
      '_blank',
      'width=400,height=600,resizable=yes'
    );
    
    if (!callWindow) {
      alert('⚠️ Pop-up blocker faol! Iltimos, pop-up\'larga ruxsat bering.');
    }
  };

  // Menu options
  const handleMenuClick = () => {
    setShowMenuModal(true);
  };

  // Edit message
  const handleEditMessage = (messageId: number, currentContent: string) => {
    setEditingMessageId(messageId);
    setEditingText(currentContent);
  };

  const handleSaveEdit = (messageId: number) => {
    if (!editingText.trim()) return;

    setMessages(prev => {
      const updated = prev.map(msg => 
        msg.id === messageId ? { ...msg, content: editingText.trim(), edited: true } : msg
      );
      localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
      return updated;
    });

    setEditingMessageId(null);
    setEditingText('');
    console.log('[Chat] ✅ Message edited:', messageId);
  };

  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditingText('');
  };

  // Delete message
  const handleDeleteMessage = (messageId: number) => {
    if (confirm('Xabarni o\'chirmoqchimisiz?')) {
      setMessages(prev => {
        const updated = prev.filter(msg => msg.id !== messageId);
        localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(updated));
        return updated;
      });
      console.log('[Chat] 🗑️ Message deleted:', messageId);
    }
  };

  // Audio player controls
  const handlePlayAudio = (messageId: number, audioUrl: string) => {
    const audio = audioRefs.current[messageId];
    
    if (!audio) {
      // Create new audio element
      const newAudio = new Audio(audioUrl);
      audioRefs.current[messageId] = newAudio;
      
      newAudio.addEventListener('timeupdate', () => {
        const progress = (newAudio.currentTime / newAudio.duration) * 100;
        setAudioProgress(prev => ({ ...prev, [messageId]: progress }));
      });
      
      newAudio.addEventListener('ended', () => {
        setPlayingAudioId(null);
        setAudioProgress(prev => ({ ...prev, [messageId]: 0 }));
      });
      
      newAudio.play();
      setPlayingAudioId(messageId);
    } else {
      if (playingAudioId === messageId) {
        // Pause
        audio.pause();
        setPlayingAudioId(null);
      } else {
        // Stop other audios
        Object.values(audioRefs.current).forEach(a => a.pause());
        // Play this one
        audio.play();
        setPlayingAudioId(messageId);
      }
    }
  };

  // Download file/image/audio - Enhanced with proper file saving
  const handleDownloadMedia = async (url: string, filename: string, type: 'image' | 'audio' | 'file') => {
    try {
      console.log(`[Chat] 📥 Starting download ${type}:`, filename);
      console.log(`[Chat] 🔗 URL type:`, url.startsWith('blob:') ? 'BLOB' : url.startsWith('data:') ? 'DATA' : 'REMOTE');

      // Method 1: Try native download first
      console.log('[Chat] 🎯 Method 1: Native download with <a> tag...');
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank'; // Fallback for some browsers
      link.rel = 'noopener noreferrer';
      
      // For better mobile support
      link.style.display = 'none';
      document.body.appendChild(link);
      
      // Trigger download with timeout for browser processing
      setTimeout(() => {
        link.click();
        console.log('[Chat] ✅ Download click triggered');
        
        // Cleanup after delay
        setTimeout(() => {
          try {
            document.body.removeChild(link);
            console.log('[Chat] 🧹 Link removed from DOM');
          } catch (e) {
            console.log('[Chat] ⚠️ Link already removed');
          }
        }, 200);
      }, 50);

      console.log('[Chat] 💾 Download initiated:', filename);
      console.log('[Chat] 📂 File should appear in Downloads folder!');
      
      // Show success notification
      const toast = document.createElement('div');
      toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 16px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 16px 20px;
        border-radius: 16px;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideIn 0.3s ease-out;
        max-width: 320px;
      `;
      
      toast.innerHTML = `
        <svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <div style="flex: 1; min-width: 0;">
          <p style="font-weight: 700; font-size: 14px; margin-bottom: 2px;">✅ Yuklab olindi!</p>
          <p style="font-size: 12px; opacity: 0.9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${filename}</p>
          <p style="font-size: 11px; opacity: 0.7; margin-top: 2px;">📂 Downloads papkada</p>
        </div>
      `;
      
      document.body.appendChild(toast);
      
      // Add animation CSS if not exists
      if (!document.getElementById('toast-animations')) {
        const style = document.createElement('style');
        style.id = 'toast-animations';
        style.textContent = `
          @keyframes slideIn {
            from { transform: translateX(400px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(400px); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }
      
      // Auto remove after 3.5 seconds
      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
          try {
            document.body.removeChild(toast);
          } catch (e) {
            console.log('[Chat] Toast already removed');
          }
        }, 300);
      }, 3500);
      
    } catch (error) {
      console.error('[Chat] ❌ Download error:', error);
      console.error('[Chat] 🔍 Details:', {
        url: url.substring(0, 50),
        filename,
        type
      });
      
      alert(`❌ Yuklab olishda xatolik!\n\nFayl: ${filename}\n\n💡 Maslahat:\n1. Browserni yangilang\n2. Downloads papkani ochib ko'ring\n3. Browser download sozlamalarini tekshiring`);
    }
  };

  const handleMenuAction = (action: string) => {
    console.log('[Chat] Menu action:', action);
    setShowMenuModal(false);
    
    switch(action) {
      case 'profile':
        setShowProfileModal(true);
        break;
      case 'media':
        alert('📁 Media, havolalar va fayllar\n\nBu yerda barcha media fayllar ko\'rinadi.\nProduction\'da to\'liq ishlatiladi!');
        break;
      case 'search':
        alert('🔍 Xabarlarni qidirish\n\nXabarlarni qidirish funksiyasi.\nProduction\'da to\'liq ishlatiladi!');
        break;
      case 'unblock':
        alert('🚫 Blockdan chiqarish\n\nFoydalanuvchini blockdan chiqarish.\nProduction\'da to\'liq ishlatiladi!');
        break;
      case 'report':
        alert('⚠️ Hisobot\n\nFoydalanuvchini shikoyat qilish.\nProduction\'da to\'liq ishlatiladi!');
        break;
      case 'clear':
        if (confirm('🗑️ Chatni tozalash?\n\nBarcha xabarlar o\'chiriladi. Davom etasizmi?')) {
          setMessages([]);
          localStorage.removeItem(`chat_messages_${userId}`);
          alert('✅ Chat tozalandi!');
        }
        break;
      case 'delete':
        if (confirm('❌ Chatni o\'chirish?\n\nBu chat butunlay o\'chiriladi. Davom etasizmi?')) {
          setMessages([]);
          localStorage.removeItem(`chat_messages_${userId}`);
          router.push('/dashboard');
        }
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-blue-600">Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-3">
        {/* Chat Container */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100" 
          style={{ height: 'calc(100vh - 130px)' }}
        >
          {/* Header - Ultra Compact & Beautiful */}
          <motion.div 
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 px-3 py-2.5 shadow-md"
          >
            {/* Subtle animated background */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 left-0 w-20 h-20 bg-white rounded-full blur-2xl animate-pulse"></div>
            </div>

            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className="p-1.5 bg-white/15 hover:bg-white/25 rounded-full transition-colors"
                >
                  <ArrowLeft size={16} className="text-white" strokeWidth={2.5} />
                </motion.button>
                
                <motion.button 
                  onClick={handleProfileClick}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                  title={isGroup ? "Guruh ma'lumotlari" : "Profil"}
                >
                  {isGroup ? (
                    (partner as any)?.group_image || (partner as any)?.avatar ? (
                      <img
                        src={(partner as any)?.group_image || (partner as any)?.avatar}
                        alt={partner?.full_name || 'Group'}
                        className="w-9 h-9 rounded-full border-2 border-white/50 shadow-lg cursor-pointer object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null
                  ) : null}
                  {isGroup && !((partner as any)?.group_image || (partner as any)?.avatar) && (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center border-2 border-white/50 shadow-lg cursor-pointer">
                      <Users className="text-white" size={18} strokeWidth={2.5} />
                    </div>
                  )}
                  {!isGroup && partner?.avatar ? (
                    <img
                      src={partner.avatar}
                      alt={partner.full_name}
                      className="w-9 h-9 rounded-full border-2 border-white/50 shadow-lg cursor-pointer"
                    />
                  ) : !isGroup ? (
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center border-2 border-white/50 shadow-lg cursor-pointer">
                      <span className="text-base font-bold text-white">
                        {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                      </span>
                    </div>
                  ) : null}
                  {/* Compact Online indicator */}
                  {!isGroup && (
                    <div className="absolute -bottom-0 -right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white shadow-sm">
                      <span className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-60"></span>
                    </div>
                  )}
                  {/* Group member count badge */}
                  {isGroup && (partner as any)?.group_members && (
                    <div className="absolute -bottom-0 -right-0 px-1 py-0.5 bg-blue-600 rounded-full border-2 border-white shadow-sm">
                      <span className="text-[8px] font-bold text-white">{(partner as any).group_members.length}</span>
                    </div>
                  )}
                </motion.button>
                
                <div className="text-left">
                  <h2 className="text-white font-semibold text-sm leading-tight flex items-center gap-1.5">
                    {isGroup && <Users size={12} className="text-white/80" />}
                    {isGroup ? ((partner as any)?.group_name || partner?.full_name || 'Guruh') : (partner?.full_name || 'User')}
                  </h2>
                  <p className="text-white/80 text-[11px] font-medium flex items-center gap-1">
                    {isGroup ? (
                      <>
                        <span className="w-1.5 h-1.5 bg-cyan-300 rounded-full"></span>
                        <span className="text-[10px]">{(partner as any)?.group_members?.length || 0} ta a&apos;zo</span>
                      </>
                    ) : partnerTyping ? (
                      <>
                        <span className="flex gap-0.5">
                          <motion.span 
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                            className="w-1 h-1 bg-yellow-300 rounded-full"
                          ></motion.span>
                          <motion.span 
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }}
                            className="w-1 h-1 bg-yellow-300 rounded-full"
                          ></motion.span>
                          <motion.span 
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
                            className="w-1 h-1 bg-yellow-300 rounded-full"
                          ></motion.span>
                        </span>
                        <span className="italic text-[10px]">yozmoqda...</span>
                      </>
                    ) : (
                      <>
                        <span className="w-1.5 h-1.5 bg-green-300 rounded-full"></span>
                        <span className="text-[10px]">Onlayn</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {isGroup && user?.id === (partner as any)?.group_admin && (
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => router.push(`/group/${userId}/settings`)}
                    className="p-2 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 rounded-full transition-all shadow-lg"
                    title="Guruh sozlamalari"
                  >
                    <Settings size={16} className="text-white" strokeWidth={2.5} />
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleVideoCall}
                  className="p-2 bg-white/15 hover:bg-white/25 rounded-full transition-colors"
                  title="Video qo'ng'iroq"
                >
                  <Video size={16} className="text-white" strokeWidth={2.5} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleAudioCall}
                  className="p-2 bg-white/15 hover:bg-white/25 rounded-full transition-colors"
                  title="Ovozli qo'ng'iroq"
                >
                  <Phone size={16} className="text-white" strokeWidth={2.5} />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleMenuClick}
                  className="p-2 bg-white/15 hover:bg-white/25 rounded-full transition-colors"
                  title="Qo'shimcha"
                >
                  <MoreVertical size={16} className="text-white" strokeWidth={2.5} />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Messages - Enhanced with gradient background */}
          <div 
            className="flex-1 overflow-y-auto px-4 py-3 space-y-2 bg-gradient-to-b from-gray-50/50 via-purple-50/30 to-pink-50/30 relative" 
            style={{ 
              height: 'calc(100% - 132px)',
              ...(chatBackground.type === 'color' && {
                backgroundColor: chatBackground.value,
                backgroundImage: 'none'
              }),
              ...(chatBackground.type === 'image' && chatBackground.value && {
                backgroundImage: `url(${chatBackground.value})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundColor: '#f0f9ff'
              }),
              ...(chatBackground.type === 'emoji' && {
                backgroundColor: '#f0f9ff',
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Ctext x='5' y='45' font-size='40' opacity='0.15'%3E${chatBackground.value}%3C/text%3E%3C/svg%3E")`,
                backgroundRepeat: 'repeat',
                backgroundSize: '60px 60px'
              })
            }}
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
                  className="text-center"
                >
                  <motion.div 
                    animate={{ 
                      rotate: [0, 5, -5, 0],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 3,
                      ease: "easeInOut"
                    }}
                    className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 rounded-3xl flex items-center justify-center shadow-2xl"
                  >
                    <span className="text-5xl">💬</span>
                  </motion.div>
                  <motion.h3 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-xl font-bold text-gray-700 mb-2"
                  >
                    Xabarlar yo'q
                  </motion.h3>
                  <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-sm text-gray-500"
                  >
                    Birinchi xabarni yuboring! 🚀
                  </motion.p>
                </motion.div>
              </div>
            ) : (
              <AnimatePresence>
                {messages.map((message, index) => {
                  const isOwn = message.sender === user?.id;
                  const showAvatar = index === 0 || messages[index - 1].sender !== message.sender;
                  const nextIsSameSender = index < messages.length - 1 && messages[index + 1].sender === message.sender;
                  
                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                        duration: 0.3
                      }}
                      className={`flex gap-2 ${isOwn ? 'justify-end' : 'justify-start'} ${!nextIsSameSender ? 'mb-3' : 'mb-1'}`}
                    >
                      {/* Avatar - Compact */}
                      {!isOwn && showAvatar && (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold shadow-md flex-shrink-0 mt-auto">
                          {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      {!isOwn && !showAvatar && <div className="w-6" />}
                      
                      <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}>
                        <div 
                          className="relative group"
                          onMouseEnter={() => setHoveredMessageId(message.id)}
                          onMouseLeave={() => setHoveredMessageId(null)}
                        >
                          <motion.div
                            whileHover={{ scale: 1.01 }}
                            className={`rounded-xl px-3 py-2 text-sm ${
                              isOwn
                                ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-md rounded-br-sm'
                                : 'bg-white text-gray-800 border border-gray-200 shadow-sm rounded-bl-sm'
                            }`}
                          >
                          {/* Image message - Enhanced */}
                          {(message as any).image && (
                            <div className="relative group mb-2">
                              <motion.img 
                                whileHover={{ scale: 1.03 }}
                                src={(message as any).image} 
                                alt="Shared image"
                                className="w-full max-w-sm h-auto rounded-xl cursor-pointer shadow-lg"
                                onClick={() => window.open((message as any).image, '_blank')}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-xl flex items-end justify-center pb-3 gap-2">
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    window.open((message as any).image, '_blank');
                                  }}
                                  className="px-3 py-1.5 bg-white/95 backdrop-blur-sm text-gray-800 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-2xl"
                                >
                                  <ImageIcon size={14} strokeWidth={2.5} />
                                  Ochish
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownloadMedia((message as any).image, `image_${message.id}.jpg`, 'image');
                                  }}
                                  className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-2xl hover:from-blue-600 hover:to-purple-700 transition-all"
                                >
                                  <Download size={14} strokeWidth={2.5} />
                                  Yuklab olish
                                </motion.button>
                              </div>
                            </div>
                          )}
                          
                          {/* Audio message - Custom Player */}
                          {(message as any).audio && (
                            <div className={`relative overflow-hidden rounded-xl ${isOwn ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm' : 'bg-gradient-to-br from-purple-100 via-pink-50 to-purple-50 border border-purple-200/50'} min-w-[280px]`}>
                              <div className="flex items-center gap-3 p-3">
                                {/* Large Play/Pause Button */}
                                <motion.button
                                  whileHover={{ scale: 1.15 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handlePlayAudio(message.id, (message as any).audio)}
                                  className={`relative p-3 rounded-full ${
                                    playingAudioId === message.id
                                      ? isOwn ? 'bg-white/30' : 'bg-gradient-to-br from-purple-600 to-pink-600'
                                      : isOwn ? 'bg-white/25' : 'bg-gradient-to-br from-purple-500 to-pink-500'
                                  } shadow-lg transition-all`}
                                >
                                  {playingAudioId === message.id ? (
                                    <Pause className="text-white" size={20} strokeWidth={2.5} />
                                  ) : (
                                    <Play className="text-white" size={20} strokeWidth={2.5} fill="white" />
                                  )}
                                  
                                  {/* Pulse ring when playing */}
                                  {playingAudioId === message.id && (
                                    <motion.div 
                                      animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                                      transition={{ repeat: Infinity, duration: 1.5 }}
                                      className={`absolute inset-0 rounded-full ${isOwn ? 'bg-white/30' : 'bg-purple-400/40'}`}
                                    ></motion.div>
                                  )}
                                </motion.button>

                                {/* Progress Bar & Time */}
                                <div className="flex-1 min-w-0">
                                  {/* Waveform/Progress Bar */}
                                  <div className={`h-1.5 rounded-full mb-1.5 ${isOwn ? 'bg-white/20' : 'bg-purple-200'} overflow-hidden`}>
                                    <motion.div 
                                      className={`h-full rounded-full ${isOwn ? 'bg-white/60' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`}
                                      style={{ width: `${audioProgress[message.id] || 0}%` }}
                                      initial={{ width: 0 }}
                                      animate={{ width: `${audioProgress[message.id] || 0}%` }}
                                    />
                                  </div>
                                  
                                  {/* Time display */}
                                  <div className="flex items-center justify-between">
                                    <p className={`text-[10px] font-semibold ${isOwn ? 'text-white/80' : 'text-purple-700'}`}>
                                      🎤 Ovozli xabar
                                    </p>
                                    <p className={`text-[10px] font-bold ${isOwn ? 'text-white/70' : 'text-purple-600'}`}>
                                      0:15
                                    </p>
                                  </div>
                                </div>

                                {/* Download button */}
                                <motion.button
                                  whileHover={{ scale: 1.2, rotate: -10 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDownloadMedia((message as any).audio, `audio_${message.id}.webm`, 'audio');
                                  }}
                                  className={`p-2 rounded-full ${isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-purple-200 hover:bg-purple-300'} transition-colors shadow-md`}
                                  title="Yuklab olish"
                                >
                                  <Download className={isOwn ? 'text-white' : 'text-purple-700'} size={14} strokeWidth={2.5} />
                                </motion.button>
                              </div>

                              {/* Animated wave lines */}
                              <div className={`absolute bottom-0 left-0 right-0 h-6 opacity-10 ${isOwn ? 'opacity-20' : ''} pointer-events-none`}>
                                <svg className="w-full h-full" viewBox="0 0 100 20" preserveAspectRatio="none">
                                  <motion.path
                                    d="M0 10 Q 5 5, 10 10 T 20 10 T 30 10 T 40 10 T 50 10 T 60 10 T 70 10 T 80 10 T 90 10 T 100 10"
                                    fill="none"
                                    stroke={isOwn ? 'white' : '#a855f7'}
                                    strokeWidth="2"
                                    animate={playingAudioId === message.id ? {
                                      d: [
                                        "M0 10 Q 5 5, 10 10 T 20 10 T 30 10 T 40 10 T 50 10 T 60 10 T 70 10 T 80 10 T 90 10 T 100 10",
                                        "M0 10 Q 5 15, 10 10 T 20 10 T 30 10 T 40 10 T 50 10 T 60 10 T 70 10 T 80 10 T 90 10 T 100 10"
                                      ]
                                    } : {}}
                                    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                  />
                                </svg>
                              </div>
                            </div>
                          )}
                          
                          {/* File message - Enhanced with Preview & Download */}
                          {(message as any).file && (
                            <motion.div
                              whileHover={{ scale: 1.02 }}
                              className={`mb-2 rounded-xl overflow-hidden ${isOwn ? 'bg-white/10' : 'bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200/50'}`}
                            >
                              <div className="p-3">
                                <div className="flex items-center gap-3">
                                  <motion.div 
                                    whileHover={{ rotate: 10 }}
                                    className={`p-2.5 rounded-xl ${isOwn ? 'bg-white/20' : 'bg-gradient-to-br from-blue-500 to-cyan-500'} shadow-md`}
                                  >
                                    <FileText className="text-white" size={20} strokeWidth={2.5} />
                                  </motion.div>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-bold truncate ${isOwn ? 'text-white' : 'text-gray-800'}`}>
                                      {(message as any).fileName || 'Fayl.pdf'}
                                    </p>
                                    <p className={`text-[11px] ${isOwn ? 'text-white/70' : 'text-gray-600'}`}>
                                      {(message as any).fileSize || '1.2 MB'}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {/* Preview button - Opens in new tab */}
                                    <motion.button
                                      whileHover={{ scale: 1.15 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={() => {
                                        console.log('[Chat] 👁️ Opening file preview:', (message as any).fileName);
                                        window.open((message as any).file, '_blank');
                                      }}
                                      className={`p-2 rounded-full ${isOwn ? 'bg-white/25 hover:bg-white/35' : 'bg-gradient-to-br from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'} transition-all shadow-lg`}
                                      title="Ko'rish"
                                    >
                                      <ImageIcon className="text-white" size={16} strokeWidth={2.5} />
                                    </motion.button>
                                    {/* Download button */}
                                    <motion.button
                                      whileHover={{ scale: 1.15, rotate: -10 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDownloadMedia((message as any).file, (message as any).fileName || 'file.pdf', 'file');
                                      }}
                                      className={`p-2 rounded-full ${isOwn ? 'bg-white/25 hover:bg-white/35' : 'bg-gradient-to-br from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'} transition-all shadow-lg`}
                                      title="Yuklab olish"
                                    >
                                      <Download className="text-white" size={16} strokeWidth={2.5} />
                                    </motion.button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                          
                          {/* Text content - Editable */}
                          {message.content && 
                           !message.content.includes('[Rasm:') && 
                           !message.content.includes('🎤 Ovozli xabar') && 
                           !message.content.includes('[Fayl:') && (
                            <>
                              {editingMessageId === message.id ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={editingText}
                                    onChange={(e) => setEditingText(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveEdit(message.id);
                                      if (e.key === 'Escape') handleCancelEdit();
                                    }}
                                    className={`flex-1 px-2 py-1 rounded-lg text-[13px] ${isOwn ? 'bg-white/20 text-white placeholder-white/60' : 'bg-gray-100 text-gray-800'} border-0 focus:outline-none focus:ring-1 focus:ring-purple-400`}
                                    autoFocus
                                  />
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => handleSaveEdit(message.id)}
                                    className={`p-1 rounded-md ${isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-green-100 hover:bg-green-200'}`}
                                  >
                                    <Save size={12} className={isOwn ? 'text-white' : 'text-green-600'} strokeWidth={2.5} />
                                  </motion.button>
                                  <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleCancelEdit}
                                    className={`p-1 rounded-md ${isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-gray-100 hover:bg-gray-200'}`}
                                  >
                                    <X size={12} className={isOwn ? 'text-white' : 'text-gray-600'} strokeWidth={2.5} />
                                  </motion.button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <p className="text-[13px] leading-snug break-words flex-1">
                                    {message.content}
                                    {(message as any).edited && (
                                      <span className={`ml-1 text-[10px] italic ${isOwn ? 'text-white/60' : 'text-gray-400'}`}>
                                        (tahrirlangan)
                                      </span>
                                    )}
                                  </p>
                                </div>
                              )}
                            </>
                          )}
                        </motion.div>

                        {/* Quick Actions - Pushes content down */}
                        <AnimatePresence>
                          {isOwn && hoveredMessageId === message.id && !editingMessageId && (
                            <motion.div
                              initial={{ opacity: 0, height: 0, marginTop: 0 }}
                              animate={{ opacity: 1, height: 'auto', marginTop: 6 }}
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              transition={{ type: "spring", stiffness: 400, damping: 30 }}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center justify-end gap-2">
                                {!(message as any).image && !(message as any).audio && !(message as any).file && (
                                  <motion.button
                                    initial={{ scale: 0.8, x: 20 }}
                                    animate={{ scale: 1, x: 0 }}
                                    whileHover={{ scale: 1.1, y: -3 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleEditMessage(message.id, message.content)}
                                    className="px-3 py-2 bg-gradient-to-br from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-1.5"
                                    title="Tahrirlash"
                                  >
                                    <Edit2 size={16} strokeWidth={2.5} />
                                    <span className="text-xs font-bold">Tahrirlash</span>
                                  </motion.button>
                                )}
                                <motion.button
                                  initial={{ scale: 0.8, x: 20 }}
                                  animate={{ scale: 1, x: 0 }}
                                  transition={{ delay: 0.05 }}
                                  whileHover={{ scale: 1.1, y: -3 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleDeleteMessage(message.id)}
                                  className="px-3 py-2 bg-gradient-to-br from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-1.5"
                                  title="O'chirish"
                                >
                                  <Trash2 size={16} strokeWidth={2.5} />
                                  <span className="text-xs font-bold">O&apos;chirish</span>
                                </motion.button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        {(!nextIsSameSender || index === messages.length - 1) && (
                          <div className={`flex items-center gap-1 mt-0.5 px-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                            <p className="text-[10px] text-gray-400 font-medium">
                              {new Date(message.timestamp).toLocaleTimeString('uz-UZ', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                            {isOwn && (
                              <div className="text-blue-400">
                                {message.is_read ? (
                                  <CheckCheck size={10} strokeWidth={2.5} />
                                ) : (
                                  <Check size={10} strokeWidth={2.5} />
                                )}
                              </div>
                            )}
                          </div>
                        )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
            
            {/* Typing Indicator - Compact */}
            <AnimatePresence>
              {partnerTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="flex gap-2 justify-start"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white text-[10px] font-bold shadow-md flex-shrink-0">
                    {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl rounded-bl-sm px-3 py-1.5 shadow-sm">
                    <div className="flex items-center gap-1">
                      <motion.div 
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                        className="w-1.5 h-1.5 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full"
                      ></motion.div>
                      <motion.div 
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }}
                        className="w-1.5 h-1.5 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full"
                      ></motion.div>
                      <motion.div 
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }}
                        className="w-1.5 h-1.5 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full"
                      ></motion.div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input - Compact & Clean */}
          <div className="border-t border-gray-200 px-3 py-2.5 bg-white">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              {/* Attachment buttons - compact */}
              <div className="flex items-center gap-1 relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`p-1.5 rounded-full transition-all ${showEmojiPicker ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'}`}
                  title="Emoji"
                >
                  <Smile size={18} strokeWidth={2} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleImageUpload}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
                  title="Rasm yuklash"
                >
                  <ImageIcon size={18} strokeWidth={2} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleFileUpload}
                  className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-all"
                  title="Fayl biriktirish"
                >
                  <Paperclip size={18} strokeWidth={2} />
                </motion.button>
                
                {/* Emoji Picker - Enhanced */}
                <AnimatePresence>
                  {showEmojiPicker && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="absolute bottom-full left-0 mb-2 bg-white border border-gray-100 rounded-2xl shadow-2xl p-4 grid grid-cols-6 gap-2 z-50"
                    >
                      {emojis.map((emoji, index) => (
                        <motion.button
                          key={emoji}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.02 }}
                          whileHover={{ scale: 1.3, rotate: 10 }}
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          onClick={() => handleEmojiClick(emoji)}
                          className="text-2xl hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 rounded-xl p-2 transition-all"
                        >
                          {emoji}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {/* Message input - compact */}
              <div className="flex-1">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && newMessage.trim()) {
                      e.preventDefault();
                      handleSendMessage(e as any);
                    }
                  }}
                  placeholder="Xabar yozing..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-full focus:ring-1 focus:ring-purple-400 focus:border-purple-400 focus:bg-white transition-all text-sm text-gray-800 placeholder-gray-400"
                  autoFocus
                />
              </div>
              
              {/* Send/Voice button - compact */}
              {newMessage.trim() ? (
                <motion.button
                  type="submit"
                  disabled={sending}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:shadow-lg disabled:opacity-50"
                  title="Yuborish"
                >
                  {sending ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                      <Sparkles size={18} strokeWidth={2.5} />
                    </motion.div>
                  ) : (
                    <Send size={18} strokeWidth={2.5} />
                  )}
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  onClick={handleVoiceRecord}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-2.5 rounded-full ${
                    isRecording 
                      ? 'bg-gradient-to-r from-red-500 to-pink-600 animate-pulse' 
                      : 'bg-gradient-to-r from-purple-500 to-pink-500'
                  } text-white hover:shadow-lg`}
                  title={isRecording ? "Yozish to'xtatilmoqda..." : "Ovozli xabar"}
                >
                  <Mic size={18} strokeWidth={2.5} />
                </motion.button>
              )}
            </form>
          </div>
        </motion.div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowProfileModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-center relative">
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition"
              >
                <X size={24} />
              </button>
              
              {(isGroup ? ((partner as any)?.group_image || (partner as any)?.avatar) : partner?.avatar) ? (
                <img
                  src={isGroup ? ((partner as any)?.group_image || (partner as any)?.avatar) : partner.avatar}
                  alt={partner?.full_name || 'Group'}
                  className="w-24 h-24 rounded-full border-4 border-white/50 shadow-xl mx-auto mb-4 object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
              ) : null}
              {!((isGroup ? ((partner as any)?.group_image || (partner as any)?.avatar) : partner?.avatar)) && (
                isGroup ? (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center border-4 border-white/50 shadow-xl mx-auto mb-4">
                    <Users className="text-white" size={48} strokeWidth={2.5} />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-pink-500 flex items-center justify-center border-4 border-white/50 shadow-xl mx-auto mb-4">
                    <span className="text-4xl font-bold text-white">
                      {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                )
              )}
              
              <h2 className="text-2xl font-bold text-white mb-1">
                {isGroup ? ((partner as any)?.group_name || partner?.full_name || 'Guruh') : (partner?.full_name || 'User')}
              </h2>
              <p className="text-white/90 text-sm">{partner?.email}</p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <span className="w-2 h-2 bg-green-300 rounded-full"></span>
                <span className="text-white/90 text-sm">Onlayn</span>
              </div>
            </div>

            {/* Profile Info */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-2">Bio</h3>
                <p className="text-gray-800">{partner?.bio || 'Bio mavjud emas'}</p>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-2">Location</h3>
                <p className="text-gray-800">{partner?.location || 'Joylashuv ko\'rsatilmagan'}</p>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-2">Ko'nikmalar</h3>
                <p className="text-gray-800">{partner?.skill_credits || 0} credits</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <button
                  onClick={() => router.push(`/profile/${userId}`)}
                  className="py-2.5 px-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg transition"
                >
                  To'liq Profil
                </button>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="py-2.5 px-4 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
                >
                  Yopish
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Menu Modal */}
      {showMenuModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowMenuModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-center relative">
              <button
                onClick={() => setShowMenuModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition"
              >
                <X size={24} />
              </button>
              
              <h2 className="text-2xl font-bold text-white">Menu</h2>
              <p className="text-white/80 text-sm mt-1">Chat sozlamalari</p>
            </div>

            {/* Menu Items */}
            <div className="p-4 space-y-2">
              <button
                onClick={() => handleMenuAction('profile')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:scale-110 transition">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Foydalanuvchi profili</p>
                  <p className="text-xs text-gray-500">Profil ma'lumotlarini ko'rish</p>
                </div>
              </button>

              <button
                onClick={() => handleMenuAction('media')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center group-hover:scale-110 transition">
                  <ImageIcon className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Media, havolalar va fayllar</p>
                  <p className="text-xs text-gray-500">Barcha media fayllar</p>
                </div>
              </button>

              <button
                onClick={() => handleMenuAction('search')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-yellow-50 hover:to-orange-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center group-hover:scale-110 transition">
                  <Send className="w-5 h-5 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Xabarlarni qidirish</p>
                  <p className="text-xs text-gray-500">Chat ichida qidirish</p>
                </div>
              </button>

              <button
                onClick={() => handleMenuAction('unblock')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center group-hover:scale-110 transition">
                  <Phone className="w-5 h-5 text-cyan-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Blockdan chiqarish</p>
                  <p className="text-xs text-gray-500">Foydalanuvchini unblock qilish</p>
                </div>
              </button>

              <button
                onClick={() => handleMenuAction('report')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center group-hover:scale-110 transition">
                  <MoreVertical className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">Hisobotlar</p>
                  <p className="text-xs text-gray-500">Foydalanuvchini shikoyat qilish</p>
                </div>
              </button>

              <div className="border-t border-gray-200 my-2"></div>

              <button
                onClick={() => handleMenuAction('clear')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-orange-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center group-hover:scale-110 transition">
                  <ArrowLeft className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-orange-700">Chatni tozalash</p>
                  <p className="text-xs text-orange-500">Barcha xabarlarni o'chirish</p>
                </div>
              </button>

              <button
                onClick={() => handleMenuAction('delete')}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-red-50 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center group-hover:scale-110 transition">
                  <X className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-red-700">Chatni o'chirish</p>
                  <p className="text-xs text-red-500">Chat butunlay o'chiriladi</p>
                </div>
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Call Type Selection Modal */}
      {showCallTypeModal && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowCallTypeModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-8 text-center relative">
              <button
                onClick={() => setShowCallTypeModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition"
              >
                <X size={24} />
              </button>
              
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <Video className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-2">Video Qo'ng'iroq</h2>
              <p className="text-white/90 text-sm">Qo'ng'iroq turini tanlang</p>
            </div>

            {/* Options */}
            <div className="p-6 space-y-3">
              {/* 1-on-1 Call */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCallTypeSelect(2)}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <User className="w-7 h-7" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                      Shaxsiy Qo'ng'iroq
                      <span className="text-xs font-normal px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full">1-on-1</span>
                    </h3>
                    <p className="text-xs text-gray-600 mb-1.5">
                      Faqat siz va {partner?.full_name || 'partner'} birgalikda
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Video size={12} />
                        <span>Full screen</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Mic size={12} />
                        <span>HD audio</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-blue-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </motion.button>

              {/* Small Group Call */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCallTypeSelect(4)}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Users className="w-7 h-7" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                      Kichik Guruh
                      <span className="text-xs font-normal px-2 py-0.5 bg-green-100 text-green-600 rounded-full">4 kishigacha</span>
                    </h3>
                    <p className="text-xs text-gray-600 mb-1.5">
                      Kichik jamoa uchun video konferensiya
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Grid3x3 size={12} />
                        <span>2x2 Grid</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Users size={12} />
                        <span>Zoom-style</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-green-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </motion.button>

              {/* Large Group Call */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCallTypeSelect(9)}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Users className="w-7 h-7" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                      Katta Guruh
                      <span className="text-xs font-normal px-2 py-0.5 bg-orange-100 text-orange-600 rounded-full">9 kishigacha</span>
                    </h3>
                    <p className="text-xs text-gray-600 mb-1.5">
                      Katta jamoa uchun 3x3 grid video konferensiya
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Grid3x3 size={12} />
                        <span>3x3 Grid</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Users size={12} />
                        <span>Meet-style</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-orange-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </motion.button>

              {/* Cancel button */}
              <button
                onClick={() => setShowCallTypeModal(false)}
                className="w-full mt-2 px-6 py-3 text-gray-600 hover:text-gray-800 font-semibold transition"
              >
                Bekor qilish
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

