// Barrido del radar del capitán, con las medidas de la app (lib/widgets/radar_scanner_widget.dart): una vuelta cada
// 4 segundos, la estela llega a todo el rectángulo y cada punto se enciende cuando pasa la línea. Va sobre la captura.
// El mapa es una imagen fija de OpenStreetMap (Paraná de las Palmas en Zárate), oscurecida: su crédito es obligatorio.
import React from 'react';

const VUELTA = 4;
// Posición en % del rectángulo (595 x 353 en la captura). Son adorno, igual que en la app: no representan pedidos.
const PUNTOS = [{ x: 78, y: 26 }, { x: 88, y: 72 }, { x: 33, y: 80 }, { x: 17, y: 30 }];
const demora = (x: number, y: number) => {
  const vueltas = Math.atan2((y - 50) * 353, (x - 50) * 595) / (2 * Math.PI);
  return `${(((vueltas + 1) % 1) - 1) * VUELTA}s`;
};

export const Radar: React.FC = () => (
  <span className="radar" aria-hidden>
    <img src="/pagina/mapa-zarate.webp" alt="" loading="lazy" className="absolute inset-0 w-full h-full" />
    <svg viewBox="0 0 595 353" className="absolute inset-0 w-full h-full" fill="none" stroke="#4ade9f" strokeOpacity="0.6" strokeWidth="2">
      {[47, 93, 140, 167].map((r) => <circle key={r} cx="297.5" cy="176.5" r={r} />)}
      <path d="M0 176.5H595M297.5 0V353" />
      <circle cx="297.5" cy="176.5" r="12" fill="#4ade9f" fillOpacity="1" stroke="#fff" strokeOpacity="1" strokeWidth="3" />
    </svg>
    <span className="radar-barrido" />
    {PUNTOS.map(({ x, y }) => <span key={x} className="radar-punto" style={{ left: `${x}%`, top: `${y}%`, animationDelay: demora(x, y) }} />)}
  </span>
);
