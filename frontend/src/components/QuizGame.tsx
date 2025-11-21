'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuizGameProps {
  onComplete: (credits: number) => void;
}

const QUESTIONS = [
  {
    question: "Python dasturlash tilini kim yaratgan?",
    options: ["Guido van Rossum", "James Gosling", "Brendan Eich", "Dennis Ritchie"],
    correct: 0,
    explanation: "Python 1991-yilda Guido van Rossum tomonidan yaratilgan."
  },
  {
    question: "HTML nima uchun ishlatiladi?",
    options: ["Stillar", "Ma'lumotlar bazasi", "Web sahifalar tuzilishi", "Server dasturlash"],
    correct: 2,
    explanation: "HTML (HyperText Markup Language) web sahifalarning tuzilishini belgilash uchun ishlatiladi."
  },
  {
    question: "CSS ning to'liq nomi?",
    options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"],
    correct: 1,
    explanation: "CSS - Cascading Style Sheets, web sahifalarning ko'rinishini boshqarish uchun."
  },
  {
    question: "JavaScript qaysi yilda yaratilgan?",
    options: ["1995", "2000", "1990", "1985"],
    correct: 0,
    explanation: "JavaScript 1995-yilda Brendan Eich tomonidan Netscape uchun yaratilgan."
  },
  {
    question: "React kutubxonasini kim yaratgan?",
    options: ["Google", "Facebook", "Microsoft", "Apple"],
    correct: 1,
    explanation: "React 2013-yilda Facebook (hozirgi Meta) tomonidan yaratilgan."
  },
  {
    question: "Git nima?",
    options: ["Dasturlash tili", "Ma'lumotlar bazasi", "Versiya nazorat tizimi", "Web server"],
    correct: 2,
    explanation: "Git - versiya nazorat tizimi, kod o'zgarishlarini kuzatish va boshqarish uchun."
  },
  {
    question: "API ning to'liq nomi?",
    options: ["Application Programming Interface", "Advanced Programming Interface", "Automatic Program Integration", "Applied Programming Instructions"],
    correct: 0,
    explanation: "API - Application Programming Interface, dasturlar o'rtasida aloqa qilish uchun."
  },
  {
    question: "REST API'da GET so'rovi nima uchun ishlatiladi?",
    options: ["Ma'lumot o'chirish", "Ma'lumot olish", "Ma'lumot yangilash", "Ma'lumot qo'shish"],
    correct: 1,
    explanation: "GET so'rovi ma'lumotlarni o'qish uchun ishlatiladi, o'zgartirmaydi."
  },
  {
    question: "Node.js nima?",
    options: ["Ma'lumotlar bazasi", "JavaScript runtime", "Web brauzer", "CSS framework"],
    correct: 1,
    explanation: "Node.js - JavaScript kodini serverda ishga tushirish uchun runtime muhit."
  },
  {
    question: "Eng keng tarqalgan ma'lumotlar bazasi qaysi?",
    options: ["MongoDB", "PostgreSQL", "MySQL", "Redis"],
    correct: 2,
    explanation: "MySQL - eng keng qo'llaniladigan relational ma'lumotlar bazasi."
  },
];

