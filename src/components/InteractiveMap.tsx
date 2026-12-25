// Simulador de rutas de la página original, con cuentas de verdad: los lugares están en sus coordenadas
// (aproximadas), la distancia es en línea recta y el tiempo sale de la velocidad que elige la persona.
// El río es un esquema: no sirve para navegar, y la página lo dice.
import React, { useRef, useState } from 'react';
import { Gauge, MapPin, Navigation, RefreshCw, Route, Undo2 } from 'lucide-react';
import { TARJETA, Titulo } from './comun';

type Punto = { nombre: string; lat: number; lon: number };
const LUGARES: (Punto & { izquierda?: boolean })[] = [
  { nombre: 'Diamante', lat: -32.07, lon: -60.64 },
  { nombre: 'Victoria', lat: -32.62, lon: -60.16 },
  { nombre: 'Rosario', lat: -32.95, lon: -60.63, izquierda: true },
  { nombre: 'San Nicolás', lat: -33.33, lon: -60.21, izquierda: true },
  { nombre: 'San Pedro', lat: -33.68, lon: -59.66, izquierda: true },
  { nombre: 'Zárate', lat: -34.1, lon: -59.03, izquierda: true },
  { nombre: 'Tigre', lat: -34.42, lon: -58.58, izquierda: true },
];
const ANCHO = 1000, ALTO = 720, POR_LAT = 252, POR_LON = 210, NORTE = -31.88, OESTE = -61.75;
const aXY = (p: { lat: number; lon: number }) => ({ x: (p.lon - OESTE) * POR_LON, y: (NORTE - p.lat) * POR_LAT });
const linea = (puntos: number[][]) => {
  const p = puntos.map(([lat, lon]) => aXY({ lat, lon }));
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) d += ` Q${p[i].x} ${p[i].y} ${(p[i].x + p[i + 1].x) / 2} ${(p[i].y + p[i + 1].y) / 2}`;
  return `${d} L${p[p.length - 1].x} ${p[p.length - 1].y}`;
};
const PARANA = linea([[-31.6, -60.5], [-32.07, -60.7], [-32.5, -60.75], [-32.95, -60.58], [-33.3, -60.17], [-33.66, -59.62], [-33.8, -59.3], [-33.95, -58.8], [-34.05, -58.4]]);
const PALMAS = linea([[-33.74, -59.45], [-34.06, -59.0], [-34.25, -58.75], [-34.38, -58.45]]);
const VICTORIA = linea([[-32.15, -60.6], [-32.63, -60.2], [-32.95, -60.0], [-33.6, -59.55]]);
const URUGUAY = linea([[-31.6, -58.05], [-32.5, -58.2], [-33.1, -58.32], [-33.6, -58.42], [-34.05, -58.38]]);
const PLATA = linea([[-33.95, -58.42], [-34.2, -58.3], [-34.45, -57.95], [-34.45, -57.2], [-34.5, -56.8]]) + ` L${ANCHO + 60} ${ALTO + 60} L${aXY({ lat: -34.9, lon: -57.8 }).x} ${ALTO + 60} L${aXY({ lat: -34.6, lon: -58.35 }).x} ${aXY({ lat: -34.6, lon: -58.35 }).y} L${aXY({ lat: -34.35, lon: -58.48 }).x} ${aXY({ lat: -34.35, lon: -58.48 }).y} Z`;

const km = (a: Punto, b: Punto) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const MAXIMO = 6;
const INICIAL = [LUGARES[4], LUGARES[5]];

