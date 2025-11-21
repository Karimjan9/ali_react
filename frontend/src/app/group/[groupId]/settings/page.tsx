'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { 
  Settings, Users, Image as ImageIcon, Lock, Eye, EyeOff, 
  Palette, Upload, Save, X, ArrowLeft, Globe, Shield, 
  MessageSquare, Trash2, Crown, UserPlus, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GroupSettings {
  id: number;
  name: string;
  description: string;
  image?: string;
  isPrivate: boolean;
  showMessages: boolean;
  background: {
    type: 'color' | 'image' | 'emoji';
    value: string;
  };
  admin: number;
  members: number[];
}

export default function GroupSettingsPage() {
  const router = useRouter();
  const params = useParams();
  const groupId = params.groupId as string;
  
  const [user, setUser] = useState<any>(null);
  const [group, setGroup] = useState<GroupSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Form states
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupImage, setGroupImage] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showMessages, setShowMessages] = useState(true);
  const [backgroundType, setBackgroundType] = useState<'color' | 'image' | 'emoji'>('color');
  const [backgroundColor, setBackgroundColor] = useState('#E0F2FE');
  const [backgroundEmoji, setBackgroundEmoji] = useState('');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  
  // UI states
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    loadGroupSettings();
  }, [groupId]);

  const loadGroupSettings = () => {
    // Load from localStorage or API
    const allChats = localStorage.getItem('all_chats');
    if (allChats) {
      const chats = JSON.parse(allChats);
      const groupChat = chats.find((c: any) => c.id === parseInt(groupId) && c.is_group);
      
      if (groupChat) {
        setGroup({
          id: groupChat.id,
          name: groupChat.group_name || '',
          description: groupChat.group_description || '',
          image: groupChat.group_image,
          isPrivate: groupChat.is_private || false,
          showMessages: groupChat.show_messages !== false,
          background: groupChat.background || { type: 'color', value: '#E0F2FE' },
          admin: groupChat.group_admin,
          members: groupChat.group_members || [],
        });

        setGroupName(groupChat.group_name || '');
        setGroupDescription(groupChat.group_description || '');
        setGroupImage(groupChat.group_image);
        setIsPrivate(groupChat.is_private || false);
        setShowMessages(groupChat.show_messages !== false);
        
        if (groupChat.background) {
          setBackgroundType(groupChat.background.type);
          if (groupChat.background.type === 'color') {
            setBackgroundColor(groupChat.background.value);
          } else if (groupChat.background.type === 'emoji') {
            setBackgroundEmoji(groupChat.background.value);
          } else if (groupChat.background.type === 'image') {
            setBackgroundImage(groupChat.background.value);
          }
        }
      }
    }
    setLoading(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setGroupImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBackgroundImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('Rasm hajmi 10MB dan oshmasligi kerak!');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result as string);
        console.log('[Settings] ✅ Background image loaded:', file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = () => {
    if (!groupName.trim()) {
      alert('Guruh nomini kiriting!');
      return;
    }

    setSaving(true);

    // Update localStorage
    const allChats = localStorage.getItem('all_chats');
    if (allChats) {
      const chats = JSON.parse(allChats);
      const updatedChats = chats.map((chat: any) => {
        if (chat.id === parseInt(groupId) && chat.is_group) {
          return {
            ...chat,
            group_name: groupName,
            user: { ...chat.user, full_name: groupName },
            group_description: groupDescription,
            group_image: groupImage,
            is_private: isPrivate,
            show_messages: showMessages,
            background: {
              type: backgroundType,
              value: backgroundType === 'color' 
                ? backgroundColor 
                : backgroundType === 'emoji' 
                  ? backgroundEmoji 
                  : backgroundType === 'image' && backgroundImage
                    ? backgroundImage
                    : ''
            }
          };
        }
        return chat;
      });

      localStorage.setItem('all_chats', JSON.stringify(updatedChats));
    }

    setTimeout(() => {
      setSaving(false);
      alert('Sozlamalar saqlandi!');
      router.push(`/chat/${groupId}`);
    }, 500);
  };

  const isAdmin = user && group && user.id === group.admin;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-purple-600">Yuklanmoqda...</div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Guruh topilmadi</h2>
          <button
            onClick={() => router.push('/chats')}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold"
          >
            Chatlar sahifasiga qaytish
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="text-red-500 mx-auto mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ruxsat yo&apos;q</h2>
          <p className="text-gray-600 mb-6">Faqat guruh admini sozlamalarni o&apos;zgartira oladi</p>
          <button
            onClick={() => router.push(`/chat/${groupId}`)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold"
          >
            Chatga qaytish
          </button>
        </div>
      </div>
    );
  }

  const predefinedColors = [
    '#E0F2FE', '#DBEAFE', '#E0E7FF', '#EDE9FE', '#FCE7F3',
    '#FEF3C7', '#D1FAE5', '#CCFBF1', '#E5E7EB', '#FED7AA'
  ];

  const predefinedEmojis = [
    '🌊', '🌸', '🌙', '⭐', '🌈', '🔥', '❄️', '🌺', '🍀', '🦋',
    '🌻', '🌹', '💎', '🎨', '🎭', '🎪', '🎯', '🎮', '🎲', '🎸'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push(`/chat/${groupId}`)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <ArrowLeft size={24} className="text-gray-600" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl shadow-lg">
                    <Settings className="text-white" size={24} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Guruh sozlamalari</h1>
                    <p className="text-sm text-gray-500">Admin panel</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Crown className="text-yellow-500" size={20} />
                <span className="text-sm font-semibold text-gray-700">Admin</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* Group Profile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                <Users className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Guruh profili</h2>
            </div>

            <div className="space-y-6">
              {/* Group Image */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Guruh rasmi
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {groupImage ? (
                      <img
                        src={groupImage}
                        alt="Group"
                        className="w-24 h-24 rounded-full object-cover border-4 border-blue-500 shadow-lg"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                        <Users className="text-white" size={40} />
                      </div>
                    )}
                    {groupImage && (
                      <button
                        onClick={() => setGroupImage(null)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors shadow-lg"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold cursor-pointer hover:shadow-xl transition-all inline-flex items-center gap-2">
                      <Upload size={18} />
                      <span>Rasm yuklash</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-gray-500 mt-2">JPG, PNG (max 5MB)</p>
                  </div>
                </div>
              </div>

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
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors resize-none"
                />
              </div>
            </div>
          </motion.div>

          {/* Privacy Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <Lock className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Maxfiylik sozlamalari</h2>
            </div>

            <div className="space-y-4">
              {/* Private/Public */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  {isPrivate ? (
                    <Lock className="text-purple-600" size={20} />
                  ) : (
                    <Globe className="text-green-600" size={20} />
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {isPrivate ? 'Maxfiy guruh' : 'Ochiq guruh'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {isPrivate 
                        ? 'Faqat a\'zolar ko\'rishi mumkin' 
                        : 'Hamma ko\'rishi mumkin'
                      }
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPrivate(!isPrivate)}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    isPrivate ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                >
                  <motion.div
                    animate={{ x: isPrivate ? 28 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                  />
                </button>
              </div>

              {/* Message Visibility */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  {showMessages ? (
                    <Eye className="text-blue-600" size={20} />
                  ) : (
                    <EyeOff className="text-gray-600" size={20} />
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Xabarlar ko&apos;rinishi
                    </h3>
                    <p className="text-sm text-gray-600">
                      {showMessages 
                        ? 'Xabarlar hamma uchun ko\'rinadi' 
                        : 'Xabarlar yashirilgan'
                      }
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMessages(!showMessages)}
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    showMessages ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <motion.div
                    animate={{ x: showMessages ? 28 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                  />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Background Customization */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                <Palette className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Chat orqa foni</h2>
            </div>

            <div className="space-y-6">
              {/* Background Type Selector */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Fon turi
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { type: 'color' as const, label: 'Rang', icon: Palette },
                    { type: 'image' as const, label: 'Rasm', icon: ImageIcon },
                    { type: 'emoji' as const, label: 'Emoji', icon: MessageSquare }
                  ].map((item) => (
                    <button
                      key={item.type}
                      onClick={() => setBackgroundType(item.type)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        backgroundType === item.type
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <item.icon className={`mx-auto mb-2 ${
                        backgroundType === item.type ? 'text-blue-600' : 'text-gray-600'
                      }`} size={24} />
                      <span className={`text-sm font-semibold ${
                        backgroundType === item.type ? 'text-blue-600' : 'text-gray-700'
                      }`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              {backgroundType === 'color' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Rang tanlang
                  </label>
                  <div className="grid grid-cols-5 gap-3">
                    {predefinedColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setBackgroundColor(color)}
                        className={`w-full aspect-square rounded-xl border-4 transition-all ${
                          backgroundColor === color
                            ? 'border-blue-600 scale-110'
                            : 'border-white hover:scale-105'
                        } shadow-lg`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-16 h-16 rounded-xl border-2 border-gray-300 cursor-pointer"
                    />
                    <div className="flex-1">
                      <p className="text-sm text-gray-600">Maxsus rang</p>
                      <p className="text-xs text-gray-500 font-mono">{backgroundColor}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Emoji Picker */}
              {backgroundType === 'emoji' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Emoji pattern tanlang
                  </label>
                  <div className="grid grid-cols-10 gap-2">
                    {predefinedEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => setBackgroundEmoji(emoji)}
                        className={`text-3xl p-3 rounded-xl transition-all ${
                          backgroundEmoji === emoji
                            ? 'bg-blue-100 scale-125'
                            : 'hover:bg-gray-100 hover:scale-110'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Image Upload */}
              {backgroundType === 'image' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Rasm yuklang
                  </label>
                  
                  {backgroundImage ? (
                    <div className="relative">
                      <div 
                        className="w-full h-64 rounded-xl bg-cover bg-center shadow-lg border-2 border-blue-500"
                        style={{ backgroundImage: `url(${backgroundImage})` }}
                      >
                        <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 hover:opacity-100 transition-all">
                          <div className="flex gap-3">
                            <label className="px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold cursor-pointer hover:bg-blue-50 transition-all flex items-center gap-2">
                              <Upload size={16} />
                              <span>O'zgartirish</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleBackgroundImageUpload}
                                className="hidden"
                              />
                            </label>
                            <button
                              onClick={() => setBackgroundImage(null)}
                              className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all flex items-center gap-2"
                            >
                              <Trash2 size={16} />
                              <span>O'chirish</span>
                            </button>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-green-600 font-semibold mt-2 flex items-center gap-1">
                        <CheckCircle size={14} />
                        Rasm yuklandi va chat foniga qo'yiladi
                      </p>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center hover:border-blue-500 hover:bg-blue-50/30 transition-all">
                      <ImageIcon className="mx-auto mb-4 text-blue-400" size={48} />
                      <label className="cursor-pointer">
                        <span className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold inline-block hover:shadow-xl transition-all">
                          Rasm tanlash
                        </span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleBackgroundImageUpload}
                          className="hidden" 
                        />
                      </label>
                      <p className="text-sm text-gray-500 mt-3">JPG, PNG (max 10MB)</p>
                      <p className="text-xs text-blue-600 font-semibold mt-2">
                        ⚡ Chat orqa foniga qo'yiladi
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Save Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex gap-4"
          >
            <button
              onClick={() => router.push(`/chat/${groupId}`)}
              className="flex-1 px-6 py-4 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
            >
              Bekor qilish
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={saving || !groupName.trim()}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saqlanmoqda...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Saqlash</span>
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

