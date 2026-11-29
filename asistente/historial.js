// Historial firmado por el servidor. El navegador lo guarda y lo devuelve, pero no puede cambiarlo:
// si la firma no coincide o venció, se descarta. Así nadie le "pone en la boca" respuestas a la IA.
import { createHmac, timingSafeEqual } from 'node:crypto';

const VENCE_MS = 2 * 60 * 60 * 1000;
const MAX_ENTRADAS = 8; // 4 idas y vueltas
const MAX_LARGO_ENTRADA = 1500;
const MAX_LARGO_FIRMADO = 60_000;

// Usa CHAT_HISTORIAL_SECRET si está; si no, deriva una clave aparte a partir de la del proveedor de IA
// (nunca se usa la clave tal cual, y no hace falta cargar un secreto nuevo en Vercel).
function claveDeFirma(env) {
  const base = String(env.CHAT_HISTORIAL_SECRET || env.GROQ_API_KEY || env.GEMINI_API_KEY || '').trim();
  return base ? createHmac('sha256', base).update('elguiaya/chat-historial/v1').digest() : null;
}

const firmar = (datos, clave) => createHmac('sha256', clave).update(datos).digest('base64url');

/** Devuelve los mensajes [{ role, text }] solo si el historial lo firmó este servidor y no venció. */
export function abrirHistorial(historial, env, ahora) {
  const clave = claveDeFirma(env);
  if (!clave || typeof historial !== 'string' || historial.length > MAX_LARGO_FIRMADO) return [];
  const [datos, firma, sobra] = historial.split('.');
  if (!datos || !firma || sobra !== undefined) return [];
  const esperada = Buffer.from(firmar(datos, clave));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return [];
  const { vence, t } = JSON.parse(Buffer.from(datos, 'base64url').toString('utf8'));
  if (!(vence > ahora)) return [];
  return t.map(([rol, texto]) => ({ role: rol === 'a' ? 'assistant' : 'user', text: texto }));
}

export function cerrarHistorial(mensajes, env, ahora) {
  const clave = claveDeFirma(env);
  if (!clave) return undefined;
  const t = mensajes.slice(-MAX_ENTRADAS).map((m) => [m.role === 'assistant' ? 'a' : 'u', m.text.slice(0, MAX_LARGO_ENTRADA)]);
  const datos = Buffer.from(JSON.stringify({ vence: ahora + VENCE_MS, t })).toString('base64url');
  return `${datos}.${firmar(datos, clave)}`;
}
