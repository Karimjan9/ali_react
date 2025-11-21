'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Zap, Users, TrendingUp, Award, ArrowRight, 
  BookOpen, MessageCircle, Shield, Star, 
  Target, Clock, CheckCircle, Gift,
  Sparkles, Globe, Heart, Rocket
} from 'lucide-react';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Zap className="text-blue-600" size={32} strokeWidth={2.5} />
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Swapskil
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/login"
                className="px-4 py-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Kirish
              </Link>
              <Link
                href="/register"
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-all font-semibold"
              >
                Ro&apos;yxatdan o&apos;tish
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="inline-block mb-4"
          >
            <span className="px-4 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 rounded-full text-sm font-semibold flex items-center space-x-2">
              <Sparkles size={16} />
              <span>O&apos;zbekistondagi birinchi skill-sharing platformasi</span>
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Ko&apos;nikmalaringizni
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-600 bg-clip-text text-transparent animate-pulse">
              almashing!
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            O&apos;zingiz bilgan narsalarni o&apos;rgating va o&apos;rganmoqchi bo&apos;lgan narsalarni boshqalardan o&apos;rganing.
            <br />
            <span className="text-blue-600 font-semibold">Bepul, oson va samarali!</span>
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
            <Link
              href="/register"
              className="px-10 py-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl text-lg font-bold hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center space-x-2"
            >
              <Rocket size={24} />
              <span>Hozir boshlash</span>
              <ArrowRight size={24} />
            </Link>
            <Link
              href="#about"
              className="px-10 py-5 bg-white text-blue-600 rounded-xl text-lg font-bold border-2 border-blue-600 hover:bg-blue-50 hover:scale-105 transition-all flex items-center justify-center space-x-2"
            >
              <BookOpen size={24} />
              <span>Ko&apos;proq ma&apos;lumot</span>
            </Link>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
          >
            {[
              { number: "10K+", label: "Foydalanuvchilar", icon: Users },
              { number: "50K+", label: "Ko'nikmalar almashildi", icon: Zap },
              { number: "95%", label: "Qoniqish darajasi", icon: Heart },
              { number: "24/7", label: "Onlayn yordam", icon: Clock }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all"
              >
                <stat.icon className="text-blue-600 mx-auto mb-2" size={32} />
                <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {stat.number}
                </div>
                <div className="text-gray-600 text-sm font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Nima uchun <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Swapskil?</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Bizning platformamiz orqali bilimingizni oshiring va yangi do&apos;stlar toping
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Katta jamoa",
                description: "Minglab faol foydalanuvchilar bilan bog'laning va tajriba almashing",
                gradient: "from-blue-500 to-cyan-500"
              },
              {
                icon: TrendingUp,
                title: "Tez o'sish",
                description: "Yangi ko'nikmalarni o'rganing va o'z bilimingizni professional darajaga oshiring",
                gradient: "from-cyan-500 to-teal-500"
              },
              {
                icon: Award,
                title: "Yutuqlar tizimi",
                description: "O'z yutuqlaringizni qo'lga kiriting, ball yig'ing va mukofotlarga ega bo'ling",
                gradient: "from-teal-500 to-emerald-500"
              },
              {
                icon: MessageCircle,
                title: "Onlayn chat",
                description: "Real vaqtda chatlar orqali o'qituvchilar bilan muloqot qiling",
                gradient: "from-emerald-500 to-green-500"
              },
              {
                icon: Shield,
                title: "Xavfsizlik",
                description: "Ma'lumotlaringiz himoyalangan va shaxsiy hayotingiz muhofaza qilinadi",
                gradient: "from-green-500 to-lime-500"
              },
              {
                icon: Gift,
                title: "Bepul va ochiq",
                description: "Barcha xizmatlar bepul! Hech qanday yashirin to'lovlar yo'q",
                gradient: "from-indigo-500 to-blue-500"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05, rotate: 1 }}
                className="p-8 bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all group"
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-20"
          id="about"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Qanday <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">ishlaydi?</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Oddiy 4 qadamda o&apos;z ko&apos;nikmalaringizni almashing
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              {
                step: "1",
                icon: Target,
                title: "Ro'yxatdan o'ting",
                description: "Bepul akkaunt yarating va profilingizni to'ldiring"
              },
              {
                step: "2",
                icon: BookOpen,
                title: "Ko'nikmalaringizni qo'shing",
                description: "O'rgata oladigan va o'rganmoqchi bo'lgan ko'nikmalarni ko'rsating"
              },
              {
                step: "3",
                icon: Users,
                title: "Mos odamlarni toping",
                description: "Sizga mos keluvchi o'qituvchi va talabalarni toping"
              },
              {
                step: "4",
                icon: Rocket,
                title: "Boshqaring!",
                description: "Bilim almashinuvini boshlang va rivojlanishni davom ettiring"
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative h-full"
              >
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-8 rounded-3xl hover:shadow-xl transition-all h-full min-h-[280px] flex flex-col">
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {step.step}
                  </div>
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-md">
                    <step.icon className="text-blue-600" size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-center text-gray-900">{step.title}</h3>
                  <p className="text-gray-600 text-center text-sm leading-relaxed flex-grow">
                    {step.description}
                  </p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-gradient-to-r from-blue-600 to-cyan-600"></div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Testimonials */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Foydalanuvchilar <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">fikri</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Minglab foydalanuvchilar Swapskil orqali yangi ko&apos;nikmalar o&apos;rganmoqda
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Sardor Aliyev",
                role: "Dasturchi",
                comment: "Swapskil orqali ingliz tilini o'rgandim va dasturlashni o'rgatdim. Ajoyib tajriba!",
                rating: 5,
                avatar: "S"
              },
              {
                name: "Malika Karimova",
                role: "Dizayner",
                comment: "Bu platforma orqali ko'plab yangi odamlar bilan tanishdim va bilimlarimni oshirdim.",
                rating: 5,
                avatar: "M"
              },
              {
                name: "Javohir Rahimov",
                role: "Marketing mutaxassisi",
                comment: "Bepul va oson. Hammaga tavsiya qilaman! O'z biznesingizni rivojlantiring.",
                rating: 5,
                avatar: "J"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-white p-8 rounded-3xl shadow-xl"
              >
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mr-4">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-gray-900">{testimonial.name}</div>
                    <div className="text-blue-600 text-sm">{testimonial.role}</div>
                  </div>
                </div>
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="text-yellow-400 fill-yellow-400" size={20} />
                  ))}
                </div>
                <p className="text-gray-600 italic leading-relaxed">
                  &quot;{testimonial.comment}&quot;
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-600 rounded-3xl p-12 text-center text-white mb-20 shadow-2xl"
        >
          <Globe className="mx-auto mb-6 animate-bounce" size={64} />
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Bugun o&apos;z sayohatingizni boshlang!
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            10,000+ foydalanuvchilarga qo&apos;shiling va o&apos;z ko&apos;nikmalaringizni almashing
          </p>
          <Link
            href="/register"
            className="inline-flex items-center space-x-3 px-10 py-5 bg-white text-blue-600 rounded-xl text-lg font-bold hover:scale-105 transition-all shadow-xl"
          >
            <Rocket size={24} />
            <span>Bepul boshlash</span>
            <ArrowRight size={24} />
          </Link>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Zap className="text-cyan-400" size={28} />
                <span className="text-xl font-bold">Swapskil</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                O&apos;zbekistondagi birinchi skill-sharing platformasi.
                Bilim almashinuvini oson va qiziqarli qiling!
              </p>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-lg">Platforma</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/register" className="hover:text-cyan-400 transition-colors">Ro&apos;yxatdan o&apos;tish</Link></li>
                <li><Link href="/login" className="hover:text-cyan-400 transition-colors">Kirish</Link></li>
                <li><Link href="#about" className="hover:text-cyan-400 transition-colors">Qanday ishlaydi?</Link></li>
                <li><Link href="#" className="hover:text-cyan-400 transition-colors">Ko&apos;nikmalar</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-lg">Yordam</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="#" className="hover:text-cyan-400 transition-colors">FAQ</Link></li>
                <li><Link href="#" className="hover:text-cyan-400 transition-colors">Qo&apos;llab-quvvatlash</Link></li>
                <li><Link href="#" className="hover:text-cyan-400 transition-colors">Maxfiylik</Link></li>
                <li><Link href="#" className="hover:text-cyan-400 transition-colors">Shartlar</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4 text-lg">Bog&apos;lanish</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span>support@skillswap.uz</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span>+998 90 123 45 67</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span>Toshkent, O&apos;zbekiston</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 md:mb-0">
              © 2025 Swapskil. Barcha huquqlar himoyalangan.
            </p>
            <div className="flex space-x-6">
              <Link href="#" className="text-gray-400 hover:text-cyan-400 transition-colors">
                <Heart size={20} />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-cyan-400 transition-colors">
                <Globe size={20} />
              </Link>
              <Link href="#" className="text-gray-400 hover:text-cyan-400 transition-colors">
                <Sparkles size={20} />
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
