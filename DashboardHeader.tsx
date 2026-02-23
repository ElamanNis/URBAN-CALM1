'use client';

import { motion } from 'motion/react';
import { Leaf, Wind, Map, Heart } from 'lucide-react';

export default function DashboardHeader() {
  return (
    <header className="py-12 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-[#5A5A40] font-bold text-xs uppercase tracking-[0.2em]"
          >
            <Leaf size={14} />
            <span>Твой городской оазис</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-serif leading-tight"
          >
            Urban <span className="italic">Calm</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-500 max-w-xl font-serif italic"
          >
            Платформа для поддержания ментального здоровья в ритме большого города. 
            Следи за шумом, дыши глубже, будь в гармонии.
          </motion.p>
        </div>

        <div className="flex gap-4">
          <div className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-black/5 min-w-[100px]">
            <Wind className="text-blue-400 mb-2" size={20} />
            <span className="text-xs font-bold">42 дБ</span>
            <span className="text-[10px] text-gray-400 uppercase">Шум рядом</span>
          </div>
          <div className="flex flex-col items-center p-4 bg-white rounded-2xl shadow-sm border border-black/5 min-w-[100px]">
            <Heart className="text-red-400 mb-2" size={20} />
            <span className="text-xs font-bold">Спокойно</span>
            <span className="text-[10px] text-gray-400 uppercase">Твой пульс</span>
          </div>
        </div>
      </div>
    </header>
  );
}
