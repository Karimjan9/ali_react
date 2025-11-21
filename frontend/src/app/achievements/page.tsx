'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';

export default function AchievementsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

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

    fetchAchievements();
  }, [router]);

  const fetchAchievements = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/gamification/achievements/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setAchievements(data.achievements || []);
      setStats({
        total: data.total_achievements,
        unlocked: data.unlocked_count,
        percentage: data.completion_percentage
      });
    } catch (error) {
      console.error('Failed to fetch achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-blue-600">Yuklanmoqda...</div>
      </div>
    );
  }

  const unlocked = achievements.filter(a => a.is_unlocked);
  const locked = achievements.filter(a => !a.is_unlocked);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <DashboardNavbar />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🏆 Yutuqlar
          </h1>
          <p className="text-gray-600">
            Vazifalarni bajarib yutuqlarga erishing!
          </p>
        </div>

        {/* Progress Stats */}
        {stats && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-3xl font-bold text-blue-600">
                  {stats.unlocked}/{stats.total}
                </div>
                <div className="text-gray-600">Ochilgan yutuqlar</div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-purple-600">
                  {stats.percentage}%
                </div>
                <div className="text-gray-600">Tugallandi</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${stats.percentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        )}

        {/* Unlocked Achievements */}
        {unlocked.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              ✅ Ochilgan ({unlocked.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {unlocked.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl shadow-md p-6 border-2 border-green-200"
                >
                  <div className="text-5xl mb-3">{achievement.achievement_details.icon}</div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">
                    {achievement.achievement_details.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {achievement.achievement_details.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="text-green-600 font-bold">
                      +{achievement.achievement_details.credits_reward} 💎
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(achievement.unlocked_at).toLocaleDateString('uz-UZ')}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Locked Achievements */}
        {locked.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              🔒 Qulflangan ({locked.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {locked.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-md p-6 border border-gray-200 opacity-75 hover:opacity-100 transition"
                >
                  <div className="text-5xl mb-3 grayscale">{achievement.achievement_details.icon}</div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">
                    {achievement.achievement_details.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {achievement.achievement_details.description}
                  </p>
                  
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Jarayon</span>
                      <span>{achievement.progress}/{achievement.achievement_details.required_value}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-purple-400"
                        style={{ width: `${achievement.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-purple-600 font-bold">
                    +{achievement.achievement_details.credits_reward} 💎
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

