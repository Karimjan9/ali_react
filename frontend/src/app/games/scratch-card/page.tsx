'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import ScratchCardGame from '@/components/ScratchCardGame';
import { motion } from 'framer-motion';

export default function ScratchCardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [totalEarned, setTotalEarned] = useState(0);
  const [gamesPlayed, setGamesPlayed] = useState(0);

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
  }, [router]);

  const handleComplete = async (credits: number) => {
    try {
      console.log('[Scratch Card] Yutildi:', credits, '💎');
      const token = localStorage.getItem('token');
      console.log('[Scratch Card] Token:', token ? 'Mavjud' : 'YO\'Q!');
      
      const res = await fetch('http://127.0.0.1:8000/api/gamification/play-game/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          game_type: 'scratch_card',
          credits_won: credits
        })
      });

      console.log('[Scratch Card] API Response Status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('[Scratch Card] API Response:', data);
        console.log('[Scratch Card] Yangi balans:', data.new_balance, '💎');
        
        setTotalEarned(prev => prev + credits);
        setGamesPlayed(prev => prev + 1);
        
        // Update user balance in localStorage
        if (user) {
          const updatedUser = { ...user, skill_credits: data.new_balance };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          console.log('[Scratch Card] ✅ localStorage yangilandi!');
          console.log('[Scratch Card] Yangi user:', updatedUser);
          
          // Navbar'ni yangilash uchun event dispatch
          window.dispatchEvent(new Event('creditsUpdated'));
          console.log('[Scratch Card] 🔔 Navbar\'ga yangilanish signali yuborildi!');
        } else {
          console.warn('[Scratch Card] ⚠️ User yo\'q, localStorage yangilanmadi!');
        }
      } else {
        const errorData = await res.json();
        console.error('[Scratch Card] ❌ API Error:', errorData);
      }
    } catch (error) {
      console.error('[Scratch Card] ❌ Failed to save game result:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎫 Scratch Card
          </h1>
          <p className="text-gray-600">
            Kartani oching va sovg'angizni oling!
          </p>
        </motion.div>

        {/* Stats */}
        {totalEarned > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="grid grid-cols-2 gap-4 mb-6"
          >
            <div className="bg-white p-4 rounded-xl shadow-lg text-center">
              <div className="text-3xl font-bold text-green-600">
                +{totalEarned} 💎
              </div>
              <div className="text-sm text-gray-600">Jami yutildi</div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-lg text-center">
              <div className="text-3xl font-bold text-purple-600">
                {gamesPlayed} 🎮
              </div>
              <div className="text-sm text-gray-600">O'yinlar</div>
            </div>
          </motion.div>
        )}

        {/* Game */}
        <ScratchCardGame onComplete={handleComplete} />

        {/* Back Button */}
        <div className="text-center mt-8">
          <a
            href="/games"
            className="inline-block bg-gray-200 text-gray-800 px-6 py-3 rounded-xl font-bold hover:bg-gray-300 transition"
          >
            ← O'yinlar bo'limiga qaytish
          </a>
        </div>
      </div>
    </div>
  );
}

