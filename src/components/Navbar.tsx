// Menú fijo: cada botón lleva a su sección y se marca el de la que se está mirando.
import React, { useEffect, useState } from 'react';
import { Anchor, Download, LifeBuoy, MapPin, Menu, MessageCircle, Shield, ShoppingBag, Sparkles, X } from 'lucide-react';
import { Logo } from './Logo';
import { BOTON, BOTON_BORDE, WHATSAPP, contarWhatsapp } from './comun';

export const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio', Icono: Anchor },
  { id: 'como-funciona', nombre: 'Cómo funciona', Icono: LifeBuoy },
  { id: 'mapa', nombre: 'Mapa', Icono: MapPin },
  { id: 'chat-el-guia', nombre: 'Chat El GuIA', Icono: Sparkles },
  { id: 'seguridad', nombre: 'Seguridad', Icono: Shield },
  { id: 'tienda', nombre: 'Tienda', Icono: ShoppingBag },
];

export const Navbar: React.FC = () => {
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState('inicio');

  useEffect(() => {
    let cuadro = 0;
    const medir = () => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => {
        const linea = window.innerHeight * 0.4;
        // Las secciones sin botón propio (las vistas, el pago) quedan bajo la última que pasó.
        const pasadas = [...SECCIONES, { id: 'descarga' }].filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= linea);
        setActiva(pasadas.pop()?.id ?? 'inicio');
      });
    };
    medir();
    window.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    return () => { cancelAnimationFrame(cuadro); window.removeEventListener('scroll', medir); window.removeEventListener('resize', medir); };
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-noche/85 backdrop-blur-md border-b border-borde">
      <div className="px-4 lg:px-8 max-w-[108rem] mx-auto h-20 flex items-center justify-between gap-3 xl:gap-6">
        <a href="#inicio" aria-label="El Guía YA, ir al inicio" className="flex-none max-sm:[&_[data-lema]]:hidden"><Logo /></a>
        <a href="#descarga" onClick={() => setAbierto(false)} className={`${BOTON} xl:hidden max-[359px]:hidden ml-auto px-3 py-2 text-base`}><Download className="w-5 h-5 max-sm:hidden" aria-hidden /> Descargar</a>
        <button type="button" onClick={() => setAbierto(!abierto)} className="xl:hidden text-white p-2 max-sm:p-1 cursor-pointer" aria-expanded={abierto} aria-label={abierto ? 'Cerrar el menú' : 'Abrir el menú'}>
          {abierto ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
        </button>
        <nav aria-label="Secciones" className={`${abierto ? 'flex' : 'hidden'} xl:flex max-xl:absolute max-xl:top-full max-xl:inset-x-0 max-xl:flex-col max-xl:bg-noche max-xl:border-b max-xl:border-borde max-xl:p-4 xl:items-center gap-1`}>
          {SECCIONES.map(({ id, nombre, Icono }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setAbierto(false)}
              aria-current={activa === id ? 'true' : undefined}
              className={`flex items-center gap-2 px-3 py-2 max-xl:py-3 rounded-xl text-base font-medium whitespace-nowrap transition-colors ${activa === id ? 'bg-cian text-[#00262c]' : 'text-slate-100 hover:bg-white/10'}`}
            >
              <Icono className={`w-5 h-5 ${activa === id ? '' : 'text-menta'}`} aria-hidden /> {nombre}
            </a>
          ))}
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={contarWhatsapp} aria-label="Escribinos por WhatsApp" title="Escribinos por WhatsApp" className={`${BOTON_BORDE} px-3 py-2.5 text-base xl:ml-1 max-xl:mt-2`}>
            <MessageCircle className="w-5 h-5" aria-hidden /> <span className="xl:max-2xl:hidden">Escribinos</span>
          </a>
          <a href="#descarga" onClick={() => setAbierto(false)} aria-current={activa === 'descarga' ? 'true' : undefined} className={`${BOTON} min-[360px]:max-xl:hidden max-xl:order-first max-xl:mb-2 px-4 py-2.5 text-base xl:ml-1 ${activa === 'descarga' ? 'ring-2 ring-white' : ''}`}>
            <Download className="w-5 h-5" aria-hidden /> Descargar
          </a>
        </nav>
      </div>
    </header>
  );
};
