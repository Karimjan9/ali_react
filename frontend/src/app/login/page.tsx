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

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const response = await authAPI.login(data);
      const { user, tokens } = response.data;

      // Save to zustand store
      setAuth(user, tokens.access, tokens.refresh);
      
      // Also save to localStorage for compatibility
      localStorage.setItem('token', tokens.access);
      localStorage.setItem('user', JSON.stringify(user));
      
      toast.success('Xush kelibsiz!');
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      console.log('Error response:', error.response?.data);
      
      let errorMessage = 'Login amalga oshmadi. Email va parolni tekshiring.';
      
      if (error.response?.data) {
        const data = error.response.data;
        
        if (data.message) {
          errorMessage = data.message;
        } else if (data.detail) {
          errorMessage = data.detail;
        } else if (data.non_field_errors) {
          errorMessage = Array.isArray(data.non_field_errors) 
            ? data.non_field_errors[0] 
            : data.non_field_errors;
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
            Qaytganingizdan xursandmiz
          </h2>
          <p className="mt-2 text-gray-600">
            Davom etish uchun tizimga kiring
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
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

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Parol
              </label>
              <input
                {...register('password', {
                  required: 'Parol kiritish shart',
                  minLength: {
                    value: 6,
                    message: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak',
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Yuklanmoqda...' : 'Kirish'}
            </button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              Akkauntingiz yo'qmi?{' '}
              <Link href="/register" className="text-primary-600 font-medium hover:text-primary-700">
                Ro'yxatdan o'ting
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

