'use client';

import DashboardHeader from '@/components/DashboardHeader';
import AICounselor from '@/components/AICounselor';
import BreathingExercise from '@/components/BreathingExercise';
import MoodDiary from '@/components/MoodDiary';
import QuietRoutes from '@/components/QuietRoutes';
import SoundscapeGenerator from '@/components/SoundscapeGenerator';
import CommunityTips from '@/components/CommunityTips';
import ZenCatcher from '@/components/ZenCatcher';
import NoiseRecorder from '@/components/NoiseRecorder';
import { motion } from 'motion/react';
import dynamic from 'next/dynamic';

const NoiseMap = dynamic(() => import('@/components/NoiseMap'), { 
  ssr: false,
  loading: () => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 h-[500px] flex items-center justify-center">
      <p className="text-sm text-gray-400 animate-pulse">Загрузка карты...</p>
    </div>
  )
});

export default function Home() {
  return (
    <main className="min-h-screen pb-24">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Personal Space */}
        <div className="lg:col-span-4 space-y-8">
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <MoodDiary />
          </motion.section>
          
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <SoundscapeGenerator />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <ZenCatcher />
          </motion.section>
        </div>

        {/* Middle Column: Support & Wisdom */}
        <div className="lg:col-span-4 space-y-8">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <AICounselor />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <CommunityTips />
          </motion.section>

          <div className="bg-[#5A5A40] text-white p-8 rounded-3xl shadow-lg relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-2xl font-serif mb-4">Нужна помощь прямо сейчас?</h3>
              <p className="text-sm opacity-80 mb-6 leading-relaxed">
                Если ты чувствуешь, что не справляешься, помни: ты не один. 
                Позвони на горячую линию психологической помощи.
              </p>
              <a 
                href="tel:88002000122" 
                className="inline-block bg-white text-[#5A5A40] px-6 py-3 rounded-full font-bold text-sm hover:scale-105 transition-transform"
              >
                8-800-2000-122
              </a>
            </div>
            <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
                <circle cx="100" cy="100" r="100" fill="white" />
              </svg>
            </div>
          </div>
        </div>

        {/* Right Column: Urban Environment */}
        <div className="lg:col-span-4 space-y-8">
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <NoiseMap />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <NoiseRecorder />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <QuietRoutes />
          </motion.section>

          <motion.section
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <BreathingExercise />
          </motion.section>
        </div>
      </div>

      {/* Footer / Stats Section */}
      <footer className="max-w-7xl mx-auto px-6 mt-24 pt-12 border-t border-black/5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center md:text-left">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Пользователей</p>
            <p className="text-2xl font-serif">14,892</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Тихих маршрутов</p>
            <p className="text-2xl font-serif">1,240 км</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Снижение стресса</p>
            <p className="text-2xl font-serif">~28%</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Статус системы</p>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm font-serif">Активна</span>
            </div>
          </div>
        </div>
        <div className="mt-12 text-center text-[10px] text-gray-400 uppercase tracking-widest">
          © 2026 Urban Calm. Сделано с заботой о твоем спокойствии.
        </div>
      </footer>
    </main>
  );
}
