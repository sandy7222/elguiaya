import React from 'react';
import { CloudRain, Flag, LifeBuoy, Phone, Radio, Shield, Star, UserCheck } from 'lucide-react';
import { TARJETA, Titulo } from './comun';

const TARJETAS: [React.ElementType, string, string][] = [
  [Star, 'Calificaciones de los dos lados', 'Al terminar, el pescador califica al capitán y el capitán al pescador.'],
  [Flag, 'Chat con denuncia', 'En el chat podés denunciar o bloquear a una persona.'],
  [CloudRain, 'El clima, a la vista', 'La pantalla de inicio muestra temperatura, viento y humedad de tu zona.'],
  [UserCheck, 'Solo mayores de 18', 'Para registrarte y reservar tenés que ser mayor de 18.'],
];

export const SecurityAndTrust: React.FC = () => (
  <section id="seguridad" className="py-20 bg-agua">
    <div className="ancho">
      <Titulo icono={Shield} rubro="Seguridad náutica" titulo="Salir tranquilo también es parte del viaje">
        Lo que hay en la app para elegir mejor con quién salís, y a quién llamar si pasa algo en el agua.
      </Titulo>
      <div className="grid xl:grid-cols-12 gap-6">
        <ul className="xl:col-span-7 grid sm:grid-cols-2 gap-6">
          {TARJETAS.map(([Icono, titulo, detalle]) => (
            <li key={titulo} className={`${TARJETA} p-8`}>
              <Icono className="w-10 h-10 text-menta mb-5" aria-hidden />
              <h3 className="text-2xl font-bold text-white mb-2">{titulo}</h3>
              <p className="text-lg text-slate-300 leading-relaxed">{detalle}</p>
            </li>
          ))}
        </ul>
        <aside className="xl:col-span-5 rounded-3xl bg-cian text-[#00262c] p-9 flex flex-col justify-between gap-8">
          <div>
            <LifeBuoy className="w-14 h-14 mb-5" aria-hidden />
            <h3 className="text-3xl font-bold leading-tight">Emergencia en el agua: Prefectura Naval</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <a href="tel:106" className="rounded-2xl bg-[#00262c] text-white p-6 hover:bg-noche"><span className="flex items-center gap-2 text-lg"><Phone className="w-5 h-5" aria-hidden /> Teléfono</span><strong className="block text-6xl font-extrabold mt-1">106</strong></a>
            <div className="rounded-2xl bg-[#00262c] text-white p-6"><span className="flex items-center gap-2 text-lg"><Radio className="w-5 h-5" aria-hidden /> Radio VHF</span><strong className="block text-4xl font-extrabold mt-3">Canal 16</strong></div>
          </div>
          <p className="text-lg font-medium">El Guía YA no es un servicio de emergencias.</p>
        </aside>
      </div>
    </div>
  </section>
);