export const InteractiveMap: React.FC = () => {
  const svg = useRef<SVGSVGElement>(null);
  const [ruta, setRuta] = useState<Punto[]>(INICIAL);
  const [velocidad, setVelocidad] = useState(30);
  const total = ruta.slice(1).reduce((suma, p, i) => suma + km(ruta[i], p), 0);
  const minutos = Math.round((total / velocidad) * 60);

  const agregar = (p: Punto) => setRuta((r) => (r.length >= MAXIMO ? r : [...r, p]));
  const tocarLugar = (l: Punto) => setRuta((r) => (r.includes(l) ? r.filter((p) => p !== l) : r.length >= MAXIMO ? r : [...r, l]));
  const tocarMapa = (e: React.MouseEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    agregar({ nombre: 'Punto marcado', lat: NORTE - p.y / POR_LAT, lon: OESTE + p.x / POR_LON });
  };

  return (
    <section id="mapa" className="py-20 bg-agua">
      <div className="ancho">
        <Titulo icono={MapPin} rubro="Simulador de rutas" titulo="Armá tu recorrido">
          Tocá los lugares o cualquier punto del mapa, en el orden en que querés ir. Es una muestra de cómo marcás tu salida en la app.
        </Titulo>
        <div className="grid xl:grid-cols-12 gap-6 items-stretch">
          <div className={`${TARJETA} xl:col-span-8 overflow-hidden relative`}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-borde">
              <p className="text-lg text-slate-200">{ruta.length >= MAXIMO ? 'Llegaste a los 6 puntos de esta prueba.' : `Tocá para sumar el punto ${ruta.length + 1}`}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setRuta((r) => r.slice(0, -1))} disabled={!ruta.length} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-500 text-base text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"><Undo2 className="w-5 h-5" aria-hidden /> Deshacer</button>
                <button type="button" onClick={() => setRuta([])} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-500 text-base text-white hover:bg-white/10 cursor-pointer"><RefreshCw className="w-5 h-5" aria-hidden /> Empezar de nuevo</button>
              </div>
            </div>
            <svg ref={svg} viewBox={`0 0 ${ANCHO} ${ALTO}`} className="block w-full lg:max-h-[72svh] cursor-crosshair select-none bg-[#0f2b2b]" onClick={tocarMapa} role="group" aria-label="Esquema del Paraná para marcar un recorrido">
              <path d={PLATA} fill="#0f5f80" />
              <g fill="none" stroke="#0f5f80" strokeLinecap="round" strokeLinejoin="round">
                <path d={URUGUAY} strokeWidth="24" />
                <path d={VICTORIA} strokeWidth="9" />
                <path d={PALMAS} strokeWidth="14" />
                <path d={PARANA} strokeWidth="26" />
              </g>
              <text x="800" y="670" fill="#bfe9f5" fontSize="24" fontStyle="italic" className="pointer-events-none">Río de la Plata</text>
              <text x="188" y="170" textAnchor="end" fill="#bfe9f5" fontSize="24" fontStyle="italic" className="pointer-events-none">Río Paraná</text>
              <text x="775" y="250" fill="#bfe9f5" fontSize="24" fontStyle="italic" className="pointer-events-none">Río Uruguay</text>
              {ruta.length > 1 && <polyline points={ruta.map((p) => { const { x, y } = aXY(p); return `${x},${y}`; }).join(' ')} fill="none" stroke="#ffc681" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="4 13" className="pointer-events-none" />}
              {LUGARES.map((l) => {
                const { x, y } = aXY(l);
                const puesto = ruta.includes(l);
                const tocar = (e: React.SyntheticEvent) => { e.stopPropagation(); tocarLugar(l); };
                return (
                  <g key={l.nombre} role="button" tabIndex={0} aria-pressed={puesto} aria-label={l.nombre} className="cursor-pointer" onClick={tocar} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e); } }}>
                    <circle cx={x} cy={y} r="30" fill="transparent" />
                    <circle cx={x} cy={y} r="11" fill="#fff" stroke="#0b1f38" strokeWidth="4" />
                    <text x={x + (l.izquierda ? -26 : 26)} y={y + 9} textAnchor={l.izquierda ? 'end' : 'start'} fill="#fff" className="font-semibold text-[27px] max-sm:text-[40px]" stroke="#0f2b2b" strokeWidth="6" paintOrder="stroke">{l.nombre}</text>
                  </g>
                );
              })}
              {ruta.map((p, i) => {
                const { x, y } = aXY(p);
                return (
                  <g key={i} className="pointer-events-none">
                    <circle cx={x} cy={y} r="20" fill="#ffc681" stroke="#3a2400" strokeWidth="3" />
                    <text x={x} y={y + 9} textAnchor="middle" fontSize="25" fontWeight="800" fill="#3a2400">{i + 1}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className={`${TARJETA} xl:col-span-4 p-7 flex flex-col gap-6`}>
            <h3 className="text-2xl font-bold text-white flex items-center gap-3"><Navigation className="w-7 h-7 text-menta" aria-hidden /> Tu recorrido</h3>
            {ruta.length ? (
              <ol className="space-y-3">
                {ruta.map((p, i) => (
                  <li key={i} className="flex items-center gap-3 text-lg text-white">
                    <span className="w-8 h-8 flex-none rounded-full bg-ambar text-[#3a2400] font-bold flex items-center justify-center">{i + 1}</span>
                    <span className="flex-1">{p.nombre}</span>
                    {i > 0 && <span className="text-slate-300">{Math.round(km(ruta[i - 1], p))} km</span>}
                  </li>
                ))}
              </ol>
            ) : <p className="text-lg text-slate-300">Todavía no marcaste nada. Tocá el mapa para empezar.</p>}
            <div className="mt-auto rounded-2xl bg-noche p-5" aria-live="polite">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-base text-slate-300 flex items-center gap-1.5"><Route className="w-4 h-4" aria-hidden /> Distancia</p><p className="text-4xl font-bold text-menta">{Math.round(total)} km</p></div>
                <div><p className="text-base text-slate-300 flex items-center gap-1.5"><Gauge className="w-4 h-4" aria-hidden /> Tiempo</p><p className="text-4xl font-bold text-cian">{Math.floor(minutos / 60)}:{String(minutos % 60).padStart(2, '0')} h</p></div>
              </div>
              <label className="block mt-5 text-lg text-white">Velocidad: {velocidad} km/h
                <input type="range" min={10} max={60} step={5} value={velocidad} onChange={(e) => setVelocidad(Number(e.target.value))} className="w-full mt-2 accent-cian cursor-pointer" />
              </label>
            </div>
            <p className="text-base text-slate-300">El mapa es un esquema y la distancia es en línea recta, sin las curvas del río. No sirve para navegar.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
