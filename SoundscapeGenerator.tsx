'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, CloudRain, Trees, Coffee, Wind, Play, Pause } from 'lucide-react';

const SOUNDS = [
  { 
    id: 'rain', 
    name: 'Дождь за окном', 
    icon: CloudRain, 
    color: 'text-blue-400',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_7326848795.mp3?filename=soft-rain-ambient-111154.mp3' 
  },
  { 
    id: 'forest', 
    name: 'Шелест леса', 
    icon: Trees, 
    color: 'text-emerald-500',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=forest-lullaby-110624.mp3'
  },
  { 
    id: 'cafe', 
    name: 'Уютное кафе', 
    icon: Coffee, 
    color: 'text-amber-600',
    url: 'https://cdn.pixabay.com/download/audio/2021/11/25/audio_91b32e02f9.mp3?filename=coffee-shop-ambience-10659.mp3'
  },
  { 
    id: 'wind', 
    name: 'Горный ветер', 
    icon: Wind, 
    color: 'text-slate-400',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73484.mp3?filename=wind-howl-111155.mp3'
  },
];

export default function SoundscapeGenerator() {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(50);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  const toggleSound = (id: string, url: string) => {
    if (activeSound === id) {
      audioRef.current?.pause();
      setActiveSound(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      }
      setActiveSound(id);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
      <audio ref={audioRef} loop />
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Volume2 className="text-[#5A5A40]" size={24} />
          <h3 className="text-xl font-serif">Звуковой ландшафт</h3>
        </div>
        {activeSound && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest"
          >
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            Играет
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {SOUNDS.map((sound) => {
          const Icon = sound.icon;
          const isActive = activeSound === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound.id, sound.url)}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                isActive 
                  ? 'bg-[#5A5A40] border-[#5A5A40] text-white shadow-lg' 
                  : 'bg-[#F9F8F6] border-transparent text-gray-400 hover:border-black/10'
              }`}
            >
              <div className="relative">
                <Icon className={`mb-2 ${isActive ? 'text-white' : sound.color}`} size={24} />
                {isActive ? (
                  <Pause className="absolute -top-1 -right-1 bg-white text-[#5A5A40] rounded-full p-0.5" size={12} />
                ) : (
                  <Play className="absolute -top-1 -right-1 bg-[#5A5A40] text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" size={12} />
                )}
              </div>
              <span className="text-[11px] font-bold uppercase tracking-tight">{sound.name}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          <span>Громкость</span>
          <span>{volume}%</span>
        </div>
        <div className="relative h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="absolute top-0 left-0 h-full bg-[#5A5A40] transition-all duration-300"
            style={{ width: `${volume}%` }}
          />
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={volume}
            onChange={(e) => setVolume(parseInt(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

      <p className="mt-6 text-[11px] text-gray-400 leading-relaxed italic">
        * Звуки природы помогают замаскировать городской шум и снизить уровень кортизола.
      </p>
    </div>
  );
}
