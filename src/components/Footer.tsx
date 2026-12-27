import React from 'react';
import { Facebook, Instagram, Mail, MessageCircle, ShieldCheck, Youtube } from 'lucide-react';
import { Logo } from './Logo';
import { SECCIONES } from './Navbar';
import { GOOGLE_PLAY, WHATSAPP, contarWhatsapp } from './comun';

// Cuando exista cada cuenta, poner la dirección en `url`: el ícono pasa solo a ser un enlace.
const REDES: { nombre: string; Icono: React.ElementType; url: string }[] = [
  { nombre: 'Instagram', Icono: Instagram, url: 'https://www.instagram.com/elguiaya/' },
  { nombre: 'Facebook', Icono: Facebook, url: 'https://www.facebook.com/profile.php?id=61591316728556' },
  { nombre: 'YouTube', Icono: Youtube, url: 'https://www.youtube.com/channel/UCzUy_7MbuWwicn9ywjOvmNw' },
];
const ENLACE = 'flex items-center gap-2 w-fit py-1.5 text-base text-slate-300 hover:text-cian transition-colors';
const REDONDO = 'w-12 h-12 rounded-full border border-slate-500 flex items-center justify-center text-white';

export const Footer: React.FC = () => (
  <footer className="bg-noche border-t border-borde pt-14 pb-10">
    <div className="ancho grid md:grid-cols-2 xl:grid-cols-12 gap-12">
      <div className="xl:col-span-4">
        <Logo />
        <p className="text-base text-slate-300 mt-6 max-w-md">Pescadores y capitanes coordinan salidas de pesca desde el celular.</p>
        <p className="text-base text-slate-300 mt-2">Glew, Buenos Aires, Argentina</p>
      </div>
      <nav className="xl:col-span-3" aria-label="Pie de página">
        <h2 className="text-xl font-bold text-white mb-3">Navegación</h2>
        <div className="grid grid-cols-2 gap-x-6">
          {[...SECCIONES, { id: 'vista-pescador', nombre: 'Vista pescador' }, { id: 'vista-capitan', nombre: 'Vista capitán' }, { id: 'pago', nombre: 'El pago' }, { id: 'descarga', nombre: 'Descarga' }].map(({ id, nombre }) => <a key={id} href={`#${id}`} className={ENLACE}>{nombre}</a>)}
        </div>
      </nav>
      <div className="xl:col-span-3">
        <h2 className="text-xl font-bold text-white mb-3">Contacto y políticas</h2>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={contarWhatsapp} className={ENLACE}><MessageCircle className="w-5 h-5 text-menta" aria-hidden /> WhatsApp 11 7154-8464</a>
        <a href="mailto:hola@elguiaya.com" className={ENLACE}><Mail className="w-5 h-5 text-menta" aria-hidden /> hola@elguiaya.com</a>
        <a href="/privacidad" className={ENLACE}><ShieldCheck className="w-5 h-5 text-menta" aria-hidden /> Política de privacidad</a>
      </div>
      <div className="xl:col-span-2">
        <h2 className="text-xl font-bold text-white mb-4">Redes sociales</h2>
        <div className="flex gap-3">
          {REDES.map(({ nombre, Icono, url }) => (url
            ? <a key={nombre} href={url} target="_blank" rel="noopener noreferrer" aria-label={nombre} className={`${REDONDO} hover:bg-cian hover:text-noche`}><Icono className="w-6 h-6" /></a>
            : <span key={nombre} title={nombre} className={`${REDONDO} opacity-60`}><Icono className="w-6 h-6" aria-label={nombre} /></span>))}
        </div>
        {REDES.some((r) => !r.url) && <p className="text-base text-slate-300 mt-3">{REDES.filter((r) => !r.url).map((r) => r.nombre).join(' y ')}, muy pronto</p>}
      </div>
    </div>
    <p className="ancho text-base text-slate-400 mt-12 pt-8 border-t border-borde">© 2026 El Guía YA. {!GOOGLE_PLAY && 'Todavía en etapa de prueba: la descarga no está abierta.'}</p>
  </footer>
);
