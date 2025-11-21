'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { 
  Zap, LogOut, Menu, X, 
  LayoutDashboard, Award, Compass, 
  Calendar, UserCircle, Gamepad2, Trophy, Inbox,
  ChevronDown, MoreHorizontal, Users, Trash2, MessageCircle
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DashboardNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user: authUser, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [localUser, setLocalUser] = useState<any>(null);
  const [unreadRequests, setUnreadRequests] = useState(0);
  const [unreadChats, setUnreadChats] = useState(0);

  // Real-time yangilash: localStorage'dan o'qish
  useEffect(() => {
    const updateUserFromStorage = () => {
      const userStr = localStorage.getItem('user');
      console.log('[Navbar] 📖 localStorage\'dan o\'qilmoqda...', userStr ? 'Mavjud' : 'Yo\'q');
      
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          console.log('[Navbar] 💎 Yangi balans:', userData.skill_credits);
          console.log('[Navbar] 👤 User:', userData.full_name || userData.email);
          setLocalUser(userData);
        } catch (error) {
          console.error('[Navbar] ❌ Error parsing user:', error);
        }
      } else {
        console.log('[Navbar] ⚠️ localStorage\'da user yo\'q!');
      }
    };

    // Dastlab o'qish
    console.log('[Navbar] 🚀 Component yuklandi, dastlabki o\'qish...');
    updateUserFromStorage();

    // Custom event listener (o'yinlardan kelganda)
    const handleCreditsUpdate = () => {
      console.log('[Navbar] 🔔 Credits update event qabul qilindi!');
      updateUserFromStorage();
    };

    window.addEventListener('creditsUpdated', handleCreditsUpdate);
    
    // Har 2 soniyada localStorage'ni tekshirish (fallback)
    const interval = setInterval(() => {
      console.log('[Navbar] 🔄 Interval: localStorage tekshirilmoqda...');
      updateUserFromStorage();
    }, 2000);

    return () => {
      console.log('[Navbar] 🛑 Component unmount, listeners tozalanmoqda...');
      window.removeEventListener('creditsUpdated', handleCreditsUpdate);
      clearInterval(interval);
    };
  }, []);

  // Check for unread notifications
  useEffect(() => {
    const checkNotifications = () => {
      // Check unread requests (demo - in production, fetch from backend)
      const receivedRequests = JSON.parse(localStorage.getItem('received_requests') || '[]');
      const unreadCount = receivedRequests.filter((req: any) => !req.is_read).length;
      setUnreadRequests(unreadCount);

      // Check unread chats
      const chats = JSON.parse(localStorage.getItem('all_chats') || '[]');
      const unreadChatCount = chats.reduce((sum: number, chat: any) => sum + (chat.unread_count || 0), 0);
      setUnreadChats(unreadChatCount);
    };

    checkNotifications();
    
    // Listen for notification updates
    const handleNotificationUpdate = () => {
      checkNotifications();
    };

    window.addEventListener('notificationsUpdated', handleNotificationUpdate);
    
    const notifInterval = setInterval(checkNotifications, 5000);

    return () => {
      window.removeEventListener('notificationsUpdated', handleNotificationUpdate);
      clearInterval(notifInterval);
    };
  }, []);

  // authUser yoki localUser'dan foydalanish
  
  const user = localUser || authUser;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // Asosiy menular
  const primaryMenuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/skills', label: 'Ko\'nikmalar', icon: Award },
    { href: '/explore', label: 'Kashf qilish', icon: Compass },
    { href: '/chats', label: 'Chatlar', icon: MessageCircle },
    { href: '/requests', label: 'Arizalar', icon: Inbox },
    { href: '/swaps', label: 'Swap\'lar', icon: Calendar },
  ];

  // Qo'shimcha menular (dropdown)
  const secondaryMenuItems = [
    { href: '/games', label: 'O\'yinlar', icon: Gamepad2 },
    { href: '/trash', label: 'O\'chirilganlar', icon: Trash2 },
    { href: '/achievements', label: 'Yutuqlar', icon: Trophy },
    { href: '/referral', label: 'Referral', icon: Users },
  ];

  const allMenuItems = [...primaryMenuItems, ...secondaryMenuItems, { href: '/profile', label: 'Profil', icon: UserCircle }];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50 border-b-2 border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <a href="/dashboard" className="flex items-center space-x-3 hover:opacity-80 transition group cursor-pointer">
            <div className="relative">
              <Zap className="h-10 w-10 text-blue-600 group-hover:text-blue-700 transition" fill="currentColor" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-orange-400 to-pink-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <span className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Swapskil
              </span>
              <div className="text-xs text-gray-500 font-medium -mt-1">Exchange Skills</div>
            </div>
          </a>
          
          {/* Desktop Navigation Menu */}
          <div className="hidden lg:flex items-center space-x-2">
            {primaryMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              // Get notification count for this item
              const getNotificationCount = () => {
                if (item.href === '/requests') return unreadRequests;
                if (item.href === '/chats') return unreadChats;
                return 0;
              };
              
              const notifCount = getNotificationCount();
              
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`
                    relative flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 group cursor-pointer
                    ${active 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-200' 
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600'
                    }
                  `}
                >
                  <div className="relative">
                    <Icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${active ? '' : 'text-gray-500 group-hover:text-blue-600'}`} />
                    {notifCount > 0 && (
                      <div className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-md">
                        <span className="text-[9px] font-bold text-white">
                          {notifCount > 9 ? '9+' : notifCount}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-sm">{item.label}</span>
                  {active && (
                    <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-white rounded-full"></div>
                  )}
                </a>
              );
            })}

            {/* More Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                className={`
                  flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300
                  ${moreMenuOpen || secondaryMenuItems.some(item => isActive(item.href))
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600'
                  }
                `}
              >
                <MoreHorizontal className="h-5 w-5" />
                <span className="text-sm">Ko'proq</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {moreMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setMoreMenuOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-20">
                    {secondaryMenuItems.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      
                      return (
                        <a
                          key={item.href}
                          href={item.href}
                          className={`
                            flex items-center space-x-3 px-4 py-3 transition-all cursor-pointer
                            ${active 
                              ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 font-semibold' 
                              : 'text-gray-700 hover:bg-gray-50'
                            }
                          `}
                          onClick={() => setMoreMenuOpen(false)}
                        >
                          <Icon className={`h-5 w-5 ${active ? 'text-blue-600' : 'text-gray-500'}`} />
                          <span>{item.label}</span>
                          {active && (
                            <div className="ml-auto w-2 h-2 bg-blue-600 rounded-full"></div>
                          )}
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Profile Link */}
            <a
              href="/profile"
              className={`
                flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 cursor-pointer
                ${isActive('/profile')
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                  : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600'
                }
              `}
            >
              <UserCircle className="h-5 w-5" />
              <span className="text-sm">Profil</span>
            </a>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-3">
            {/* User Info Badge */}
            <div className="hidden sm:flex items-center space-x-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full px-5 py-2 border-2 border-blue-100">
              {/* Avatar */}
              {user?.avatar && user.avatar.trim() !== '' ? (
                <img 
                  src={user.avatar} 
                  alt={user.full_name || 'User'} 
                  className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-md"
                  onError={(e) => {
                    console.error('[Navbar] Avatar yuklashda xatolik:', user.avatar);
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
              ) : null}
              {(!user?.avatar || user?.avatar?.trim() === '') && (
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md border-2 border-white">
                  <span className="text-white font-bold text-base">
                    {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              
              {/* User Info */}
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-900 leading-tight">
                  {user?.full_name || user?.email?.split('@')[0] || 'User'}
                </span>
                {user?.skill_credits !== undefined && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-blue-600">
                      {Number(user.skill_credits).toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-600">credits</span>
                    <span className="text-xs">💎</span>
                  </div>
                )}
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2.5 text-gray-700 hover:text-red-600 hover:bg-red-50 transition rounded-xl font-semibold border-2 border-transparent hover:border-red-200"
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden lg:inline text-sm">Chiqish</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 text-gray-700 hover:bg-gray-100 rounded-xl transition border-2 border-gray-200"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 space-y-2 border-t-2 border-gray-100 bg-gradient-to-b from-white to-gray-50 rounded-b-2xl">
            {allMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl transition font-semibold mx-2 cursor-pointer
                    ${active 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                      : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50'
                    }
                  `}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                  {active && (
                    <span className="ml-auto bg-white text-blue-600 text-xs px-2 py-1 rounded-full font-bold">
                      ●
                    </span>
                  )}
                </a>
              );
            })}
            
            {/* Mobile Logout */}
            <button
              onClick={() => {
                handleLogout();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition font-semibold mx-2 text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-5 w-5" />
              <span>Chiqish</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
