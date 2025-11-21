'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Clock, Award, MessageCircle, Send, CheckCircle } from 'lucide-react';

interface SkillDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  skill: any;
  onSendRequest: (data: any) => Promise<void>;
}

export default function SkillDetailModal({ isOpen, onClose, skill, onSendRequest }: SkillDetailModalProps) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    message: '',
    preferred_time: '',
    duration: '1',
    your_skill_offer: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await onSendRequest({
        skill_id: skill.id,
        ...formData
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
        setShowRequestForm(false);
        setFormData({ message: '', preferred_time: '', duration: '1', your_skill_offer: '' });
      }, 2000);
    } catch (error) {
      console.error('Failed to send request:', error);
      alert('Ariza yuborishda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || !skill) return null;

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'expert': return 'text-purple-600 bg-purple-100';
      case 'advanced': return 'text-blue-600 bg-blue-100';
      case 'intermediate': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getLevelText = (level: string) => {
    switch (level) {
      case 'expert': return 'Ekspert';
      case 'advanced': return 'Ilg\'or';
      case 'intermediate': return 'O\'rta';
      default: return 'Boshlang\'ich';
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition"
            >
              <X size={24} />
            </button>
            
            <div className="flex items-start gap-4">
              {/* User Avatar */}
              <div className="flex-shrink-0">
                {skill.user_details?.avatar ? (
                  <img
                    src={skill.user_details.avatar}
                    alt={skill.user_details.full_name}
                    className="w-16 h-16 rounded-full border-4 border-white/30"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white/30 flex items-center justify-center border-4 border-white/30">
                    <span className="text-2xl font-bold text-white">
                      {(skill.user_details?.full_name || 'U').charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Skill Info */}
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2">{skill.name}</h2>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-white/90">
                    👨‍🏫 {skill.user_details?.full_name}
                  </span>
                  {skill.user_details?.rating && (
                    <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                      <Star size={16} fill="white" />
                      <span>{Number(skill.user_details.rating).toFixed(1)}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getLevelColor(skill.level)}`}>
                    {getLevelText(skill.level)}
                  </span>
                  {skill.ai_score && (
                    <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                      AI: {skill.ai_score}/100
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {!showRequestForm && !submitted ? (
              <>
                {/* Description */}
                {skill.description && (
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Tavsif</h3>
                    <p className="text-gray-600 leading-relaxed">{skill.description}</p>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{skill.times_taught || 0}</div>
                    <div className="text-sm text-gray-600">O'rgatilgan</div>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{skill.avg_rating || '0.0'}</div>
                    <div className="text-sm text-gray-600">Reyting</div>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{skill.ai_score || 0}</div>
                    <div className="text-sm text-gray-600">AI Ball</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRequestForm(true)}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <Send size={20} />
                    Ariza Yuborish
                  </button>
                  <button
                    onClick={onClose}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition"
                  >
                    Yopish
                  </button>
                </div>
              </>
            ) : submitted ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={40} className="text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  Ariza Yuborildi! ✅
                </h3>
                <p className="text-gray-600">
                  O'qituvchi arizangizni ko'rib chiqadi va javob beradi.
                </p>
              </motion.div>
            ) : (
              <>
                {/* Request Form */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowRequestForm(false)}
                    className="text-blue-600 hover:text-blue-700 font-semibold mb-4"
                  >
                    ← Orqaga
                  </button>
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    Ariza Yuborish
                  </h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Message */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Xabar *
                    </label>
                    <textarea
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Nima o'rganmoqchisiz? Qanday vaqtda qulay?"
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Your Skill Offer */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Siz qanday ko'nikma taklif qilasiz? *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.your_skill_offer}
                      onChange={(e) => setFormData({ ...formData, your_skill_offer: e.target.value })}
                      placeholder="Masalan: JavaScript, Dizayn, Ingliz tili"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Davomiyligi (soat)
                    </label>
                    <select
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="0.5">30 daqiqa</option>
                      <option value="1">1 soat</option>
                      <option value="1.5">1.5 soat</option>
                      <option value="2">2 soat</option>
                      <option value="3">3 soat</option>
                    </select>
                  </div>

                  {/* Preferred Time */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Qulay vaqt
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.preferred_time}
                      onChange={(e) => setFormData({ ...formData, preferred_time: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-4 rounded-xl font-bold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>⏳ Yuborilmoqda...</>
                    ) : (
                      <>
                        <Send size={20} />
                        Ariza Yuborish
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

