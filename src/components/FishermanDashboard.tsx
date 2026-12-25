// Vista del pescador: la demostración de la página original (cotización → espera → presupuestos → elección),
// con nombres y precios de ejemplo a la vista.
import React, { useEffect, useState } from 'react';
import { Check, Clock, Search, Ship } from 'lucide-react';
import { BOTON, Celular, Ejemplo, TARJETA, Titulo } from './comun';

const CAMPO = 'w-full bg-noche border border-slate-600 rounded-xl px-4 py-3 text-lg text-white';
const ESPECIES = ['Dorado', 'Surubí', 'Pejerrey', 'Boga'];
const PRESUPUESTOS = [
  { id: 'a', capitan: 'Capitán A', precio: 165000, duracion: 'Jornada completa', incluye: 'Carnada y equipos' },
  { id: 'b', capitan: 'Capitán B', precio: 135000, duracion: 'Media jornada', incluye: 'Carnada y bebidas' },
];
const ETAPAS = ['Cotización', 'Espera', 'Presupuestos', 'Elegido'];

export const FishermanDashboard: React.FC = () => {
  const [especie, setEspecie] = useState('Dorado');
  const [personas, setPersonas] = useState(3);
  const [etapa, setEtapa] = useState(0);
  const [elegido, setElegido] = useState('');

  useEffect(() => {
    if (etapa !== 1) return;
    const t = setTimeout(() => setEtapa(2), 2200);
    return () => clearTimeout(t);
  }, [etapa]);

  return (
    <section id="vista-pescador" className="py-20 bg-noche">
      <div className="ancho grid xl:grid-cols-12 gap-x-8 gap-y-12 items-center">
        <div className="xl:col-span-7">
          <Titulo icono={Ship} rubro="La vista del pescador" titulo="Pedís una vez y comparás">
            Probá cómo es: mandá una cotización de prueba y mirá cómo llegan los presupuestos. No se envía nada.
          </Titulo>
          <div className={`${TARJETA} p-7 lg:p-9`}>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
              <ol className="flex flex-wrap gap-x-5 gap-y-2">
                {ETAPAS.map((nombre, i) => (
                  <li key={nombre} aria-current={i === etapa ? 'step' : undefined} className={`flex items-center gap-2 text-lg font-semibold ${i === etapa ? 'text-cian' : i < etapa ? 'text-menta' : 'text-slate-400'}`}>
                    <span className={`w-3.5 h-3.5 rounded-full ${i === etapa ? 'bg-cian' : i < etapa ? 'bg-menta' : 'bg-slate-600'}`} aria-hidden /> {nombre}
                  </li>
                ))}
              </ol>
              <Ejemplo />
            </div>

            <div className="min-h-[22rem] flex flex-col justify-center" aria-live="polite">
              {etapa === 0 && (
                <form onSubmit={(e) => { e.preventDefault(); setEtapa(1); }} className="space-y-6">
                  <fieldset>
                    <legend className="text-lg text-slate-200 mb-2">¿Qué querés pescar?</legend>
                    <div className="flex flex-wrap gap-3">
                      {ESPECIES.map((e) => (
                        <button key={e} type="button" aria-pressed={especie === e} onClick={() => setEspecie(e)} className={`px-5 py-2.5 rounded-xl text-lg font-semibold border cursor-pointer ${especie === e ? 'bg-cian border-cian text-[#00262c]' : 'border-slate-600 text-white hover:bg-white/10'}`}>{e}</button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <label className="text-lg text-slate-200">¿Cuántos van?
                      <select value={personas} onChange={(e) => setPersonas(Number(e.target.value))} className={`${CAMPO} mt-2`}>
                        {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 1 ? 'Solo yo' : `${n} personas`}</option>)}
                      </select>
                    </label>
                    <label className="text-lg text-slate-200">¿Cuánto tiempo?
                      <select className={`${CAMPO} mt-2`}><option>Media jornada</option><option>Jornada completa</option></select>
                    </label>
                  </div>
                  <button type="submit" className={`${BOTON} w-full py-3.5 text-lg`}><Search className="w-6 h-6" aria-hidden /> Mandar cotización de prueba</button>
                </form>
              )}

              {etapa === 1 && (
                <div className="text-center">
                  <Clock className="w-20 h-20 text-cian mx-auto animate-spin [animation-duration:3s]" aria-hidden />
                  <p className="text-2xl font-bold text-white mt-6">Esperando a los capitanes de la zona</p>
                  <p className="text-lg text-slate-300 mt-2">{especie}, {personas === 1 ? '1 persona' : `${personas} personas`}</p>
                </div>
              )}

              {etapa >= 2 && (
                <div className="space-y-4">
                  <p className="text-2xl font-bold text-white">{etapa === 2 ? 'Te llegaron dos presupuestos' : 'Elegiste un presupuesto'}</p>
                  {PRESUPUESTOS.map((p) => (
                    <div key={p.id} className={`rounded-2xl border p-5 flex flex-wrap items-center gap-5 transition-opacity ${elegido === p.id ? 'border-menta bg-emerald-500/10' : 'border-borde bg-noche'} ${elegido && elegido !== p.id ? 'opacity-45' : ''}`}>
                      <div className="flex-1 min-w-52">
                        <p className="text-xl font-bold text-white">{p.capitan}</p>
                        <p className="text-lg text-slate-300">{p.duracion}. {p.incluye}.</p>
                      </div>
                      <p className="text-2xl font-bold text-menta">${p.precio.toLocaleString('es-AR')}</p>
                      {!elegido && <button type="button" onClick={() => { setElegido(p.id); setEtapa(3); }} className={`${BOTON} px-6 py-3 text-lg`}>Elegir</button>}
                      {elegido === p.id && <Check className="w-9 h-9 text-menta" aria-label="Elegido" />}
                    </div>
                  ))}
                  <p className="text-base text-slate-300">Los precios son inventados para la prueba. {etapa === 3 && 'En la app, el paso que sigue es reservar.'}</p>
                  <button type="button" onClick={() => { setElegido(''); setEtapa(0); }} className="text-lg text-cian underline underline-offset-4 cursor-pointer">Probar de nuevo</button>
                </div>
              )}
            </div>
          </div>
        </div>
        <figure className="xl:col-span-5 flex flex-col items-center gap-4">
          <Celular src="/capturas/pescador-2.jpg" alt="Menú del pescador en la app: mesa de operaciones, cotizaciones y mapa de ruta" />
          <figcaption className="text-base text-slate-300">Así se ve en la app, con datos de ejemplo</figcaption>
        </figure>
      </div>
    </section>
  );
};
