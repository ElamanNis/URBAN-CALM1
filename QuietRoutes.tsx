'use client';

import { useState } from 'react';
import { MapPin, Navigation, Info, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const ROUTES = [
  { id: 1, name: 'Парковый путь', noise: '35 дБ', time: '15 мин', type: 'Рекомендуемый', color: 'bg-emerald-500' },
  { id: 2, name: 'Жилой квартал', noise: '45 дБ', time: '12 мин', type: 'Тихий', color: 'bg-blue-500' },
  { id: 3, name: 'Центральный проспект', noise: '82 дБ', time: '8 мин', type: 'Шумный', color: 'bg-red-500' },
];

export default function QuietRoutes() {
  const [selected, setSelected] = useState(1);

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
      <div className="flex items-center gap-2 mb-6">
        <Navigation className="text-[#5A5A40]" size={24} />
        <h3 className="text-xl font-serif">Тихие маршруты</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-[#F5F2ED] rounded-2xl border border-black/5">
          <MapPin size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Куда вы направляетесь?" 
            className="bg-transparent border-none outline-none text-sm w-full"
          />
        </div>

        <div className="grid gap-3">
          {ROUTES.map((route) => (
            <button
              key={route.id}
              onClick={() => setSelected(route.id)}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                selected === route.id 
                  ? 'border-[#5A5A40] bg-[#F9F8F6] shadow-sm' 
                  : 'border-transparent bg-white hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-2 h-10 rounded-full ${route.color}`} />
                <div className="text-left">
                  <p className="text-sm font-bold">{route.name}</p>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest">{route.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-serif font-bold text-[#5A5A40]">{route.noise}</p>
                <p className="text-[10px] text-gray-400">{route.time}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 p-4 bg-[#5A5A40]/5 rounded-2xl border border-[#5A5A40]/10 flex gap-3">
          <ShieldCheck className="text-[#5A5A40] shrink-0" size={20} />
          <div>
            <p className="text-xs font-bold text-[#5A5A40] mb-1">Здоровье и шум</p>
            <p className="text-[11px] text-gray-600 leading-relaxed">
              Длительное воздействие шума выше 65 дБ повышает уровень кортизола. Выбирая тихий маршрут, вы снижаете риск сердечно-сосудистых заболеваний на 12%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
