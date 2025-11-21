'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, MapPin, Award, Star, Trophy, TrendingUp, Clock, Users, Zap, Edit, Settings, Camera, X, Bell, Lock, Eye, Globe, Smartphone, User, ArrowLeft } from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';

export default function MyProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    full_name: '',
    email: '',
    location: '',
    bio: '',
    phone: '',
    avatar: ''
  });

  // Open edit modal and populate form
  const handleOpenEditModal = () => {
    setEditForm({
      full_name: user?.full_name || '',
      email: user?.email || '',
      location: user?.location || '',
      bio: user?.bio || '',
      phone: user?.phone || '',
      avatar: user?.avatar || ''
    });
    setShowEditModal(true);
  };

  // Handle avatar upload
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Rasm hajmi 5MB dan oshmasligi kerak!');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setEditForm(prev => ({ ...prev, avatar: base64String }));
        console.log('[Profile] ✅ Avatar loaded');
      };
      reader.readAsDataURL(file);
    }
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    try {
      console.log('[Profile] 💾 Saving profile...', editForm);
      
      // Update user state
      const updatedUser = {
        ...user,
        ...editForm
      };
      
      // Save to localStorage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      console.log('[Profile] ✅ Saved to localStorage:', updatedUser);
      console.log('[Profile] ✅ Avatar saved:', updatedUser.avatar ? `MAVJUD (${updatedUser.avatar.substring(0, 50)}...)` : 'YO\'Q');
      
      // Update state
      setUser(updatedUser);
      
      // Dispatch event to update navbar
      window.dispatchEvent(new Event('creditsUpdated'));
      
      // Try to save to backend (optional)
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await fetch('http://localhost:8000/api/auth/profile/update/', {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(editForm)
          });
          
          if (response.ok) {
            const data = await response.json();
            console.log('[Profile] ✅ Saved to backend:', data);
          } else {
            console.log('[Profile] ⚠️ Backend save failed, but localStorage updated');
          }
        } catch (apiError) {
          console.log('[Profile] ⚠️ Backend not available, but localStorage updated');
        }
      }
      
      // Close modal with success message
      setShowEditModal(false);
      alert('✅ Profil muvaffaqiyatli saqlandi!');
      
    } catch (error) {
      console.error('[Profile] ❌ Save error:', error);
      alert('❌ Xatolik yuz berdi. Qayta urinib ko\'ring.');
    }
  };

  useEffect(() => {
    // Load user from localStorage (no redirect to login)
    const loadUser = () => {
      try {
        const userStr = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        console.log('[MyProfile] Token:', token ? 'MAVJUD' : 'YO\'Q');
        console.log('[MyProfile] User:', userStr ? 'MAVJUD' : 'YO\'Q');

        if (userStr) {
          const userData = JSON.parse(userStr);
          console.log('[MyProfile] User loaded:', userData);
          console.log('[MyProfile] Avatar:', userData.avatar ? `MAVJUD (${userData.avatar.substring(0, 50)}...)` : 'YO\'Q');
          setUser(userData);
        } else {
          // Fallback user data
          console.warn('[MyProfile] No user in localStorage, using fallback');
          setUser({
            id: 5,
            email: 'user@skillswap.com',
            full_name: 'Bahriddin',
            bio: 'Swapskil platformasining faol foydalanuvchisi.',
            location: 'Toshkent, O\'zbekiston',
            skill_credits: 12.0,
            rating: 4.5,
            total_ratings: 15,
            completed_swaps_as_teacher: 8,
            completed_swaps_as_learner: 6,
            total_teaching_hours: 16.0,
            total_learning_hours: 12.0
          });
        }
      } catch (error) {
        console.error('[MyProfile] Error:', error);
        setUser({
          id: 5,
          email: 'user@skillswap.com',
          full_name: 'User',
          skill_credits: 5.0
        });
      } finally {
        setLoading(false);
      }
    };

    loadUser();
    
    // Listen for user updates
    const handleStorageChange = () => {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          console.log('[MyProfile] User updated from storage:', userData);
          setUser(userData);
        } catch (error) {
          console.error('[MyProfile] Error parsing updated user:', error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('creditsUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('creditsUpdated', handleStorageChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-semibold">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">User topilmadi</h2>
          <button onClick={() => router.push('/dashboard')} className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg">
            Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl overflow-hidden shadow-2xl mb-8"
        >
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '30px 30px'
            }}></div>
          </div>

          <div className="relative p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              {/* Avatar */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="relative group"
              >
                {user.avatar && user.avatar.trim() !== '' ? (
                  <img
                    src={user.avatar}
                    alt={user.full_name}
                    className="w-40 h-40 rounded-3xl border-4 border-white shadow-2xl object-cover"
                    onError={(e) => {
                      console.error('[Profile] Avatar yuklashda xatolik:', user.avatar);
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                {(!user.avatar || user.avatar.trim() === '') && (
                  <div className="w-40 h-40 rounded-3xl bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 flex items-center justify-center border-4 border-white shadow-2xl">
                    <span className="text-7xl font-bold text-white">
                      {user.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                )}
                
                {/* Edit avatar button */}
                <button 
                  onClick={handleOpenEditModal}
                  className="absolute bottom-2 right-2 p-2 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                >
                  <Camera className="w-4 h-4 text-gray-600" />
                </button>
              </motion.div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left">
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl md:text-5xl font-bold text-white mb-2"
                >
                  {user.full_name || 'User'}
                </motion.h1>
                
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-white/90 mb-4"
                >
                  <div className="flex items-center gap-1.5">
                    <Mail size={18} />
                    <span className="text-sm">{user.email}</span>
                  </div>
                  {user.location && (
                    <>
                      <span className="text-white/50">•</span>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={18} />
                        <span className="text-sm">{user.location}</span>
                      </div>
                    </>
                  )}
                </motion.div>

                {/* Stats badges */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center md:justify-start gap-3 mb-6"
                >
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Star size={20} className="text-yellow-300 fill-current" />
                    <span className="text-white font-bold text-lg">
                      {user.rating ? Number(user.rating).toFixed(1) : '0.0'}
                    </span>
                    <span className="text-white/80 text-sm">
                      ({user.total_ratings || 0} baho)
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Zap size={18} className="text-yellow-300" />
                    <span className="text-white font-bold">
                      {user.skill_credits || 0}
                    </span>
                    <span className="text-white/80 text-sm">credits</span>
                  </div>
                </motion.div>

                {/* Action buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap gap-3 justify-center md:justify-start"
                >
                  <button
                    onClick={handleOpenEditModal}
                    className="px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <Edit size={20} />
                    Profilni Tahrirlash
                  </button>
                  <button
                    onClick={() => setShowSettingsModal(true)}
                    className="px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <Settings size={20} />
                    Sozlamalar
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Bio */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Users className="text-blue-500" size={20} />
                Haqida
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {user.bio || 'Bio qo\'shilmagan. Profilni tahrirlash orqali bio qo\'shing.'}
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Trophy className="text-yellow-500" size={20} />
                Statistika
              </h3>
              
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-600">O'rgatilgan</span>
                    <span className="text-2xl font-bold text-green-600">
                      {user.completed_swaps_as_teacher || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    <span>{user.total_teaching_hours || 0} soat</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-600">O'rganilgan</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {user.completed_swaps_as_learner || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    <span>{user.total_learning_hours || 0} soat</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-600">Jami</span>
                    <span className="text-2xl font-bold text-purple-600">
                      {(user.completed_swaps_as_teacher || 0) + (user.completed_swaps_as_learner || 0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <TrendingUp size={12} />
                    <span>swap operatsiyalari</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Achievements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Award className="text-orange-500" size={20} />
                Yutuqlar
              </h3>
              
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: '🏆', name: 'Mentor', color: 'from-yellow-400 to-orange-500' },
                  { icon: '🎓', name: 'Student', color: 'from-blue-400 to-cyan-500' },
                  { icon: '⭐', name: 'Rising Star', color: 'from-purple-400 to-pink-500' },
                  { icon: '🔥', name: 'Streak', color: 'from-red-400 to-orange-500' },
                  { icon: '💎', name: 'Premium', color: 'from-indigo-400 to-purple-500' },
                  { icon: '🎯', name: 'Expert', color: 'from-green-400 to-emerald-500' },
                ].map((achievement, index) => (
                  <div
                    key={index}
                    className={`aspect-square bg-gradient-to-br ${achievement.color} rounded-xl flex flex-col items-center justify-center p-3 shadow-lg hover:scale-110 transition-transform cursor-pointer`}
                  >
                    <div className="text-3xl mb-1">{achievement.icon}</div>
                    <p className="text-white text-xs font-semibold text-center">{achievement.name}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Skills */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                <Zap className="text-blue-500" size={24} />
                Mening Ko'nikmalarim
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { name: 'Python Programming', level: 'Expert', color: 'blue', score: 95 },
                  { name: 'JavaScript & React', level: 'Advanced', color: 'green', score: 88 },
                  { name: 'UI/UX Design', level: 'Intermediate', color: 'purple', score: 75 },
                  { name: 'Django Backend', level: 'Expert', color: 'orange', score: 92 },
                ].map((skill, index) => (
                  <div
                    key={index}
                    className="relative bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 transition">
                        {skill.name}
                      </h4>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full bg-${skill.color}-100 text-${skill.color}-600`}>
                        {skill.level}
                      </span>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-gray-500">Darajasi</span>
                        <span className="text-xs font-bold text-gray-700">{skill.score}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.score}%` }}
                          transition={{ delay: 1.2 + index * 0.1, duration: 0.8 }}
                          className={`h-full bg-gradient-to-r from-${skill.color}-400 to-${skill.color}-600 rounded-full`}
                        ></motion.div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => router.push('/skills')}
                className="mt-6 w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                Ko'nikmalarni Boshqarish
              </button>
            </motion.div>

            {/* Activity Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                <TrendingUp className="text-purple-500" size={24} />
                So'nggi Faoliyat
              </h3>
              
              <div className="space-y-4">
                {[
                  { 
                    action: 'Python o\'rgatdingiz',
                    partner: 'Alisher Karimov',
                    date: '2 kun oldin',
                    type: 'teach',
                    icon: '📚',
                    color: 'green'
                  },
                  { 
                    action: 'React o\'rgandingiz',
                    partner: 'Madina Toshmatova',
                    date: '5 kun oldin',
                    type: 'learn',
                    icon: '🎓',
                    color: 'blue'
                  },
                  { 
                    action: 'Yangi ko\'nikma qo\'shdingiz',
                    skill: 'DevOps',
                    date: '1 hafta oldin',
                    type: 'skill',
                    icon: '⭐',
                    color: 'purple'
                  },
                  { 
                    action: 'UI/UX Design o\'rgatdingiz',
                    partner: 'Shohruh Abdullayev',
                    date: '2 hafta oldin',
                    type: 'teach',
                    icon: '📚',
                    color: 'green'
                  },
                ].map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.3 + index * 0.1 }}
                    className="flex items-start gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200 hover:shadow-md transition-all group"
                  >
                    <div className={`p-3 rounded-xl bg-gradient-to-br from-${activity.color}-100 to-${activity.color}-200 group-hover:scale-110 transition-transform`}>
                      <span className="text-2xl">{activity.icon}</span>
                    </div>
                    
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 group-hover:text-blue-600 transition">
                        {activity.action}
                      </p>
                      {activity.partner && (
                        <p className="text-sm text-gray-600 mt-0.5">
                          Sherik: <span className="font-medium">{activity.partner}</span>
                        </p>
                      )}
                      {activity.skill && (
                        <p className="text-sm text-gray-600 mt-0.5">
                          Ko'nikma: <span className="font-medium">{activity.skill}</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Clock size={12} />
                        {activity.date}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowEditModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 p-8 text-center relative">
              <button
                onClick={() => setShowEditModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition"
              >
                <X size={24} />
              </button>
              
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <Edit className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-2">Profilni Tahrirlash</h2>
              <p className="text-white/90 text-sm">Ma'lumotlaringizni yangilang</p>
            </div>

            {/* Form */}
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Avatar Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Profil rasmi
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {editForm.avatar ? (
                      <img
                        src={editForm.avatar}
                        alt="Avatar"
                        className="w-24 h-24 rounded-full object-cover border-4 border-purple-500 shadow-lg"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                        <User className="text-white" size={40} />
                      </div>
                    )}
                    {editForm.avatar && (
                      <button
                        onClick={() => setEditForm(prev => ({ ...prev, avatar: '' }))}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors shadow-lg"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold cursor-pointer hover:shadow-xl transition-all inline-flex items-center gap-2">
                      <Camera size={18} />
                      <span>Rasm yuklash</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-gray-500 mt-2">JPG, PNG (max 5MB)</p>
                  </div>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  To'liq Ism
                </label>
                <input
                  type="text"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
                  placeholder="Bahriddin Baxadev"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
                  placeholder="baxadev0121@gmail.com"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Manzil
                </label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
                  placeholder="Buxoro viloyat"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition resize-none"
                  placeholder="O'zingiz haqingizda ma'lumot..."
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Telefon
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition"
                  placeholder="+998 90 123 45 67"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveProfile}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all"
                >
                  Saqlash
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Bekor qilish
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-center relative">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white transition"
              >
                <X size={24} />
              </button>
              
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                <Settings className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-2">Sozlamalar</h2>
              <p className="text-white/90 text-sm">Profil va ilova sozlamalarini boshqaring</p>
            </div>

            {/* Settings Options */}
            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              {/* Account Settings */}
              <button
                onClick={() => {
                  setShowSettingsModal(false);
                  router.push('/settings/account');
                }}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <User className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Akkaunt</h3>
                    <p className="text-xs text-gray-600">
                      Email, parol, shaxsiy ma'lumotlarni tahrirlash
                    </p>
                  </div>
                  
                  <div className="text-blue-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Privacy */}
              <button
                onClick={() => alert('🔒 Maxfiylik\n\nKim sizning profilingizni ko\'rishi mumkinligini boshqaring.\nProduction\'da to\'liq funksional!')}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Lock className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Maxfiylik</h3>
                    <p className="text-xs text-gray-600">
                      Ko'rinish, bloklash, xavfsizlik sozlamalari
                    </p>
                  </div>
                  
                  <div className="text-green-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Notifications */}
              <button
                onClick={() => alert('🔔 Bildirishnomalar\n\nEmail, push, SMS bildirishnomalarini sozlang.\nProduction\'da to\'liq funksional!')}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 hover:border-yellow-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Bell className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Bildirishnomalar</h3>
                    <p className="text-xs text-gray-600">
                      Email, push va SMS bildirishnomalar
                    </p>
                  </div>
                  
                  <div className="text-yellow-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Appearance */}
              <button
                onClick={() => alert('🎨 Ko\'rinish\n\nDark mode, til, shrift o\'lchamini sozlang.\nProduction\'da to\'liq funksional!')}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Eye className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Ko'rinish</h3>
                    <p className="text-xs text-gray-600">
                      Tema, til, shrift sozlamalari
                    </p>
                  </div>
                  
                  <div className="text-purple-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Language */}
              <button
                onClick={() => alert('🌐 Til\n\nIlova tilini o\'zgartiring (O\'zbek, Rus, Ingliz).\nProduction\'da to\'liq funksional!')}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-cyan-50 to-blue-50 border-2 border-cyan-200 hover:border-cyan-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Globe className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Til</h3>
                    <p className="text-xs text-gray-600">
                      O'zbek, Rus, Ingliz tillarini tanlash
                    </p>
                  </div>
                  
                  <div className="text-cyan-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Devices */}
              <button
                onClick={() => alert('📱 Qurilmalar\n\nUlangan qurilmalarni ko\'ring va boshqaring.\nProduction\'da to\'liq funksional!')}
                className="w-full text-left p-5 rounded-2xl bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 hover:border-red-400 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-pink-600 text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Smartphone className="w-6 h-6" strokeWidth={2.5} />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Qurilmalar</h3>
                    <p className="text-xs text-gray-600">
                      Ulangan qurilmalarni boshqarish
                    </p>
                  </div>
                  
                  <div className="text-red-500 group-hover:translate-x-1 transition-transform">
                    <ArrowLeft className="w-5 h-5 transform rotate-180" />
                  </div>
                </div>
              </button>

              {/* Close button */}
              <button
                onClick={() => setShowSettingsModal(false)}
                className="w-full mt-4 px-6 py-3 text-gray-600 hover:text-gray-800 font-semibold transition"
              >
                Yopish
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
