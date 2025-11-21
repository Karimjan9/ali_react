'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, TrendingUp, Award, Trash2, Edit } from 'lucide-react';
import SkillRadarChart from '@/components/charts/SkillRadarChart';
import DashboardNavbar from '@/components/DashboardNavbar';
import AddSkillModal from '@/components/AddSkillModal';

export default function SkillsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [skills, setSkills] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  // Fetch user's skills from API
  useEffect(() => {
    const fetchMySkills = async () => {
      try {
        const token = localStorage.getItem('token');
        
        console.log('\n╔═══════════════════════════════════════════════╗');
        console.log('║  🔍 KO\'NIKMALARNI BACKEND\'DAN OLISH        ║');
        console.log('╚═══════════════════════════════════════════════╝');
        console.log('[Skills] 🔑 Token:', token ? 'MAVJUD ✅' : 'YO\'Q ❌');
        
        if (!token) {
          console.error('[Skills] ❌ TOKEN YO\'Q! Login qiling!');
          return;
        }
        
        // Fetch my skills
        console.log('[Skills] 📡 API Request: GET /api/skills/my-skills/');
        const response = await fetch('http://127.0.0.1:8000/api/skills/my-skills/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log('[Skills] 📨 Response Status:', response.status);
        
        if (response.status === 401) {
          console.error('[Skills] ❌ TOKEN MUDDATI TUGAGAN! Qayta login qiling!');
          alert('⚠️ Sizning session muddati tugadi. Iltimos qayta login qiling.');
          return;
        }
        
        if (response.ok) {
          const data = await response.json();
          
          // Backend returns paginated response: { count, results }
          const skillsList = data.results || data;
          
          console.log('[Skills] ✅ Ko\'nikmalar olindi:', skillsList.length, 'ta');
          console.log('[Skills] 📋 Data:', data);
          console.log('[Skills] 📋 Skills List:', skillsList);
          setSkills(skillsList);
          
          if (skillsList.length === 0) {
            console.log('[Skills] ⚠️ Backend\'da ko\'nikma yo\'q. Yangi qo\'shing!');
          } else {
            console.log('[Skills] ✅ Ko\'nikmalar yuklandi:');
            skillsList.forEach((s: any, i: number) => {
              console.log(`  ${i + 1}. ${s.name} - ${s.can_teach ? '📚 O\'rgataman' : '🎯 O\'rganmoqchiman'}`);
            });
          }
        } else {
          console.error('[Skills] ❌ API Error:', response.status);
          const errorText = await response.text();
          console.error('[Skills] Error details:', errorText);
        }
        
        // Fetch categories
        const catResponse = await fetch('http://127.0.0.1:8000/api/skills/categories/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (catResponse.ok) {
          const catData = await catResponse.json();
          const categoriesList = catData.results || catData;
          console.log('[Skills] 📂 Categories received:', categoriesList.length);
          setCategories(categoriesList);
        }
        
        console.log('╔═══════════════════════════════════════════════╗');
        console.log('║  ✅ FETCH TUGADI                             ║');
        console.log('╚═══════════════════════════════════════════════╝\n');
      } catch (error) {
        console.error('[Skills] ❌ CRITICAL ERROR:', error);
      }
    };
    
    if (user) {
      fetchMySkills();
    }
  }, [user]);
  
  // Sample data - fallback uchun
  const [sampleSkills] = useState([
    // O'rgatadigan ko'nikmalar
    { id: 1, name: 'Python', level: 'expert', ai_score: 92, avg_rating: 4.8, can_teach: true, want_to_learn: false },
    { id: 2, name: 'JavaScript', level: 'advanced', ai_score: 85, avg_rating: 4.6, can_teach: true, want_to_learn: false },
    { id: 3, name: 'React', level: 'advanced', ai_score: 88, avg_rating: 4.7, can_teach: true, want_to_learn: false },
    { id: 4, name: 'Django', level: 'expert', ai_score: 90, avg_rating: 4.9, can_teach: true, want_to_learn: false },
    { id: 5, name: 'PostgreSQL', level: 'advanced', ai_score: 82, avg_rating: 4.5, can_teach: true, want_to_learn: false },
    { id: 6, name: 'Git & GitHub', level: 'advanced', ai_score: 86, avg_rating: 4.6, can_teach: true, want_to_learn: false },
    { id: 7, name: 'REST API', level: 'expert', ai_score: 91, avg_rating: 4.8, can_teach: true, want_to_learn: false },
    { id: 8, name: 'HTML/CSS', level: 'advanced', ai_score: 84, avg_rating: 4.5, can_teach: true, want_to_learn: false },
    
    // O'rganmoqchi bo'lgan ko'nikmalar
    { id: 9, name: 'UI/UX Design', level: 'beginner', ai_score: 35, avg_rating: 3.8, can_teach: false, want_to_learn: true },
    { id: 10, name: 'Machine Learning', level: 'intermediate', ai_score: 62, avg_rating: 4.1, can_teach: false, want_to_learn: true },
    { id: 11, name: 'DevOps', level: 'beginner', ai_score: 28, avg_rating: 3.5, can_teach: false, want_to_learn: true },
    { id: 12, name: 'Kubernetes', level: 'beginner', ai_score: 25, avg_rating: 3.2, can_teach: false, want_to_learn: true },
    { id: 13, name: 'AWS Cloud', level: 'intermediate', ai_score: 58, avg_rating: 4.0, can_teach: false, want_to_learn: true },
    { id: 14, name: 'Data Science', level: 'intermediate', ai_score: 65, avg_rating: 4.2, can_teach: false, want_to_learn: true },
    { id: 15, name: 'Mobile Development', level: 'beginner', ai_score: 32, avg_rating: 3.6, can_teach: false, want_to_learn: true },
    { id: 16, name: 'English Speaking', level: 'intermediate', ai_score: 55, avg_rating: 3.9, can_teach: false, want_to_learn: true },
  ]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userStr));
    setLoading(false);
  }, [router]);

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

  // ALWAYS use real skills from API, never show sample data
  console.log('[Skills Page] ═══════════════════════════════════');
  console.log('[Skills Page] 📊 Skills type:', typeof skills);
  console.log('[Skills Page] 📊 Skills is array?:', Array.isArray(skills));
  console.log('[Skills Page] 📊 Skills count:', Array.isArray(skills) ? skills.length : 'NOT AN ARRAY!');
  console.log('[Skills Page] 📋 Skills data:', skills);
  console.log('[Skills Page] 💾 Using: REAL DATA ONLY (no sample)');
  console.log('[Skills Page] ═══════════════════════════════════');
  
  // Ensure skills is always an array
  const skillsToDisplay = Array.isArray(skills) ? skills : [];
  
  const teachingSkills = skillsToDisplay.filter(s => s.can_teach);
  const learningSkills = skillsToDisplay.filter(s => s.want_to_learn);
  
  console.log('[Skills Page] 📚 O\'rgataman:', teachingSkills.length);
  console.log('[Skills Page] 🎯 O\'rganmoqchiman:', learningSkills.length);

  const handleAddSkill = async (newSkill: any) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://127.0.0.1:8000/api/skills/my-skills/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newSkill)
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('[Skills] New skill added:', data);
        setSkills([...skills, data]);
        setShowAddModal(false);
        alert('✅ Ko\'nikma muvaffaqiyatli qo\'shildi!');
      } else {
        console.error('[Skills] Failed to add skill');
        alert('❌ Ko\'nikma qo\'shishda xatolik');
      }
    } catch (error) {
      console.error('[Skills] Error adding skill:', error);
      alert('❌ Serverga ulanib bo\'lmadi');
    }
  };

  const handleDeleteSkill = async (skillId: number, skillName: string) => {
    if (!confirm(`"${skillName}" ko'nikmasini o'chirmoqchimisiz?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      console.log('[Skills] 🗑️ Deleting skill:', skillId);
      
      const response = await fetch(`http://127.0.0.1:8000/api/skills/my-skills/${skillId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });
      
      if (response.ok || response.status === 204) {
        console.log('[Skills] ✅ Skill deleted:', skillId);
        
        // Remove from state
        setSkills(prevSkills => {
          const updated = prevSkills.filter(s => s.id !== skillId);
          console.log('[Skills] 📊 Skills count after delete:', updated.length);
          return updated;
        });
        
        alert('✅ Ko\'nikma muvaffaqiyatli o\'chirildi!');
      } else {
        console.error('[Skills] ❌ Failed to delete skill:', response.status);
        alert('❌ Ko\'nikma o\'chirishda xatolik');
      }
    } catch (error) {
      console.error('[Skills] ❌ Error deleting skill:', error);
      alert('❌ Serverga ulanib bo\'lmadi');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <DashboardNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Mening Ko'nikmalarim
            </h1>
            <p className="text-gray-600">
              Ko'nikmalaringizni boshqaring va taraqqiyotingizni kuzating
            </p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center space-x-2 hover:scale-105 transition-transform shadow-lg"
          >
            <Plus className="h-5 w-5" />
            <span>Ko'nikma Qo'shish</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Jami Ko'nikmalar</p>
                <p className="text-3xl font-bold text-gray-900">{skills.length}</p>
              </div>
              <div className="bg-primary-100 p-3 rounded-full">
                <Award className="h-8 w-8 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">O'rgataman</p>
                <p className="text-3xl font-bold text-green-600">{teachingSkills.length}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">O'rganmoqchiman</p>
                <p className="text-3xl font-bold text-blue-600">{learningSkills.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Radar Charts */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <SkillRadarChart 
              skills={teachingSkills}
              type="score"
              title="📚 O'rgatadigan Ko'nikmalarim"
            />
          </div>

          <div className="card">
            <SkillRadarChart 
              skills={learningSkills}
              type="rating"
              title="🎯 O'rganmoqchi Bo'lgan Ko'nikmalarim"
            />
          </div>
        </div>

        {/* Skills List */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Teaching Skills */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">📚</span>
              O'rgatadigan Ko'nikmalarim
            </h2>
            <div className="space-y-3">
              {teachingSkills.length > 0 ? (
                teachingSkills.map(skill => (
                  <div key={skill.id} className="card hover:shadow-lg transition-shadow group">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{skill.name}</h3>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs px-2 py-1 bg-primary-100 text-primary-800 rounded-full capitalize">
                            {skill.level}
                          </span>
                          <span className="text-xs text-gray-600">
                            ⭐ {skill.avg_rating ? Number(skill.avg_rating).toFixed(1) : '0.0'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary-600">
                            {skill.ai_score || 0}
                          </div>
                          <div className="text-xs text-gray-500">AI Ball</div>
                        </div>
                        <button
                          onClick={() => handleDeleteSkill(skill.id, skill.name)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700"
                          title="Ko'nikmani o'chirish"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="card text-center py-12">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    Hali ko'nikmalar yo'q
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Ko'nikmalar qo'shing va ularni bu yerda ko'ring
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Learning Skills */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🎯</span>
              O'rganmoqchi Bo'lgan Ko'nikmalarim
            </h2>
            <div className="space-y-3">
              {learningSkills.length > 0 ? (
                learningSkills.map(skill => (
                  <div key={skill.id} className="card hover:shadow-lg transition-shadow group">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{skill.name}</h3>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full capitalize">
                            {skill.level}
                          </span>
                          <span className="text-xs text-gray-600">
                            🎯 Maqsad
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            {skill.ai_score || 0}
                          </div>
                          <div className="text-xs text-gray-500">AI Ball</div>
                        </div>
                        <button
                          onClick={() => handleDeleteSkill(skill.id, skill.name)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg text-red-600 hover:text-red-700"
                          title="Ko'nikmani o'chirish"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="card text-center py-12">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    Hali ko'nikmalar yo'q
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Ko'nikmalar qo'shing va ularni bu yerda ko'ring
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Skill Modal */}
      {showAddModal && (
        <AddSkillModal
          onClose={() => setShowAddModal(false)}
          onSuccess={(newSkill) => {
            console.log('\n╔═══════════════════════════════════════════════╗');
            console.log('║  ✅ KO\'NIKMA QO\'SHILDI!                    ║');
            console.log('╚═══════════════════════════════════════════════╝');
            console.log('[Skills] 📥 Modal onSuccess called with:', newSkill);
            console.log('[Skills] 📊 Old skills count:', Array.isArray(skills) ? skills.length : 0);
            
            // Add to state immediately
            setSkills(prevSkills => {
              const current = Array.isArray(prevSkills) ? prevSkills : [];
              const updated = [...current, newSkill];
              console.log('[Skills] 📊 New skills count:', updated.length);
              console.log('[Skills] ✅ State yangilandi!');
              return updated;
            });
            
            setShowAddModal(false);
            
            console.log('[Skills] 🔄 Modal yopildi, sahifa yangilanishi kerak!');
            console.log('╚═══════════════════════════════════════════════╝\n');
          }}
        />
      )}
    </div>
  );
}

