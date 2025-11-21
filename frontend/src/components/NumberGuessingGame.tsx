'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NumberGuessingGameProps {
  onComplete: (credits: number) => void;
}

export default function NumberGuessingGame({ onComplete }: NumberGuessingGameProps) {
  const [targetNumber, setTargetNumber] = useState(0);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [credits, setCredits] = useState(0);
  const [hints, setHints] = useState<{ guess: number; result: string; isCorrect: boolean }[]>([]);
  const [range, setRange] = useState({ min: 1, max: 100 });
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const newTarget = Math.floor(Math.random() * 100) + 1;
    setTargetNumber(newTarget);
    setGuess('');
    setAttempts(0);
    setMessage('1 dan 100 gacha raqam o\'ylang!');
    setGameOver(false);
    setCredits(0);
    setHints([]);
    setRange({ min: 1, max: 100 });
    setGameStarted(false);
  };

  const handleGuess = () => {
    if (!guess || gameOver) return;

    const guessNum = parseInt(guess);
    if (isNaN(guessNum) || guessNum < 1 || guessNum > 100) {
      setMessage('❌ 1 dan 100 gacha raqam kiriting!');
      return;
    }

    if (!gameStarted) {
      setGameStarted(true);
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    let result = '';
    let isCorrect = false;

    if (guessNum === targetNumber) {
      // Win!
      const earnedCredits = calculateCredits(newAttempts);
      setCredits(earnedCredits);
      setMessage('🎉 To\'g\'ri! Siz yutdingiz!');
      setGameOver(true);
      isCorrect = true;
      setHints(prev => [...prev, { guess: guessNum, result: '🎉 To\'g\'ri!', isCorrect: true }]);
      setTimeout(() => {
        onComplete(earnedCredits);
      }, 1000);
    } else if (guessNum < targetNumber) {
      result = `⬆️ ${guessNum} dan kattaroq!`;
      setMessage(result);
      setRange(prev => ({ ...prev, min: Math.max(prev.min, guessNum + 1) }));
    } else {
      result = `⬇️ ${guessNum} dan kichikroq!`;
      setMessage(result);
      setRange(prev => ({ ...prev, max: Math.min(prev.max, guessNum - 1) }));
    }

    if (!isCorrect) {
      setHints(prev => [...prev, { guess: guessNum, result, isCorrect: false }]);
    }

    setGuess('');
  };

  const calculateCredits = (attempts: number) => {
    // Perfect: 5 credits (1-3 attempts)
    // Excellent: 4 credits (4-5 attempts)
    // Good: 3 credits (6-7 attempts)
    // OK: 2 credits (8-12 attempts)
    // Participation: 1 credit (13+ attempts)
    if (attempts <= 3) return 5;
    if (attempts <= 5) return 4;
    if (attempts <= 7) return 3;
    if (attempts <= 12) return 2;
    return 1;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGuess();
    }
  };

  const getCreditColor = (attempts: number) => {
    if (attempts <= 3) return 'from-yellow-400 to-orange-500';
    if (attempts <= 5) return 'from-green-400 to-emerald-500';
    if (attempts <= 7) return 'from-blue-400 to-cyan-500';
    if (attempts <= 12) return 'from-purple-400 to-pink-500';
    return 'from-gray-400 to-gray-500';
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Stats */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="grid grid-cols-3 gap-4 mb-6"
      >
        <div className="bg-gradient-to-br from-purple-400 to-pink-500 p-6 rounded-xl shadow-lg text-center text-white">
          <div className="text-5xl mb-2">🎯</div>
          <div className="text-3xl font-bold">{attempts}</div>
          <div className="text-sm opacity-90">Urinishlar</div>
        </div>
        <div className="bg-gradient-to-br from-blue-400 to-cyan-500 p-6 rounded-xl shadow-lg text-center text-white">
          <div className="text-5xl mb-2">📊</div>
          <div className="text-2xl font-bold">{range.min}-{range.max}</div>
          <div className="text-sm opacity-90">Qolgan diapazon</div>
        </div>
        <div className={`bg-gradient-to-br ${getCreditColor(attempts)} p-6 rounded-xl shadow-lg text-center text-white`}>
          <div className="text-5xl mb-2">💎</div>
          <div className="text-3xl font-bold">
            {gameOver ? credits : '?'}
          </div>
          <div className="text-sm opacity-90">Kredit</div>
        </div>
      </motion.div>

      {/* Range Visualizer */}
      {gameStarted && !gameOver && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-6 rounded-xl shadow-lg mb-6"
        >
          <div className="text-sm text-gray-600 mb-2 text-center">Qolgan diapazon</div>
          <div className="relative h-8 bg-gradient-to-r from-red-200 via-yellow-200 to-green-200 rounded-full overflow-hidden">
            <motion.div
              className="absolute top-0 bottom-0 bg-white opacity-50"
              initial={{ left: '0%', right: '0%' }}
              animate={{
                left: `${((range.min - 1) / 100) * 100}%`,
                right: `${((100 - range.max) / 100) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-gray-700">
                {range.min} - {range.max}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Game Area */}
      <AnimatePresence mode="wait">
        {!gameOver ? (
          <motion.div
            key="playing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-br from-white to-purple-50 p-8 rounded-2xl shadow-2xl border-2 border-purple-200"
          >
            <div className="text-center mb-6">
              <motion.p
                key={message}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-2xl font-bold text-gray-800 mb-2"
              >
                {message || '1 dan 100 gacha raqam o\'ylang!'}
              </motion.p>
              <p className="text-sm text-gray-600">
                💡 Kamroq urinishda topsangiz ko'proq kredit!
              </p>
            </div>

            <div className="flex gap-3 mb-6">
              <motion.input
                type="number"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Raqamingiz..."
                min="1"
                max="100"
                className="flex-1 px-6 py-4 border-3 border-purple-300 rounded-xl focus:border-purple-500 focus:outline-none text-xl font-bold text-center shadow-lg focus:shadow-xl transition-all"
                whileFocus={{ scale: 1.02 }}
              />
              <motion.button
                onClick={handleGuess}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl transition-all"
              >
                🎯 Sinash
              </motion.button>
            </div>

            {/* Hints History */}
            {hints.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                <div className="text-sm font-bold text-gray-700 mb-2">Tarix:</div>
                {hints.slice(-6).reverse().map((hint, index) => (
                  <motion.div
                    key={hints.length - index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className={`p-3 rounded-lg text-sm font-bold ${
                      hint.isCorrect
                        ? 'bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-400 text-green-800'
                        : 'bg-gray-50 border-2 border-gray-200 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{hint.guess}</span>
                      <span>{hint.result}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="gameover"
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-10 rounded-2xl border-4 border-green-300 shadow-2xl text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-8xl mb-4"
            >
              🎉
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
              className="text-2xl text-gray-700 mb-2"
            >
              Raqam: <span className="font-bold text-purple-600 text-4xl">{targetNumber}</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-lg text-gray-600 mb-4"
            >
              {attempts} ta urinishda topdingiz!
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
              className="text-5xl font-bold text-green-600 mb-6"
            >
              +{credits} 💎
            </motion.div>
            <motion.button
              onClick={startNewGame}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl transition-all"
            >
              🔄 Qayta O'ynash
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Credit Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 bg-white p-6 rounded-xl shadow-lg"
      >
        <div className="text-center text-sm font-bold text-gray-700 mb-3">Kredit jadvali:</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-3 rounded-lg text-center border-2 border-yellow-300">
            <div className="font-bold text-yellow-700">1-3 urinish</div>
            <div className="text-xl font-bold text-yellow-600">5 💎</div>
          </div>
          <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-3 rounded-lg text-center border-2 border-green-300">
            <div className="font-bold text-green-700">4-5 urinish</div>
            <div className="text-xl font-bold text-green-600">4 💎</div>
          </div>
          <div className="bg-gradient-to-r from-blue-100 to-cyan-100 p-3 rounded-lg text-center border-2 border-blue-300">
            <div className="font-bold text-blue-700">6-7 urinish</div>
            <div className="text-xl font-bold text-blue-600">3 💎</div>
          </div>
          <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-3 rounded-lg text-center border-2 border-purple-300">
            <div className="font-bold text-purple-700">8-12 urinish</div>
            <div className="text-xl font-bold text-purple-600">2 💎</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
