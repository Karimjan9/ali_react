'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Video, MessageCircle, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function SwapsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [upcomingSwaps, setUpcomingSwaps] = useState<any[]>([]);
  const [completedSwaps, setCompletedSwaps] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');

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

    fetchSwaps();
  }, [router]);

  const fetchSwaps = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch upcoming swaps
      const upcomingRes = await fetch('http://127.0.0.1:8000/api/swaps/upcoming/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (upcomingRes.ok) {
        const upcomingData = await upcomingRes.json();
        setUpcomingSwaps(Array.isArray(upcomingData) ? upcomingData : (upcomingData.results || []));
      } else {
        setUpcomingSwaps([]);
      }

      // Fetch completed swaps
      const completedRes = await fetch('http://127.0.0.1:8000/api/swaps/history/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (completedRes.ok) {
        const completedData = await completedRes.json();
        setCompletedSwaps(Array.isArray(completedData) ? completedData : (completedData.results || []));
      } else {
        setCompletedSwaps([]);
      }
    } catch (error) {
      console.error('Failed to fetch swaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Calendar className="text-blue-600" size={20} />;
      case 'in_progress': return <Clock className="text-orange-600" size={20} />;
      case 'completed': return <CheckCircle className="text-green-600" size={20} />;
      case 'cancelled': return <XCircle className="text-red-600" size={20} />;
      default: return <AlertCircle className="text-gray-600" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Rejalashtirilgan';
      case 'in_progress': return 'Jarayonda';
      case 'completed': return 'Tugallandi';
      case 'cancelled': return 'Bekor qilindi';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-blue-600">Yuklanmoqda...</div>
      </div>
    );
  }

  // Ensure swaps is always an array
  const swaps = Array.isArray(activeTab === 'upcoming' ? upcomingSwaps : completedSwaps) 
    ? (activeTab === 'upcoming' ? upcomingSwaps : completedSwaps)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <DashboardNavbar />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📅 Swap'lar
          </h1>
          <p className="text-gray-600">
            Rejalashtirilgan va tugallangan swap'laringiz
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-blue-600">{upcomingSwaps.length}</div>
                <div className="text-gray-600">Kutilayotgan</div>
              </div>
              <Calendar className="text-blue-600" size={40} />
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-green-600">{completedSwaps.length}</div>
                <div className="text-gray-600">Tugallangan</div>
              </div>
              <CheckCircle className="text-green-600" size={40} />
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-purple-600">{upcomingSwaps.length + completedSwaps.length}</div>
                <div className="text-gray-600">Jami</div>
              </div>
              <Clock className="text-purple-600" size={40} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-xl p-2 shadow-sm">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
              activeTab === 'upcoming'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Kutilayotgan ({upcomingSwaps.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
              activeTab === 'completed'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Tugallangan ({completedSwaps.length})
          </button>
        </div>

        {/* Swaps List */}
        {swaps.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">
              {activeTab === 'upcoming' ? '📅' : '✅'}
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {activeTab === 'upcoming' ? 'Rejalashtirilgan swap\'lar yo\'q' : 'Hali tugallanmagan'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'upcoming' 
                ? 'Ko\'nikmalarni kashf qiling va swap boshlang!' 
                : 'Birinchi swap\'ni tugating va natijalarni bu yerda ko\'ring'}
            </p>
            <a
              href="/explore"
              className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition"
            >
              Kashf qilish
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {swaps.map((swap) => (
              <motion.div
                key={swap.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
              >
                <div className="flex items-start gap-6">
                  {/* Partner Info */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <User size={32} className="text-white" />
                    </div>
                  </div>

                  {/* Swap Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          Swap sessiyasi
                        </h3>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(swap.status)}
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(swap.status)}`}>
                            {getStatusText(swap.status)}
                          </span>
                        </div>
                      </div>
                      {swap.confirmed_date && (
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Vaqt:</div>
                          <div className="font-semibold text-gray-800">
                            {new Date(swap.confirmed_date).toLocaleDateString('uz-UZ')}
                          </div>
                          <div className="text-sm text-gray-600">
                            {new Date(swap.confirmed_date).toLocaleTimeString('uz-UZ', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Clock size={16} />
                        <span>{swap.duration_minutes || 60} daqiqa</span>
                      </div>
                      {swap.credits_amount && (
                        <div>
                          <span className="font-semibold">{swap.credits_amount} 💎</span> kredit
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    {swap.status === 'scheduled' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => router.push(`/chat/${swap.sender_details?.id || swap.receiver_details?.id}`)}
                          className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition"
                        >
                          <MessageCircle size={18} />
                          Chat
                        </button>
                        <button
                          onClick={() => router.push(`/call/video/${swap.sender_details?.id || swap.receiver_details?.id}`)}
                          className="flex items-center gap-2 bg-purple-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-600 transition"
                        >
                          <Video size={18} />
                          Video
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
