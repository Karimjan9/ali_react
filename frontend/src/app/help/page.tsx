'use client';

import Link from 'next/link';
import { ArrowLeft, Zap, MessageCircle, HelpCircle, Book, Mail } from 'lucide-react';
import { useState } from 'react';

export default function HelpPage() {
  const [activeCategory, setActiveCategory] = useState<string>('general');

  const faqs = {
    general: [
      {
        question: 'Swapskil nima?',
        answer: 'Swapskil - bu pul o\'rniga ko\'nikmalar bilan to\'lanadigan ta\'lim platformasi. Siz bir ko\'nikmani o\'rgatib, boshqa ko\'nikmani o\'rganishingiz mumkin.'
      },
      {
        question: 'Qanday ishlaydi?',
        answer: 'Oddiy! 1) Ro\'yxatdan o\'ting, 2) Ko\'nikmalaringizni qo\'shing, 3) Sheriklar toping, 4) Swap boshlang va o\'rganing!'
      },
      {
        question: 'Bepulmi?',
        answer: 'Ha! Ro\'yxatdan o\'tish va asosiy xususiyatlar mutlaqo bepul. Premium xususiyatlar uchun obuna mavjud.'
      }
    ],
    credits: [
      {
        question: 'Kredit nima?',
        answer: 'Kredit - bu platformadagi virtual valyuta. Siz ko\'nikma o\'rgatib kredit topasiz va boshqa ko\'nikmalarni o\'rganish uchun ishlatishingiz mumkin.'
      },
      {
        question: 'Qanday kredit olish mumkin?',
        answer: 'Ko\'nikma o\'rgatish, kunlik sovg\'a, o\'yinlar o\'ynash, yutuqlarni ochish va referral orqali kredit olishingiz mumkin.'
      },
      {
        question: 'Kredit necha vaqt amal qiladi?',
        answer: 'Kredit cheksiz amal qiladi. Muddati tugamaydi va har doim ishlatishingiz mumkin.'
      }
    ],
    swaps: [
      {
        question: 'Swap qanday boshlash mumkin?',
        answer: 'Explore sahifada ko\'nikmani toping, ariza yuboring. O\'qituvchi qabul qilsa, chat ochiladi va swap boshlanadi.'
      },
      {
        question: 'Swap davomiyligi qancha?',
        answer: '30 daqiqadan 3 soatgacha. Siz va sherikingiz kelishib davomiylikni belgilaysiz.'
      },
      {
        question: 'Swap bekor qilish mumkinmi?',
        answer: 'Ha, har qanday vaqt bekor qilishingiz mumkin. Lekin ko\'p bekor qilsangiz, reytingingiz pasayadi.'
      }
    ],
    safety: [
      {
        question: 'Xavfsizlik qanday ta\'minlanadi?',
        answer: 'Barcha foydalanuvchilar tekshiriladi, ma\'lumotlar shifrlangan va moderatsiya tizimi mavjud.'
      },
      {
        question: 'Muammoli foydalanuvchini qanday xabar qilish mumkin?',
        answer: 'Har bir profilda "Xabar qilish" tugmasi bor. Bizning jamoamiz 24 soat ichida ko\'rib chiqadi.'
      },
      {
        question: 'Ma\'lumotlarim xavfsizmi?',
        answer: 'Ha! Biz eng zamonaviy shifrlash texnologiyalaridan foydalanamiz va ma\'lumotlaringiz himoyalangan.'
      }
    ]
  };

  const categories = [
    { id: 'general', label: 'Umumiy', icon: <HelpCircle size={20} /> },
    { id: 'credits', label: 'Kredit tizimi', icon: <Zap size={20} /> },
    { id: 'swaps', label: 'Swap\'lar', icon: <MessageCircle size={20} /> },
    { id: 'safety', label: 'Xavfsizlik', icon: <Mail size={20} /> },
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="text-6xl mb-4">❓</div>
          <h1 className="text-5xl font-black text-gray-900 mb-4">
            Yordam Markazi
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Savol-javoblar va qo'llanmalar
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-3 justify-center mb-12">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition ${
                activeCategory === category.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {category.icon}
              {category.label}
            </button>
          ))}
        </div>

        {/* FAQs */}
        <div className="space-y-4 mb-12">
          {faqs[activeCategory as keyof typeof faqs].map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-start gap-3">
                <span className="text-blue-600 flex-shrink-0">Q:</span>
                <span>{faq.question}</span>
              </h3>
              <p className="text-gray-700 pl-8">
                <span className="text-green-600 font-bold">A:</span> {faq.answer}
              </p>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl shadow-2xl p-12 text-white text-center">
          <div className="text-5xl mb-4">💬</div>
          <h2 className="text-3xl font-bold mb-4">
            Javobingizni topolmadingizmi?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Bizga yozing, yordam beramiz!
          </p>
          <div className="flex justify-center gap-4">
            <a
              href="mailto:support@skillswap.com"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-2xl transition inline-flex items-center gap-2"
            >
              <Mail size={20} />
              Email Yuborish
            </a>
            <Link
              href="/dashboard"
              className="bg-blue-500 text-white px-8 py-4 rounded-xl font-bold text-lg border-2 border-white hover:bg-blue-400 transition"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

