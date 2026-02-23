'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Wind } from 'lucide-react';

export default function BreathingExercise() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'Вдох' | 'Задержка' | 'Выдох' | 'Пауза'>('Вдох');

  // Simple 4-4-4-4 box breathing
  const startExercise = () => {
    setIsActive(true);
    let count = 0;
    const phases: ('Вдох' | 'Задержка' | 'Выдох' | 'Пауза')[] = ['Вдох', 'Задержка', 'Выдох', 'Пауза'];
    
    const interval = setInterval(() => {
      count = (count + 1) % 4;
      setPhase(phases[count]);
    }, 4000);

    return () => clearInterval(interval);
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 flex flex-col items-center justify-center text-center space-y-6">
      <h3 className="text-2xl font-serif">Дыхательная практика</h3>
      <p className="text-sm text-gray-500 max-w-xs">
        Техника &quot;Квадрат&quot; поможет быстро снизить уровень стресса и вернуть концентрацию.
      </p>

      <div className="relative w-48 h-48 flex items-center justify-center">
        <motion.div
          animate={isActive ? {
            scale: phase === 'Вдох' ? 1.5 : phase === 'Задержка' ? 1.5 : phase === 'Выдох' ? 1 : 1,
            opacity: phase === 'Вдох' ? 0.8 : phase === 'Задержка' ? 1 : phase === 'Выдох' ? 0.6 : 0.4,
          } : { scale: 1, opacity: 0.5 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="absolute inset-0 bg-[#5A5A40] rounded-full blur-2xl"
        />
        
        <motion.div
          animate={isActive ? {
            scale: phase === 'Вдох' ? 1.2 : phase === 'Задержка' ? 1.2 : phase === 'Выдох' ? 0.8 : 0.8,
          } : { scale: 1 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="relative z-10 w-32 h-32 bg-white rounded-full border-2 border-[#5A5A40] flex flex-col items-center justify-center shadow-lg"
        >
          <Wind className="text-[#5A5A40] mb-1" size={24} />
          <span className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]">
            {isActive ? phase : 'Начать'}
          </span>
        </motion.div>
      </div>

      {!isActive ? (
        <button
          onClick={() => startExercise()}
          className="bg-[#5A5A40] text-white px-8 py-3 rounded-full hover:bg-[#4A4A30] transition-all font-medium"
        >
          Начать практику
        </button>
      ) : (
        <button
          onClick={() => setIsActive(false)}
          className="text-gray-400 hover:text-red-500 transition-colors text-sm"
        >
          Остановить
        </button>
      )}
    </div>
  );
}
