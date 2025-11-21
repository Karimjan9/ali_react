'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, RotateCcw, XCircle } from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';

export default function TrashPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deletedSkills, setDeletedSkills] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userStr));
    fetchDeletedSkills();
  }, [router]);

  const fetchDeletedSkills = async () => {
    try {
      const token = localStorage.getItem('token');
      
      console.log('[Trash] 🗑️ Fetching deleted skills...');
      
      const response = await fetch('http://127.0.0.1:8000/api/skills/trash/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const skillsList = data.results || data;
        console.log('[Trash] ✅ Deleted skills:', skillsList.length);
        setDeletedSkills(skillsList);
      } else {
        console.error('[Trash] ❌ Failed to fetch:', response.status);
      }
    } catch (error) {
      console.error('[Trash] ❌ Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (skillId: number, skillName: string) => {
    if (!confirm(`"${skillName}" ko'nikmasini qayta tiklamoqchimisiz?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      console.log('[Trash] ♻️ Restoring skill:', skillId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/skills/trash/${skillId}/restore/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      if (response.ok) {
        console.log('[Trash] ✅ Skill restored:', skillId);
        setDeletedSkills(prev => prev.filter(s => s.id !== skillId));
        alert('✅ Ko\'nikma muvaffaqiyatli qayta tiklandi!');
      } else {
        console.error('[Trash] ❌ Restore failed:', response.status);
        alert('❌ Qayta tiklashda xatolik');
      }
    } catch (error) {
      console.error('[Trash] ❌ Error:', error);
      alert('❌ Serverga ulanib bo\'lmadi');
    }
  };

  const handlePermanentDelete = async (skillId: number, skillName: string) => {
    if (!confirm(`"${skillName}" ko'nikmasini BUTUNLAY o'chirmoqchimisiz?\n\nDiqqat: Bu harakatni bekor qilib bo'lmaydi!`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      console.log('[Trash] 🗑️💀 Permanently deleting skill:', skillId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/skills/trash/${skillId}/permanent-delete/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      if (response.ok) {
        console.log('[Trash] ✅ Skill permanently deleted:', skillId);
        setDeletedSkills(prev => prev.filter(s => s.id !== skillId));
        alert('✅ Ko\'nikma butunlay o\'chirildi!');
      } else {
        console.error('[Trash] ❌ Permanent delete failed:', response.status);
        alert('❌ O\'chirishda xatolik');
      }
    } catch (error) {
      console.error('[Trash] ❌ Error:', error);
      alert('❌ Serverga ulanib bo\'lmadi');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNavbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Trash2 className="h-8 w-8 text-gray-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              O'chirilgan Ko'nikmalar
            </h1>
          </div>
          <p className="text-gray-600">
            O'chirilgan ko'nikmalarni qayta tiklang yoki butunlay o'chiring
          </p>
        </div>

        {/* Info Alert */}
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="text-2xl">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 mb-1">Muhim eslatma</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• O'chirilgan ko'nikmalar 30 kun davomida saqlanadi</li>
                <li>• ♻️ <strong>Qayta tiklash</strong> - Ko'nikma faol holatga qaytadi</li>
                <li>• 🗑️ <strong>Butunlay o'chirish</strong> - Ko'nikma butunlay yo'qoladi (bekor qilib bo'lmaydi!)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Deleted Skills List */}
        {deletedSkills.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              O'chirilgan ko'nikmalar yo'q
            </h3>
            <p className="text-gray-500">
              Barcha ko'nikmalaringiz faol holatda!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {deletedSkills.map((skill) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-800">{skill.name}</h3>
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-semibold capitalize">
                        {skill.level}
                      </span>
                      {skill.can_teach && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                          📚 O'rgataman
                        </span>
                      )}
                      {skill.want_to_learn && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                          🎯 O'rganmoqchiman
                        </span>
                      )}
                    </div>
                    
                    {skill.description && (
                      <p className="text-gray-600 mb-3">{skill.description}</p>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>⭐ {skill.avg_rating ? Number(skill.avg_rating).toFixed(1) : '0.0'}</span>
                      <span>🎯 AI: {skill.ai_score || 0}</span>
                      <span className="text-red-600">
                        🗑️ O'chirilgan: {new Date(skill.updated_at).toLocaleDateString('uz-UZ')}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => handleRestore(skill.id, skill.name)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
                      title="Qayta tiklash"
                    >
                      <RotateCcw size={18} />
                      Qayta Tiklash
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(skill.id, skill.name)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
                      title="Butunlay o'chirish"
                    >
                      <XCircle size={18} />
                      Butunlay O'chirish
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Stats */}
        {deletedSkills.length > 0 && (
          <div className="mt-6 bg-gray-100 rounded-xl p-4 text-center">
            <p className="text-gray-700">
              Jami: <strong className="text-red-600">{deletedSkills.length}</strong> ta o'chirilgan ko'nikma
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

