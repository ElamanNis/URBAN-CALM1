'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCcw, Play, Pause, Zap } from 'lucide-react';

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  type: 'calm' | 'noise';
}

export default function ZenCatcher() {
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSound = (freq: number, type: OscillatorType = 'sine') => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const spawnBubble = useCallback(() => {
    if (!containerRef.current) return;
    const width = containerRef.current.clientWidth;
    const type = Math.random() > 0.2 ? 'calm' : 'noise';
    const newBubble: Bubble = {
      id: Date.now() + Math.random(),
      x: Math.random() * (width - 60) + 30,
      y: -60,
      size: type === 'calm' ? 40 + Math.random() * 20 : 50 + Math.random() * 20,
      speed: 2 + Math.random() * 2 + (score / 100),
      type,
    };
    setBubbles(prev => [...prev, newBubble]);
  }, [score]);

  const updateRef = useRef<() => void>(() => {});

  const update = useCallback(() => {
    if (!isPlaying || gameOver) return;

    setBubbles(prev => {
      const next = prev
        .map(b => ({ ...b, y: b.y + b.speed }))
        .filter(b => b.y < 600);
      
      if (Math.random() < 0.03) spawnBubble();
      return next;
    });

    requestRef.current = requestAnimationFrame(updateRef.current);
  }, [isPlaying, gameOver, spawnBubble]);

  useEffect(() => {
    updateRef.current = update;
  }, [update]);

  useEffect(() => {
    if (isPlaying && !gameOver) {
      requestRef.current = requestAnimationFrame(updateRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, gameOver]);

  const handleCatch = (bubble: Bubble) => {
    if (bubble.type === 'calm') {
      setScore(s => s + 10);
      playSound(440);
    } else {
      setGameOver(true);
      setIsPlaying(false);
      playSound(110, 'sawtooth');
    }
    setBubbles(prev => prev.filter(b => b.id !== bubble.id));
  };

  const reset = () => {
    setScore(0);
    setBubbles([]);
    setGameOver(false);
    setIsPlaying(true);
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 flex flex-col h-[550px]">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Zap className="text-yellow-500" size={20} />
          <h3 className="text-xl font-serif">Поймай Дзен</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1 bg-[#F5F2ED] rounded-full text-xs font-bold text-[#5A5A40]">
            Счет: {score}
          </div>
        </div>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 bg-gradient-to-b from-[#F5F2ED] to-white rounded-2xl relative overflow-hidden cursor-crosshair border border-black/5 shadow-inner"
      >
        <AnimatePresence>
          {bubbles.map(bubble => (
            <motion.button
              key={bubble.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleCatch(bubble)}
              className="absolute rounded-full flex items-center justify-center shadow-lg transition-transform"
              style={{
                left: bubble.x,
                top: bubble.y,
                width: bubble.size,
                height: bubble.size,
                backgroundColor: bubble.type === 'calm' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: `3px solid ${bubble.type === 'calm' ? '#10b981' : '#ef4444'}`,
                backdropFilter: 'blur(8px)',
              }}
            >
              <span className="text-2xl select-none">
                {bubble.type === 'calm' ? '🧘' : '📢'}
              </span>
              {bubble.type === 'calm' && (
                <div className="absolute inset-0 rounded-full animate-ping bg-emerald-400/20" />
              )}
            </motion.button>
          ))}
        </AnimatePresence>

        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 backdrop-blur-md z-10">
            <div className="bg-white p-8 rounded-3xl shadow-2xl border border-black/5 text-center max-w-[280px]">
              <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Play className="text-[#5A5A40]" size={32} />
              </div>
              <h4 className="text-xl font-serif mb-2">Готов к релаксу?</h4>
              <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                Лови пузырьки спокойствия (🧘) и избегай городского шума (📢). 
                С каждым уровнем скорость растет!
              </p>
              <button 
                onClick={() => setIsPlaying(true)}
                className="w-full bg-[#5A5A40] text-white py-3 rounded-xl font-bold hover:bg-[#4A4A30] transition-all shadow-lg"
              >
                Начать игру
              </button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-50/90 backdrop-blur-md z-10">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-8 rounded-3xl shadow-2xl border border-red-100 text-center max-w-[280px]"
            >
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trophy className="text-red-500" size={32} />
              </div>
              <h4 className="text-2xl font-serif text-red-600 mb-1">Шум победил!</h4>
              <p className="text-sm text-gray-500 mb-6">Твой результат: <span className="font-bold text-red-600">{score}</span></p>
              <button 
                onClick={reset}
                className="w-full bg-[#5A5A40] text-white py-3 rounded-xl font-bold hover:bg-[#4A4A30] transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <RefreshCcw size={18} /> Еще раз
              </button>
            </motion.div>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-between items-center text-[10px] text-gray-400 uppercase tracking-widest font-bold">
        <span>Внимательность</span>
        <span>Реакция</span>
        <span>Спокойствие</span>
      </div>
    </div>
  );
}
