'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { 
  Info, Volume2, Map as MapIcon, Navigation2, 
  MapPin, Maximize2, Minimize2, 
  ChevronRight, Clock, ShieldCheck, X, LocateFixed, Settings,
  Sparkles, Send, MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Dynamically import MapInner with SSR disabled
const MapInner = dynamic(() => import('./MapInner'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center rounded-3xl">
      <div className="w-12 h-12 border-4 border-[#5A5A40] border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-sm font-bold text-[#5A5A40] uppercase tracking-widest">Загрузка карты...</p>
    </div>
  )
});

const NOISE_DATA = [
  { id: 1, pos: [55.7558, 37.6173] as [number, number], level: 82, name: 'Тверская улица', type: 'road' },
  { id: 2, pos: [55.7517, 37.6178] as [number, number], level: 45, name: 'Александровский сад', type: 'park' },
  { id: 3, pos: [55.7415, 37.6200] as [number, number], level: 78, name: 'Садовое кольцо', type: 'road' },
  { id: 4, pos: [55.7600, 37.6300] as [number, number], level: 35, name: 'Чистые пруды (парк)', type: 'park' },
  { id: 5, pos: [55.7700, 37.6000] as [number, number], level: 65, name: 'Патриаршие пруды', type: 'park' },
];

const QUICK_ACTIONS = [
  { label: 'Парк', icon: '🌳', dest: 'Ближайший парк' },
  { label: 'Библиотека', icon: '📚', dest: 'Библиотека' },
  { label: 'Тихое кафе', icon: '☕', dest: 'Тихое кафе' },
];

const NAVIGATION_STEPS = [
  { icon: 'straight', text: 'Прямо по Тверской 200м', noise: 'Высокий' },
  { icon: 'left', text: 'Поверните налево в тихий переулок', noise: 'Низкий' },
  { icon: 'straight', text: 'Пройдите через сквер 400м', noise: 'Минимальный' },
  { icon: 'finish', text: 'Вы прибыли в тихое место', noise: 'Тишина' },
];

