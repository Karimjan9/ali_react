'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Users, TrendingUp, Calendar, MessageCircle, ArrowRight, CheckCircle } from 'lucide-react';

export default function HowItWorksPage() {
  const steps = [
    {
      number: 1,
      title: 'Profil Yarating',
      description: 'Akkauntingizni yaratib, o\'rgatishingiz va o\'rganmoqchi bo\'lgan ko\'nikmalaringizni kiriting.',
      details: [
        'Email bilan ro\'yxatdan o\'ting',
        'O\'rgatadigan ko\'nikmalaringizni qo\'shing',
        'O\'rganmoqchi bo\'lgan ko\'nikmalarni belgilang',
        'Bo\'sh vaqtlaringizni kalendarga kiriting'
      ],
      icon: Users,
      color: 'blue'
    },
    {
      number: 2,
      title: 'AI Matching',
      description: 'Sun\'iy intellekt sizga eng mos keladigan sheriklar va ko\'nikmalarni topadi.',
      details: [
        'AI sizning ko\'nikmalaringizni tahlil qiladi',
        'Mos keluvchi sheriklar tavsiya qilinadi',
        'Bo\'sh vaqtingiz mos keladigan odamlar topiladi',
        'Match score 0-100 oralig\'ida ko\'rsatiladi'
      ],
      icon: TrendingUp,
      color: 'purple'
    },
    {
      number: 3,
      title: 'Swap Rejalash',
      description: 'O\'zaro qulay vaqt topib, swap sessiyasini rejalashtiring.',
      details: [
        'Swap taklifi yuboring',
        'Ikkalangizga qulay vaqt tanlang',
        'Avtomatik kalendarga qo\'shiladi',
        'Email va push bildirishnomalar olasiz'
      ],
      icon: Calendar,
      color: 'green'
    },
    {
      number: 4,
      title: 'Hamkorlik Qiling',
      description: 'Real-time chat va workspace orqali hamkorlik qiling va o\'rganing.',
      details: [
        'Real-time chat xonasi avtomatik yaratiladi',
        'Fayl va kod ulashing',
        'Video konferensiya (ixtiyoriy)',
        'Session tugagandan keyin baho bering'
      ],
      icon: MessageCircle,
      color: 'yellow'
    }
  ];

  const benefits = [
    {
      title: 'Pul Kerak Emas',
      description: 'Faqat vaqtingiz va bilimingiz bilan savdo qiling. Hamma narsani pul bilan emas, ko\'nikma bilan to\'lang.',
      emoji: '💰'
    },
    {
      title: 'Global Jamoa',
      description: 'Butun dunyo bo\'ylab minglab o\'quvchi va o\'qituvchilar bilan bog\'laning.',
      emoji: '🌍'
    },
    {
      title: 'Skill Credits',
      description: 'Har bir o\'rgatgan soatingiz uchun credit ishlang. Uni o\'rganishda ishlating.',
      emoji: '🪙'
    },
    {
      title: 'Reputatsiya',
      description: 'Baholar, endorsement\'lar va portfolio orqali o\'z brendingizni yarating.',
      emoji: '⭐'
    },
    {
      title: 'Xavfsiz',
      description: 'Barcha tranzaksiyalar platformada kuzatiladi. Sifatli ta\'lim kafolatlangan.',
      emoji: '🔒'
    },
    {
      title: 'Moslashuvchan',
      description: 'O\'z vaqtingizni belgilang. Sizga qulay bo\'lgan vaqtda o\'qiting va o\'rganing.',
      emoji: '⏰'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-primary-600" />
              <span className="text-2xl font-bold text-primary-600">Swapskil</span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link href="/login" className="text-gray-700 hover:text-primary-600 transition">
                Login
              </Link>
              <Link href="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 to-accent-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-bold mb-4">
              Swapskil Qanday Ishlaydi?
            </h1>
            <p className="text-xl text-primary-100 max-w-2xl mx-auto">
              4 ta oddiy qadam bilan ko'nikmalar almashinuvini boshlang
            </p>
          </motion.div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className={`grid md:grid-cols-2 gap-12 items-center ${
                  index % 2 === 1 ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Content */}
                <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className={`bg-${step.color}-500 text-white rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold`}>
                      {step.number}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">{step.title}</h2>
                  </div>
                  <p className="text-lg text-gray-600 mb-6">{step.description}</p>
                  <ul className="space-y-3">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-start space-x-3">
                        <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Icon/Visual */}
                <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                  <div className={`bg-gradient-to-br from-${step.color}-500 to-${step.color}-600 rounded-2xl p-12 flex items-center justify-center shadow-2xl`}>
                    <step.icon className="h-40 w-40 text-white" strokeWidth={1.5} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Nima Uchun Swapskil?
            </h2>
            <p className="text-xl text-gray-600">
              Oddiy o'rganish platformasidan ko'proq
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card-hover text-center"
              >
                <div className="text-5xl mb-4">{benefit.emoji}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{benefit.title}</h3>
                <p className="text-gray-600">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-accent-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Tayyor bo'ldingizmi?
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            Minglab o'quvchi va o'qituvchilarga qo'shiling. Bugun boshlang!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-accent inline-block text-lg px-12 py-4 hover:scale-105 transition-transform shadow-xl">
              Bepul Boshlash
            </Link>
            <Link href="/" className="px-12 py-4 bg-white/20 border-2 border-white text-white rounded-lg font-medium hover:bg-white/30 transition inline-block">
              Bosh Sahifa
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

