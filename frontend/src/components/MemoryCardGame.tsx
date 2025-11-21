'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MemoryCardGameProps {
  onComplete: (credits: number) => void;
}

const EMOJIS = ['🎨', '🎭', '🎪', '🎬', '🎮', '🎯', '🎲', '🎸', '🎺', '🎻', '🎤', '🎧', '🎼', '🎹', '🥁', '🎵'];

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MemoryCardGame({ onComplete }: MemoryCardGameProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [credits, setCredits] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [canFlip, setCanFlip] = useState(true);

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && !gameOver && gameStarted) {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, gameOver, gameStarted]);

  const initGame = () => {
    // Use 8 pairs for easier game (16 cards total)
    const selectedEmojis = EMOJIS.slice(0, 8);
    const gameCards = [...selectedEmojis, ...selectedEmojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setGameOver(false);
    setCredits(0);
    setTimer(0);
    setIsActive(false);
    setGameStarted(false);
    setCanFlip(true);
  };

  const handleCardClick = (id: number) => {
    if (!canFlip || flippedCards.length === 2 || flippedCards.includes(id) || cards[id].isMatched) return;
    
    if (!gameStarted) {
      setGameStarted(true);
      setIsActive(true);
    }

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);

    setCards(prev =>
      prev.map(card =>
        card.id === id ? { ...card, isFlipped: true } : card
      )
    );

    if (newFlipped.length === 2) {
      setCanFlip(false);
      setMoves(m => m + 1);
      const [first, second] = newFlipped;

      setTimeout(() => {
        if (cards[first].emoji === cards[second].emoji) {
          // Match found!
          setCards(prev =>
            prev.map(card =>
              card.id === first || card.id === second
                ? { ...card, isMatched: true, isFlipped: true }
                : card
            )
          );
          setFlippedCards([]);
          setMatches(m => {
            const newMatches = m + 1;
            if (newMatches === 8) {
              // Game completed!
              const earnedCredits = calculateCredits();
              setCredits(earnedCredits);
              setGameOver(true);
              setIsActive(false);
              setTimeout(() => {
                onComplete(earnedCredits);
              }, 1000);
            }
            return newMatches;
          });
          setCanFlip(true);
        } else {
          // No match
          setCards(prev =>
            prev.map(card =>
              card.id === first || card.id === second
                ? { ...card, isFlipped: false }
                : card
            )
          );
          setFlippedCards([]);
          setCanFlip(true);
        }
      }, 1000);
    }
  };

  const calculateCredits = () => {
    // Perfect game: 5 credits (8 moves, under 30 seconds)
    let baseCredits = 5;
    
    // Penalty for extra moves (ideal is 8 moves)
    const extraMoves = Math.max(0, moves - 8);
    baseCredits -= extraMoves * 0.2;
    
    // Penalty for time (ideal is under 30 seconds)
    if (timer > 30) {
      baseCredits -= (timer - 30) * 0.05;
    }
    
    return Math.max(1, Math.round(baseCredits * 10) / 10);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Stats Bar */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="grid grid-cols-4 gap-4 mb-6"
      >
        <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-4 rounded-xl shadow-lg text-center text-white">
          <div className="text-3xl font-bold">{moves}</div>
          <div className="text-xs opacity-90">Harakatlar</div>
        </div>
        <div className="bg-gradient-to-br from-green-400 to-green-600 p-4 rounded-xl shadow-lg text-center text-white">
          <div className="text-3xl font-bold">{matches}/8</div>
          <div className="text-xs opacity-90">Topildi</div>
        </div>
        <div className="bg-gradient-to-br from-purple-400 to-purple-600 p-4 rounded-xl shadow-lg text-center text-white">
          <div className="text-3xl font-bold">{formatTime(timer)}</div>
          <div className="text-xs opacity-90">Vaqt</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-4 rounded-xl shadow-lg text-center text-white">
          <div className="text-3xl font-bold">
            {gameOver ? credits.toFixed(1) : '?'}
          </div>
          <div className="text-xs opacity-90">Kredit</div>
        </div>
      </motion.div>

      {/* Game Board */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {cards.map((card, index) => (
          <motion.button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isFlipped || card.isMatched || gameOver || !canFlip}
            className="aspect-square rounded-2xl shadow-xl hover:shadow-2xl transition-all relative overflow-hidden group"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, type: "spring", stiffness: 200 }}
            whileHover={!card.isFlipped && !card.isMatched && canFlip ? { scale: 1.05, rotate: 2 } : {}}
            whileTap={!card.isFlipped && !card.isMatched && canFlip ? { scale: 0.95 } : {}}
          >
            {/* Card Back */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center"
              animate={{
                rotateY: card.isFlipped || card.isMatched ? 180 : 0,
              }}
              transition={{ duration: 0.5, type: "spring" }}
              style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            >
              <div className="text-6xl">❓</div>
              <motion.div
                className="absolute inset-0 bg-white opacity-20"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2,
                  ease: "linear"
                }}
              />
            </motion.div>

            {/* Card Front */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-white to-gray-100 flex items-center justify-center"
              animate={{
                rotateY: card.isFlipped || card.isMatched ? 0 : -180,
              }}
              transition={{ duration: 0.5, type: "spring" }}
              style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            >
              <div className="text-7xl">{card.emoji}</div>
            </motion.div>

            {/* Match Overlay */}
            {card.isMatched && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                className="absolute inset-0 bg-green-500 bg-opacity-80 flex items-center justify-center rounded-2xl"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.5, 1] }}
                  transition={{ delay: 0.2 }}
                  className="text-6xl"
                >
                  ✓
                </motion.span>
              </motion.div>
            )}

            {/* Shine Effect */}
            {!card.isFlipped && !card.isMatched && (
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: "linear"
                }}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Game Over */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-8 rounded-2xl border-4 border-green-300 shadow-2xl text-center"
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
              className="text-5xl font-bold text-green-600 mb-2"
            >
              +{credits.toFixed(1)} 💎
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-lg text-gray-600 mb-6"
            >
              {moves} harakatda, {formatTime(timer)} da!
            </motion.div>
            <motion.button
              onClick={initGame}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-2xl transition-all"
            >
              🔄 Qayta O'ynash
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      {!gameStarted && !gameOver && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center bg-white p-6 rounded-xl shadow-lg"
        >
          <div className="text-4xl mb-4">🎮</div>
          <p className="text-lg font-bold text-gray-800 mb-2">
            Kartalarni juftini toping!
          </p>
          <p className="text-sm text-gray-600">
            💡 Tezroq topgan sari ko'proq kredit!
          </p>
          <p className="text-sm text-gray-600 mt-2">
            ⚡ 8 ta juftlikni toping va kredit yutib oling!
          </p>
        </motion.div>
      )}

      {/* Progress Indicator */}
      {gameStarted && !gameOver && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6"
        >
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
            <motion.div
              className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 h-full"
              initial={{ width: 0 }}
              animate={{ width: `${(matches / 8) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="text-center text-sm text-gray-600 mt-2">
            {matches}/8 juftlik topildi
          </div>
        </motion.div>
      )}
    </div>
  );
}
