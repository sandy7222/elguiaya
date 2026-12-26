// Vista del capitán: armar un presupuesto, como en la página original, con la comisión verdadera (19 %).
import React, { useState } from 'react';
import { Anchor, Check } from 'lucide-react';
import { Radar } from './Radar';
import { BOTON_CIAN, Celular, Ejemplo, TARJETA, Titulo } from './comun';

const COMISION = 0.19;
const EXTRAS = ['Carnada', 'Equipos', 'Almuerzo', 'Bebidas'];
const plata = (n: number) => `$${Math.round(n).toLocaleString('es-AR')}`;

export const CaptainDashboard: React.FC = () => {
  const [precio, setPrecio] = useState(180000);
  const [extras, setExtras] = useState<string[]>(['Carnada']);
  const [enviado, setEnviado] = useState(false);
  const cambiarExtra = (e: string) => { setEnviado(false); setExtras((x) => (x.includes(e) ? x.filter((y) => y !== e) : [...x, e])); };

  return (
    <section id="vista-capitan" className="py-20 bg-agua">
      <div className="ancho grid xl:grid-cols-12 gap-x-8 gap-y-12 items-center">
        <figure className="xl:col-span-5 flex flex-col items-center gap-4 max-xl:order-last">
          <div className="relative">
            <Celular src="/capturas/capitan-1.jpg" alt="Menú del capitán en la app: identidad, clima, tabla solunar y radar de la zona" />
            {/* inset-2 = el borde del celular: adentro, los % son los de la captura. */}
            <span className="absolute inset-2 pointer-events-none"><Radar /></span>
          </div>
          <figcaption className="text-base text-slate-300 text-center">Así se ve en la app, con datos de ejemplo.<br />Mapa de Zárate: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a></figcaption>
        </figure>
        <div className="xl:col-span-7">
          <Titulo icono={Anchor} rubro="La vista del capitán" titulo="El precio lo ponés vos">
            Armá un presupuesto de prueba y mirá cuánto queda después de la comisión.
          </Titulo>
          <form onSubmit={(e) => { e.preventDefault(); setEnviado(true); }} className={`${TARJETA} p-7 lg:p-9 space-y-7`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-xl font-bold text-white">Cotización: 3 personas, jornada completa</p>
              <Ejemplo />
            </div>
            <label className="block text-lg text-slate-200">Tu precio: <strong className="text-3xl text-white ml-1">{plata(precio)}</strong>
              <input type="range" min={50000} max={400000} step={5000} value={precio} onChange={(e) => { setPrecio(Number(e.target.value)); setEnviado(false); }} className="w-full mt-4 accent-cian cursor-pointer" />
            </label>
            <fieldset>
              <legend className="text-lg text-slate-200 mb-2">¿Qué incluye?</legend>
              <div className="flex flex-wrap gap-3">
                {EXTRAS.map((e) => (
                  <button key={e} type="button" aria-pressed={extras.includes(e)} onClick={() => cambiarExtra(e)} className={`px-5 py-2.5 rounded-xl text-lg font-semibold border cursor-pointer flex items-center gap-2 ${extras.includes(e) ? 'bg-cian border-cian text-[#00262c]' : 'border-slate-600 text-white hover:bg-white/10'}`}>
                    {extras.includes(e) && <Check className="w-5 h-5" aria-hidden />}{e}
                  </button>
                ))}
              </div>
            </fieldset>
            <dl className="rounded-2xl bg-noche p-6 grid sm:grid-cols-2 gap-5">
              <div><dt className="text-lg text-slate-300">Comisión de la plataforma, 19 %</dt><dd className="text-3xl font-bold text-ambar">{plata(precio * COMISION)}</dd></div>
              <div><dt className="text-lg text-slate-300">Queda para vos</dt><dd className="text-3xl font-bold text-menta">{plata(precio - Math.round(precio * COMISION))}</dd></div>
              <p className="sm:col-span-2 text-base text-slate-300">No incluye los cargos de Mercado Pago ni impuestos.</p>
            </dl>
            <button type="submit" className={`${BOTON_CIAN} w-full py-3.5 text-lg`}>{enviado ? <><Check className="w-6 h-6" aria-hidden /> Listo: en la app, le llega al pescador</> : 'Mandar presupuesto de prueba'}</button>
          </form>
        </div>
      </div>
    </section>
  );
};
