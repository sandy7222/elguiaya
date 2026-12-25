// Piezas que comparten las secciones de /app/.
import React from 'react';
import { trackVisit } from '../utils/trackVisit';

export const WHATSAPP = `https://wa.me/5491171548464?text=${encodeURIComponent('¡Hola! Quiero más información sobre El Guía YA.')}`;
/**
 * Interruptor de la descarga. Vacío = «Muy pronto». Cuando Google publique la app para todos, poner:
 * https://play.google.com/store/apps/details?id=com.elguiaya.app
 */
export const GOOGLE_PLAY: string = '';
export const TIENDA = 'https://www.elguiaya.com/';
export const contarWhatsapp = () => trackVisit('/', 'whatsapp_click');
export const abrirElGuia = (pregunta?: string) => window.dispatchEvent(new CustomEvent('abrir-el-guia', { detail: pregunta }));

const BASE = 'inline-flex items-center justify-center gap-2 rounded-xl font-bold cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 ';
export const BOTON = BASE + 'bg-emerald-500 hover:bg-menta text-[#00291b] shadow-lg shadow-emerald-950/50';
export const BOTON_CIAN = BASE + 'bg-cian hover:bg-white text-[#00262c]';
export const BOTON_BORDE = BASE + 'bg-white/5 hover:bg-white/15 text-white border border-slate-500';
export const TARJETA = 'rounded-3xl bg-tarjeta border border-borde';

export const Titulo: React.FC<{ icono: React.ElementType; rubro: string; titulo: React.ReactNode; children: React.ReactNode }> = ({ icono: Icono, rubro, titulo, children }) => (
  <div className="max-w-3xl mb-10 text-left">
    <p className="inline-flex items-center gap-2 text-menta font-semibold text-base mb-3"><Icono className="w-5 h-5" aria-hidden /> {rubro}</p>
    <h2 className="text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-tight leading-[1.12] text-white text-balance mb-5">{titulo}</h2>
    <p className="text-slate-300 text-lg leading-relaxed">{children}</p>
  </div>
);

export const Ejemplo: React.FC<{ children?: React.ReactNode }> = ({ children = 'Demostración con datos de ejemplo' }) => (
  <span className="inline-block rounded-full bg-ambar text-[#3a2400] text-base font-semibold px-4 py-1">{children}</span>
);

export const Celular: React.FC<{ src: string; alt: string; alto?: string }> = ({ src, alt, alto = 'max-h-[min(36rem,76svh)]' }) => (
  <img src={src} alt={alt} className={`${alto} h-auto w-auto max-w-full rounded-[2.2rem] border-[0.5rem] border-[#1c2c40] outline-1 outline-slate-600 shadow-[0_2rem_5rem_rgba(0,190,230,0.22)]`} />
);
