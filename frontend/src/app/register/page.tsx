'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/store/authStore';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { Zap } from 'lucide-react';
import ApiStatusChecker from '@/components/ApiStatusChecker';

interface RegisterForm {
  full_name: string;
  email: string;
  password: string;
  password2: string;
  location?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      const response = await authAPI.register(data);
      const { user, tokens } = response.data;

      // Save to zustand store
      setAuth(user, tokens.access, tokens.refresh);
      
      // Also save to localStorage for compatibility
      localStorage.setItem('token', tokens.access);
      localStorage.setItem('user', JSON.stringify(user));
      
      toast.success('Akkaunt muvaffaqiyatli yaratildi!');
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Registration error:', error);
      console.log('Error response:', error.response?.data);
      
      // Handle different error types
      let errorMessage = 'Ro\'yxatdan o\'tishda xatolik. Qaytadan urinib ko\'ring.';
      
      if (error.response?.data) {
        const data = error.response.data;
        
        // Check for field-specific errors
        if (data.email) {
          errorMessage = Array.isArray(data.email) ? data.email[0] : data.email;
        } else if (data.password) {
          errorMessage = Array.isArray(data.password) ? data.password[0] : data.password;
        } else if (data.full_name) {
          errorMessage = Array.isArray(data.full_name) ? data.full_name[0] : data.full_name;
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.detail) {
          errorMessage = data.detail;
        } else if (typeof data === 'string') {
          errorMessage = data;
        }
      } else if (error.message) {
        errorMessage = `Serverga ulanib bo'lmadi: ${error.message}`;
      }
      
      toast.error(errorMessage, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <Zap className="h-12 w-12 text-primary-600" />
            <span className="text-3xl font-bold text-primary-600">Swapskil</span>
          </Link>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Akkaunt yarating
          </h2>
          <p className="mt-2 text-gray-600">
            Bugun ko'nikmalar almashinuvini boshlang
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To'liq Ism
              </label>
              <input
                {...register('full_name', { required: 'Ism kiritish shart' })}
                type="text"
                className="input-field"
                placeholder="Ismingiz"
              />
              {errors.full_name && (
                <p className="mt-1 text-sm text-red-600">{errors.full_name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                {...register('email', {
                  required: 'Email kiritish shart',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Noto\'g\'ri email format',
                  },
                })}
                type="email"
                className="input-field"
                placeholder="sizning@email.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Location (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Manzil <span className="text-gray-400">(Ixtiyoriy)</span>
              </label>
              <input
                {...register('location')}
                type="text"
                className="input-field"
                placeholder="Toshkent, O'zbekiston"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parol
              </label>
              <input
                {...register('password', {
                  required: 'Parol kiritish shart',
                  minLength: {
                    value: 8,
                    message: 'Parol kamida 8 ta belgidan iborat bo\'lishi kerak',
                  },
                })}
                type="password"
                className="input-field"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parolni Tasdiqlang
              </label>
              <input
                {...register('password2', {
                  required: 'Parolni tasdiqlash shart',
                  validate: (value) =>
                    value === password || 'Parollar mos kelmayapti',
                })}
                type="password"
                className="input-field"
                placeholder="••••••••"
              />
              {errors.password2 && (
                <p className="mt-1 text-sm text-red-600">{errors.password2.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Yuklanmoqda...' : 'Akkaunt Yaratish'}
            </button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Akkauntingiz bormi?{' '}
              <Link href="/login" className="text-primary-600 font-medium hover:text-primary-700">
                Kirish
              </Link>
            </p>
          </div>
        </div>
      </div>
      
      {/* API Status Checker */}
      <ApiStatusChecker />
    </div>
  );
}

