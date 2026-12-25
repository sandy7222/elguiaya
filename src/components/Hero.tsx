// Portada: las olas y la distribución de la página original, con la pantalla verdadera de la app en el celular.
import React from 'react';
import { ChevronRight, Compass, MapPin, MessageCircle, Smartphone, Users } from 'lucide-react';
import { BOTON, BOTON_BORDE, BOTON_CIAN, Celular, GOOGLE_PLAY, WHATSAPP, contarWhatsapp } from './comun';

const DATOS = [
  { Icono: MapPin, titulo: 'Paraná, islas y costa', detalle: 'La zona para la que está pensada' },
  { Icono: Users, titulo: 'Dos lados', detalle: 'Una vista para pescadores y otra para capitanes' },
  { Icono: Compass, titulo: 'Un ayudante', detalle: 'El Guía responde sobre pesca' },
];

export const Hero: React.FC = () => (
  <section id="inicio" className="relative min-h-svh flex items-center overflow-hidden pt-28 pb-14 bg-gradient-to-b from-[#0b2243] via-agua to-noche">
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden>
      <style>{`
        @keyframes ola1 { 50% { transform: translateY(-18px) scaleY(1.04); } }
        @keyframes ola2 { 50% { transform: translate(-30px, 12px); } }
        .ola1 { animation: ola1 14s ease-in-out infinite; } .ola2 { animation: ola2 20s ease-in-out infinite; }
      `}</style>
      <path className="ola1" d="M-60,280 C320,380 480,180 800,320 C1120,460 1280,300 1500,360 L1500,860 L-60,860 Z" fill="#0e7490" opacity="0.16" />
      <path className="ola2" d="M-60,420 C240,460 480,320 720,440 C960,560 1200,380 1500,460 L1500,860 L-60,860 Z" fill="#10b981" opacity="0.1" />
    </svg>

    <div className="ancho relative grid lg:grid-cols-[1.35fr_1fr] gap-12 items-center">
      <div>
        <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-menta text-base font-semibold mb-5">
          En etapa de prueba
        </p>
        <h1 className="text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold tracking-tight leading-[1.06] text-white mb-5">
          Encontrá tu <span className="text-transparent bg-clip-text bg-gradient-to-r from-menta to-cian whitespace-nowrap">Guía YA</span>
        </h1>
        <p className="text-slate-200 text-lg leading-relaxed max-w-xl mb-7">
          Conectamos pescadores con capitanes. Pedís tu salida de pesca, recibís presupuestos de tu zona, comparás y elegís. Todo desde el celular.
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          <a href="#vista-pescador" className={`${BOTON} px-4 py-3.5 text-base`}><Smartphone className="w-5 h-5" aria-hidden /> Conocé la app</a>
          <a href="#como-funciona" className={`${BOTON_CIAN} px-4 py-3.5 text-base`}>Explorá cómo funciona <ChevronRight className="w-5 h-5" aria-hidden /></a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={contarWhatsapp} className={`${BOTON_BORDE} px-4 py-3.5 text-base`}><MessageCircle className="w-5 h-5" aria-hidden /> Escribinos por WhatsApp</a>
        </div>
        <p className="mb-8"><a href="#descarga" className="text-ambar text-base underline underline-offset-4 hover:text-white">{GOOGLE_PLAY ? 'Descargala en Google Play' : 'Muy pronto en Google Play'}</a></p>
        <ul className="grid sm:grid-cols-3 gap-5 pt-6 border-t border-borde max-w-4xl">
          {DATOS.map(({ Icono, titulo, detalle }) => (
            <li key={titulo}>
              <p className="flex items-center gap-2 text-lg font-bold text-white"><Icono className="w-6 h-6 text-menta flex-none" aria-hidden /> {titulo}</p>
              <p className="text-base text-slate-300 mt-1">{detalle}</p>
            </li>
          ))}
        </ul>
      </div>
      <figure className="flex flex-col items-center gap-4 relative">
        <Celular src="/pagina/app-inicio.webp" alt="Pantalla de inicio de la app: identidad del pescador, clima, tabla solunar y mesa de operaciones" alto="max-h-[min(38rem,76svh)]" />
        <figcaption className="text-base text-slate-300">Pantalla real de la app, con una cuenta de demostración</figcaption>
      </figure>
    </div>
  </section>
);
