'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DailyRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaim: () => Promise<any>;
}

export default function DailyRewardModal({ isOpen, onClose, onClaim }: DailyRewardModalProps) {
  const [claiming, setClaiming] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const data = await onClaim();
      setResult(data);
      setTimeout(() => {
        onClose();
        setResult(null);
      }, 3000);
    } catch (error) {
      console.error('Failed to claim reward:', error);
    } finally {
      setClaiming(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-pink-500 p-6 text-white text-center relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/80 hover:text-white"
            >
              ✕
            </button>
            <div className="text-6xl mb-2">🎁</div>
            <h2 className="text-2xl font-bold mb-1">Kunlik Sovg'a!</h2>
            <p className="text-white/90">Har kuni kirish uchun mukofot oling</p>
          </div>

          {/* Content */}
          <div className="p-6">
            {!result ? (
              <>
                <div className="text-center mb-6">
                  <p className="text-gray-700 mb-4">
                    Kundalik kirib turish uchun kredit yutib oling!
                  </p>
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border-2 border-orange-200">
                    <div className="text-3xl font-bold text-orange-600 mb-1">
                      +1-7 💎
                    </div>
                    <div className="text-sm text-gray-600">
                      Streak'ga qarab ko'payadi
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleClaim}
                  disabled={claiming}
                  className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition disabled:opacity-50"
                >
                  {claiming ? '⏳ Olinmoqda...' : '🎁 Olish'}
                </button>
              </>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center py-8"
              >
                <div className="text-7xl mb-4">🎉</div>
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  +{result.credits} 💎
                </div>
                <div className="text-lg text-gray-700 mb-4">{result.message}</div>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="bg-orange-100 px-4 py-2 rounded-lg">
                    <div className="text-orange-600 font-bold">{result.streak}</div>
                    <div className="text-gray-600">Kunlik Streak</div>
                  </div>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <div className="text-blue-600 font-bold">{result.new_balance}</div>
                    <div className="text-gray-600">Jami</div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