export default function NoiseMap() {
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [destination, setDestination] = useState('');
  const [startPoint, setStartPoint] = useState('Мое местоположение');
  const [isSearching, setIsSearching] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [locateTrigger, setLocateTrigger] = useState(0);
  const [dynamicRoute, setDynamicRoute] = useState<[number, number][]>([]);
  const [noisePoints, setNoisePoints] = useState(NOISE_DATA);
  const [googleApiKey, setGoogleApiKey] = useState(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '');
  const [showSettings, setShowSettings] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);

  const getColor = (level: number) => {
    if (level > 75) return '#ef4444';
    if (level > 55) return '#f59e0b';
    return '#10b981';
  };

  const updateNoisePoints = useCallback((center: [number, number]) => {
    const newPoints = Array.from({ length: 8 }).map((_, i) => ({
      id: Date.now() + i,
      pos: [
        center[0] + (Math.random() - 0.5) * 0.05,
        center[1] + (Math.random() - 0.5) * 0.05
      ] as [number, number],
      level: Math.floor(Math.random() * 60) + 30,
      name: `Зона ${i + 1}`,
      type: Math.random() > 0.5 ? 'park' : 'road'
    }));
    setNoisePoints(newPoints);
  }, []);

  useEffect(() => {
    if (userPos) {
      updateNoisePoints(userPos);
    }
  }, [userPos, updateNoisePoints]);

  const handleSearch = async (e?: React.FormEvent, customDest?: string, coords?: [number, number]) => {
    if (e) e.preventDefault();
    const finalDest = customDest || destination;
    
    if (coords) {
      setDestination(`Точка на карте (${coords[0].toFixed(4)}, ${coords[1].toFixed(4)})`);
      await calculateRoute(coords);
      return;
    }

    if (!finalDest.trim()) return;
    
    setDestination(finalDest);
    setIsSearching(true);
    
    try {
      let destCoords: [number, number] | null = null;

      if (googleApiKey) {
        // Use Google Geocoding API
        const bias = userPos ? `&location=${userPos[0]},${userPos[1]}&radius=50000` : '';
        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(finalDest)}${bias}&key=${googleApiKey}`);
        const data = await res.json();
        if (data.status === 'OK' && data.results.length > 0) {
          const loc = data.results[0].geometry.location;
          destCoords = [loc.lat, loc.lng];
        }
      }

      if (!destCoords) {
        // Fallback to Nominatim
        let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(finalDest)}&limit=1`;
        if (userPos) {
          const delta = 0.5;
          const viewbox = `${userPos[1]-delta},${userPos[0]+delta},${userPos[1]+delta},${userPos[0]-delta}`;
          url += `&viewbox=${viewbox}&bounded=1`;
        }
        const geoRes = await fetch(url);
        let geoData = await geoRes.json();
        if ((!geoData || geoData.length === 0) && userPos) {
          const globalRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(finalDest)}&limit=1`);
          geoData = await globalRes.json();
        }
        if (geoData && geoData.length > 0) {
          destCoords = [parseFloat(geoData[0].lat), parseFloat(geoData[0].lon)];
        }
      }
      
      if (!destCoords) {
        alert("Место не найдено. Попробуйте уточнить запрос.");
        setIsSearching(false);
        return;
      }

      await calculateRoute(destCoords);
    } catch (error) {
      console.error("Search error:", error);
      alert("Произошла ошибка при поиске. Проверьте подключение к интернету.");
    } finally {
      setIsSearching(false);
    }
  };

  const calculateRoute = async (destCoords: [number, number]) => {
    if (!userPos) {
      setDynamicRoute([destCoords, destCoords]);
      setShowRoute(true);
      setShowSteps(false);
      updateNoisePoints(destCoords);
      return;
    }

    setIsSearching(true);
    try {
      let routeFound = false;

      if (googleApiKey) {
        // Use Google Directions API
        const res = await fetch(`https://maps.googleapis.com/maps/api/directions/json?origin=${userPos[0]},${userPos[1]}&destination=${destCoords[0]},${destCoords[1]}&mode=walking&key=${googleApiKey}`);
        const data = await res.json();
        if (data.status === 'OK' && data.routes.length > 0) {
          // Decode polyline (simplified for this context, usually needs a library)
          // For now, we'll use the points from the steps if we don't want to add a polyline decoder
          const points: [number, number][] = [];
          data.routes[0].legs[0].steps.forEach((step: any) => {
            points.push([step.start_location.lat, step.start_location.lng]);
            points.push([step.end_location.lat, step.end_location.lng]);
          });
          setDynamicRoute(points);
          routeFound = true;
        }
      }

      if (!routeFound) {
        // Fallback to OSRM
        const routeRes = await fetch(`https://router.project-osrm.org/route/v1/walking/${userPos[1]},${userPos[0]};${destCoords[1]},${destCoords[0]}?overview=full&geometries=geojson`);
        const routeData = await routeRes.json();
        if (routeData.code === 'Ok' && routeData.routes.length > 0) {
          const coords = routeData.routes[0].geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
          setDynamicRoute(coords);
          routeFound = true;
        }
      }

      if (routeFound) {
        setShowRoute(true);
        setShowSteps(true);
        updateNoisePoints(destCoords);
      } else {
        setDynamicRoute([userPos, destCoords]);
        setShowRoute(true);
      }
    } catch (err) {
      console.error("Routing error:", err);
      setDynamicRoute([userPos, destCoords]);
      setShowRoute(true);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const askAi = async () => {
    if (!aiMessage.trim()) return;
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: aiMessage,
          context: `User is looking at a map. Destination: ${destination}. Current route: ${showRoute ? 'Active' : 'None'}.`
        })
      });
      const data = await res.json();
      setAiResponse(data.content || data.error);
    } catch (err) {
      setAiResponse('Ошибка связи с ИИ');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className={`flex flex-col h-full bg-[#F5F2ED] transition-all duration-500 ${isFullScreen ? 'fixed inset-0 z-[9999]' : 'rounded-3xl shadow-sm border border-black/5 p-4 md:p-6'}`}>
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-[#5A5A40] p-1.5 rounded-lg text-white shadow-md">
              <MapIcon size={20} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#5A5A40]">Навигатор Тишины</h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setLocateTrigger(prev => prev + 1)}
              className="p-2 bg-white rounded-full text-blue-500 shadow-sm border border-black/5 hover:bg-gray-50 transition-colors"
              title="Найти меня"
            >
              <LocateFixed size={20} />
            </button>
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 bg-white rounded-full text-gray-500 shadow-sm border border-black/5 hover:bg-gray-50 transition-colors"
              title="Настройки"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={() => setShowAiChat(!showAiChat)}
              className={`p-2 rounded-full shadow-sm border border-black/5 transition-all ${showAiChat ? 'bg-[#5A5A40] text-white' : 'bg-white text-emerald-600 hover:bg-gray-50'}`}
              title="ИИ Помощник"
            >
              <Sparkles size={20} />
            </button>
            <button 
              onClick={toggleFullScreen}
              className="p-2 bg-white rounded-full text-[#5A5A40] shadow-sm border border-black/5 hover:bg-gray-50 transition-colors"
            >
              {isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative group">
              <input 
                type="text" 
                value={startPoint}
                onChange={(e) => setStartPoint(e.target.value)}
                placeholder="Откуда"
                className="w-full bg-white border border-black/5 rounded-2xl px-12 py-3 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none shadow-sm transition-all"
              />
              <div className="absolute left-4 top-3.5 w-4 h-4 rounded-full border-2 border-blue-500 bg-white" />
              <div className="absolute left-[23px] top-[30px] w-0.5 h-6 bg-gray-200 hidden md:block" />
            </div>

            <form onSubmit={handleSearch} className="relative group">
              <input 
                type="text" 
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Куда поедете?"
                className="w-full bg-white border border-black/5 rounded-2xl px-12 py-3 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none shadow-sm transition-all"
              />
              <MapPin className="absolute left-4 top-3.5 text-red-500" size={18} />
              {destination && (
                <button 
                  type="button" 
                  onClick={() => setDestination('')}
                  className="absolute right-14 top-3.5 text-gray-300 hover:text-gray-500"
                >
                  <X size={18} />
                </button>
              )}
              <button 
                type="submit"
                className="absolute right-2 top-2 bg-[#5A5A40] text-white px-4 py-1.5 rounded-xl font-bold text-xs hover:bg-[#4A4A30] transition-all shadow-md"
              >
                Путь
              </button>
            </form>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                onClick={() => handleSearch(undefined, action.dest)}
                className="whitespace-nowrap bg-white border border-black/5 px-4 py-2 rounded-2xl text-xs font-bold text-gray-600 hover:border-[#5A5A40] hover:text-[#5A5A40] transition-all shadow-sm flex items-center gap-2"
              >
                <span>{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl overflow-hidden relative border border-black/5 shadow-inner min-h-[400px]">
        <MapInner 
          userPos={userPos}
          setUserPos={setUserPos}
          locateTrigger={locateTrigger}
          route={dynamicRoute}
          noisePoints={noisePoints}
          destination={destination}
          showRoute={showRoute}
          getColor={getColor}
          onMapClick={(lat, lng) => handleSearch(undefined, undefined, [lat, lng])}
          googleApiKey={googleApiKey}
        />

        <AnimatePresence>
          {isSearching && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[2000] bg-white/40 backdrop-blur-md flex flex-col items-center justify-center"
            >
              <div className="bg-white p-8 rounded-3xl shadow-2xl border border-black/5 flex flex-col items-center">
                <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center mb-4">
                  <Navigation2 className="animate-bounce text-[#5A5A40]" size={32} />
                </div>
                <p className="text-sm font-bold text-[#5A5A40] uppercase tracking-[0.2em]">Поиск тишины...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings Modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[3000] bg-black/20 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border border-black/5"
              >
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-xl font-serif font-bold text-[#5A5A40]">Настройки карты</h4>
                  <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-full">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Google Maps API Key</label>
                    <input 
                      type="password" 
                      value={googleApiKey}
                      onChange={(e) => setGoogleApiKey(e.target.value)}
                      placeholder="Вставьте ваш ключ здесь"
                      className="w-full bg-gray-50 border border-black/5 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none"
                    />
                    <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                      Если вы укажете ключ, приложение переключится на профессиональные карты Google для максимальной точности.
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="w-full bg-[#5A5A40] text-white py-3 rounded-xl font-bold text-sm shadow-lg"
                  >
                    Сохранить
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Chat Sidebar */}
        <AnimatePresence>
          {showAiChat && (
            <motion.div 
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              className="absolute top-6 right-6 bottom-6 w-80 z-[1000] bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-black/5 flex flex-col overflow-hidden"
            >
              <div className="p-5 bg-emerald-600 text-white flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles size={18} />
                  <h4 className="font-serif text-lg">Тихий Гид</h4>
                </div>
                <button onClick={() => setShowAiChat(false)} className="p-1 hover:bg-white/20 rounded-full">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                {aiResponse ? (
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                    <p className="text-sm text-gray-700 leading-relaxed">{aiResponse}</p>
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <MessageCircle className="mx-auto text-gray-200 mb-2" size={40} />
                    <p className="text-xs text-gray-400">Спросите меня о тихих местах или советах по отдыху</p>
                  </div>
                )}
                {isAiLoading && (
                  <div className="flex gap-2 items-center text-emerald-600">
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-gray-50 border-t border-black/5">
                <div className="relative">
                  <input 
                    type="text"
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && askAi()}
                    placeholder="Ваш вопрос..."
                    className="w-full bg-white border border-black/5 rounded-xl px-4 py-3 pr-12 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <button 
                    onClick={askAi}
                    disabled={isAiLoading}
                    className="absolute right-2 top-2 p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute top-4 right-4 z-[1000] hidden md:block">
          <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-black/5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Шумно</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-amber-500 rounded-full shadow-sm" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Средне</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-sm" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Тихо</span>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showRoute && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute bottom-6 left-6 right-6 z-[1000] md:left-auto md:w-[380px]"
            >
              <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl shadow-2xl border border-black/5">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <ShieldCheck className="text-emerald-500" size={18} />
                      <h4 className="text-lg font-serif font-bold text-[#5A5A40]">Тихий путь построен</h4>
                    </div>
                    <p className="text-xs text-gray-400">Пункт назначения: {destination}</p>
                  </div>
                  <button 
                    onClick={() => setShowRoute(false)}
                    className="p-2 bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-[#F9F8F6] p-4 rounded-2xl text-center border border-black/5">
                    <Clock size={18} className="mx-auto mb-1.5 text-[#5A5A40]" />
                    <p className="text-base font-bold">12 мин</p>
                    <p className="text-[9px] text-gray-400 uppercase font-black">Время</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl text-center border border-emerald-100">
                    <Volume2 size={18} className="mx-auto mb-1.5 text-emerald-500" />
                    <p className="text-base font-bold text-emerald-600">-24%</p>
                    <p className="text-[9px] text-gray-400 uppercase font-black">Шум</p>
                  </div>
                  <div className="bg-[#F9F8F6] p-4 rounded-2xl text-center border border-black/5">
                    <Navigation2 size={18} className="mx-auto mb-1.5 text-blue-500" />
                    <p className="text-base font-bold">1.2 км</p>
                    <p className="text-[9px] text-gray-400 uppercase font-black">Путь</p>
                  </div>
                </div>

                <button 
                  onClick={() => setShowSteps(!showSteps)}
                  className="w-full bg-[#5A5A40] text-white py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#4A4A30] transition-all shadow-lg active:scale-[0.98]"
                >
                  {showSteps ? 'Скрыть детали' : 'Детали маршрута'}
                  <ChevronRight size={18} className={`transition-transform duration-300 ${showSteps ? '-rotate-90' : 'rotate-90'}`} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showSteps && (
            <motion.div 
              initial={{ x: -400 }}
              animate={{ x: 0 }}
              exit={{ x: -400 }}
              className="absolute top-6 left-6 bottom-6 w-85 z-[1000] bg-white/98 backdrop-blur-lg rounded-3xl shadow-2xl border border-black/5 flex flex-col overflow-hidden hidden md:flex"
            >
              <div className="p-6 bg-[#5A5A40] text-white flex justify-between items-center">
                <div>
                  <h4 className="font-serif text-2xl">Навигация</h4>
                  <p className="text-[10px] opacity-70 uppercase tracking-widest font-bold">Пошаговое руководство</p>
                </div>
                <button onClick={() => setShowSteps(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                {NAVIGATION_STEPS.map((step, i) => (
                  <div key={i} className="flex gap-5 group">
                    <div className="flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md transition-all group-hover:scale-110 ${i === 0 ? 'bg-[#5A5A40] text-white' : 'bg-white border border-black/5 text-gray-400'}`}>
                        {i === NAVIGATION_STEPS.length - 1 ? <MapPin size={20} /> : <ChevronRight size={20} className={i === 0 ? '' : 'rotate-90'} />}
                      </div>
                      {i < NAVIGATION_STEPS.length - 1 && <div className="w-0.5 h-full bg-gray-100 my-2" />}
                    </div>
                    <div className="pb-2 flex-1">
                      <p className="text-base font-bold text-gray-800 leading-tight mb-2">{step.text}</p>
                      <div className="flex items-center gap-2">
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${step.noise === 'Высокий' ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-emerald-50 text-emerald-500 border border-emerald-100'}`}>
                          {step.noise} шум
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-6 bg-gray-50 border-t border-black/5">
                <div className="flex items-center gap-3 text-[#5A5A40]">
                  <Info size={16} />
                  <p className="text-[11px] font-medium leading-relaxed">
                    Мы выбрали этот путь, так как он проходит вдали от строек и оживленных шоссе.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
