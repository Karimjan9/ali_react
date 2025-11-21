'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { MessageCircle, Search, Video, Phone, MoreVertical, Check, CheckCheck, X, Pin, Archive, Trash2, Users, Plus, UserPlus, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Chat {
  id: number;
  user: {
    id: number;
    full_name: string;
    avatar?: string;
    is_online: boolean;
  };
  last_message: {
    content: string;
    timestamp: string;
    is_read: boolean;
    sender_id: number;
  };
  unread_count: number;
  is_pinned?: boolean;
  is_group?: boolean;
  group_name?: string;
  group_image?: string;
  group_members?: number[];
  group_admin?: number;
}

export default function ChatsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [filteredChats, setFilteredChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    // Load chats from localStorage or fetch from backend
    loadChats();

    // Load available users for group creation
    loadAvailableUsers();

    // Mark all chats as read (clear notification badge)
    markChatsAsRead();
  }, []);

  const loadChatsFromAcceptedSwaps = async () => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const currentUser = userStr ? JSON.parse(userStr) : null;
      
      if (!token || !currentUser) return;
      
      // Fetch accepted swap requests
      const response = await fetch('http://127.0.0.1:8000/api/swaps/?status=accepted', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const acceptedSwaps = Array.isArray(data) ? data : (data.results || []);
        
        // Get existing chats
        const existingChats = JSON.parse(localStorage.getItem('all_chats') || '[]');
        const existingChatIds = new Set(existingChats.map((chat: Chat) => chat.user.id));
        
        // Create chats from accepted swaps
        const newChats: Chat[] = [];
        
        for (const swap of acceptedSwaps) {
          // Determine partner user
          const partnerId = swap.sender === currentUser.id 
            ? swap.receiver 
            : swap.sender;
          
          const partnerDetails = swap.sender === currentUser.id
            ? swap.receiver_details || swap.teacher_details
            : swap.sender_details || swap.learner_details;
          
          // Skip if chat already exists
          if (partnerId && !existingChatIds.has(partnerId) && partnerDetails) {
            const newChat: Chat = {
              id: partnerId,
              user: {
                id: partnerId,
                full_name: partnerDetails.full_name || partnerDetails.name || 'Foydalanuvchi',
                avatar: partnerDetails.avatar || '',
                is_online: false
              },
              last_message: {
                content: 'Ariza qabul qilindi. Chatni boshlaymizmi?',
                timestamp: swap.updated_at || swap.created_at || new Date().toISOString(),
                is_read: false,
                sender_id: currentUser.id
              },
              unread_count: 0,
              is_pinned: false,
              is_group: false
            };
            
            newChats.push(newChat);
            existingChatIds.add(partnerId);
          }
        }
        
        // Add new chats to existing chats
        if (newChats.length > 0) {
          const updatedChats = [...newChats, ...existingChats];
          localStorage.setItem('all_chats', JSON.stringify(updatedChats));
          console.log('[Chats] ✅ Created', newChats.length, 'chats from accepted swaps');
        }
      }
    } catch (error) {
      console.error('[Chats] Failed to load chats from accepted swaps:', error);
    }
  };

  const markChatsAsRead = () => {
    console.log('[Chats] 📖 Marking all chats as read...');
    
    // Dispatch notification update event
    window.dispatchEvent(new Event('notificationsUpdated'));
    
    console.log('[Chats] ✅ Notification badge cleared');
  };

  useEffect(() => {
    // Filter chats based on search query
    if (searchQuery.trim()) {
      const filtered = chats.filter(chat => 
        (chat.is_group ? (chat.group_name || chat.user.full_name) : chat.user.full_name).toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.last_message.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredChats(filtered);
    } else {
      setFilteredChats(chats);
    }
  }, [searchQuery, chats]);

  const loadChats = async () => {
    setLoading(true);
    
    // Load accepted swap requests and create chats from them
    await loadChatsFromAcceptedSwaps();
    
    // Try to load from localStorage first
    const storedChats = localStorage.getItem('all_chats');
    if (storedChats) {
      const parsedChats = JSON.parse(storedChats);
      // Mark all as read when viewing chats page
      const readChats = parsedChats.map((chat: Chat) => ({ ...chat, unread_count: 0 }));
      setChats(readChats);
      setFilteredChats(readChats);
      // Update localStorage
      localStorage.setItem('all_chats', JSON.stringify(readChats));
      setLoading(false);
      return;
    }
    
    // Demo data - in production, fetch from backend
    const demoChats: Chat[] = [
      {
        id: 5,
        user: {
          id: 5,
          full_name: 'Baxadev Admin',
          is_online: true
        },
        last_message: {
          content: 'Salom! Swapni qachon boshlaysiz?',
          timestamp: new Date().toISOString(),
          is_read: false,
          sender_id: 5
        },
        unread_count: 3,
        is_pinned: true
      },
      {
        id: 2,
        user: {
          id: 2,
          full_name: 'Alisher Karimov',
          is_online: true
        },
        last_message: {
          content: 'Rahmat! Juda yaxshi dars edi 👍',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          is_read: true,
          sender_id: 2
        },
        unread_count: 0
      },
      {
        id: 3,
        user: {
          id: 3,
          full_name: 'Madina Tursunova',
          is_online: false
        },
        last_message: {
          content: 'Ertaga soat 14:00 da borsami?',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          is_read: true,
          sender_id: 3
        },
        unread_count: 0
      },
      {
        id: 4,
        user: {
          id: 4,
          full_name: 'Sardor Nizomov',
          is_online: true
        },
        last_message: {
          content: 'Python bo\'yicha yordam bera olasizmi?',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          is_read: false,
          sender_id: 4
        },
        unread_count: 1
      },
      {
        id: 6,
        user: {
          id: 6,
          full_name: 'Dilnoza Salimova',
          is_online: false
        },
        last_message: {
          content: 'Ko\'rishguncha! 👋',
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          is_read: true,
          sender_id: 1
        },
        unread_count: 0
      }
    ];

    // Save to localStorage
    localStorage.setItem('all_chats', JSON.stringify(demoChats));
    
    setChats(demoChats);
    setFilteredChats(demoChats);
    setLoading(false);
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / 86400000);

    if (days === 0) {
      return date.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Kecha';
    } else if (days < 7) {
      return `${days} kun oldin`;
    } else {
      return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
    }
  };

  const handleChatClick = (chatId: number) => {
    router.push(`/chat/${chatId}`);
  };

  const handlePinChat = (chatId: number) => {
    setChats(prev => {
      const updated = prev.map(chat => 
        chat.id === chatId ? { ...chat, is_pinned: !chat.is_pinned } : chat
      );
      // Save to localStorage
      localStorage.setItem('all_chats', JSON.stringify(updated));
      console.log('[Chats] 📌 Chat pinned/unpinned and saved to localStorage');
      return updated;
    });
    
    // Update filtered chats as well
    setFilteredChats(prev => prev.map(chat => 
      chat.id === chatId ? { ...chat, is_pinned: !chat.is_pinned } : chat
    ));
  };

  const handleDeleteChat = (chatId: number) => {
    if (confirm('Chatni o\'chirmoqchimisiz?')) {
      setChats(prev => {
        const updated = prev.filter(chat => chat.id !== chatId);
        // Save to localStorage
        localStorage.setItem('all_chats', JSON.stringify(updated));
        // Also delete chat messages
        localStorage.removeItem(`chat_messages_${chatId}`);
        console.log('[Chats] 🗑️ Chat deleted and saved to localStorage');
        return updated;
      });
      
      // Update filtered chats as well
      setFilteredChats(prev => prev.filter(chat => chat.id !== chatId));
    }
  };

  const loadAvailableUsers = () => {
    // Demo users - in production, fetch from backend
    const demoUsers = [
      { id: 2, full_name: 'Sardor Aliyev', avatar: '', is_online: true },
      { id: 3, full_name: 'Malika Karimova', avatar: '', is_online: false },
      { id: 4, full_name: 'Javohir Rahimov', avatar: '', is_online: true },
      { id: 5, full_name: 'Baxadev Admin', avatar: '', is_online: true },
      { id: 6, full_name: 'Dilshod Toshmatov', avatar: '', is_online: false },
    ];
    setAvailableUsers(demoUsers);
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      alert('Guruh nomini kiriting!');
      return;
    }

    if (selectedMembers.length < 2) {
      alert('Kamida 2 ta a\'zo tanlang!');
      return;
    }

    // Create new group chat
    const newGroup: Chat = {
      id: Date.now(),
      is_group: true,
      group_name: groupName,
      group_members: [user?.id, ...selectedMembers],
      group_admin: user?.id,
      user: {
        id: 0,
        full_name: groupName,
        is_online: false,
      },
      last_message: {
        content: `${user?.full_name} guruhni yaratdi`,
        timestamp: new Date().toISOString(),
        is_read: true,
        sender_id: user?.id,
      },
      unread_count: 0,
      is_pinned: false,
    };

    // Add to chats
    const updatedChats = [newGroup, ...chats];
    setChats(updatedChats);
    setFilteredChats(updatedChats);

    // Save to localStorage
    localStorage.setItem('all_chats', JSON.stringify(updatedChats));

    // Reset form
    setGroupName('');
    setGroupDescription('');
    setSelectedMembers([]);
    setShowCreateGroupModal(false);

    // Success message
    alert('Guruh muvaffaqiyatli yaratildi!');
  };

  const toggleMemberSelection = (userId: number) => {
    setSelectedMembers(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-purple-600">Yuklanmoqda...</div>
      </div>
    );
  }

  // Separate pinned and regular chats
  const pinnedChats = filteredChats.filter(chat => chat.is_pinned);
  const regularChats = filteredChats.filter(chat => !chat.is_pinned);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="relative bg-gradient-to-br from-white via-blue-50/50 to-purple-50/50 rounded-3xl shadow-2xl p-8 border border-blue-200/50 overflow-hidden backdrop-blur-sm">
            {/* Sophisticated Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {/* Gradient orbs */}
              <motion.div
                animate={{
                  x: [0, 120, 0],
                  y: [0, -60, 0],
                  scale: [1, 1.3, 1],
                  opacity: [0.15, 0.25, 0.15]
                }}
                transition={{ 
                  duration: 25, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  times: [0, 0.5, 1]
                }}
                className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-3xl"
              />
              <motion.div
                animate={{
                  x: [0, -100, 0],
                  y: [0, 80, 0],
                  scale: [1, 1.4, 1],
                  opacity: [0.15, 0.3, 0.15]
                }}
                transition={{ 
                  duration: 20, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  times: [0, 0.5, 1]
                }}
                className="absolute -bottom-20 -left-20 w-60 h-60 bg-gradient-to-br from-cyan-400 to-pink-400 rounded-full blur-3xl"
              />
              <motion.div
                animate={{
                  x: [0, -60, 0],
                  y: [0, -40, 0],
                  scale: [1, 1.2, 1],
                  opacity: [0.1, 0.2, 0.1]
                }}
                transition={{ 
                  duration: 18, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  times: [0, 0.5, 1]
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-gradient-to-br from-indigo-400 to-cyan-400 rounded-full blur-3xl"
              />
            </div>

            <div className="relative flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <motion.div 
                  whileHover={{ 
                    scale: 1.05,
                    rotateY: 360
                  }}
                  transition={{ 
                    duration: 0.8,
                    ease: "easeInOut"
                  }}
                  className="relative p-4 bg-gradient-to-br from-blue-600 via-purple-600 to-cyan-600 rounded-2xl shadow-2xl"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <motion.div
                    animate={{ 
                      rotate: [0, 5, -5, 0],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <MessageCircle className="text-white" size={28} strokeWidth={2.5} />
                  </motion.div>
                  
                  {chats.filter(c => c.unread_count > 0).length > 0 && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      whileHover={{ scale: 1.15 }}
                      transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      className="absolute -top-2 -right-2 min-w-[26px] h-7 px-2 bg-gradient-to-r from-red-500 via-pink-500 to-red-500 rounded-full flex items-center justify-center shadow-xl ring-3 ring-white"
                    >
                      <motion.span
                        animate={{ 
                          y: [-1, 1, -1],
                          scale: [1, 1.05, 1]
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        className="text-xs font-bold text-white"
                      >
                        {chats.filter(c => c.unread_count > 0).length}
                      </motion.span>
                    </motion.div>
                  )}
                  
                  {/* Sophisticated pulse rings */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.5, 1.5, 1],
                      opacity: [0.5, 0.3, 0, 0]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeOut",
                      times: [0, 0.3, 0.7, 1]
                    }}
                    className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl"
                  />
                  <motion.div
                    animate={{ 
                      scale: [1, 1.5, 1.5, 1],
                      opacity: [0.5, 0.3, 0, 0]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: 1.5,
                      times: [0, 0.3, 0.7, 1]
                    }}
                    className="absolute inset-0 bg-gradient-to-br from-purple-600 to-cyan-600 rounded-2xl"
                  />
                </motion.div>
                <div>
                  <motion.h1 
                    initial={{ x: -30, opacity: 0, scale: 0.9 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: 0.2,
                      type: "spring",
                      stiffness: 200,
                      damping: 20
                    }}
                    className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent mb-1"
                  >
                    <motion.span
                      animate={{ 
                        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                      }}
                      transition={{ 
                        duration: 5, 
                        repeat: Infinity,
                        ease: "linear"
                      }}
                      style={{
                        backgroundSize: '200% 200%'
                      }}
                    >
                      Chatlar
                    </motion.span>
                  </motion.h1>
                  <motion.p 
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ 
                      delay: 0.3,
                      type: "spring",
                      stiffness: 200,
                      damping: 20
                    }}
                    className="text-sm text-gray-700 font-semibold"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <motion.span
                        animate={{ 
                          rotate: [0, 360],
                          scale: [1, 1.1, 1]
                        }}
                        transition={{ 
                          duration: 8, 
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        className="text-base"
                      >
                        💬
                      </motion.span>
                      <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold">
                        {chats.length}
                      </span> ta suhbat
                    </span>
                    {chats.filter(c => c.unread_count > 0).length > 0 && (
                      <>
                        <span className="mx-2 text-gray-300">•</span>
                        <span className="inline-flex items-center gap-1.5">
                          <motion.span
                            animate={{ 
                              scale: [1, 1.2, 1],
                              rotate: [-10, 10, -10]
                            }}
                            transition={{ 
                              duration: 2, 
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                            className="text-base"
                          >
                            🔔
                          </motion.span>
                          <span className="bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent font-bold">
                            {chats.filter(c => c.unread_count > 0).length}
                          </span> ta o&apos;qilmagan
                        </span>
                      </>
                    )}
                  </motion.p>
                </div>
              </div>

              <motion.div 
                initial={{ x: 30, opacity: 0, scale: 0.9 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ 
                  delay: 0.4,
                  type: "spring",
                  stiffness: 200,
                  damping: 20
                }}
                className="flex items-center gap-3"
              >
                {/* Create Group Button - Professional */}
                <motion.button
                  whileHover={{ 
                    scale: 1.05,
                    y: -2,
                    boxShadow: "0 20px 40px rgba(59, 130, 246, 0.4)"
                  }}
                  whileTap={{ scale: 0.98, y: 0 }}
                  onClick={() => setShowCreateGroupModal(true)}
                  className="relative px-6 py-3 bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-600 text-white rounded-2xl shadow-xl flex items-center gap-2.5 transition-all overflow-hidden group"
                  style={{
                    backgroundSize: '200% 100%'
                  }}
                >
                  {/* Sophisticated shine effect */}
                  <motion.div
                    animate={{ 
                      x: ['-100%', '200%'],
                      opacity: [0, 1, 0]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity, 
                      repeatDelay: 2,
                      ease: "easeInOut"
                    }}
                    className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"
                  />
                  
                  {/* Icon with subtle animation */}
                  <motion.div
                    animate={{ 
                      rotate: [0, 5, -5, 0],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="relative z-10"
                  >
                    <Users size={20} strokeWidth={2.5} />
                  </motion.div>
                  
                  <span className="text-sm font-bold relative z-10 tracking-wide">Guruh yaratish</span>
                  
                  {/* Pulse indicator */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.3, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-2 h-2 bg-white rounded-full relative z-10"
                  />
                  
                  {/* Background gradient animation */}
                  <motion.div
                    animate={{ 
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      backgroundSize: '200% 100%'
                    }}
                  />
                </motion.button>

                {/* Unread summary badge - Professional */}
                {chats.filter(c => c.unread_count > 0).length > 0 && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0, rotate: -180 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    whileHover={{ 
                      scale: 1.05,
                      y: -2,
                      boxShadow: "0 15px 30px rgba(239, 68, 68, 0.4)"
                    }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 300, 
                      damping: 15 
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 via-pink-500 to-red-500 text-white rounded-full shadow-xl flex items-center gap-2.5 ring-2 ring-red-200 backdrop-blur-sm"
                    style={{
                      backgroundSize: '200% 100%'
                    }}
                  >
                    <motion.div
                      animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 360]
                      }}
                      transition={{ 
                        duration: 3, 
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="w-2.5 h-2.5 bg-white rounded-full shadow-lg"
                    ></motion.div>
                    
                    <span className="text-sm font-bold tracking-wide">
                      <motion.span
                        animate={{ opacity: [1, 0.7, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="inline-block"
                      >
                        {chats.reduce((sum, c) => sum + c.unread_count, 0)}
                      </motion.span> yangi xabar
                    </span>
                    
                    <motion.span
                      animate={{ 
                        y: [-3, 3, -3],
                        rotate: [-15, 15, -15],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="text-base"
                    >
                      ⚡
                    </motion.span>
                    
                    {/* Animated background */}
                    <motion.div
                      animate={{ 
                        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                      }}
                      transition={{ 
                        duration: 4, 
                        repeat: Infinity,
                        ease: "linear"
                      }}
                      className="absolute inset-0 bg-gradient-to-r from-red-600 via-pink-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"
                      style={{
                        backgroundSize: '200% 100%'
                      }}
                    />
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* Search Bar - Professional */}
            <motion.div 
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ 
                delay: 0.5,
                type: "spring",
                stiffness: 200,
                damping: 20
              }}
              className="relative group"
            >
              {/* Search icon with sophisticated animation */}
              <motion.div
                animate={{ 
                  scale: searchQuery ? [1, 1.15, 1] : [1, 1.05, 1],
                  rotate: searchQuery ? [0, 10, -10, 0] : 0,
                  x: searchQuery ? [0, 2, 0] : 0
                }}
                transition={{ 
                  duration: searchQuery ? 0.6 : 3,
                  repeat: searchQuery ? 0 : Infinity,
                  ease: "easeInOut"
                }}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-500 z-10"
              >
                <Search size={20} strokeWidth={2.5} />
              </motion.div>
              
              {/* Input field with gradient border animation */}
              <motion.div
                className="relative"
                whileFocus={{ scale: 1.01 }}
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="🔍 Chatlarni qidirish..."
                  className="w-full pl-12 pr-12 py-4 bg-gradient-to-r from-white via-blue-50/30 to-white border-2 border-blue-200/60 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:shadow-2xl transition-all duration-300 text-sm font-medium placeholder:text-gray-400 backdrop-blur-sm"
                  style={{
                    boxShadow: searchQuery ? '0 10px 40px rgba(59, 130, 246, 0.2)' : undefined
                  }}
                />
                
                {/* Animated border on focus */}
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  animate={{
                    opacity: searchQuery ? [0.5, 1, 0.5] : 0
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.3), transparent)',
                    backgroundSize: '200% 100%',
                    animation: searchQuery ? 'shimmer 2s infinite' : 'none'
                  }}
                />
              </motion.div>
              
              {/* Clear button with smooth entrance */}
              {searchQuery && (
                <motion.button
                  initial={{ scale: 0, opacity: 0, rotate: -180 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0, opacity: 0, rotate: 180 }}
                  whileHover={{ 
                    scale: 1.15, 
                    rotate: 90,
                    boxShadow: "0 5px 15px rgba(239, 68, 68, 0.4)"
                  }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 400,
                    damping: 15
                  }}
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-full shadow-lg z-10"
                >
                  <X size={14} strokeWidth={3} />
                </motion.button>
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* Pinned Chats - Professional */}
        {pinnedChats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              delay: 0.6,
              type: "spring",
              stiffness: 200,
              damping: 25
            }}
            className="mb-8"
          >
            <motion.div
              initial={{ x: -30, opacity: 0, scale: 0.95 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              transition={{ 
                delay: 0.7,
                type: "spring",
                stiffness: 200,
                damping: 20
              }}
              whileHover={{ 
                scale: 1.01,
                boxShadow: "0 15px 40px rgba(168, 85, 247, 0.3)"
              }}
              className="relative bg-gradient-to-br from-purple-100 via-pink-100 to-purple-100 rounded-3xl p-5 mb-4 shadow-xl overflow-hidden border border-purple-200/50 backdrop-blur-sm"
            >
              {/* Sophisticated animated orbs */}
              <motion.div
                animate={{ 
                  x: [0, 80, 0],
                  y: [0, -40, 0],
                  scale: [1, 1.3, 1],
                  opacity: [0.2, 0.4, 0.2]
                }}
                transition={{ 
                  duration: 20, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-3xl"
              />
              <motion.div
                animate={{ 
                  x: [0, -60, 0],
                  y: [0, 50, 0],
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.3, 0.2]
                }}
                transition={{ 
                  duration: 15, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full blur-3xl"
              />
              
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ 
                      rotate: [0, 8, -8, 0],
                      scale: [1, 1.08, 1]
                    }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="p-3 bg-gradient-to-br from-purple-600 via-pink-600 to-purple-700 rounded-2xl shadow-2xl"
                  >
                    <motion.div
                      animate={{ 
                        y: [-1, 1, -1]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      <Pin size={20} strokeWidth={2.5} fill="white" className="text-white" />
                    </motion.div>
                  </motion.div>
                  <div>
                    <motion.h2 
                      className="text-xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent uppercase tracking-wide"
                      style={{ backgroundSize: '200% 100%' }}
                      animate={{
                        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                      }}
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "linear"
                      }}
                    >
                      Qadangan Chatlar
                    </motion.h2>
                    <motion.p 
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="text-xs text-purple-700 font-semibold mt-0.5"
                    >
                      {pinnedChats.length} ta chat qadangan
                    </motion.p>
                  </div>
                </div>
                <motion.span
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.15, 1]
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="text-3xl"
                >
                  📌
                </motion.span>
              </div>
            </motion.div>
            
            <div className="space-y-3">
              {pinnedChats.map((chat, index) => (
                <motion.div
                  key={chat.id}
                  initial={{ 
                    opacity: 0, 
                    x: -50, 
                    scale: 0.9,
                    rotateX: -15
                  }}
                  animate={{ 
                    opacity: 1, 
                    x: 0, 
                    scale: 1,
                    rotateX: 0
                  }}
                  transition={{ 
                    delay: 0.8 + (index * 0.1),
                    type: "spring",
                    stiffness: 250,
                    damping: 25,
                    mass: 0.8
                  }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <ChatItem
                    chat={chat}
                    index={index}
                    currentUserId={user?.id}
                    isSelected={selectedChatId === chat.id}
                    onChatClick={handleChatClick}
                    onPinChat={handlePinChat}
                    onDeleteChat={handleDeleteChat}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Regular Chats - Professional */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.7,
            type: "spring",
            stiffness: 200,
            damping: 25
          }}
        >
          {regularChats.length > 0 ? (
            <div className="space-y-3">
              {regularChats.map((chat, index) => (
                <motion.div
                  key={chat.id}
                  initial={{ 
                    opacity: 0, 
                    y: 30, 
                    scale: 0.92,
                    rotateY: -10
                  }}
                  animate={{ 
                    opacity: 1, 
                    y: 0, 
                    scale: 1,
                    rotateY: 0
                  }}
                  transition={{ 
                    delay: 0.8 + (pinnedChats.length * 0.1) + (index * 0.08),
                    type: "spring",
                    stiffness: 250,
                    damping: 30,
                    mass: 0.8
                  }}
                  style={{ 
                    transformStyle: "preserve-3d",
                    perspective: 1000
                  }}
                >
                  <ChatItem
                    chat={chat}
                    index={index + pinnedChats.length}
                    currentUserId={user?.id}
                    isSelected={selectedChatId === chat.id}
                    onChatClick={handleChatClick}
                    onPinChat={handlePinChat}
                    onDeleteChat={handleDeleteChat}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center"
              >
                <MessageCircle className="text-purple-600" size={40} strokeWidth={2} />
              </motion.div>
              <h3 className="text-lg font-bold text-gray-700 mb-2">Chatlar topilmadi</h3>
              <p className="text-sm text-gray-500">Birinchi chatni boshlang!</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreateGroupModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateGroupModal(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl shadow-lg">
                    <Users className="text-white" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Guruh yaratish</h2>
                    <p className="text-sm text-gray-500">Yangi guruh suhbatini boshlang</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateGroupModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-gray-500" />
                </button>
              </div>

              {/* Group Info Form */}
              <div className="space-y-6">
                {/* Group Name */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Guruh nomi <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Masalan: Dasturlash guruhi"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Group Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Guruh tavsifi
                  </label>
                  <textarea
                    value={groupDescription}
                    onChange={(e) => setGroupDescription(e.target.value)}
                    placeholder="Guruh haqida qisqacha ma'lumot..."
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Select Members */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    A&apos;zolarni tanlang <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Kamida 2 ta a&apos;zo tanlang • {selectedMembers.length} ta tanlandi
                  </p>

                  <div className="space-y-2 max-h-64 overflow-y-auto border-2 border-gray-200 rounded-xl p-3">
                    {availableUsers.map((availableUser) => (
                      <motion.div
                        key={availableUser.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => toggleMemberSelection(availableUser.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                          selectedMembers.includes(availableUser.id)
                            ? 'bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-500'
                            : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        {/* Avatar */}
                        <div className="relative">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${
                            selectedMembers.includes(availableUser.id)
                              ? 'bg-gradient-to-r from-blue-600 to-cyan-600'
                              : 'bg-gradient-to-r from-gray-400 to-gray-600'
                          }`}>
                            {availableUser.full_name.charAt(0)}
                          </div>
                          {availableUser.is_online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>

                        {/* User Info */}
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{availableUser.full_name}</h4>
                          <p className="text-xs text-gray-500">
                            {availableUser.is_online ? 'Onlayn' : 'Offlayn'}
                          </p>
                        </div>

                        {/* Checkbox */}
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                          selectedMembers.includes(availableUser.id)
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-gray-300'
                        }`}>
                          {selectedMembers.includes(availableUser.id) && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                            >
                              <Check size={16} className="text-white" strokeWidth={3} />
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Selected Members Summary */}
                {selectedMembers.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <UserPlus size={16} className="text-blue-600" />
                      <span className="text-sm font-semibold text-blue-900">Tanlangan a&apos;zolar:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedMembers.map((memberId) => {
                        const member = availableUsers.find(u => u.id === memberId);
                        return member ? (
                          <span
                            key={memberId}
                            className="px-3 py-1 bg-white rounded-full text-xs font-medium text-blue-900 shadow-sm"
                          >
                            {member.full_name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => setShowCreateGroupModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={handleCreateGroup}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!groupName.trim() || selectedMembers.length < 2}
                >
                  Guruhni yaratish
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Chat Item Component
function ChatItem({ 
  chat, 
  index, 
  currentUserId, 
  isSelected, 
  onChatClick, 
  onPinChat, 
  onDeleteChat 
}: { 
  chat: Chat; 
  index: number; 
  currentUserId: number; 
  isSelected: boolean;
  onChatClick: (id: number) => void;
  onPinChat: (id: number) => void;
  onDeleteChat: (id: number) => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const isOwnMessage = chat.last_message.sender_id === currentUserId;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ 
        scale: 1.02,
        y: -4,
        transition: { 
          type: "spring",
          stiffness: 400,
          damping: 25
        }
      }}
      className="relative"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      style={{ transformStyle: "preserve-3d" }}
    >
      <motion.div
        onClick={() => onChatClick(chat.id)}
        whileHover={{
          boxShadow: isSelected
            ? "0 20px 60px rgba(59, 130, 246, 0.4)"
            : chat.unread_count > 0
              ? "0 20px 60px rgba(168, 85, 247, 0.4)"
              : "0 20px 60px rgba(59, 130, 246, 0.3)"
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`relative bg-gradient-to-br rounded-3xl shadow-xl border-2 transition-all duration-300 cursor-pointer overflow-hidden ${
          isSelected 
            ? 'from-blue-50 via-cyan-50 to-blue-50 border-blue-400 ring-2 ring-blue-300/50' 
            : chat.unread_count > 0 
              ? 'from-purple-50 via-pink-50 to-purple-50 border-purple-400 ring-2 ring-purple-300/50' 
              : 'from-white via-blue-50/20 to-white border-gray-200 hover:border-blue-300'
        }`}
      >
        {/* Sophisticated shine effect */}
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '200%' }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3,
            ease: "easeInOut"
          }}
          className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 pointer-events-none"
        />
        {/* Unread indicator glow */}
        {chat.unread_count > 0 && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full shadow-lg">
            <motion.span 
              animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-red-400 rounded-full"
            ></motion.span>
          </div>
        )}
        <div className="relative flex items-center gap-4 p-4">
          {/* Avatar - Professional with 3D effect */}
          <motion.div 
            whileHover={{ 
              scale: 1.15,
              rotateY: 15,
              z: 50,
              transition: {
                type: "spring",
                stiffness: 400,
                damping: 20
              }
            }}
            className="relative flex-shrink-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            {chat.is_group ? (
              chat.group_image ? (
                <motion.img
                  src={chat.group_image}
                  alt={chat.group_name || 'Group'}
                  className="w-16 h-16 rounded-2xl object-cover shadow-2xl ring-3 ring-blue-200/50 backdrop-blur-sm"
                  whileHover={{
                    boxShadow: "0 15px 40px rgba(59, 130, 246, 0.5)",
                    scale: 1.05
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
              ) : null
            ) : null}
            {chat.is_group && !chat.group_image && (
              <motion.div 
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl ring-3 ring-blue-200/50 backdrop-blur-sm"
                whileHover={{
                  boxShadow: "0 15px 40px rgba(59, 130, 246, 0.5)"
                }}
              >
                <motion.div
                  animate={{ 
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <Users className="text-white" size={28} strokeWidth={2.5} />
                </motion.div>
                
                {/* Gradient pulse overlay */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.2],
                    opacity: [0.5, 0]
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                  className="absolute inset-0 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-2xl"
                />
              </motion.div>
            )}
            {!chat.is_group && (
              chat.user.avatar ? (
                <motion.img
                  src={chat.user.avatar}
                  alt={chat.user.full_name}
                  className="w-16 h-16 rounded-2xl object-cover shadow-2xl ring-3 ring-purple-200/50"
                  whileHover={{
                    boxShadow: "0 15px 40px rgba(168, 85, 247, 0.5)",
                    filter: "brightness(1.1)"
                  }}
                />
              ) : (
                <motion.div 
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-400 via-purple-500 to-blue-500 flex items-center justify-center shadow-2xl ring-3 ring-purple-200/50"
                  whileHover={{
                    boxShadow: "0 15px 40px rgba(168, 85, 247, 0.5)"
                  }}
                >
                  <motion.span 
                    animate={{ 
                      scale: [1, 1.08, 1],
                      rotate: [0, 3, -3, 0]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="text-2xl font-bold text-white"
                  >
                    {chat.user.full_name.charAt(0).toUpperCase()}
                  </motion.span>
                  
                  {/* Gradient shimmer */}
                  <motion.div
                    animate={{ 
                      rotate: 360
                    }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-2xl"
                  />
                </motion.div>
              )
            )}
            
            {/* Online indicator - Sophisticated pulse */}
            {!chat.is_group && chat.user.is_online && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-3 border-white shadow-xl"
              >
                <motion.span 
                  animate={{ 
                    scale: [1, 1.8, 1.8, 1],
                    opacity: [0.8, 0.4, 0, 0]
                  }}
                  transition={{ 
                    duration: 2.5, 
                    repeat: Infinity,
                    ease: "easeOut",
                    times: [0, 0.4, 0.7, 1]
                  }}
                  className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full"
                ></motion.span>
                <motion.span 
                  animate={{ 
                    scale: [1, 1.8, 1.8, 1],
                    opacity: [0.6, 0.3, 0, 0]
                  }}
                  transition={{ 
                    duration: 2.5, 
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 1.25,
                    times: [0, 0.4, 0.7, 1]
                  }}
                  className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full"
                ></motion.span>
              </motion.div>
            )}

            {/* Group member count - Professional badge */}
            {chat.is_group && chat.group_members && (
              <motion.div 
                whileHover={{ 
                  scale: 1.25,
                  y: -2,
                  boxShadow: "0 8px 20px rgba(59, 130, 246, 0.4)"
                }}
                transition={{ type: "spring", stiffness: 400 }}
                className="absolute -bottom-1 -right-1 px-2.5 py-1 bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-600 rounded-full border-3 border-white shadow-xl"
                style={{ backgroundSize: '200% 100%' }}
              >
                <motion.span 
                  animate={{ 
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="text-xs font-bold text-white"
                >
                  {chat.group_members.length}
                </motion.span>
              </motion.div>
            )}

            {/* Pinned indicator - Sophisticated wobble */}
            {chat.is_pinned && (
              <motion.div 
                animate={{ 
                  rotate: [0, 12, -12, 0],
                  scale: [1, 1.15, 1],
                  y: [0, -2, 0]
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                whileHover={{
                  scale: 1.3,
                  rotate: 45,
                  boxShadow: "0 8px 20px rgba(168, 85, 247, 0.4)"
                }}
                className="absolute -top-1 -left-1 p-2 bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 rounded-full shadow-xl ring-2 ring-white"
              >
                <Pin className="text-white" size={11} strokeWidth={3} fill="white" />
              </motion.div>
            )}
          </motion.div>

          {/* Message Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1.5">
              <motion.h3 
                whileHover={{ x: 3 }}
                className={`font-bold text-base truncate ${chat.unread_count > 0 ? 'text-gray-900' : 'text-gray-700'}`}
              >
                {chat.is_group && <Users className="inline mr-1.5" size={14} />}
                {chat.is_group ? (chat.group_name || chat.user.full_name) : chat.user.full_name}
              </motion.h3>
              <motion.span 
                whileHover={{ scale: 1.1 }}
                className="text-xs text-gray-500 font-semibold ml-2 flex-shrink-0 bg-gray-100 px-2 py-0.5 rounded-full"
              >
                {formatTimestamp(chat.last_message.timestamp)}
              </motion.span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                {isOwnMessage && (
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-blue-500 flex-shrink-0"
                  >
                    {chat.last_message.is_read ? (
                      <CheckCheck size={14} strokeWidth={2.5} />
                    ) : (
                      <Check size={14} strokeWidth={2.5} />
                    )}
                  </motion.div>
                )}
                <p className={`text-sm truncate ${chat.unread_count > 0 ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                  {chat.last_message.content}
                </p>
              </div>
              
              {chat.unread_count > 0 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0, rotate: -180, x: 20 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0, x: 0 }}
                  whileHover={{ 
                    scale: 1.25, 
                    rotate: 10,
                    y: -2,
                    boxShadow: "0 10px 30px rgba(239, 68, 68, 0.5)"
                  }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 500,
                    damping: 20
                  }}
                  className="ml-3 min-w-[30px] h-8 px-3 bg-gradient-to-r from-red-500 via-pink-500 to-red-500 rounded-full flex items-center justify-center shadow-2xl ring-3 ring-red-200/50"
                  style={{ backgroundSize: '200% 100%' }}
                >
                  {/* Animated gradient background */}
                  <motion.div
                    animate={{ 
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-red-600 via-pink-600 to-red-600 rounded-full"
                    style={{
                      backgroundSize: '200% 100%'
                    }}
                  />
                  
                  {/* Number with sophisticated animation */}
                  <motion.span 
                    animate={{ 
                      scale: [1, 1.15, 1],
                      y: [0, -2, 0],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="text-xs font-extrabold text-white relative z-10"
                  >
                    {chat.unread_count > 9 ? '9+' : chat.unread_count}
                  </motion.span>
                  
                  {/* Pulse rings */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.4],
                      opacity: [0.6, 0]
                    }}
                    transition={{ 
                      duration: 1.5, 
                      repeat: Infinity,
                      ease: "easeOut"
                    }}
                    className="absolute inset-0 bg-red-400 rounded-full"
                  />
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions - Show on hover */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-1.5 bg-gradient-to-r from-white to-blue-50 rounded-xl shadow-2xl p-1.5 border-2 border-blue-200"
            >
              {chat.is_group && chat.group_admin === currentUserId ? (
                <>
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: 15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      window.location.href = `/group/${chat.id}/settings`;
                    }}
                    className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 rounded-lg transition-all shadow-lg"
                    title="Sozlamalar"
                  >
                    <Settings size={16} strokeWidth={2.5} />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: -15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPinChat(chat.id);
                    }}
                    className={`p-2 rounded-lg transition-all shadow-lg ${
                      chat.is_pinned 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white'
                    }`}
                    title={chat.is_pinned ? "Qadasdan olish" : "Qadash"}
                  >
                    <Pin size={16} strokeWidth={2.5} fill={chat.is_pinned ? 'currentColor' : 'none'} />
                  </motion.button>
                </>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: -15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onPinChat(chat.id);
                    }}
                    className={`p-2 rounded-lg transition-all shadow-lg ${
                      chat.is_pinned 
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white'
                    }`}
                    title={chat.is_pinned ? "Qadasdan olish" : "Qadash"}
                  >
                    <Pin size={16} strokeWidth={2.5} fill={chat.is_pinned ? 'currentColor' : 'none'} />
                  </motion.button>
                </>
              )}
              
              <motion.button
                whileHover={{ scale: 1.15, rotate: 15 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(chat.id);
                }}
                className="p-2 bg-gray-100 text-gray-600 hover:bg-gradient-to-r hover:from-red-500 hover:to-pink-500 hover:text-white rounded-lg transition-all shadow-lg"
                title="O'chirish"
              >
                <Trash2 size={16} strokeWidth={2.5} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);

  if (days === 0) {
    return date.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
  } else if (days === 1) {
    return 'Kecha';
  } else if (days < 7) {
    return `${days} kun oldin`;
  } else {
    return date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
  }
}

