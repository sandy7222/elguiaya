// «Cómo funciona», con las tarjetas y las dos pestañas de la página original.
import React, { useState } from 'react';
import { Anchor, Bell, Calendar, CheckCircle, FileText, LifeBuoy, MapPin, Navigation, PenTool, Route, Ship, Star, Wallet } from 'lucide-react';
import { TARJETA, Titulo } from './comun';

type Paso = [React.ElementType, string, string];
const PASOS: Record<'pescador' | 'capitan', Paso[]> = {
  pescador: [
    [MapPin, 'Elegís el punto de partida', 'Marcás en el mapa desde dónde querés salir.'],
    [Route, 'Trazás tu recorrido', 'Dibujás por dónde te gustaría pescar o pasear.'],
    [Calendar, 'Definís el día', 'Con hasta 7 días de anticipación.'],
    [Bell, 'Recibís presupuestos', 'Los capitanes de esa zona ven tu cotización y te responden. Te avisa el celular.'],
    [FileText, 'Comparás y elegís', 'Los tenés juntos para ver precio y detalle, y reservás el que te sirve.'],
    [Ship, 'Salís a pescar', 'Te encontrás con el capitán y, al volver, lo calificás.'],
  ],
  capitan: [
    [Navigation, 'Elegís tu zona', 'Marcás desde dónde recibís cotizaciones y hasta qué distancia.'],
    [Bell, 'Te llega la cotización', 'Si el punto de partida cae en tu zona, el celular te avisa con sonido (con las notificaciones permitidas).'],
    [PenTool, 'Mandás tu presupuesto', 'El precio lo ponés vos, según el viaje que te piden.'],
    [CheckCircle, 'Confirmás la salida', 'Cuando el pescador reserva, te llega el aviso de viaje confirmado.'],
    [Wallet, 'Cobrás el viaje', 'La comisión de la plataforma es del 19 % y la paga el capitán.'],
    [Star, 'Se califican', 'Al terminar, vos calificás al pescador y el pescador a vos.'],
  ],
};

export const HowItWorks: React.FC = () => {
  const [rol, setRol] = useState<'pescador' | 'capitan'>('pescador');
  const cian = rol === 'capitan';
  return (
    <section id="como-funciona" className="py-20 bg-noche">
      <div className="ancho">
        <div className="lg:flex items-end justify-between gap-10">
          <Titulo icono={LifeBuoy} rubro="Cómo funciona" titulo="Del mapa a la lancha, en seis pasos">
            Elegí tu lado y mirá cómo es el camino para quien sale a pescar y para quien pone la lancha.
          </Titulo>
          <div className="inline-flex p-1.5 rounded-2xl bg-tarjeta border border-borde mb-12 flex-none" role="group" aria-label="Elegí tu lado">
            {([['pescador', 'Soy pescador', Ship], ['capitan', 'Soy capitán', Anchor]] as const).map(([id, nombre, Icono]) => (
              <button key={id} type="button" aria-pressed={rol === id} onClick={() => setRol(id)} className={`px-6 max-sm:px-4 py-3 rounded-xl text-lg font-semibold cursor-pointer flex items-center gap-2 transition-colors ${rol === id ? 'bg-cian text-[#00262c]' : 'text-slate-300 hover:text-white'}`}>
                <Icono className="w-5 h-5" aria-hidden /> {nombre}
              </button>
            ))}
          </div>
        </div>
        <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PASOS[rol].map(([Icono, titulo, detalle], i) => (
            <li key={titulo} className={`${TARJETA} group p-8 transition-colors ${cian ? 'hover:border-cian' : 'hover:border-menta'}`}>
              <div className="flex justify-between items-start mb-6">
                <span className={`p-4 rounded-2xl ${cian ? 'bg-cian/10 text-cian' : 'bg-emerald-500/10 text-menta'}`}><Icono className="w-9 h-9" aria-hidden /></span>
                <span className="text-5xl font-extrabold text-slate-600 leading-none" aria-hidden>{i + 1}</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{titulo}</h3>
              <p className="text-slate-300 text-lg leading-relaxed">{detalle}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
