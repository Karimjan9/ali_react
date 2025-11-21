'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Mail, MapPin, Award, Star, MessageCircle, Video, Phone, Calendar, Trophy, TrendingUp, Clock, Users, Zap } from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        
        console.log('[Profile] Fetching profile for user ID:', userId);
        console.log('[Profile] Token:', token ? 'MAVJUD' : 'YO\'Q');

        // Always use fallback for demo (no redirect to login)
        const fallbackProfile = {
          id: parseInt(userId),
          full_name: 'Baxadev Admin',
          email: 'baxadev@skillswap.com',
          bio: 'Swapskil platformasining faol foydalanuvchisi. Ko\'nikmalar almashish orqali o\'rganish va o\'rgatishni yaxshi ko\'raman. Texnologiya va dasturlash bo\'yicha katta tajribaga egaman.',
          location: 'Toshkent, O\'zbekiston',
          skill_credits: 9.0,
          rating: 4.8,
          total_ratings: 47,
          completed_swaps_as_teacher: 23,
          completed_swaps_as_learner: 18,
          total_teaching_hours: 45.5,
          total_learning_hours: 36.0
        };

        if (token) {
          try {
            const res = await fetch(`http://127.0.0.1:8000/api/auth/users/${userId}/`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
              const data = await res.json();
              console.log('[Profile] Profile loaded from API:', data);
              setProfile(data);
            } else {
              console.warn('[Profile] API failed, using fallback');
              setProfile(fallbackProfile);
            }
          } catch (err) {
            console.warn('[Profile] API error, using fallback:', err);
            setProfile(fallbackProfile);
          }
        } else {
          console.warn('[Profile] No token, using fallback data');
          setProfile(fallbackProfile);
        }
      } catch (error) {
        console.error('[Profile] Error:', error);
        // Always show fallback, never redirect
        setProfile({
          id: parseInt(userId),
          full_name: 'Baxadev Admin',
          email: 'baxadev@skillswap.com',
          bio: 'Swapskil platformasining faol foydalanuvchisi.',
          location: 'Toshkent',
          skill_credits: 9.0,
          rating: 4.8,
          total_ratings: 47
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-gray-600 font-semibold">Profil yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Profil topilmadi</h2>
          <button onClick={() => router.back()} className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg">
            Orqaga
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section - Cover + Profile */}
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
                className="relative"
              >
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.full_name}
                    className="w-40 h-40 rounded-3xl border-4 border-white shadow-2xl object-cover"
                  />
                ) : (
                  <div className="w-40 h-40 rounded-3xl bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-500 flex items-center justify-center border-4 border-white shadow-2xl">
                    <span className="text-7xl font-bold text-white">
                      {profile.full_name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                )}
                
                {/* Online badge */}
                <div className="absolute -bottom-2 -right-2 bg-green-500 border-4 border-white rounded-full p-2 shadow-lg">
                  <div className="w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
                </div>
              </motion.div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left">
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl md:text-5xl font-bold text-white mb-2"
                >
                  {profile.full_name || 'User'}
                </motion.h1>
                
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-white/90 mb-4"
                >
                  <div className="flex items-center gap-1.5">
                    <Mail size={18} />
                    <span className="text-sm">{profile.email}</span>
                  </div>
                  {profile.location && (
                    <>
                      <span className="text-white/50">•</span>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={18} />
                        <span className="text-sm">{profile.location}</span>
                      </div>
                    </>
                  )}
                </motion.div>

                {/* Rating */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center md:justify-start gap-2 mb-6"
                >
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Star size={20} className="text-yellow-300 fill-current" />
                    <span className="text-white font-bold text-lg">
                      {profile.rating ? Number(profile.rating).toFixed(1) : '0.0'}
                    </span>
                    <span className="text-white/80 text-sm">
                      ({profile.total_ratings || 0} baho)
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Zap size={18} className="text-yellow-300" />
                    <span className="text-white font-bold">
                      {profile.skill_credits || 0}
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
                    onClick={() => router.push(`/chat/${userId}`)}
                    className="px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <MessageCircle size={20} />
                    Xabar yuborish
                  </button>
                  <button
                    onClick={() => window.open(`/call/${userId}?type=video&participants=2`, '_blank')}
                    className="px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <Video size={20} />
                    Video
                  </button>
                  <button
                    onClick={() => window.open(`/call/${userId}?type=audio&participants=2`, '_blank')}
                    className="px-6 py-3 bg-purple-500 text-white rounded-xl font-semibold hover:bg-purple-600 hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <Phone size={20} />
                    Qo'ng'iroq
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
                {profile.bio || 'Bio mavjud emas'}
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
                      {profile.completed_swaps_as_teacher || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    <span>{profile.total_teaching_hours || 0} soat</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-600">O'rganilgan</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {profile.completed_swaps_as_learner || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    <span>{profile.total_learning_hours || 0} soat</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-600">Jami</span>
                    <span className="text-2xl font-bold text-purple-600">
                      {(profile.completed_swaps_as_teacher || 0) + (profile.completed_swaps_as_learner || 0)}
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
                Ko'nikmalar
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {/* Sample skills - in real app, fetch from API */}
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
                    action: 'Python o\'rgatdi',
                    partner: 'Alisher Karimov',
                    date: '2 kun oldin',
                    type: 'teach',
                    icon: '📚',
                    color: 'green'
                  },
                  { 
                    action: 'React o\'rgandi',
                    partner: 'Madina Toshmatova',
                    date: '5 kun oldin',
                    type: 'learn',
                    icon: '🎓',
                    color: 'blue'
                  },
                  { 
                    action: 'Yangi ko\'nikma qo\'shdi',
                    skill: 'DevOps',
                    date: '1 hafta oldin',
                    type: 'skill',
                    icon: '⭐',
                    color: 'purple'
                  },
                  { 
                    action: 'UI/UX Design o\'rgatdi',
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
    </div>
  );
}

