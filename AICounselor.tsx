'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

export default function AICounselor() {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: 'Привет! Я твой анонимный помощник. Если тебя что-то беспокоит или ты просто хочешь выговориться — я здесь, чтобы выслушать.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          systemInstruction: 'Ты — эмпатичный и поддерживающий психолог-консультант для молодежи. Твоя цель — выслушать, поддержать и предложить мягкие техники самопомощи (дыхание, заземление). Ты анонимен и создаешь безопасное пространство. Если ситуация кажется критической, мягко посоветуй обратиться к профессионалу.',
        })
      });

      const data = await response.json();
      const botText = data.content || 'Извини, я не смог сформировать ответ. Попробуй еще раз.';
      setMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'bot', text: 'Произошла ошибка. Проверь подключение к сети.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
      <div className="p-4 border-bottom border-black/5 bg-[#5A5A40] text-white">
        <h3 className="text-lg font-serif">Анонимная поддержка</h3>
        <p className="text-xs opacity-80">Твои сообщения не сохраняются на сервере</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F9F8F6]">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] p-3 rounded-2xl ${
                m.role === 'user' 
                  ? 'bg-[#5A5A40] text-white rounded-tr-none' 
                  : 'bg-white text-[#1A1A1A] shadow-sm border border-black/5 rounded-tl-none'
              }`}>
                <div className="flex items-center gap-2 mb-1 opacity-50 text-[10px] uppercase tracking-wider font-bold">
                  {m.role === 'user' ? <User size={10} /> : <Bot size={10} />}
                  {m.role === 'user' ? 'Ты' : 'Помощник'}
                </div>
                <div className="text-sm leading-relaxed">
                  <ReactMarkdown>{m.text}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-black/5 flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-[#5A5A40]" />
              <span className="text-xs text-gray-400">Думаю...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-black/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Напиши, что тебя беспокоит..."
            className="flex-1 bg-[#F5F2ED] border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-[#5A5A40] outline-none"
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="bg-[#5A5A40] text-white p-2 rounded-full hover:bg-[#4A4A30] transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
