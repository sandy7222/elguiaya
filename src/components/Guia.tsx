import React, { useEffect, useRef, useState } from 'react';

/*
 * El Guía: el robot original, filmado sobre fondo verde y recortado (sale de video11.mp4 y habla y explica.gif).
 * Siempre hay una foto fija. Cuando la página ya cargó y el robot está a la vista, se cambia por el video
 * transparente. Safari no muestra la transparencia de ese video: recibe la misma animación como imagen.
 * El chico va siempre como imagen: con dos videos a la vez, Chrome baja toda la página a 30 cuadros por segundo.
 * Con movimiento reducido o ahorro de datos queda la foto y no se descarga nada más.
 */
const ARCHIVOS = {
  grande: { fijo: '/pagina/guia-fijo.webp', video: '/pagina/guia.webm', imagen: '/pagina/guia-safari.webp', ancho: 916, alto: 988, forma: 'aspect-[916/988]' },
  chico: { fijo: '/pagina/guia-chico-fijo.webp', video: '', imagen: '/pagina/guia-chico.webp', ancho: 260, alto: 238, forma: 'aspect-[260/238]' },
};
const esSafari = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent));
const ahorroDeDatos = () => Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

/** La esquina del video tiene que ser transparente; si no, este navegador lo mostraría con un recuadro. */
const esTransparente = (v: HTMLVideoElement) => {
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return false;
  c.drawImage(v, 0, 0, 8, 8, 0, 0, 1, 1);
  return c.getImageData(0, 0, 1, 1).data[3] < 40;
};

/** `titulo` vacío = decorativo: el botón o el texto de al lado ya lo nombran. */
export const Guia: React.FC<{ tamano: keyof typeof ARCHIVOS; titulo?: string; className?: string }> = ({ tamano, titulo = '', className = '' }) => {
  const a = ARCHIVOS[tamano];
  const caja = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [modo, setModo] = useState<'foto' | 'video' | 'imagen'>('foto');
  const [vivo, setVivo] = useState(false);

  useEffect(() => {
    const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const revisar = () => {
      if (preferencia.matches || ahorroDeDatos()) { setModo('foto'); setVivo(false); return; }
      if (visible) { setModo((m) => (m === 'foto' ? (!a.video || esSafari() ? 'imagen' : 'video') : m)); video.current?.play().catch(() => undefined); }
      else video.current?.pause();
    };
    const ojo = new IntersectionObserver(([e]) => { visible = e.isIntersecting; revisar(); }, { rootMargin: '80px' });
    const empezar = () => { if (caja.current) ojo.observe(caja.current); };
    if (document.readyState === 'complete') empezar(); else window.addEventListener('load', empezar, { once: true });
    preferencia.addEventListener('change', revisar);
    return () => { ojo.disconnect(); window.removeEventListener('load', empezar); preferencia.removeEventListener('change', revisar); };
  }, []);

  const alAndar = () => { if (video.current && esTransparente(video.current)) setVivo(true); else setModo('imagen'); };

  return (
    <span ref={caja} className={`guia relative block ${a.forma} ${className}`} data-vivo={vivo} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      {tamano === 'grande' && <span className="absolute left-[28%] right-[16%] bottom-[-1%] h-[6%] rounded-[50%] bg-black/55 blur-md" />}
      <img src={a.fijo} alt="" width={a.ancho} height={a.alto} decoding="async" className={`absolute inset-0 w-full h-full ${vivo ? 'invisible' : ''}`} />
      {modo === 'video' && <video ref={video} src={a.video} autoPlay muted loop playsInline disablePictureInPicture tabIndex={-1} onPlaying={alAndar} onError={() => setModo('imagen')} className={`absolute inset-0 w-full h-full ${vivo ? '' : 'invisible'}`} />}
      {modo === 'imagen' && <img src={a.imagen} alt="" onLoad={() => setVivo(true)} className={`absolute inset-0 w-full h-full ${vivo ? '' : 'invisible'}`} />}
    </span>
  );
};
