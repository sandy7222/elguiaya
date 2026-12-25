// El lugar de la descarga para Android. Mientras GOOGLE_PLAY (en comun.tsx) esté vacío avisa que está por salir;
// al poner el enlace aparecen solos el botón y el código QR.
import React from 'react';
import QRCode from 'react-qr-code';
import { Download, MessageCircle, Play, QrCode } from 'lucide-react';
import { BOTON, BOTON_BORDE, Celular, GOOGLE_PLAY, TARJETA, Titulo, WHATSAPP, contarWhatsapp } from './comun';

const PASOS = ['Abrís la ficha en Google Play', 'Tocás Instalar', 'Te registrás (hay que ser mayor de 18 años)'];

export const DownloadSection: React.FC = () => (
  <section id="descarga" className="py-20 bg-gradient-to-b from-noche via-[#0a2a3c] to-noche">
    <div className="ancho grid xl:grid-cols-12 gap-x-8 gap-y-12 items-center">
      <div className="xl:col-span-8">
        <Titulo icono={Download} rubro="Descarga para Android" titulo="Llevá El Guía YA en tu celular">
          {GOOGLE_PLAY ? 'Ya está en Google Play para celulares con Android.' : 'La estamos terminando de probar. Cuando salga, se va a bajar desde acá, para celulares con Android.'}
        </Titulo>
        <div className={`${TARJETA} p-6 sm:p-8 grid sm:grid-cols-[1fr_auto] gap-8 items-center`}>
          <div>
            {GOOGLE_PLAY
              ? <a href={GOOGLE_PLAY} target="_blank" rel="noopener noreferrer" className={`${BOTON} px-6 py-4 text-xl`}><Play className="w-7 h-7" fill="currentColor" aria-hidden /> Descargar en Google Play</a>
              : <p className="inline-flex items-center gap-3 rounded-xl border-2 border-dashed border-ambar px-6 py-4 text-xl font-bold text-ambar"><Play className="w-7 h-7 flex-none" aria-hidden /> Muy pronto en Google Play</p>}
            <ol className="mt-6 space-y-3">
              {PASOS.map((paso, i) => (
                <li key={paso} className="flex items-center gap-3 text-lg text-slate-200"><span className="w-8 h-8 flex-none rounded-full bg-cian text-[#00262c] font-bold flex items-center justify-center text-base">{i + 1}</span> {paso}</li>
              ))}
            </ol>
          </div>
          <div className="max-sm:hidden w-52 text-center">
            {GOOGLE_PLAY
              ? <div className="bg-white p-4 rounded-2xl"><QRCode value={GOOGLE_PLAY} className="w-full h-auto" title="Código QR de la ficha en Google Play" /></div>
              : <div className="aspect-square rounded-2xl border-2 border-dashed border-slate-500 flex items-center justify-center"><QrCode className="w-24 h-24 text-slate-500" strokeWidth={1.25} aria-hidden /></div>}
            <p className="text-base text-slate-300 mt-3">{GOOGLE_PLAY ? 'Escaneá con el celular' : 'Acá va a estar el código para escanear con el celular'}</p>
          </div>
        </div>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={contarWhatsapp} className={`${BOTON_BORDE} px-6 py-3.5 text-lg mt-6`}><MessageCircle className="w-6 h-6" aria-hidden /> Consultanos por WhatsApp</a>
      </div>
      <div className="xl:col-span-4 flex justify-center max-xl:hidden">
        <Celular src="/pagina/app-inicio.webp" alt="Pantalla de inicio de la app en un celular" />
      </div>
    </div>
  </section>
);
