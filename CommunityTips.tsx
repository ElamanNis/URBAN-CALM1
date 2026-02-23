'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lightbulb, RefreshCw, Sparkles } from 'lucide-react';

export default function CommunityTips() {
  const [tip, setTip] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const generateTip = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: "Дай один короткий, практичный и вдохновляющий совет для жителя мегаполиса, как сохранить ментальное здоровье и спокойствие сегодня. Начни сразу с совета, без лишних слов. Максимум 2 предложения.",
          systemInstruction: "Ты — эксперт по городскому благополучию и психологии. Твои советы должны быть свежими, не банальными и легко применимыми.",
        })
      });
      const data = await response.json();
      setTip(data.content || 'Найди 5 минут для тишины сегодня.');
    } catch (error) {
      console.error('Error generating tip:', error);
      setTip('Прогулка в парке без телефона — лучший способ перезагрузки.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateTip();
  }, []);

  return (
    <div className="bg-[#5A5A40] text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="text-yellow-300" size={20} />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">Совет дня от AI</span>
        </div>
        
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 py-4"
            >
              <RefreshCw className="animate-spin opacity-50" size={16} />
              <span className="text-sm italic opacity-50">Генерирую мудрость...</span>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <p className="text-xl font-serif leading-relaxed italic">
                &quot;{tip}&quot;
              </p>
              <button 
                onClick={generateTip}
                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:opacity-70 transition-opacity"
              >
                <RefreshCw size={12} /> Обновить совет
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute -right-12 -bottom-12 opacity-10">
        <Sparkles size={200} />
      </div>
    </div>
  );
}