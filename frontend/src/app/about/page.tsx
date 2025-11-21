'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, Users, Award, TrendingUp, Globe, Shield } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <Zap className="h-8 w-8 text-blue-600" fill="currentColor" />
              <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Swapskil
              </span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition"
            >
              <ArrowLeft size={20} />
              <span>Bosh sahifa</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black text-gray-900 mb-4">
            Swapskil haqida
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Ko'nikmalarni almashinuvga asoslangan yangi ta'lim platformasi
          </p>
        </div>

        {/* Mission */}
        <div className="bg-white rounded-3xl shadow-2xl p-12 mb-12">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🎯</div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Bizning Maqsadimiz</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed text-center max-w-4xl mx-auto">
            Swapskil - bu pul o'rniga ko'nikmalar bilan to'lanadigan ta'lim platformasi. 
            Biz bilim almashuvini demokratlashtirish va har kimga o'z bilimini ulashish imkoniyatini 
            berishga intilamiz. Siz bir ko'nikmani o'rgatib, o'zingiz boshqa ko'nikmani o'rganishingiz mumkin.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Jamoa Asosida
            </h3>
            <p className="text-gray-600">
              Minglab foydalanuvchilar bilan bog'lanish va bilim almashish
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Award className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Sifatli Ta'lim
            </h3>
            <p className="text-gray-600">
              AI yordamida eng yaxshi o'qituvchilarni topish
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              O'sish
            </h3>
            <p className="text-gray-600">
              Har kuni yangi ko'nikmalar o'rganish va rivojlanish
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Globe className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Global Platforma
            </h3>
            <p className="text-gray-600">
              Butun dunyo bo'ylab foydalanuvchilar bilan ishlash
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="text-white" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Xavfsizlik
            </h3>
            <p className="text-gray-600">
              Sizning ma'lumotlaringiz va tranzaksiyalaringiz xavfsiz
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="text-white" size={32} fill="currentColor" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Tez va Oson
            </h3>
            <p className="text-gray-600">
              Bir necha daqiqada ro'yxatdan o'tib boshla
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl shadow-2xl p-12 text-white mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-black mb-2">1000+</div>
              <div className="text-xl text-blue-100">Foydalanuvchilar</div>
            </div>
            <div>
              <div className="text-5xl font-black mb-2">500+</div>
              <div className="text-xl text-blue-100">Ko'nikmalar</div>
            </div>
            <div>
              <div className="text-5xl font-black mb-2">2000+</div>
              <div className="text-xl text-blue-100">Swap'lar</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Bugun Boshlang!
          </h2>
          <div className="flex justify-center gap-4">
            <Link
              href="/register"
              className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition"
            >
              Ro'yxatdan o'tish
            </Link>
            <Link
              href="/login"
              className="bg-white text-gray-800 px-8 py-4 rounded-xl font-bold text-lg border-2 border-gray-300 hover:border-blue-500 transition"
            >
              Kirish
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

