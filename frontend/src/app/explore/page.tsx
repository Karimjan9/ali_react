'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search } from 'lucide-react';
import SkillCard from '@/components/SkillCard';
import SkillDetailModal from '@/components/SkillDetailModal';
import DashboardNavbar from '@/components/DashboardNavbar';

export default function ExplorePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedSkill, setSelectedSkill] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [availableSkills, setAvailableSkills] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  // Fetch skills from API
  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const token = localStorage.getItem('token');
        
        console.log('[Explore] Fetching skills...');
        console.log('[Explore] Token:', token ? 'exists' : 'missing');
        
        // Fetch teachable skills
        const response = await fetch('http://127.0.0.1:8000/api/skills/teachable/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log('[Explore] API Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          
          // Backend returns paginated response: { count, results }
          const skillsList = data.results || data;
          
          console.log('[Explore] Skills received:', skillsList.length);
          console.log('[Explore] Data:', data);
          setAvailableSkills(skillsList);
        } else {
          console.error('[Explore] Failed to fetch skills:', response.status, response.statusText);
          const errorText = await response.text();
          console.error('[Explore] Error details:', errorText);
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
          console.log('[Explore] Categories received:', categoriesList.length);
          setCategories(categoriesList);
        }
      } catch (error) {
        console.error('[Explore] Error fetching skills:', error);
      }
    };
    
    if (user) {
      fetchSkills();
      // Refresh every 30 seconds
      const interval = setInterval(fetchSkills, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Remove sample data - always use real data from backend
  const [sampleSkills] = useState<any[]>([
    // Sample skills removed - using only real backend data
    // Expert darajadagi ko'nikmalar
    {
      id: 1,
      name: 'Python Programming',
      description: 'Django, Flask, FastAPI bilan backend development',
      level: 'expert',
      ai_score: 95,
      avg_rating: 4.9,
      times_taught: 75,
      user_details: {
        full_name: 'Aziz Tojiboyev',
        avatar: '',
        rating: 4.9
      }
    },
    {
      id: 2,
      name: 'Machine Learning',
      description: 'Python, TensorFlow, scikit-learn bilan ML modellari yaratish',
      level: 'expert',
      ai_score: 92,
      avg_rating: 4.9,
      times_taught: 65,
      user_details: {
        full_name: 'Sardor Rahimov',
        avatar: '',
        rating: 4.9
      }
    },
    {
      id: 3,
      name: 'English Speaking',
      description: 'Conversational English va IELTS tayyorgarlik',
      level: 'expert',
      ai_score: 96,
      avg_rating: 5.0,
      times_taught: 90,
      user_details: {
        full_name: 'Dilnoza Ergasheva',
        avatar: '',
        rating: 4.9
      }
    },
    {
      id: 4,
      name: 'Frontend Development',
      description: 'React, Next.js, TypeScript - zamonaviy web ilovalar',
      level: 'expert',
      ai_score: 94,
      avg_rating: 4.8,
      times_taught: 58,
      user_details: {
        full_name: 'Jasur Karimov',
        avatar: '',
        rating: 4.8
      }
    },
    
    // Advanced darajadagi ko'nikmalar
    {
      id: 5,
      name: 'UI/UX Design',
      description: 'Figma, Adobe XD va user research metodlari',
      level: 'advanced',
      ai_score: 88,
      avg_rating: 4.8,
      times_taught: 42,
      user_details: {
        full_name: 'Madina Toshmatova',
        avatar: '',
        rating: 4.8
      }
    },
    {
      id: 6,
      name: 'DevOps',
      description: 'Docker, Kubernetes, CI/CD pipelines',
      level: 'advanced',
      ai_score: 85,
      avg_rating: 4.7,
      times_taught: 38,
      user_details: {
        full_name: 'Bobur Salimov',
        avatar: '',
        rating: 4.7
      }
    },
    {
      id: 7,
      name: 'Mobile Development',
      description: 'React Native va Flutter bilan mobile ilovalar',
      level: 'advanced',
      ai_score: 82,
      avg_rating: 4.6,
      times_taught: 35,
      user_details: {
        full_name: 'Alisher Karimov',
        avatar: '',
        rating: 4.5
      }
    },
    {
      id: 8,
      name: 'Graphic Design',
      description: 'Adobe Photoshop, Illustrator - professional dizayn',
      level: 'advanced',
      ai_score: 86,
      avg_rating: 4.7,
      times_taught: 40,
      user_details: {
        full_name: 'Kamola Nurmatova',
        avatar: '',
        rating: 4.7
      }
    },
    {
      id: 9,
      name: 'Digital Marketing',
      description: 'SEO, SMM, Google Ads - raqamli marketing',
      level: 'advanced',
      ai_score: 84,
      avg_rating: 4.6,
      times_taught: 36,
      user_details: {
        full_name: 'Rustam Yusupov',
        avatar: '',
        rating: 4.6
      }
    },
    
    // Intermediate darajadagi ko'nikmalar
    {
      id: 10,
      name: 'Data Science',
      description: 'Python, Pandas, matplotlib bilan ma\'lumotlar tahlili',
      level: 'intermediate',
      ai_score: 75,
      avg_rating: 4.5,
      times_taught: 28,
      user_details: {
        full_name: 'Zarina Usmonova',
        avatar: '',
        rating: 4.6
      }
    },
    {
      id: 11,
      name: 'Video Editing',
      description: 'Adobe Premiere Pro, DaVinci Resolve',
      level: 'intermediate',
      ai_score: 72,
      avg_rating: 4.4,
      times_taught: 25,
      user_details: {
        full_name: 'Shohruh Mahmudov',
        avatar: '',
        rating: 4.5
      }
    },
    {
      id: 12,
      name: 'Content Writing',
      description: 'Blog, article va copywriting',
      level: 'intermediate',
      ai_score: 70,
      avg_rating: 4.3,
      times_taught: 22,
      user_details: {
        full_name: 'Nigora Sultanova',
        avatar: '',
        rating: 4.4
      }
    },
    {
      id: 13,
      name: 'Photography',
      description: 'Portrait, landscape va product photography',
      level: 'intermediate',
      ai_score: 68,
      avg_rating: 4.2,
      times_taught: 20,
      user_details: {
        full_name: 'Bekzod Normatov',
        avatar: '',
        rating: 4.3
      }
    },
    {
      id: 14,
      name: 'Excel & Data Analysis',
      description: 'Advanced Excel, Pivot tables, Macros',
      level: 'intermediate',
      ai_score: 73,
      avg_rating: 4.4,
      times_taught: 24,
      user_details: {
        full_name: 'Feruza Abdullayeva',
        avatar: '',
        rating: 4.4
      }
    },
    {
      id: 15,
      name: 'Turkish Language',
      description: 'Turkcha til o\'rgatish - boshlang\'ich va o\'rta',
      level: 'intermediate',
      ai_score: 71,
      avg_rating: 4.3,
      times_taught: 30,
      user_details: {
        full_name: 'Dilshod Ahmedov',
        avatar: '',
        rating: 4.4
      }
    },
    
    // Beginner darajadagi ko'nikmalar
    {
      id: 16,
      name: '3D Modeling',
      description: 'Blender asoslari - 3D modellashtirish',
      level: 'beginner',
      ai_score: 45,
      avg_rating: 3.8,
      times_taught: 12,
      user_details: {
        full_name: 'Timur Rakhmonov',
        avatar: '',
        rating: 4.0
      }
    },
    {
      id: 17,
      name: 'Public Speaking',
      description: 'Ommaviy nutq va taqdimot qilish san\'ati',
      level: 'beginner',
      ai_score: 48,
      avg_rating: 3.9,
      times_taught: 15,
      user_details: {
        full_name: 'Shaxnoza Ismoilova',
        avatar: '',
        rating: 4.1
      }
    },
    {
      id: 18,
      name: 'Guitar Playing',
      description: 'Gitara chalish asoslari - akkordlar va ritm',
      level: 'beginner',
      ai_score: 42,
      avg_rating: 3.7,
      times_taught: 10,
      user_details: {
        full_name: 'Javohir Turayev',
        avatar: '',
        rating: 3.9
      }
    },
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

  // Always use real skills from backend (no sample data)
  console.log('[Explore Page] availableSkills.length:', availableSkills.length);
  
  const skillsToDisplay = availableSkills;
  
  console.log('[Explore Page] skillsToDisplay.length:', skillsToDisplay.length);
  console.log('[Explore Page] Using: REAL DATA FROM BACKEND ✅');

  // Filter skills
  const filteredSkills = skillsToDisplay.filter(skill => {
    const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         skill.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = selectedLevel === 'all' || skill.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <DashboardNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Ko'nikmalarni Kashf Qilish
          </h1>
          <p className="text-gray-600">
            O'rganmoqchi bo'lgan ko'nikmalaringizni toping va swap taklif qiling
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ko'nikma Qidirish
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Masalan: Python, Design, English..."
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Daraja
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="input-field"
              >
                <option value="all">Hammasi</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-600">
            <span className="font-semibold">{filteredSkills.length}</span> ta ko'nikma topildi
          </p>
        </div>

        {/* Skills Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map(skill => (
            <SkillCard 
              key={skill.id} 
              skill={skill}
              onClick={() => {
                setSelectedSkill(skill);
                setShowDetailModal(true);
              }}
            />
          ))}
        </div>

        {/* Skill Detail Modal */}
        <SkillDetailModal
          isOpen={showDetailModal && !!selectedSkill}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedSkill(null);
          }}
          skill={selectedSkill}
          onSendRequest={async (data) => {
            try {
              const token = localStorage.getItem('token');
              
              console.log('\n╔═══════════════════════════════════════════════╗');
              console.log('║  📤 ARIZA YUBORISH BOSHLANDI                 ║');
              console.log('╚═══════════════════════════════════════════════╝');
              console.log('[Explore] Original data:', data);
              
              // Validate required fields
              if (!data.message || !data.your_skill_offer) {
                console.error('[Explore] ❌ Required fields missing!');
                console.error('[Explore] message:', data.message);
                console.error('[Explore] your_skill_offer:', data.your_skill_offer);
                alert('❌ Iltimos, barcha maydonlarni to\'ldiring');
                throw new Error('Required fields missing');
              }
              
              // Use the backend's expected format
              const requestData = {
                skill_id: data.skill_id,
                message: data.message.trim(),
                your_skill_offer: data.your_skill_offer.trim(),
                duration: parseFloat(data.duration) || 1,
                preferred_time: data.preferred_time || null
              };
              
              console.log('[Explore] 📋 Request data to send:', requestData);
              console.log('[Explore] 🔑 Token:', token ? 'MAVJUD ✅' : 'YO\'Q ❌');
              
              const response = await fetch('http://127.0.0.1:8000/api/swaps/', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
              });
              
              console.log('[Explore] 📨 Response status:', response.status);
              
              if (response.ok) {
                const result = await response.json();
                console.log('\n╔═══════════════════════════════════════════════╗');
                console.log('║  ✅ ARIZA MUVAFFAQIYATLI YUBORILDI!         ║');
                console.log('╚═══════════════════════════════════════════════╝');
                console.log('[Explore] 📥 Result:', result);
                console.log('[Explore] 🆔 Request ID:', result.id);
                
                alert('✅ Ariza muvaffaqiyatli yuborildi!');
                
                // Redirect to requests page (Sent tab) to see sent request
                setTimeout(() => {
                  router.push('/requests?tab=sent');
                }, 1500);
              } else {
                const error = await response.json();
                console.error('\n❌❌❌ BACKEND ERROR! ❌❌❌');
                console.error('[Explore] Status:', response.status);
                console.error('[Explore] Error:', error);
                console.error('[Explore] Error detail:', error.detail);
                console.error('[Explore] Error fields:', Object.keys(error));
                
                let errorMessage = 'Ariza yuborishda xatolik';
                if (error.detail) {
                  errorMessage = error.detail;
                } else if (error.message) {
                  errorMessage = error.message;
                } else {
                  errorMessage = JSON.stringify(error);
                }
                
                alert('❌ ' + errorMessage);
                throw new Error(errorMessage);
              }
            } catch (error) {
              console.error('\n❌❌❌ CATCH BLOCK ERROR! ❌❌❌');
              console.error('[Explore] Error:', error);
              console.error('[Explore] Error type:', typeof error);
              console.error('[Explore] Error message:', error instanceof Error ? error.message : String(error));
              throw error;
            }
          }}
        />

        {filteredSkills.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Hech narsa topilmadi
            </h3>
            <p className="text-gray-600">
              Qidiruv parametrlarini o'zgartiring yoki boshqa kalit so'zlarni kiriting
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

