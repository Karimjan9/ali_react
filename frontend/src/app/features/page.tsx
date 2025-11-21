'use client';

import Link from 'next/link';
import { ArrowLeft, Zap, Brain, MessageCircle, Video, Gamepad2, Trophy, Shield, Sparkles } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: <Brain className="text-white" size={40} />,
      gradient: 'from-blue-500 to-blue-600',
      title: 'AI Matching',
      description: 'Sun\'iy intellekt yordamida eng mos o\'qituvchilarni topish',
      details: [
        'Ko\'nikma darajasini aniqlash',
        'Mos sheriklar topish',
        'AI ball berish tizimi'
      ]
    },
    {
      icon: <MessageCircle className="text-white" size={40} />,
      gradient: 'from-purple-500 to-purple-600',
      title: 'Real-time Chat',
      description: 'Sheriklar bilan jonli suhbat',
      details: [
        'Tezkor xabar almashinuv',
        'File yuklash',
        'Emoji va stickers'
      ]
    },
    {
      icon: <Video className="text-white" size={40} />,
      gradient: 'from-pink-500 to-pink-600',
      title: 'Video va Audio',
      description: 'Video qo\'ng\'iroqlar va ekran ulashish',
      details: [
        'HD video qo\'ng\'iroq',
        'Ekran ulashish',
        'Audio qo\'ng\'iroqlar'
      ]
    },
    {
      icon: <Gamepad2 className="text-white" size={40} />,
      gradient: 'from-green-500 to-green-600',
      title: 'Gamification',
      description: 'O\'yinlar orqali kredit yig\'ish',
      details: [
        'Kunlik sovg\'a',
        'Spin Wheel o\'yini',
        'Quiz va boshqalar'
      ]
    },
    {
      icon: <Trophy className="text-white" size={40} />,
      gradient: 'from-orange-500 to-orange-600',
      title: 'Achievements',
      description: 'Yutuqlar va mukofotlar',
      details: [
        '12+ turli yutuq',
        'Har biri uchun kredit',
        'Progress tracking'
      ]
    },
    {
      icon: <Shield className="text-white" size={40} />,
      gradient: 'from-indigo-500 to-indigo-600',
      title: 'Xavfsizlik',
      description: 'Ma\'lumotlaringiz himoyalangan',
      details: [
        'Shifrlangan ma\'lumotlar',
        'Xavfsiz to\'lovlar',
        'Foydalanuvchi tekshiruvi'
      ]
    },
    {
      icon: <Sparkles className="text-white" size={40} />,
      gradient: 'from-yellow-500 to-yellow-600',
      title: 'Reyting Tizimi',
      description: 'O\'qituvchilarni baholash',
      details: [
        'Sharhlar va reytinglar',
        'Sifat nazorati',
        'Top o\'qituvchilar'
      ]
    }
  ];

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

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black text-gray-900 mb-4">
            ✨ Xususiyatlar
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Swapskil platformasining kuchli va zamonaviy xususiyatlari
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className={`w-20 h-20 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                {feature.icon}
              </div>
              
              <h3 className="text-2xl font-bold text-gray-800 mb-3 text-center">
                {feature.title}
              </h3>
              
              <p className="text-gray-600 text-center mb-6">
                {feature.description}
              </p>
              
              <ul className="space-y-2">
                {feature.details.map((detail, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-gray-700">
                    <span className="text-green-500">✓</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl shadow-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">
            Hamma xususiyatlardan foydalaning!
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Ro'yxatdan o'ting va barcha imkoniyatlardan bahramand bo'ling
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/register"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition"
            >
              Boshla
            </Link>
            <Link
              href="/how-it-works"
              className="bg-blue-500 text-white px-8 py-4 rounded-xl font-bold text-lg border-2 border-white hover:bg-blue-400 transition"
            >
              Qanday ishlaydi?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

