// Tope de consultas a la IA, para que nadie agote el cupo.
// OJO: vive en la memoria de cada servidor de Vercel, así que frena abusos simples pero no es un tope
// exacto: si Vercel abre otro servidor, la cuenta empieza de nuevo. El tope firme necesita la base.

const VENTANA_MS = 10 * 60 * 1000;
const MAX_DIRECCIONES = 5000;

export function crearLimites({ porIp = 20, total = 150 } = {}) {
  const porDireccion = new Map();
  let todas = [];
  return function permitir(direccion, ahora) {
    const vigente = (momento) => ahora - momento < VENTANA_MS;
    todas = todas.filter(vigente);
    const suyas = (porDireccion.get(direccion) ?? []).filter(vigente);
    if (suyas.length >= porIp || todas.length >= total) return false;
    suyas.push(ahora);
    todas.push(ahora);
    if (porDireccion.size >= MAX_DIRECCIONES) porDireccion.clear();
    porDireccion.set(direccion, suyas);
    return true;
  };
}

// El sitio está detrás de Cloudflare y después de Vercel: la dirección del visitante viene en
// cf-connecting-ip. Alguien que entre sin pasar por Cloudflare podría inventarla; por eso además hay
// un tope general.
export function direccionDe(req) {
  const h = req.headers || {};
  return String(h['cf-connecting-ip'] || h['x-real-ip'] || h['x-forwarded-for'] || req.socket?.remoteAddress || 'desconocida')
    .split(',')[0]
    .trim();
}
