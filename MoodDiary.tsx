'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Frown, Meh, Sparkles, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Entry {
  id: string;
  date: Date;
  mood: 'happy' | 'neutral' | 'sad';
  text: string;
  insight?: string;
}

export default function MoodDiary() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState('');
  const [mood, setMood] = useState<'happy' | 'neutral' | 'sad'>('neutral');
  const [isAdding, setIsAdding] = useState(false);

  const addEntry = () => {
    if (!text.trim()) return;
    const newEntry: Entry = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date(),
      mood,
      text,
    };
    setEntries([newEntry, ...entries]);
    setText('');
    setIsAdding(false);
  };

  const deleteEntry = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-serif">Дневник эмоций</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#5A5A40] text-white p-2 rounded-full hover:scale-110 transition-transform"
        >
          <Plus size={20} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="bg-[#F5F2ED] p-4 rounded-2xl space-y-4">
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setMood('happy')}
                  className={`p-3 rounded-xl transition-all ${mood === 'happy' ? 'bg-white shadow-md scale-110 text-yellow-500' : 'text-gray-400'}`}
                >
                  <Smile size={32} />
                </button>
                <button
                  onClick={() => setMood('neutral')}
                  className={`p-3 rounded-xl transition-all ${mood === 'neutral' ? 'bg-white shadow-md scale-110 text-blue-500' : 'text-gray-400'}`}
                >
                  <Meh size={32} />
                </button>
                <button
                  onClick={() => setMood('sad')}
                  className={`p-3 rounded-xl transition-all ${mood === 'sad' ? 'bg-white shadow-md scale-110 text-purple-500' : 'text-gray-400'}`}
                >
                  <Frown size={32} />
                </button>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Что ты чувствуешь сегодня?"
                className="w-full bg-white border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none min-h-[100px]"
              />
              <button
                onClick={addEntry}
                className="w-full bg-[#5A5A40] text-white py-2 rounded-xl font-medium hover:bg-[#4A4A30] transition-colors"
              >
                Сохранить запись
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {entries.length === 0 && !isAdding && (
          <div className="text-center py-12 text-gray-400">
            <Sparkles className="mx-auto mb-2 opacity-20" size={48} />
            <p className="text-sm italic">Здесь будут твои мысли...</p>
          </div>
        )}
        {entries.map((entry) => (
          <motion.div
            key={entry.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-[#F9F8F6] p-4 rounded-2xl border border-black/5 relative group"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                {entry.mood === 'happy' && <Smile size={18} className="text-yellow-500" />}
                {entry.mood === 'neutral' && <Meh size={18} className="text-blue-500" />}
                {entry.mood === 'sad' && <Frown size={18} className="text-purple-500" />}
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {format(entry.date, 'd MMMM, HH:mm', { locale: ru })}
                </span>
              </div>
              <button
                onClick={() => deleteEntry(entry.id)}
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">{entry.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
