/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { Sparkles, MessageCircle, X, Send, Anchor, RefreshCw, Compass, ShieldAlert, Waves, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Guia } from './Guia';

const FloatingRobot: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <span className="block" style={{ width: `${size / 16}rem` }}>
    <Guia tamano="chico" className="w-full" />
  </span>
);

export const SmartFishingAssistant: React.FC<{ hidden?: boolean }> = ({ hidden }) => {
  const [isOpen, setIsOpen] = useState(false);
  if (hidden) return null;
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'default-1',
      sender: 'assistant',
      text: '¡Buenas y santa pique chamigo! Soy **El GuIA**, el asistente de pesca de El Guía Ya. 🤖🎣\n\nPreguntame sobre **especies, carnadas, señuelos, equipo y técnicas**. No tengo el clima ni el río en tiempo real. En una emergencia en el agua: **Prefectura 106** o **VHF canal 16**.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick reply prompt helper list
  const quickQuestions = [
    { label: '🌒 Luna y pique', prompt: '¿Cómo suele influir la fase de la luna en la pesca de dorados y pejerreyes?' },
    { label: '🌬️ Viento y pique', prompt: '¿Cómo suele afectar el viento sur al pique en el Paraná?' },
    { label: '🐟 Carnada para Dorado', prompt: '¿Qué carnadas vivas o señuelos rinden mejor para pescar dorados de día?' },
    { label: '🎣 Línea de pejerrey', prompt: '¿Cómo armo una línea para pescar pejerrey?' }
  ];

  const chatEndRef = useRef<HTMLDivElement>(null);
  // Lo firma el servidor: la ventana solo lo guarda y lo devuelve, no puede cambiarlo.
  const historialRef = useRef<string | undefined>(undefined);

  // Auto scroll to chat bottoms
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend, historial: historialRef.current })
      });

      const data = await response.json().catch(() => ({}));
      // El límite de mensajes y el mensaje muy largo traen su propia explicación.
      if (!response.ok && !(response.status === 400 || response.status === 429)) {
        throw new Error('Servidor offline o problema de configuración');
      }
      if (data.historial) historialRef.current = data.historial;
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.text || data.error,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sources || [],
        engine: data.engine
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('[Assistant Chat Error]:', err);
      // Friendly fallback error warning
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: '¡Chamigo, disculpame! Parece que perdí señal radial con la central en la isla. Revisá la conexión o probá de nuevo en unos minutos. 🧭 Si es una emergencia en el agua, llamá a Prefectura al **106** o por **VHF canal 16**.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // La página abre la charla desde sus botones, con o sin una pregunta ya hecha.
  const enviarRef = useRef(handleSendMessage);
  enviarRef.current = handleSendMessage;
  useEffect(() => {
    const abrir = (e: Event) => {
      setIsOpen(true);
      const pregunta = (e as CustomEvent<string | undefined>).detail;
      if (pregunta) void enviarRef.current(pregunta);
    };
    window.addEventListener('abrir-el-guia', abrir);
    return () => window.removeEventListener('abrir-el-guia', abrir);
  }, []);

  const parseMarkdownBold = (text: string) => {
    // Simple parser for **bold** text to render nicely in chatbubble
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-white">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <>
      {/* Botón del robot: en computadora vive en el margen derecho; en el celular, en la barra de abajo. */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          id="btn-open-assistant"
          title="Abrir el chat con El GuIA"
          className="flotante group fixed bottom-0 right-0 z-40 flex lg:flex-col items-center justify-center gap-2 lg:gap-0 cursor-pointer max-lg:bg-cian text-[#00262c] text-base font-bold"
        >
          <span className="globito max-lg:hidden absolute bottom-full right-3 mb-1 whitespace-nowrap bg-white text-agua text-base font-semibold px-4 py-2 rounded-2xl rounded-br-sm shadow-lg pointer-events-none transition-opacity">¿Hablamos de pesca?</span>
          <span className="lg:hidden w-14 block"><Guia tamano="chico" className="w-full" /></span>
          <span className="max-lg:hidden xl:hidden transition-transform group-hover:scale-105"><FloatingRobot size={98} /></span>
          <span className="max-xl:hidden transition-transform group-hover:scale-105"><FloatingRobot size={147} /></span>
          <span className="lg:text-xs lg:text-white lg:bg-noche lg:border lg:border-slate-600 lg:px-2 lg:py-0.5 lg:rounded-full whitespace-nowrap">El GuIA Bot</span>
        </button>
      )}

      {/* Styled Chat window */}
      {isOpen && (
        <div
          className="fixed z-50 bottom-4 max-lg:bottom-20 right-4 w-[min(calc(100vw-2rem),27rem)] h-[min(calc(100svh-7rem),40rem)] max-lg:max-h-[calc(100svh-11rem)] bg-slate-900 rounded-2xl shadow-2xl shadow-emerald-950/50 border border-slate-800 flex flex-col justify-between overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300"
          id="assistant-chat-window"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between" id="chat-header">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center border border-emerald-500/20 overflow-hidden relative">
                {/* Miniature animated robot in the title header column */}
                <img src="/pagina/guia-cara.webp" alt="" width={96} height={96} className="w-full h-full" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-base font-extrabold text-white leading-none">Asistente El GuIA</p>
                  <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.2 rounded font-extrabold tracking-wide">IA FLOTANTE</span>
                </div>
                <p className="text-xs text-slate-450 mt-0.5">Pesca, carnadas y equipo</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              title="Cerrar chat"
              id="btn-close-chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages screen */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#071321]/90 relative scrollbar-thin" id="chat-messages-area">
            
            {/* Watermark/Glow icon in chatbg */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none select-none z-0">
              <Anchor className="w-56 h-56 text-white" />
            </div>

            {/* Render loop */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] z-10 relative text-left ${
                  msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
                id={`chat-msg-${msg.id}`}
              >
                {/* Bubble content */}
                <div className={`p-3 rounded-2xl text-base leading-relaxed whitespace-pre-wrap shadow ${
                  msg.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-tr-none font-medium'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-none font-sans'
                }`}>
                  {parseMarkdownBold(msg.text)}
                </div>

                {/* Sources list */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-1.5 flex flex-col gap-1 w-full pl-2" id={`sources-${msg.id}`}>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Fuentes de consulta:</p>
                    {msg.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="referrer noopener"
                        className="text-sm text-emerald-400 hover:underline flex items-center gap-1 leading-none"
                      >
                        ⚓ {src.title}
                      </a>
                    ))}
                  </div>
                )}

                {/* Time footer */}
                <span className="text-xs text-slate-500 mt-1 pl-1 flex items-center gap-1">
                  {msg.timestamp}
                  {msg.engine && (
                    <span
                      className={`opacity-60 lowercase ${
                        msg.engine === 'gemini'
                          ? 'text-sky-400'
                          : msg.engine === 'groq'
                          ? 'text-orange-400'
                          : 'text-slate-500'
                      }`}
                      title="Motor de IA que generó esta respuesta"
                    >
                      · {msg.engine}
                    </span>
                  )}
                </span>
              </div>
            ))}

            {/* Spinner loading */}
            {isLoading && (
              <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800 p-3 rounded-xl max-w-[200px]" id="chat-loading">
                <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                <span className="text-sm text-slate-400 font-semibold font-sans">El GuIA está pensando...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick presets area */}
          <div className="p-2.5 bg-slate-900 border-t border-slate-850 flex gap-1.5 overflow-x-auto scrollbar-none snap-x" id="chat-presets-area">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(q.prompt)}
                className="flex-shrink-0 snap-center px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg hover:border-emerald-500/50 hover:bg-slate-900 text-sm font-semibold text-slate-300 cursor-pointer transition-colors"
                id={`preset-btn-${i}`}
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Input submission footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="p-3 bg-slate-950 border-t border-slate-850 flex items-center gap-2"
            id="chat-input-form"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Preguntar a El GuIA sobre la pesca..."
              maxLength={600}
              className="flex-1 bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-base text-white placeholder-slate-500 focus:outline-none"
              id="chat-input-field"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all cursor-pointer"
              id="btn-chat-submit"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
};
