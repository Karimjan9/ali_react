'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface SpinWheelProps {
  spinsRemaining: number;
  onSpin: () => Promise<any>;
  onSpinComplete: () => void;
}

const REWARDS = [
  { credits: 0.5, color: '#3B82F6', label: '0.5 💎' },
  { credits: 1, color: '#10B981', label: '1 💎' },
  { credits: 2, color: '#F59E0B', label: '2 💎' },
  { credits: 3, color: '#EF4444', label: '3 💎' },
  { credits: 5, color: '#8B5CF6', label: '5 💎' },
  { credits: 10, color: '#EC4899', label: '10 💎' },
];

export default function SpinWheelGame({ spinsRemaining, onSpin, onSpinComplete }: SpinWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<any>(null);

  const handleSpin = async () => {
    if (spinning || spinsRemaining <= 0) return;

    setSpinning(true);
    setResult(null);

    try {
      // Start spinning animation
      const spins = 5 + Math.random() * 3; // 5-8 full rotations
      const finalRotation = rotation + (spins * 360);
      setRotation(finalRotation);

      // Wait for spin to complete
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Get result from backend
      const data = await onSpin();
      setResult(data);
      onSpinComplete();
    } catch (error) {
      console.error('Spin failed:', error);
    } finally {
      setSpinning(false);
    }
  };

  return (
    <div className="text-center">
      {/* Wheel Container */}
      <div className="relative w-80 h-80 mx-auto mb-8">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
          <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[30px] border-l-transparent border-r-transparent border-t-red-500 drop-shadow-lg"></div>
        </div>

        {/* Wheel */}
        <motion.div
          className="w-full h-full rounded-full border-8 border-white shadow-2xl overflow-hidden relative"
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: "easeOut" }}
        >
          {REWARDS.map((reward, index) => {
            const angle = (360 / REWARDS.length) * index;
            return (
              <div
                key={index}
                className="absolute w-full h-full"
                style={{
                  transform: `rotate(${angle}deg)`,
                  transformOrigin: 'center',
                }}
              >
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 flex items-start justify-center pt-8"
                  style={{
                    background: `conic-gradient(from ${angle}deg at 50% 100%, ${reward.color} 0deg, ${reward.color} ${360 / REWARDS.length}deg, transparent ${360 / REWARDS.length}deg)`,
                    clipPath: `polygon(50% 100%, ${50 - 50 * Math.tan(Math.PI / REWARDS.length)}% 0%, ${50 + 50 * Math.tan(Math.PI / REWARDS.length)}% 0%)`,
                  }}
                >
                  <span className="text-white font-bold text-lg transform rotate-0">
                    {reward.label}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Center Circle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center">
            <span className="text-2xl">🎰</span>
          </div>
        </motion.div>
      </div>

      {/* Spin Button */}
      <button
        onClick={handleSpin}
        disabled={spinning || spinsRemaining <= 0}
        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed mb-4"
      >
        {spinning ? '🌀 Aylanmoqda...' : `🎰 Aylantirish (${spinsRemaining} ta qoldi)`}
      </button>

      {/* Result */}
      {result && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-6 p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border-2 border-green-200"
        >
          <div className="text-4xl font-bold text-green-600 mb-2">
            🎉 +{result.credits_won} 💎
          </div>
          <div className="text-gray-700">
            Yangi balans: {result.new_balance} 💎
          </div>
        </motion.div>
      )}

      {/* Info */}
      <div className="mt-6 text-sm text-gray-600">
        <p>💡 Har kuni 3 ta bepul aylanish!</p>
      </div>
    </div>
  );
}

