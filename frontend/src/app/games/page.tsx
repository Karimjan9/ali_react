'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import SpinWheelGame from '@/components/SpinWheelGame';
import DailyRewardModal from '@/components/DailyRewardModal';

export default function GamesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [spinConfig, setSpinConfig] = useState<any>(null);
  const [dailyReward, setDailyReward] = useState<any>(null);
  const [showDailyModal, setShowDailyModal] = useState(false);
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

    fetchGameData();
  }, [router]);

  const fetchGameData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch spin wheel status
      const spinRes = await fetch('http://127.0.0.1:8000/api/gamification/spin-wheel/status/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const spinData = await spinRes.json();
      setSpinConfig(spinData);

      // Fetch daily reward status
      const dailyRes = await fetch('http://127.0.0.1:8000/api/gamification/daily-reward/status/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dailyData = await dailyRes.json();
      setDailyReward(dailyData);

      // Auto-show daily modal if can claim
      if (dailyData.can_claim) {
        setShowDailyModal(true);
      }

      // Fetch stats
      const statsRes = await fetch('http://127.0.0.1:8000/api/gamification/stats/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch game data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSpin = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch('http://127.0.0.1:8000/api/gamification/spin-wheel/play/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      throw new Error('Spin failed');
    }

    return res.json();
  };

  const handleClaimDaily = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch('http://127.0.0.1:8000/api/gamification/daily-reward/claim/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await res.json();
    
    // Update localStorage and trigger navbar refresh
    if (data.new_balance && user) {
      const updatedUser = { ...user, skill_credits: data.new_balance };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('creditsUpdated'));
      console.log('[Daily Reward] 🔔 Navbar\'ga yangilanish signali yuborildi!');
    }
    
    return data;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-purple-600">Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <DashboardNavbar />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎮 O'yinlar
          </h1>
          <p className="text-gray-600">
            O'yinlar o'ynab kredit yutib oling!
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-orange-600">{stats.daily_streak} 🔥</div>
              <div className="text-sm text-gray-600">Kunlik Streak</div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-purple-600">{stats.total_games_played} 🎮</div>
              <div className="text-sm text-gray-600">O'yinlar</div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-green-600">{stats.total_game_credits} 💎</div>
              <div className="text-sm text-gray-600">Yutilgan</div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-blue-600">{stats.current_balance} 💎</div>
              <div className="text-sm text-gray-600">Balans</div>
            </div>
          </div>
        )}

        {/* Game Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Reward Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-1">🎁 Kunlik Sovg'a</h3>
                <p className="text-gray-600">Har kuni 1-7 kredit</p>
              </div>
              {dailyReward?.daily_reward && (
                <div className="text-right">
                  <div className="text-3xl font-bold text-orange-600">{dailyReward.daily_reward.current_streak} 🔥</div>
                  <div className="text-sm text-gray-600">Streak</div>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowDailyModal(true)}
              disabled={!dailyReward?.can_claim}
              className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {dailyReward?.can_claim ? '🎁 Olish' : '✅ Bugun olindi'}
            </button>

            {dailyReward?.daily_reward && (
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Eng uzun streak</div>
                  <div className="font-bold text-gray-800">{dailyReward.daily_reward.longest_streak} kun</div>
                </div>
                <div>
                  <div className="text-gray-600">Jami olindi</div>
                  <div className="font-bold text-gray-800">{dailyReward.daily_reward.total_rewards_claimed} marta</div>
                </div>
              </div>
            )}
          </div>

          {/* Spin Wheel Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1">🎰 G'ildirak</h3>
              <p className="text-gray-600">Har kuni 3 ta aylanish</p>
            </div>

            {spinConfig && (
              <div className="text-center">
                <div className="text-6xl mb-4">🎰</div>
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  {spinConfig.spins_remaining}/3
                </div>
                <div className="text-gray-600 mb-4">Aylanishlar qoldi</div>
                
                <a
                  href="/games/spin-wheel"
                  className="inline-block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition"
                >
                  🎰 O'ynash
                </a>

                <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                  <div>Jami aylantirishlar: {spinConfig.total_spins}</div>
                </div>
              </div>
            )}
          </div>

          {/* Quiz Game Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1">🧩 Quiz O'yini</h3>
              <p className="text-gray-600">10 ta savol, har biri 0.5 kredit</p>
            </div>

            <div className="text-center">
              <div className="text-6xl mb-4">🧠</div>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                0-5 💎
              </div>
              <div className="text-gray-600 mb-4">Maksimal yutuq</div>
              
              <a
                href="/games/quiz"
                className="inline-block w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition"
              >
                🧩 O'ynash
              </a>

              <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                <div>Dasturlash savollariga javob bering!</div>
              </div>
            </div>
          </div>

          {/* Memory Card Game */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1">🃏 Memory Game</h3>
              <p className="text-gray-600">Kartalarni juftini toping</p>
            </div>

            <div className="text-center">
              <div className="text-6xl mb-4">🎴</div>
              <div className="text-4xl font-bold text-green-600 mb-2">
                1-5 💎
              </div>
              <div className="text-gray-600 mb-4">Tezlikka qarab</div>
              
              <a
                href="/games/memory"
                className="inline-block w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition"
              >
                🃏 O'ynash
              </a>

              <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                <div>8 juft kartani eslang va toping!</div>
              </div>
            </div>
          </div>

          {/* Number Guessing Game */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1">🎯 Raqamni Topish</h3>
              <p className="text-gray-600">1-100 orasidan toping</p>
            </div>

            <div className="text-center">
              <div className="text-6xl mb-4">🔢</div>
              <div className="text-4xl font-bold text-red-600 mb-2">
                1-5 💎
              </div>
              <div className="text-gray-600 mb-4">Urinishga qarab</div>
              
              <a
                href="/games/guess-number"
                className="inline-block w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition"
              >
                🎯 O'ynash
              </a>

              <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                <div>Kamroq urinishda ko'proq kredit!</div>
              </div>
            </div>
          </div>

          {/* Scratch Card Game */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="mb-4">
              <h3 className="text-2xl font-bold text-gray-800 mb-1">🎫 Scratch Card</h3>
              <p className="text-gray-600">Kartani oching!</p>
            </div>

            <div className="text-center">
              <div className="text-6xl mb-4">🎁</div>
              <div className="text-4xl font-bold text-yellow-600 mb-2">
                0.5-10 💎
              </div>
              <div className="text-gray-600 mb-4">Tasodifiy sovg'a</div>
              
              <a
                href="/games/scratch-card"
                className="inline-block w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition"
              >
                🎫 O'ynash
              </a>

              <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
                <div>Omadingizni sinab ko'ring!</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Reward Modal */}
      <DailyRewardModal
        isOpen={showDailyModal}
        onClose={() => setShowDailyModal(false)}
        onClaim={handleClaimDaily}
      />
    </div>
  );
}

