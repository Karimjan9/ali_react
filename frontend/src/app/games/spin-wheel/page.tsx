'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import SpinWheelGame from '@/components/SpinWheelGame';

export default function SpinWheelPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [spinConfig, setSpinConfig] = useState<any>(null);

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

    fetchSpinConfig();
  }, [router]);

  const fetchSpinConfig = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/gamification/spin-wheel/status/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSpinConfig(data);
    } catch (error) {
      console.error('Failed to fetch spin config:', error);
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
      const error = await res.json();
      throw new Error(error.error || 'Spin failed');
    }

    const data = await res.json();
    
    // Update localStorage and trigger navbar refresh
    if (data.new_balance && user) {
      const updatedUser = { ...user, skill_credits: data.new_balance };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('creditsUpdated'));
      console.log('[Spin Wheel] 🔔 Navbar\'ga yangilanish signali yuborildi! New balance:', data.new_balance);
    }
    
    return data;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-purple-600">Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">
            🎰 G'ildirak O'yini
          </h1>
          <p className="text-gray-600 text-lg">
            G'ildirakni aylantirib kredit yutib oling!
          </p>
        </div>

        {/* Game Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          {spinConfig && (
            <SpinWheelGame
              spinsRemaining={spinConfig.spins_remaining}
              onSpin={handleSpin}
              onSpinComplete={fetchSpinConfig}
            />
          )}
        </div>

        {/* Back Button */}
        <div className="text-center mt-6">
          <a
            href="/games"
            className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 font-semibold transition"
          >
            ← O'yinlarga qaytish
          </a>
        </div>
      </div>
    </div>
  );
}

