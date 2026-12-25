import React from 'react';
import { Guia } from './Guia';
import { MessageCircle, Sparkles } from 'lucide-react';
import { BOTON, Titulo, abrirElGuia } from './comun';

const PREGUNTAS = ['¿Qué carnada uso para el dorado?', '¿Cómo armo una línea para pejerrey?', '¿Cómo influye la luna en el pique?', '¿Qué señuelo uso para surubí?'];

export const AssistantSection: React.FC = () => (
  <section id="chat-el-guia" className="py-20 bg-gradient-to-b from-noche via-[#0a2a3c] to-noche">
    <div className="ancho grid xl:grid-cols-12 gap-x-8 gap-y-12 items-center">
      <div className="xl:col-span-7">
        <Titulo icono={Sparkles} rubro="Asistente con inteligencia artificial" titulo="Preguntale a El Guía">
          Sabe de especies, carnadas, señuelos, equipo y técnicas. Tocá una pregunta y te contesta acá mismo, o escribile la tuya.
        </Titulo>
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          {PREGUNTAS.map((p) => (
            <button key={p} type="button" onClick={() => abrirElGuia(p)} className="text-left bg-white hover:bg-cian text-agua text-lg font-semibold px-5 py-4 rounded-3xl rounded-bl-md transition-colors cursor-pointer">{p}</button>
          ))}
        </div>
        <button type="button" onClick={() => abrirElGuia()} className={`${BOTON} px-6 py-3.5 text-lg`}><MessageCircle className="w-6 h-6" aria-hidden /> Abrir el chat</button>
        <p className="text-lg text-slate-300 mt-6 max-w-2xl">También está dentro de la app, donde parte de sus respuestas funcionan sin señal. Puede equivocarse, y no atiende emergencias.</p>
      </div>
      <Guia tamano="grande" titulo="El Guía, el robot pescador" className="xl:col-span-5 w-full max-w-[31rem] mx-auto" />
    </div>
  </section>
);