export default function QuizGame({ onComplete }: QuizGameProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [timer, setTimer] = useState(30);
  const [showExplanation, setShowExplanation] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (timer === 0 && !showResult && selectedAnswer === null) {
      handleTimeUp();
    }

    const interval = setInterval(() => {
      setTimer(t => Math.max(0, t - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, currentQuestion, showResult, selectedAnswer]);

  const handleTimeUp = () => {
    setSelectedAnswer(-1);
    setIsCorrect(false);
    setStreak(0);
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);
    const correct = index === QUESTIONS[currentQuestion].correct;
    setIsCorrect(correct);

    if (correct) {
      setScore(s => s + 1);
      setStreak(s => s + 1);
    } else {
      setStreak(0);
    }

    setShowExplanation(true);

    setTimeout(() => {
      handleNext();
    }, 2500);
  };

  const handleNext = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(q => q + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
      setTimer(30);
      setShowExplanation(false);
    } else {
      const credits = score * 0.5;
      onComplete(credits);
      setShowResult(true);
    }
  };

  const resetGame = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setTimer(30);
    setShowExplanation(false);
    setStreak(0);
  };

  if (showResult) {
    const credits = score * 0.5;
    const percentage = (score / QUESTIONS.length) * 100;
    
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <div className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-10 rounded-2xl border-4 border-green-300 shadow-2xl">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="text-8xl mb-6"
          >
            {score >= 8 ? '🏆' : score >= 5 ? '🎉' : '💪'}
          </motion.div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold text-gray-800 mb-3"
          >
            {score >= 8 ? 'Ajoyib natija!' : score >= 5 ? 'Yaxshi ish!' : 'Yaxshi harakat!'}
          </motion.div>
          
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="text-5xl font-bold text-purple-600 mb-4"
          >
            {score}/{QUESTIONS.length} to'g'ri javob
          </motion.div>
          
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
            className="text-3xl font-bold text-green-600 mb-2"
          >
            +{credits.toFixed(1)} 💎
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg text-gray-600 mb-6"
          >
            {percentage.toFixed(0)}% to'g'ri javob
          </motion.div>
          
          <motion.button
            onClick={resetGame}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl transition-all"
          >
            🔄 Qayta O'ynash
          </motion.button>
        </div>
      </motion.div>
    );
  }

  const question = QUESTIONS[currentQuestion];
  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header Stats */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="grid grid-cols-4 gap-4 mb-6"
      >
        <div className="bg-white p-4 rounded-xl shadow-lg text-center">
          <div className="text-2xl font-bold text-purple-600">{currentQuestion + 1}/{QUESTIONS.length}</div>
          <div className="text-xs text-gray-600">Savol</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-lg text-center">
          <div className="text-2xl font-bold text-green-600">⭐ {score}</div>
          <div className="text-xs text-gray-600">Ball</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-lg text-center">
          <motion.div
            key={timer}
            animate={{ scale: timer <= 5 ? [1, 1.2, 1] : 1 }}
            transition={{ duration: 0.3 }}
            className={`text-2xl font-bold ${timer <= 5 ? 'text-red-600' : 'text-blue-600'}`}
          >
            ⏱️ {timer}s
          </motion.div>
          <div className="text-xs text-gray-600">Vaqt</div>
        </div>
        {streak > 0 && (
          <div className="bg-gradient-to-r from-yellow-400 to-orange-400 p-4 rounded-xl shadow-lg text-center">
            <div className="text-2xl font-bold text-white">🔥 {streak}</div>
            <div className="text-xs text-white">Streak</div>
          </div>
        )}
      </motion.div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
          <motion.div
            className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 h-full relative"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="absolute inset-0 bg-white opacity-30"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "linear"
              }}
            />
          </motion.div>
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ x: 300, opacity: 0, rotateY: -90 }}
          animate={{ x: 0, opacity: 1, rotateY: 0 }}
          exit={{ x: -300, opacity: 0, rotateY: 90 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-br from-white to-purple-50 p-8 rounded-2xl shadow-2xl mb-6 border-2 border-purple-200"
        >
          <motion.h3
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-bold text-gray-800 mb-8 text-center"
          >
            {question.question}
          </motion.h3>

          <div className="space-y-4">
            {question.options.map((option, index) => {
              let buttonClass = "w-full p-5 rounded-xl font-bold text-left transition-all duration-300 relative overflow-hidden";
              
              if (selectedAnswer === null) {
                buttonClass += " bg-white hover:bg-purple-50 border-3 border-gray-300 hover:border-purple-400 shadow-md hover:shadow-xl";
              } else if (index === question.correct) {
                buttonClass += " bg-gradient-to-r from-green-400 to-emerald-500 border-3 border-green-600 text-white shadow-xl";
              } else if (index === selectedAnswer) {
                buttonClass += " bg-gradient-to-r from-red-400 to-pink-500 border-3 border-red-600 text-white shadow-xl";
              } else {
                buttonClass += " bg-gray-100 border-3 border-gray-200 opacity-50";
              }

              return (
                <motion.button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  className={buttonClass}
                  whileHover={selectedAnswer === null ? { scale: 1.02, x: 5 } : {}}
                  whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-lg">{option}</span>
                    {selectedAnswer !== null && index === question.correct && (
                      <motion.span
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="text-3xl"
                      >
                        ✓
                      </motion.span>
                    )}
                    {selectedAnswer === index && index !== question.correct && (
                      <motion.span
                        initial={{ scale: 0, rotate: 180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        className="text-3xl"
                      >
                        ✗
                      </motion.span>
                    )}
                  </div>
                  {selectedAnswer === null && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-purple-400/0 via-purple-400/20 to-purple-400/0"
                      animate={{
                        x: ['-100%', '100%'],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "linear"
                      }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Explanation */}
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-6 p-4 rounded-xl ${
                isCorrect ? 'bg-green-100 border-2 border-green-400' : 'bg-red-100 border-2 border-red-400'
              }`}
            >
              <div className="font-bold text-gray-800 mb-2">
                {isCorrect ? '✅ To\'g\'ri!' : '❌ Noto\'g\'ri'}
              </div>
              <div className="text-gray-700">{question.explanation}</div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center text-sm text-gray-600 bg-white p-4 rounded-xl shadow"
      >
        💡 Har bir to'g'ri javob uchun <span className="font-bold text-purple-600">0.5 kredit</span>!
      </motion.div>
    </div>
  );
}
