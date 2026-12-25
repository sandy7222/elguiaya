// REVISAR: abogado. Mismo criterio que la pantalla "Reservar el pago" de la app y /pagar.
import React from 'react';
import { Clock, CreditCard, Ship } from 'lucide-react';
import { Ejemplo, TARJETA, Titulo } from './comun';

const PASOS: [React.ElementType, string, string][] = [
  [CreditCard, 'Reservás', 'Se reserva el monto en una tarjeta de crédito, con Mercado Pago.'],
  [Ship, 'Salís', 'El día y a la hora que acordaron.'],
  [Clock, 'Se cobra', 'Se cobra 1 hora después de la hora de salida.'],
];

export const PaymentSection: React.FC = () => (
  <section id="pago" className="py-20 bg-noche">
    <div className="ancho grid lg:grid-cols-2 gap-14 items-start">
      <div>
        <Titulo icono={CreditCard} rubro="El pago del viaje" titulo="Primero se reserva, después se cobra">
          Todo el pago del viaje se hace desde la app.
        </Titulo>
        <Ejemplo>Todavía en prueba</Ejemplo>
      </div>
      <div>
        <ol className="space-y-5">
          {PASOS.map(([Icono, titulo, detalle]) => (
            <li key={titulo} className={`${TARJETA} p-6 flex items-center gap-6`}>
              <span className="p-4 rounded-2xl bg-emerald-500/10 text-menta"><Icono className="w-9 h-9" aria-hidden /></span>
              <div><h3 className="text-2xl font-bold text-white">{titulo}</h3><p className="text-lg text-slate-300">{detalle}</p></div>
            </li>
          ))}
        </ol>
        <div className="mt-8 border-l-4 border-ambar pl-6 space-y-3 text-lg text-slate-200">
          <h3 className="text-2xl font-bold text-ambar">Antes de reservar, tené en cuenta</h3>
          <p>Se cobra el 50 % si cancelás cuando faltan menos de 24 horas y no es por el clima, o si no te presentás.</p>
          <p>Con mal clima no se cobra (desde 24 horas antes hasta 1 hora después de la salida). Si el capitán no puede hacer el viaje, tampoco.</p>
        </div>
      </div>
    </div>
  </section>
);
