'use client';

import { useState, useEffect } from 'react';
import { X, Award, CheckCircle, Sparkles, BookOpen, Target, Star, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AddSkillModalProps {
  onClose: () => void;
  onSuccess?: (skill: any) => void;
}

export default function AddSkillModal({ onClose, onSuccess }: AddSkillModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: null as any,
    description: '',
    level: 'intermediate',
    can_teach: true,
    want_to_learn: false,
    portfolio_url: '',
    certificates: '',
  });
  // Default categories (fallback)
  const defaultCategories = [
    { id: 1, name: 'Dasturlash', icon: '💻', description: 'Programming va IT', is_active: true },
    { id: 2, name: 'Dizayn', icon: '🎨', description: 'Grafik dizayn, UI/UX', is_active: true },
    { id: 3, name: 'Tillar', icon: '🌍', description: 'Chet tillari', is_active: true },
    { id: 4, name: 'Musiqa', icon: '🎵', description: 'Musiqa va san\'at', is_active: true },
    { id: 5, name: 'Biznes', icon: '💼', description: 'Biznes va marketing', is_active: true },
    { id: 6, name: 'Sport', icon: '⚽', description: 'Sport va fitness', is_active: true },
    { id: 7, name: 'San\'at', icon: '🎭', description: 'San\'at va ijod', is_active: true },
    { id: 8, name: 'Boshqa', icon: '📚', description: 'Boshqa ko\'nikmalar', is_active: true },
  ];

  const [categories, setCategories] = useState<any[]>(defaultCategories);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<any>({});

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('token');
        console.log('[AddSkillModal] Fetching categories...');
        console.log('[AddSkillModal] Token:', token ? 'exists' : 'missing');
        
        const response = await fetch('http://127.0.0.1:8000/api/skills/categories/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log('[AddSkillModal] Categories API status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('[AddSkillModal] Categories from API:', data.length);
          if (Array.isArray(data) && data.length > 0) {
            setCategories(data);
          } else {
            console.log('[AddSkillModal] Using default categories (API returned empty)');
          }
        } else {
          console.error('[AddSkillModal] API error, using default categories');
        }
      } catch (error) {
        console.error('[AddSkillModal] Error, using default categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };
    
    fetchCategories();
  }, []);

  const levels = [
    { value: 'beginner', label: 'Beginner', label_uz: 'Boshlang\'ich', emoji: '🌱', color: 'green' },
    { value: 'intermediate', label: 'Intermediate', label_uz: 'O\'rta', emoji: '🌿', color: 'blue' },
    { value: 'advanced', label: 'Advanced', label_uz: 'Yuqori', emoji: '🌳', color: 'purple' },
    { value: 'expert', label: 'Expert', label_uz: 'Mutaxassis', emoji: '🏆', color: 'yellow' },
  ];

  const validateForm = () => {
    const newErrors: any = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Ko\'nikma nomini kiriting';
    }
    
    if (!formData.category) {
      newErrors.category = 'Kategoriyani tanlang';
    }
    
    if (!formData.can_teach && !formData.want_to_learn) {
      newErrors.intent = 'Kamida bitta variantni tanlang';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    
    console.log('\n╔═══════════════════════════════════════════════╗');
    console.log('║  📤 KO\'NIKMA QO\'SHISH BOSHLANDI             ║');
    console.log('╚═══════════════════════════════════════════════╝');

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.error('[AddSkillModal] ❌ Token yo\'q!');
        setErrors({ ...errors, general: 'Iltimos qayta login qiling (Token yo\'q)' });
        setSubmitting(false);
        return;
      }
      
      console.log('[AddSkillModal] 🔑 Token:', token.substring(0, 50) + '...');
      console.log('[AddSkillModal] 📋 Form data:', formData);
      console.log('[AddSkillModal] 📡 API Request: POST /api/skills/my-skills/');
      
      const response = await fetch('http://127.0.0.1:8000/api/skills/my-skills/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      console.log('[AddSkillModal] 📨 Response Status:', response.status);

      if (response.status === 401) {
        console.error('[AddSkillModal] ❌ Token muddati tugagan!');
        setErrors({ ...errors, general: 'Token muddati tugagan. Iltimos qayta login qiling.' });
        setSubmitting(false);
        return;
      }

      if (response.ok) {
        const newSkill = await response.json();
        
        console.log('\n╔═══════════════════════════════════════════════╗');
        console.log('║  ✅ BACKEND SUCCESS!                         ║');
        console.log('╚═══════════════════════════════════════════════╝');
        console.log('[AddSkillModal] 📥 Yangi ko\'nikma:', newSkill);
        console.log('[AddSkillModal] 📊 ID:', newSkill.id);
        console.log('[AddSkillModal] 📝 Name:', newSkill.name);
        console.log('[AddSkillModal] 📚 Can teach:', newSkill.can_teach);
        console.log('[AddSkillModal] 🎯 Want to learn:', newSkill.want_to_learn);
        
        setSuccess(true);
        console.log('[AddSkillModal] ✅ Success animation ko\'rsatilmoqda...');
        
        if (onSuccess) {
          console.log('[AddSkillModal] 📤 onSuccess callback chaqirilmoqda...');
          onSuccess(newSkill);
          console.log('[AddSkillModal] ✅ onSuccess callback tugadi!');
        } else {
          console.warn('[AddSkillModal] ⚠️ onSuccess callback yo\'q!');
        }
        
        setTimeout(() => {
          console.log('[AddSkillModal] 🔄 Modal yopilmoqda...');
          onClose();
          console.log('[AddSkillModal] ✅ Modal yopildi!');
        }, 1500);
        
        console.log('╚═══════════════════════════════════════════════╝\n');
      } else {
        const error = await response.json();
        console.error('\n❌ BACKEND ERROR!');
        console.error('[AddSkillModal] Error:', error);
        console.error('[AddSkillModal] Status:', response.status);
        
        if (error.name) setErrors({ ...errors, name: Array.isArray(error.name) ? error.name[0] : error.name });
        if (error.category) setErrors({ ...errors, category: Array.isArray(error.category) ? error.category[0] : error.category });
        if (!error.name && !error.category) {
          setErrors({ ...errors, general: error.detail || 'Xatolik yuz berdi. Qayta urinib ko\'ring.' });
        }
      }
    } catch (error) {
      console.error('\n❌❌❌ CATCH BLOCK ERROR! ❌❌❌');
      console.error('[AddSkillModal] Error:', error);
      console.error('[AddSkillModal] Error type:', typeof error);
      console.error('[AddSkillModal] Error message:', error instanceof Error ? error.message : String(error));
      
      setErrors({ 
        ...errors, 
        general: 'Backend serverga ulanib bo\'lmadi. Backend serverni tekshiring (Terminal: python manage.py runserver)' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Success Overlay */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 flex flex-col items-center justify-center z-10"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: 360 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  <CheckCircle className="w-24 h-24 text-white mb-4" />
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-3xl font-bold text-white mb-2"
                >
                  ✨ Muvaffaqiyat!
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="text-white/90 text-lg"
                >
                  Ko'nikma muvaffaqiyatli qo'shildi
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-8 text-white overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2" />
            </div>

            <button
              onClick={onClose}
              className="absolute top-6 right-6 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition z-10"
            >
              <X className="w-6 h-6" />
            </button>
            
            <div className="relative flex items-center space-x-4">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                <Award className="w-10 h-10 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  Yangi Ko'nikma Qo'shish
                </h2>
                <p className="text-white/90 text-sm">
                  O'rgatadigan yoki o'rganmoqchi bo'lgan ko'nikmangizni kiriting
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {/* General Error */}
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start space-x-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{errors.general}</p>
              </motion.div>
            )}

            {/* Skill Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Ko'nikma Nomi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
                className={`w-full px-4 py-3 rounded-xl border-2 transition focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                }`}
                placeholder="Masalan: Python Programming, UI/UX Design, English..."
              />
              {errors.name && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 flex items-center space-x-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.name}</span>
                </motion.p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Kategoriya <span className="text-red-500">*</span>
                {loadingCategories && <span className="text-xs text-gray-400 ml-2">(Yuklanmoqda...)</span>}
              </label>
              {loadingCategories ? (
                <div className="flex items-center justify-center py-8 text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  <span>Kategoriyalar yuklanmoqda...</span>
                </div>
              ) : Array.isArray(categories) && categories.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {categories.map((cat) => (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setFormData({ ...formData, category: cat.id });
                        if (errors.category) setErrors({ ...errors, category: undefined });
                      }}
                      className={`
                        p-4 rounded-xl border-2 transition text-center relative overflow-hidden
                        ${formData.category === cat.id
                          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-lg'
                          : 'border-gray-200 hover:border-blue-300 hover:shadow-md bg-white'
                        }
                      `}
                    >
                      {formData.category === cat.id && (
                        <motion.div
                          layoutId="category-selected"
                          className="absolute top-2 right-2"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                        </motion.div>
                      )}
                      <div className="text-3xl mb-2">{cat.icon}</div>
                      <div className="text-xs font-semibold text-gray-700">{cat.name}</div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Kategoriyalar topilmadi</p>
                  <p className="text-gray-400 text-xs mt-1">Backend serverini tekshiring</p>
                </div>
              )}
              {errors.category && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 flex items-center space-x-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.category}</span>
                </motion.p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tavsif <span className="text-gray-400 text-xs">(Ixtiyoriy)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition focus:outline-none resize-none"
                rows={3}
                maxLength={500}
                placeholder="Ko'nikma haqida qisqacha ma'lumot..."
              />
              <div className="mt-1 text-xs text-gray-400 text-right">
                {formData.description.length}/500 belgi
              </div>
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Daraja <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {levels.map((level) => (
                  <motion.button
                    key={level.value}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFormData({ ...formData, level: level.value })}
                    className={`
                      p-4 rounded-xl border-2 transition relative overflow-hidden
                      ${formData.level === level.value
                        ? `border-${level.color}-500 bg-gradient-to-br from-${level.color}-50 to-${level.color}-100 shadow-lg`
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-md bg-white'
                      }
                    `}
                  >
                    {formData.level === level.value && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10"
                        layoutId="level-bg"
                      />
                    )}
                    <div className="relative">
                      <div className="text-3xl mb-1">{level.emoji}</div>
                      <div className="text-xs font-semibold text-gray-700">{level.label}</div>
                      <div className="text-[10px] text-gray-500">{level.label_uz}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Intent */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Nima qilmoqchisiz? <span className="text-red-500">*</span>
              </label>
              <div className="grid md:grid-cols-2 gap-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setFormData({ ...formData, can_teach: !formData.can_teach });
                    if (errors.intent) setErrors({ ...errors, intent: undefined });
                  }}
                  className={`
                    p-6 rounded-2xl border-2 cursor-pointer transition relative overflow-hidden
                    ${formData.can_teach
                      ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg'
                      : 'border-gray-200 hover:border-green-300 bg-white hover:shadow-md'
                    }
                  `}
                >
                  {formData.can_teach && (
                    <motion.div
                      className="absolute top-3 right-3"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                    >
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    </motion.div>
                  )}
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl ${formData.can_teach ? 'bg-green-500' : 'bg-gray-200'}`}>
                      <BookOpen className={`w-6 h-6 ${formData.can_teach ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 mb-1">O'rgataman</div>
                      <div className="text-xs text-gray-600">
                        Bu ko'nikmani boshqalarga o'rgatishim mumkin
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setFormData({ ...formData, want_to_learn: !formData.want_to_learn });
                    if (errors.intent) setErrors({ ...errors, intent: undefined });
                  }}
                  className={`
                    p-6 rounded-2xl border-2 cursor-pointer transition relative overflow-hidden
                    ${formData.want_to_learn
                      ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg'
                      : 'border-gray-200 hover:border-blue-300 bg-white hover:shadow-md'
                    }
                  `}
                >
                  {formData.want_to_learn && (
                    <motion.div
                      className="absolute top-3 right-3"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                    >
                      <CheckCircle className="w-6 h-6 text-blue-500" />
                    </motion.div>
                  )}
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl ${formData.want_to_learn ? 'bg-blue-500' : 'bg-gray-200'}`}>
                      <Target className={`w-6 h-6 ${formData.want_to_learn ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 mb-1">O'rganmoqchiman</div>
                      <div className="text-xs text-gray-600">
                        Bu ko'nikmani o'rganishni xohlayman
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
              {errors.intent && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 flex items-center space-x-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{errors.intent}</span>
                </motion.p>
              )}
            </div>

            {/* Portfolio URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Portfolio/GitHub Link <span className="text-gray-400 text-xs">(Ixtiyoriy)</span>
              </label>
              <input
                type="url"
                value={formData.portfolio_url}
                onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition focus:outline-none"
                placeholder="https://github.com/username yoki portfolio linki"
              />
            </div>

            {/* Certificates */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Sertifikatlar <span className="text-gray-400 text-xs">(Ixtiyoriy, vergul bilan ajrating)</span>
              </label>
              <input
                type="text"
                value={formData.certificates}
                onChange={(e) => setFormData({ ...formData, certificates: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition focus:outline-none"
                placeholder="IELTS 7.5, AWS Certified, Coursera Python..."
              />
            </div>

            {/* Submit Button */}
            <div className="flex items-center space-x-3 pt-4">
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-6 py-4 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition"
              >
                Bekor Qilish
              </motion.button>
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: submitting ? 1 : 1.02 }}
                whileTap={{ scale: submitting ? 1 : 0.98 }}
                className={`
                  flex-1 px-6 py-4 rounded-xl font-semibold transition flex items-center justify-center space-x-2
                  ${submitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                  } text-white
                `}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Qo'shilmoqda...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Ko'nikma Qo'shish</span>
                  </>
                )}
              </motion.button>
            </div>

            {/* Info Box */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
              <div className="flex items-start space-x-3">
                <Star className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p className="font-semibold mb-1">💡 Maslahat:</p>
                  <p className="text-xs leading-relaxed">
                    Ko'nikma nomini aniq kiriting. Kategoriyani to'g'ri tanlang. "O'rgataman" belgilasangiz, 
                    boshqa foydalanuvchilar sizdan o'rganishlari mumkin!
                  </p>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
