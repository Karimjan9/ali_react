'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Users, Award, TrendingUp, Calendar 
} from 'lucide-react';
import DashboardNavbar from '@/components/DashboardNavbar';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <DashboardNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Xush kelibsiz, {user.full_name || user.email}! 👋
          </h1>
          <p className="text-gray-600">
            Swapskil platformasiga xush kelibsiz. Ko'nikmalaringizni almashishni boshlang!
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Award className="h-8 w-8" />
              <span className="text-3xl font-bold">{user.skill_credits || 5}</span>
            </div>
            <p className="text-blue-100">Skill Credits</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Users className="h-8 w-8" />
              <span className="text-3xl font-bold">{user.completed_swaps_as_teacher || 0}</span>
            </div>
            <p className="text-green-100">O'rgatilgan</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-8 w-8" />
              <span className="text-3xl font-bold">{user.completed_swaps_as_learner || 0}</span>
            </div>
            <p className="text-purple-100">O'rganilgan</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Award className="h-8 w-8" />
              <span className="text-3xl font-bold">
                {user.rating ? Number(user.rating).toFixed(1) : '0.0'}★
              </span>
            </div>
            <p className="text-yellow-100">Reyting</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link href="/skills" className="card-hover bg-white">
            <div className="flex items-center space-x-4">
              <div className="bg-primary-100 rounded-full p-4">
                <Award className="h-8 w-8 text-primary-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Ko'nikmalarim</h3>
                <p className="text-gray-600 text-sm">Ko'nikmalarni boshqarish</p>
              </div>
            </div>
          </Link>

          <Link href="/explore" className="card-hover bg-white">
            <div className="flex items-center space-x-4">
              <div className="bg-green-100 rounded-full p-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Kashf qilish</h3>
                <p className="text-gray-600 text-sm">Yangi ko'nikmalarni toping</p>
              </div>
            </div>
          </Link>

          <Link href="/swaps" className="card-hover bg-white">
            <div className="flex items-center space-x-4">
              <div className="bg-purple-100 rounded-full p-4">
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Almashuvlar</h3>
                <p className="text-gray-600 text-sm">Almashuvlarni ko'rish</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Getting Started */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🚀 Boshlash uchun
          </h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Ko'nikmalaringizni qo'shing</h3>
                <p className="text-gray-600">O'rgatishingiz yoki o'rganishni istaganingizni kiriting</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Sheriklar toping</h3>
                <p className="text-gray-600">AI sizga mos keladigan odamlarni topadi</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-primary-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Almashuvni boshlang</h3>
                <p className="text-gray-600">Sessiyan rejalashtiring va o'rganing!</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <Link href="/skills" className="btn-primary inline-block">
              Ko'nikmalar qo'shish
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

