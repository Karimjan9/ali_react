'use client';

import { useState } from 'react';
import { X, ArrowRight, Calendar, MessageCircle, Award } from 'lucide-react';

interface Skill {
  id: number;
  name: string;
  description?: string;
  level: string;
  ai_score: number;
  user_details?: {
    id?: number;
    full_name: string;
    avatar?: string;
    rating: number;
  };
}

interface SwapRequestModalProps {
  skill: Skill;
  onClose: () => void;
  mySkills?: any[];
}

export default function SwapRequestModal({ skill, onClose, mySkills = [] }: SwapRequestModalProps) {
  const [selectedMySkill, setSelectedMySkill] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [duration, setDuration] = useState(60);
  const [proposedDate, setProposedDate] = useState('');

  // Demo ko'nikmalar (real data API dan keladi)
  const demoMySkills = mySkills.length > 0 ? mySkills : [
    { id: 1, name: 'Python Programming', level: 'advanced' },
    { id: 2, name: 'JavaScript', level: 'intermediate' },
    { id: 3, name: 'React', level: 'advanced' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMySkill) {
      alert('O\'rgatadigan ko\'nikma tanlang!');
      return;
    }

    // Bu yerda API ga so'rov yuboriladi
    console.log('Swap Request:', {
      skill_requested: skill.id,
      skill_offered: selectedMySkill,
      message,
      duration_minutes: duration,
      proposed_date: proposedDate,
      receiver: skill.user_details?.id
    });

    alert('✅ Swap taklifi yuborildi! Javob kutib turing.');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-accent-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-1">Swap Taklif Qilish</h2>
              <p className="text-primary-100 text-sm">
                {skill.user_details?.full_name} bilan almashish
              </p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Skill Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-2">Siz o'rganmoqchi bo'lgan ko'nikma:</p>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{skill.name}</h3>
                <p className="text-sm text-gray-600">{skill.description}</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary-600">{skill.ai_score}</div>
                <div className="text-xs text-gray-500">AI Ball</div>
              </div>
            </div>
          </div>

          {/* Almashish ikon */}
          <div className="flex justify-center">
            <div className="bg-gray-100 rounded-full p-3">
              <ArrowRight className="h-8 w-8 text-primary-600 transform rotate-90" />
            </div>
          </div>

          {/* Select My Skill */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Siz o'rgatadigan ko'nikma <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedMySkill || ''}
              onChange={(e) => setSelectedMySkill(Number(e.target.value))}
              className="input-field"
              required
            >
              <option value="">Ko'nikma tanlang...</option>
              {demoMySkills.map(skill => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} ({skill.level})
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Siz qaysi ko'nikmangizni almashmoqchisiz?
            </p>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sessiya davomiyligi (daqiqa)
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="input-field"
            >
              <option value={30}>30 daqiqa</option>
              <option value={60}>1 soat</option>
              <option value={90}>1.5 soat</option>
              <option value={120}>2 soat</option>
            </select>
          </div>

          {/* Proposed Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Taklif qilingan sana va vaqt (ixtiyoriy)
            </label>
            <input
              type="datetime-local"
              value={proposedDate}
              onChange={(e) => setProposedDate(e.target.value)}
              className="input-field"
              min={new Date().toISOString().slice(0, 16)}
            />
            <p className="mt-1 text-xs text-gray-500">
              Sizga qulay vaqtni taklif qiling
            </p>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Xabar (ixtiyoriy)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="input-field"
              rows={4}
              placeholder="Salom! Men sizdan ... o'rganmoqchiman. Men sizga ... o'rgataman..."
            />
            <p className="mt-1 text-xs text-gray-500">
              O'zingiz haqingizda va nima o'rganmoqchi ekanligingiz haqida yozing
            </p>
          </div>

          {/* Summary */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
              <Award className="h-5 w-5 mr-2 text-green-600" />
              Almashish Xulosasi
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Siz o'rganasiz:</span>
                <span className="font-semibold text-gray-900">{skill.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Siz o'rgatasiz:</span>
                <span className="font-semibold text-gray-900">
                  {selectedMySkill 
                    ? demoMySkills.find(s => s.id === selectedMySkill)?.name 
                    : '(Tanlang)'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Davomiyligi:</span>
                <span className="font-semibold text-gray-900">{duration} daqiqa</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Sherik:</span>
                <span className="font-semibold text-gray-900">
                  {skill.user_details?.full_name}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Swap Taklif Qilish</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition"
            >
              Bekor Qilish
            </button>
          </div>

          {/* Info */}
          <div className="text-xs text-gray-500 text-center">
            💡 Swap taklifi yuborilgandan keyin, {skill.user_details?.full_name} uni 
            ko'radi va qabul qilishi yoki rad etishi mumkin.
          </div>
        </form>
      </div>
    </div>
  );
}

