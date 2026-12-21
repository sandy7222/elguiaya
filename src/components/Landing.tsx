// La página /app/: inspirada en los menús principales del pescador y del capitán.
// Reglas: nada que no se pueda sostener (ni cifras, ni avales, ni descargas que no funcionan) y sin la palabra
// que el dueño pidió no usar. Lo controla test/pagina-app.test.mjs.
import React, { useState } from 'react';
import { trackVisit } from '../utils/trackVisit';
import './landing.css';

const WHATSAPP = `https://wa.me/5491171548464?text=${encodeURIComponent('¡Hola! Quiero más información sobre El Guía Ya.')}`;

type Rol = 'pescador' | 'capitan';

const VISTAS: Record<Rol, { pie: string; capturas: { src: string; alt: string }[]; pasos: [string, string][] }> = {
  pescador: {
    pie: 'Menú del pescador, en la app (con datos de ejemplo). Deslizá para ver más.',
    capturas: [
      { src: '/capturas/pescador-1.jpg', alt: 'Menú del pescador: identidad, pestañas, clima y tabla solunar' },
      { src: '/capturas/pescador-2.jpg', alt: 'Menú del pescador: mesa de operaciones, cotizaciones y mapa de ruta' },
    ],
    pasos: [
      ['Mandás tu cotización', 'Desde la mesa de operaciones, con fecha de hasta 7 días.'],
      ['Comparás los presupuestos', 'Los que respondan los capitanes aparecen en «Solicitudes», con aviso al celular.'],
      ['Elegís uno y reservás', 'Antes, mirá más abajo cómo es el pago.'],
      ['Seguís tu salida', 'En «Mis viajes»: salida, seguimiento, cierre y calificación.'],
    ],
  },
  capitan: {
    pie: 'Menú del capitán, en la app (con datos de ejemplo).',
    capturas: [{ src: '/capturas/capitan-1.jpg', alt: 'Menú del capitán: identidad, pestañas, clima, tabla solunar y radar de la zona' }],
    pasos: [
      ['Elegís tu zona', 'En «Mi zona» marcás desde dónde recibís cotizaciones y el alcance del radar.'],
      ['Te llega la cotización', 'Si el punto de partida cae en tu zona, con aviso y sonido (con las notificaciones permitidas).'],
      ['Mandás tu presupuesto', 'El precio lo ponés vos. La comisión de la plataforma, 19 %, la paga el capitán.'],
      ['Organizás tus salidas', 'Tus viajes en «Servicios» y las fechas que no podés en el «Almanaque».'],
    ],
  },
};

export const Landing: React.FC = () => {
  const [rol, setRol] = useState<Rol>('pescador');
  const vista = VISTAS[rol];

  return (
    <div className="lp">
      <div className="lp-ancho">
        <header className="lp-t lp-cred">
          <img src="/escudo-guia-ya.png" alt="Escudo de El Guía YA" width={56} height={56} />
          <div>
            <p className="lp-mono lp-verde">En etapa de prueba</p>
            <h1>El Guía YA</h1>
            <p className="lp-suave">Tu mejor amigo de pesca</p>
          </div>
          <a className="lp-btn" href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={() => trackVisit('/', 'whatsapp_click')}>
            Escribinos por WhatsApp
          </a>
        </header>

        <p className="lp-bajada">
          Pedí tu salida de pesca, recibí presupuestos de capitanes de tu zona y elegí. Todo desde el celular.
        </p>

        <div className="lp-tabs" role="tablist" aria-label="Elegí tu lado">
          {(['pescador', 'capitan'] as Rol[]).map((r) => (
            <button key={r} type="button" role="tab" aria-selected={rol === r} onClick={() => setRol(r)}>
              {r === 'pescador' ? 'Soy pescador' : 'Soy capitán'}
            </button>
          ))}
        </div>

        <div className="lp-vista" role="tabpanel">
          <figure>
            <div className="lp-capturas">
              {vista.capturas.map((c) => (
                <img key={c.src} src={c.src} alt={c.alt} />
              ))}
            </div>
            <figcaption>{vista.pie}</figcaption>
          </figure>
          <ol>
            {vista.pasos.map(([titulo, detalle], i) => (
              <li key={titulo} className="lp-t">
                <i>{i + 1}</i>
                <div>
                  <strong>{titulo}</strong>
                  <span>{detalle}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* REVISAR: abogado. Mismo criterio que la pantalla "Reservar el pago" de la app y /pagar. */}
        <h2>El pago de los viajes</h2>
        <div className="lp-t lp-aviso">
          <p className="lp-mono lp-ambar">Todavía en prueba</p>
          <p>Se reserva el monto en una tarjeta de crédito y se cobra 1 hora después de la hora de salida.</p>
          <p>Se cobra el 50 % si cancelás cuando faltan menos de 24 horas y no es por el clima, o si no te presentás.</p>
          <p>Con mal clima no se cobra (desde 24 horas antes hasta 1 hora después de la salida). Si el capitán no puede hacer el viaje, tampoco.</p>
          <p>Para registrarte y reservar tenés que ser mayor de 18.</p>
        </div>

        <h2>Además</h2>
        <div className="lp-tres">
          <div className="lp-t">
            <strong>El Guía</strong>
            <p>Ayudante de pesca dentro de la app. Parte de sus respuestas funcionan sin señal.</p>
          </div>
          <div className="lp-t">
            <strong>Tienda</strong>
            <p>
              Artículos de pesca. <a href="https://www.elguiaya.com/">Ir a la tienda</a>
            </p>
          </div>
          <div className="lp-t lp-emergencia">
            <strong>Emergencia en el agua</strong>
            <p>Prefectura Naval: 106 o radio VHF canal 16. El Guía YA no es un servicio de emergencias.</p>
          </div>
        </div>

        <footer>
          La descarga todavía no está abierta. <br />
          El Guía YA · Glew, Buenos Aires · <a href="/privacidad">Política de privacidad</a>
        </footer>
      </div>
    </div>
  );
};
