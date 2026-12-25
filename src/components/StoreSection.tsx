import React from 'react';
import { ArrowRight, Flashlight, Fish, Slice, ShoppingBag, Tent } from 'lucide-react';
import { BOTON, TARJETA, TIENDA, Titulo } from './comun';

// Rubros que se ven publicados hoy en la tienda.
const RUBROS: [React.ElementType, string, string][] = [
  [Fish, 'Pesca', 'Anzuelos y accesorios'],
  [Flashlight, 'Iluminación', 'Linternas, vinchas y faroles'],
  [Slice, 'Navajas', 'Plegables para llevar encima'],
  [Tent, 'Camping', 'Accesorios, gorros y cinturones'],
];

export const StoreSection: React.FC = () => (
  <section id="tienda" className="py-20 bg-agua">
    <div className="ancho grid xl:grid-cols-12 gap-x-8 gap-y-12 items-center">
      <div className="xl:col-span-5">
        <Titulo icono={ShoppingBag} rubro="La tienda" titulo="Lo que falta en la caja de pesca">
          Artículos para la salida, con compra desde la web.
        </Titulo>
        <a href={TIENDA} className={`${BOTON} px-6 py-3.5 text-lg`}>Entrar a la tienda <ArrowRight className="w-6 h-6" aria-hidden /></a>
      </div>
      <ul className="xl:col-span-7 grid sm:grid-cols-2 gap-6">
        {RUBROS.map(([Icono, titulo, detalle]) => (
          <li key={titulo}>
            <a href={TIENDA} className={`${TARJETA} p-8 flex items-center gap-6 hover:border-menta transition-colors`}>
              <Icono className="w-14 h-14 text-cian flex-none" strokeWidth={1.5} aria-hidden />
              <span><strong className="block text-2xl text-white">{titulo}</strong><span className="text-lg text-slate-300">{detalle}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
