'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';
import { Check, X, MessageCircle, Video, Phone, Clock, User, Trash2 } from 'lucide-react';

export default function RequestsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userStr));
    
    // Check URL params for tab
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'sent') {
      setActiveTab('sent');
      console.log('[Requests] Opening Sent tab from URL parameter');
    }
    
    fetchRequests();
    
    // Mark requests as read (clear notification badge)
    markRequestsAsRead();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchRequests, 10000);
    return () => clearInterval(interval);
  }, [router]);

  const markRequestsAsRead = () => {
    console.log('[Requests] 📖 Marking requests as read...');
    
    // Mark all received requests as read in localStorage
    const receivedRequests = JSON.parse(localStorage.getItem('received_requests') || '[]');
    const updatedRequests = receivedRequests.map((req: any) => ({ ...req, is_read: true }));
    localStorage.setItem('received_requests', JSON.stringify(updatedRequests));
    
    // Dispatch notification update event
    window.dispatchEvent(new Event('notificationsUpdated'));
    
    console.log('[Requests] ✅ Notification badge cleared');
  };

  const fetchRequests = async () => {
    try {
      setError(null);
      const token = localStorage.getItem('token');
      
      console.log('[Requests] Fetching requests...');
      console.log('[Requests] Token:', token ? 'exists' : 'missing');
      
      if (!token) {
        router.push('/login');
        return;
      }
      
      // Fetch received requests (as teacher)
      console.log('[Requests] Fetching received requests...');
      const receivedRes = await fetch('http://127.0.0.1:8000/api/swaps/?as_teacher=true', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('[Requests] Received response status:', receivedRes.status);
      
      if (receivedRes.ok) {
        const receivedData = await receivedRes.json();
        console.log('[Requests] Received data:', receivedData);
        const received = Array.isArray(receivedData) ? receivedData : (receivedData.results || []);
        console.log('[Requests] Received requests:', received.length);
        setReceivedRequests(received);
      } else {
        console.error('[Requests] Failed to fetch received requests:', receivedRes.status);
        const errorText = await receivedRes.text();
        console.error('[Requests] Error details:', errorText);
      }

      // Fetch sent requests (as learner)
      console.log('[Requests] Fetching sent requests...');
      const sentRes = await fetch('http://127.0.0.1:8000/api/swaps/?as_learner=true', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('[Requests] Sent response status:', sentRes.status);
      
      if (sentRes.ok) {
        const sentData = await sentRes.json();
        console.log('[Requests] Sent data:', sentData);
        const sent = Array.isArray(sentData) ? sentData : (sentData.results || []);
        console.log('[Requests] Sent requests:', sent.length);
        setSentRequests(sent);
      } else {
        console.error('[Requests] Failed to fetch sent requests:', sentRes.status);
        const errorText = await sentRes.text();
        console.error('[Requests] Error details:', errorText);
      }
    } catch (error) {
      console.error('[Requests] Failed to fetch requests:', error);
      setError('Arizalarni yuklab bo\'lmadi. Qaytadan urinib ko\'ring.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId: number) => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const currentUser = userStr ? JSON.parse(userStr) : null;
      
      console.log('[Requests] Accepting request:', requestId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/swaps/${requestId}/accept/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const acceptedRequest = await response.json();
        console.log('[Requests] Request accepted successfully', acceptedRequest);
        
        // Find the partner user
        const partnerId = activeTab === 'received' 
          ? acceptedRequest.learner || acceptedRequest.sender
          : acceptedRequest.receiver || acceptedRequest.teacher;
        
        const partnerDetails = activeTab === 'received'
          ? acceptedRequest.learner_details || acceptedRequest.sender_details
          : acceptedRequest.teacher_details || acceptedRequest.receiver_details;
        
        // Create chat in localStorage
        if (partnerId && partnerDetails) {
          const existingChats = JSON.parse(localStorage.getItem('all_chats') || '[]');
          
          // Check if chat already exists
          const existingChat = existingChats.find((chat: any) => chat.user.id === partnerId);
          
          if (!existingChat) {
            // Create new chat
            const newChat = {
              id: partnerId,
              user: {
                id: partnerId,
                full_name: partnerDetails.full_name || partnerDetails.name || 'Foydalanuvchi',
                avatar: partnerDetails.avatar || '',
                is_online: false
              },
              last_message: {
                content: 'Ariza qabul qilindi. Chatni boshlaymizmi?',
                timestamp: new Date().toISOString(),
                is_read: false,
                sender_id: currentUser?.id || 1
              },
              unread_count: 0,
              is_pinned: false,
              is_group: false
            };
            
            // Add to chats list
            const updatedChats = [newChat, ...existingChats];
            localStorage.setItem('all_chats', JSON.stringify(updatedChats));
            
            console.log('[Requests] ✅ Chat created and added to chats list:', newChat);
          } else {
            console.log('[Requests] ℹ️ Chat already exists for this user');
          }
        }
        
        fetchRequests();
        alert('✅ Ariza qabul qilindi! Chatlar bo\'limida chat yaratildi.');
      } else {
        console.error('[Requests] Accept failed:', response.status);
        alert('❌ Xatolik yuz berdi');
      }
    } catch (error) {
      console.error('[Requests] Failed to accept request:', error);
      alert('❌ Xatolik yuz berdi');
    }
  };

  const handleRejectRequest = async (requestId: number) => {
    try {
      const token = localStorage.getItem('token');
      console.log('[Requests] Declining request:', requestId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/swaps/${requestId}/decline/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        console.log('[Requests] Request declined successfully');
        fetchRequests();
        alert('✅ Ariza rad etildi.');
      } else {
        console.error('[Requests] Decline failed:', response.status);
        alert('❌ Xatolik yuz berdi');
      }
    } catch (error) {
      console.error('[Requests] Failed to decline request:', error);
      alert('❌ Xatolik yuz berdi');
    }
  };

  const handleDeleteRequest = async (requestId: number) => {
    if (!confirm('Ushbu arizani o\'chirmoqchimisiz?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      console.log('[Requests] 🗑️ Deleting request:', requestId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/swaps/${requestId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      if (response.ok || response.status === 204) {
        console.log('[Requests] ✅ Request deleted:', requestId);
        
        // Update state immediately
        setReceivedRequests(prev => prev.filter(r => r.id !== requestId));
        setSentRequests(prev => prev.filter(r => r.id !== requestId));
        
        alert('✅ Ariza muvaffaqiyatli o\'chirildi!');
      } else {
        console.error('[Requests] ❌ Failed to delete request:', response.status);
        alert('❌ Ariza o\'chirishda xatolik');
      }
    } catch (error) {
      console.error('[Requests] ❌ Error deleting request:', error);
      alert('❌ Serverga ulanib bo\'lmadi');
    }
  };

  const handleOpenChat = (requestId: number, partnerId: number) => {
    router.push(`/chat/${partnerId}`);
  };

  const handleStartVideoCall = (requestId: number, partnerId: number) => {
    router.push(`/call/video/${partnerId}`);
  };

  const handleStartVoiceCall = (requestId: number, partnerId: number) => {
    router.push(`/call/voice/${partnerId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Kutilmoqda';
      case 'accepted': return 'Qabul qilindi';
      case 'rejected': return 'Rad etildi';
      case 'completed': return 'Tugallandi';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⏳</div>
          <div className="text-2xl font-bold text-blue-600">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <DashboardNavbar />
        <div className="max-w-6xl mx-auto p-6">
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Xatolik</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchRequests();
              }}
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition"
            >
              Qayta urinish
            </button>
          </div>
        </div>
      </div>
    );
  }

  const requests = activeTab === 'received' ? receivedRequests : sentRequests;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <DashboardNavbar />

      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            📬 Arizalar
          </h1>
          <p className="text-gray-600">
            O'qitish va o'rganish arizalarini boshqaring
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-xl p-2 shadow-sm">
          <button
            onClick={() => setActiveTab('received')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
              activeTab === 'received'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Kelgan Arizalar ({receivedRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
              activeTab === 'sent'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Yuborilgan Arizalar ({sentRequests.length})
          </button>
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              {activeTab === 'received' ? 'Arizalar yo\'q' : 'Siz hali ariza yubormadingiz'}
            </h3>
            <p className="text-gray-600">
              {activeTab === 'received' 
                ? 'Sizga ariza kelganda bu yerda ko\'rinadi' 
                : 'Ko\'nikmalarni kashf qiling va ariza yuboring'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
              >
                <div className="flex items-start gap-4">
                  {/* User Avatar */}
                  <div className="flex-shrink-0">
                    {activeTab === 'received' ? (
                      request.learner_details?.avatar ? (
                        <img
                          src={request.learner_details.avatar}
                          alt={request.learner_details.full_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                          <User size={32} className="text-white" />
                        </div>
                      )
                    ) : (
                      request.teacher_details?.avatar ? (
                        <img
                          src={request.teacher_details.avatar}
                          alt={request.teacher_details.full_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
                          <User size={32} className="text-white" />
                        </div>
                      )
                    )}
                  </div>

                  {/* Request Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {activeTab === 'received' 
                            ? request.learner_details?.full_name 
                            : request.teacher_details?.full_name}
                        </h3>
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-semibold">Ko'nikma:</span> {request.requested_skill_name || 'N/A'}
                        </div>
                        {request.learner_skill_offer && activeTab === 'received' && (
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="font-semibold">Taklif qiladi:</span> {request.learner_skill_offer}
                          </div>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(request.status)}`}>
                        {getStatusText(request.status)}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-3 leading-relaxed">
                      {request.message || 'Xabar yo\'q'}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                      {request.duration && (
                        <div className="flex items-center gap-1">
                          <Clock size={16} />
                          <span>{request.duration} soat</span>
                        </div>
                      )}
                      {request.preferred_time && (
                        <div>
                          📅 {new Date(request.preferred_time).toLocaleString('uz-UZ')}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {activeTab === 'received' && request.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAcceptRequest(request.id)}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition flex items-center gap-2"
                          >
                            <Check size={18} />
                            Qabul Qilish
                          </button>
                          <button
                            onClick={() => handleRejectRequest(request.id)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition flex items-center gap-2"
                          >
                            <X size={18} />
                            Rad Etish
                          </button>
                        </>
                      )}

                      {request.status === 'accepted' && (
                        <>
                          <button
                            onClick={() => handleOpenChat(request.id, activeTab === 'received' ? request.learner : request.teacher)}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition flex items-center gap-2"
                          >
                            <MessageCircle size={18} />
                            Chat
                          </button>
                          <button
                            onClick={() => handleStartVideoCall(request.id, activeTab === 'received' ? request.learner : request.teacher)}
                            className="bg-purple-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-600 transition flex items-center gap-2"
                          >
                            <Video size={18} />
                            Video
                          </button>
                          <button
                            onClick={() => handleStartVoiceCall(request.id, activeTab === 'received' ? request.learner : request.teacher)}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition flex items-center gap-2"
                          >
                            <Phone size={18} />
                            Qo'ng'iroq
                          </button>
                        </>
                      )}
                      
                      {/* Delete button - available for all statuses */}
                      <button
                        onClick={() => handleDeleteRequest(request.id)}
                        className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-red-50 hover:text-red-600 transition flex items-center gap-2"
                        title="Arizani o'chirish"
                      >
                        <Trash2 size={18} />
                        O'chirish
                      </button>
                    </div>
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

