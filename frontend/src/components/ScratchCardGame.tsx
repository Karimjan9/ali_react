'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScratchCardGameProps {
  onComplete: (credits: number) => void;
}

const PRIZES = [
  { value: 0.5, probability: 30, emoji: '🎁' },
  { value: 1, probability: 25, emoji: '🎉' },
  { value: 2, probability: 20, emoji: '🎊' },
  { value: 3, probability: 15, emoji: '🏆' },
  { value: 5, probability: 7, emoji: '💎' },
  { value: 10, probability: 3, emoji: '👑' },
];

function getRandomPrize() {
  const random = Math.random() * 100;
  let cumulative = 0;
  for (const prize of PRIZES) {
    cumulative += prize.probability;
    if (random <= cumulative) {
      return prize;
    }
  }
  return PRIZES[0];
}

export default function ScratchCardGame({ onComplete }: ScratchCardGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchPercentage, setScratchPercentage] = useState(0);
  const [prize, setPrize] = useState<{ value: number; emoji: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [canPlay, setCanPlay] = useState(true);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    initCanvas();
  }, []);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (rect) {
      canvas.width = rect.width - 48; // Account for padding
      canvas.height = 300;
    } else {
      canvas.width = 400;
      canvas.height = 300;
    }

    // Draw scratch layer with gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#9333ea');
    gradient.addColorStop(0.5, '#a855f7');
    gradient.addColorStop(1, '#c084fc');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add pattern
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < canvas.width; i += 25) {
      for (let j = 0; j < canvas.height; j += 25) {
        if ((i + j) % 50 === 0) {
          ctx.fillRect(i, j, 12, 12);
        }
      }
    }
    ctx.globalAlpha = 1;

    // Add text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎁 SCRATCH HERE 🎁', canvas.width / 2, canvas.height / 2);
    
    ctx.font = 'bold 20px Arial';
    ctx.fillText('Sichqonchani suring', canvas.width / 2, canvas.height / 2 + 40);

    // Set new prize
    const newPrize = getRandomPrize();
    setPrize(newPrize);
    setRevealed(false);
    setScratchPercentage(0);
    setCanPlay(true);
  };

  const getPoint = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let x: number, y: number;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    return { x, y };
  };

  const scratch = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isScratching || revealed || !canPlay) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const point = getPoint(e);
    if (!point) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 30;

    if (lastPoint) {
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    setLastPoint(point);

    // Check scratch percentage
    checkScratchPercentage();
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    let transparentPixels = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) {
        transparentPixels++;
      }
    }

    const percentage = (transparentPixels / (canvas.width * canvas.height)) * 100;
    setScratchPercentage(percentage);

    if (percentage > 40 && !revealed && prize) {
      setRevealed(true);
      setCanPlay(false);
      setTimeout(() => {
        onComplete(prize.value);
      }, 500);
    }
  };

  const resetGame = () => {
    setRevealed(false);
    setScratchPercentage(0);
    setIsScratching(false);
    setCanPlay(true);
    setLastPoint(null);
    initCanvas();
  };

  return (
    <div className="max-w-lg mx-auto text-center">
      {/* Instructions */}
      <AnimatePresence>
        {!revealed && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl shadow-lg border-2 border-purple-200"
          >
            <p className="text-2xl font-bold text-gray-800 mb-2">
              🎁 Scratch kartani oching!
            </p>
            <p className="text-sm text-gray-600">
              Sichqonchani bosib suring yoki barmoq bilan artib tashlang
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scratch Card */}
      <div className="relative bg-white p-6 rounded-2xl shadow-2xl mb-6 border-4 border-purple-300">
        {/* Prize underneath */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: revealed ? 1 : 0.3 }}
          className="absolute inset-6 flex flex-col items-center justify-center bg-gradient-to-br from-yellow-100 via-orange-100 to-pink-100 rounded-xl"
        >
          {prize && (
            <>
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: revealed ? 1 : 0.5, rotate: revealed ? 0 : -180 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="text-9xl mb-4"
              >
                {prize.emoji}
              </motion.div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: revealed ? 1 : 0.5 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-7xl font-bold text-yellow-600"
              >
                {prize.value} 💎
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: revealed ? 1 : 0 }}
                transition={{ delay: 0.4 }}
                className="text-3xl text-gray-700 mt-2 font-bold"
              >
                YUTDINGIZ!
              </motion.div>
            </>
          )}
        </motion.div>

        {/* Scratch canvas */}
        <canvas
          ref={canvasRef}
          onMouseDown={(e) => {
            setIsScratching(true);
            setLastPoint(getPoint(e));
          }}
          onMouseUp={() => {
            setIsScratching(false);
            setLastPoint(null);
          }}
          onMouseLeave={() => {
            setIsScratching(false);
            setLastPoint(null);
          }}
          onMouseMove={scratch}
          onTouchStart={(e) => {
            e.preventDefault();
            setIsScratching(true);
            setLastPoint(getPoint(e));
          }}
          onTouchEnd={() => {
            setIsScratching(false);
            setLastPoint(null);
          }}
          onTouchMove={(e) => {
            e.preventDefault();
            scratch(e);
          }}
          className="w-full h-auto cursor-grab active:cursor-grabbing rounded-xl touch-none"
          style={{ touchAction: 'none' }}
        />
      </div>

      {/* Progress */}
      {!revealed && scratchPercentage > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6"
        >
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
            <motion.div
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 h-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${scratchPercentage}%` }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className="absolute inset-0 bg-white opacity-30"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1,
                  ease: "linear"
                }}
              />
            </motion.div>
          </div>
          <p className="text-sm text-gray-600 mt-2 font-bold">
            {Math.round(scratchPercentage)}% ochildi
          </p>
        </motion.div>
      )}

      {/* Result */}
      <AnimatePresence>
        {revealed && prize && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-8 rounded-2xl border-4 border-green-300 shadow-2xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-8xl mb-4"
            >
              🎊
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-gray-800 mb-2"
            >
              Tabriklaymiz!
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
              className="text-6xl font-bold text-green-600 mb-6"
            >
              +{prize.value} 💎
            </motion.div>
            <motion.button
              onClick={resetGame}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl transition-all"
            >
              🔄 Yana Bir Marta
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prize Info */}
      {!revealed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 bg-white p-6 rounded-xl shadow-lg"
        >
          <div className="text-sm font-bold text-gray-700 mb-3">Mumkin bo'lgan sovg'alar:</div>
          <div className="grid grid-cols-3 gap-2">
            {PRIZES.map((p, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-purple-50 to-pink-50 p-3 rounded-lg text-center border-2 border-purple-200"
              >
                <div className="text-2xl">{p.emoji}</div>
                <div className="text-sm font-bold text-purple-600">{p.value} 💎</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
