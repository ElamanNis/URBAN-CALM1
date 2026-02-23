'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function NoiseRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [dbLevel, setDbLevel] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      
      setIsRecording(true);
      setIsSubmitted(false);
      updateLevel();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Не удалось получить доступ к микрофону. Пожалуйста, проверьте разрешения.");
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
  };

  const updateLevel = () => {
    if (!analyserRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    // Simple mapping to dB-like scale (0-100)
    const level = Math.min(100, Math.floor(average * 1.5));
    
    setDbLevel(level);
    setHistory(prev => [...prev.slice(-20), level]);
    
    animationRef.current = requestAnimationFrame(updateLevel);
  };

  const submitData = () => {
    setIsSubmitted(true);
    stopRecording();
    // In a real app, this would send data to the backend
  };

  const getStatus = (level: number) => {
    if (level > 75) return { text: 'Опасно', color: 'text-red-500', bg: 'bg-red-50' };
    if (level > 55) return { text: 'Шумно', color: 'text-amber-500', bg: 'bg-amber-50' };
    return { text: 'Тихо', color: 'text-emerald-500', bg: 'bg-emerald-50' };
  };

  const status = getStatus(dbLevel);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Activity className="text-[#5A5A40]" size={24} />
          <h3 className="text-xl font-serif">Шумомер</h3>
        </div>
        {isRecording && (
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Live</span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center justify-center py-8 space-y-6">
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Visualizer Ring */}
          <motion.div 
            animate={{ scale: isRecording ? 1 + (dbLevel / 200) : 1 }}
            className={`absolute inset-0 rounded-full border-4 opacity-20 ${status.color.replace('text', 'border')}`}
          />
          
          <div className="text-center z-10">
            <span className="text-5xl font-serif font-bold">{isRecording ? dbLevel : '--'}</span>
            <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Децибел</span>
          </div>
        </div>

        <div className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${status.bg} ${status.color}`}>
          {isRecording ? status.text : 'Готов к замеру'}
        </div>

        <div className="flex gap-4 w-full">
          {!isRecording ? (
            <button 
              onClick={startRecording}
              className="flex-1 bg-[#5A5A40] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#4A4A30] transition-all"
            >
              <Mic size={18} /> Начать замер
            </button>
          ) : (
            <>
              <button 
                onClick={stopRecording}
                className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-all"
              >
                <MicOff size={18} /> Стоп
              </button>
              <button 
                onClick={submitData}
                className="flex-1 bg-emerald-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all"
              >
                Отправить
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isSubmitted && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3"
          >
            <CheckCircle2 className="text-emerald-500" size={20} />
            <p className="text-xs text-emerald-800">
              Спасибо! Ваши данные помогут другим пользователям находить тихие места.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 p-4 bg-[#F9F8F6] rounded-2xl border border-black/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-amber-500 shrink-0" size={18} />
          <p className="text-[11px] text-gray-500 leading-relaxed">
            Длительное воздействие шума свыше <span className="font-bold">85 дБ</span> может привести к повреждению слуха и повышению уровня стресса.
          </p>
        </div>
      </div>
    </div>
  );
}
