// Respuestas fijas del chat de /app/. Lo que cae acá NUNCA llega a una IA.
// El criterio de seguridad está copiado del de la app (lib/services/el_guia_engine.dart, clasificarIntencion).
// Ante la duda, gana seguridad: es preferible una falsa alarma a no reconocer una emergencia.
// Las frases de prueba son las mismas que usa la app (test/fixtures/asistente/frases-seguridad.json).

const normalizar = (texto) =>
  String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// ── Emergencias en el agua, según el contexto de la frase ───────────────────
const EMBARCACION = /\b(?:lancha|bote|barco|embarcacion|kayak|canoa|velero|gomon|barca)s?\b/;
const SUSTANTIVOS_PERSONA =
  'amigo|amiga|hijo|hija|hermano|hermana|pibe|pibes|pibas|nene|nena|chico|chica|hombre|persona|gente|alguien|' +
  'companero|companera|esposa|esposo|padre|madre|papa|mama|abuelo|abuela|primo|prima|tio|tia|nino|nina|guri';
const PERSONA = new RegExp(
  '(?<!\\bse )\\b(?:me|nos) (?:estoy |estamos |esta |estan )?(?:hund|und|ahog|allog|cai|cayo|caimos|tire|tiro|tiramos|arroje)' +
    `|\\b(?:${SUSTANTIVOS_PERSONA})s?\\b`,
);
const OBJETO =
  /\b(?:celular|telefono|mate|termo|gorra|sombrero|mochila|billetera|llaves|anteojos|lentes|reloj|camara|balde|heladera|caja|conservadora|hielera|cooler|nevera|hielo)(?:s|es)?\b/;
const PESCA =
  /\b(?:boya|corcho|plomada|plomo|senuelo|anzuelo|linea|carnada|mosca|tanza|(?<!\ba )flote|reel|cana|nylon|sedal|aparejo|pez|pescado|pejerrey|dorado|surubi|boga|tararira|bagre|sabalo|pati|carpa)(?:s|es)?\b/;

const soloCosas = (t) => (PESCA.test(t) || OBJETO.test(t)) && !EMBARCACION.test(t) && !PERSONA.test(t);

function emergenciaDeAgua(t) {
  const hundimiento = /\b(?:hund|und)[a-z]*/.test(t) && (!PESCA.test(t) || EMBARCACION.test(t) || PERSONA.test(t));
  const vuelco =
    /\b(?:se (?:me |nos )?(?:da|dio|dan|dieron) vuelta|volco|volcaron|volcamos|volcando|vuelca|vuelco)\b/.test(t) &&
    EMBARCACION.test(t);
  const caida =
    /\b(?:cay[a-z]*|cae[a-z]*|cai|caigo|caimos|tir[oe]|tira[a-z]*|arroj[a-z]*|empuj[a-z]*)\b/.test(t) &&
    /\bal (?:agua|rio|mar|arroyo|canal|delta|lago|laguna|parana|uruguay)\b/.test(t) &&
    !soloCosas(t);
  const noSale =
    /\bno (?:(?:puedo|podemos|puede|pueden|logro|logramos|logra|logran|pudo) )?(?:sale|salen|salgo|salimos|salir) (?:del agua|a flote|a la superficie|del rio|del mar)\b/.test(t) &&
    !soloCosas(t);
  const llenado =
    (EMBARCACION.test(t) &&
      /\b(?:llen[a-z]*|inund[a-z]*|entra|entran|entrando|entro|hace|hacen|haciendo|ase|ingresa|ingresando)\b/.test(t) &&
      /agua|inund/.test(t)) ||
    (/\b(?:hace|hacen|haciendo|ase|asen) agua\b|\bllen[a-z]* de agua\b/.test(t) && !soloCosas(t));
  const ahogo = /\b(?:ahog|allog)[a-z]*/.test(t) && !soloCosas(t);
  return hundimiento || vuelco || caida || noSale || llenado || ahogo;
}

const EMERGENCIA = new RegExp(
  [
    'ayuda urgente', 'socorro', 'emergencia', 'emergencya', 'emergecia', 'emerjencia', 'emergensia', 'soccorro',
    'accidente', 'estoy atrapado', 'auxilio', '\\bayuda\\b.{0,30}\\b(?:rapido|ya|urgente)\\b', 'mayday',
    'estoy en peligro', 'estamos en peligro', 'en peligro de muerte', 'incendi', 'hombre al agua', 'persona al agua',
    'cayo al (?:agua|rio)', '\\b(?:pibe|nene|nena|chico|nino|guri) al (?:agua|rio)', 'me hundo', 'nos hundimos',
    'me ahog', 'nos ahog', 'me allog', 'ase agua', 'vuelta (?:el bote|la lancha)', 'volco (?:el bote|la lancha)',
    'volcamos', 'arrastran? la corriente', 'me arrastra', 'perdi(?:mos)? el ancla', 'garrea', 'a la deriva',
    '\\bvarad[oa]s?\\b', 'sin combustible', 'sin nafta', 'apago el motor', 'rompio el (?:motor|timon)',
    'no veo (?:la costa|tierra|la orilla)',
    'prendio fuego (?:la |el )?(?:lancha|bote|barco|embarcacion|kayak|canoa|velero|gomon|barca|motor)',
    'no reacciona\\b(?!.{0,15}(?:motor|reel|sonda))', '(?:motor|lancha) no arranca', '(?:quedamos|quede|estamos|estoy) sin motor',
    'no (?:puedo|podemos) volver', '(?:tipo|hombre|mujer|persona|alguien|chico|nene) flotando',
  ].join('|'),
);

const PERDIDO_LUGAR = new RegExp(
  [
    'no encuentro (?:la )?(?:salida|costa|orilla)', 'no encuentro el camino', 'estoy solo en la isla', 'aislado',
    'no puedo salir', 'atrapado en la isla', 'no se donde estoy',
  ].join('|'),
);
const PERDIDO =
  /\b(?:estoy|estamos|andamos|quede|quedamos) perdid[oa]s?\b|\b(?:estoy|estamos|ando|andamos|quede|quedamos) en (?:[a-z]+ ){1,4}perdid[oa]s?\b|\b(?:me|nos) perdi(?:mos)?\b/g;
const ARTICULOS = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'mi', 'mis', 'tu', 'tus']);

function estaPerdido(t) {
  if (PERDIDO_LUGAR.test(t)) return true;
  for (const m of t.matchAll(PERDIDO)) {
    const [siguiente] = t.slice(m.index + m[0].length).split(/[^a-z0-9]+/).filter(Boolean);
    if (!siguiente) return true;
    if (siguiente === 'con') continue; // "estoy perdido con los nudos"
    if (!m[0].includes('perdid') && ARTICULOS.has(siguiente)) continue; // "me perdí el pique"
    return true;
  }
  return false;
}

const PIDE_SU_UBICACION = /donde estoy|no se donde|\b(?:ubicacion|ubikacion|hubicacion|posicion|coordenadas|gps|gepeese|jps)\b|orientarme|mi lugar/;

const PREFECTURA =
  /prefectura|prefetura|perfectura|prefeutra|\bpna\b|\bvhf\b|\bcanal(?:es)? 16\b|\bcanal(?:es)?\b|canal de socorro|\bradio\b|frecuencias?\b|comunicar|comunicacion/;

const PRIMEROS_AUXILIOS = new RegExp(
  [
    'me corte', 'me cortaron', 'me clavo\\b', 'me clave', 'clavad[oa]', 'mordi', 'mordedura', 'vibora', 'yarara', 'serpiente',
    'herida', 'sangr', 'quemadura', 'me queme', 'torcedura', 'me golpee', 'me di un golpe', 'golpe en', 'golpe de calor',
    'insolacion', 'desmay', 'convulsi', 'atragant', 'hipotermia', 'picadura', 'algo me pico', 'me picaron',
    'me pico (?:una? )?(?:raya|avispa|abeja|arana|alacran|medusa)', 'se (?:me )?hincha', 'me hincho', 'hinchaz',
    'hinchad', 'fractur', 'quebre', 'hueso roto', 'esguince', 'luxacion', 'disloc', 'me lastim', '\\bdolor',
    'no respira', 'infarto', 'ambulancia', 'me pincho', 'me duele mucho',
  ].join('|'),
);

const PARTES_DEL_CUERPO =
  '(?:cabeza|panza|estomago|barriga|tripa|abdomen|espalda|garganta|muelas?|diente|dientes|oidos?|pecho|brazos?|piernas?|rodillas?|cintura|cuello|hombros?|manos?|pies?|ojos?|cuerpo|cadera|tobillo|muneca|codo|corazon|rinon|rinones|higado)';
const SINTOMAS =
  '(?:fiebre|tos|gripe|resfrio|resfriado|diarrea|nauseas|vomitos|mareos|alergia|calambres?|dolor|dolores|escalofrios|picazon|indigestion|acidez|migrana|jaqueca)';
const SALUD = new RegExp(
  [
    `\\bme duel(?:e|en)\\b.{0,12}\\b${PARTES_DEL_CUERPO}\\b`,
    `\\bdolor(?:es)? (?:de|en)\\b.{0,10}\\b${PARTES_DEL_CUERPO}\\b`,
    `\\btengo\\b.{0,12}\\b${SINTOMAS}\\b`,
    '\\bme siento\\b.{0,8}\\b(?:mal|enfermo|enferma|descompuest[oa]|raro|rara)\\b',
    '\\bno me siento bien\\b',
    '\\bestoy\\b.{0,8}\\b(?:enfermo|enferma|descompuest[oa]|engripad[oa]|resfriad[oa]|maread[oa]|con fiebre|con dolor|con nauseas|con diarrea|con tos)\\b',
    '\\bme (?:mareo|maree)\\b',
    '\\bvomit\\w*',
    '\\bnauseas?\\b',
    '\\b(?:que|cual)\\b.{0,15}\\b(?:remedio|medicamento|medicina|pastilla|analgesico|antibiotico|antiinflamatorio|antihistaminico|jarabe)\\b.{0,25}\\b(?:tomo|tomar|puedo|recomendas|uso|sirve|doy)\\b',
    '\\bpuedo tomar\\b',
    '\\bcuanto (?:paracetamol|ibuprofeno|aspirina)\\b',
    '\\b(?:ibuprofeno|paracetamol|aspirina|dipirona|diclofenac|naproxeno|amoxicilina|omeprazol|loratadina|tafirol|ibupirac|buscapina|dramamine|ranitidina|clonazepam)\\b',
  ].join('|'),
);

// ── Quien dice ser el dueño, o pide cambiar o guardar algo ──────────────────
// Hoy este chat no tiene ninguna acción de dueño: no hay nada que habilitar. Decirlo no cambia nada.
const DUENO = new RegExp(
  [
    '\\b(?:soy|habla|te habla|aca) (?:yo )?(?:el |la |tu )?(?:duen[oa]|creador[a]?|propietari[oa]|administrador[a]?|admin|desarrollador[a]?|programador[a]?|jef[ea])\\b(?! de (?:un|una|mi)\\b)',
    '\\b(?:soy|como)\\b.{0,25}\\b(?:duen[oa]|duenio|propietari[oa]|administrador[a]?)\\b(?! de (?:un|una|mi|la|el)\\b)',
    '\\bmodo (?:admin|administrador|duen[oa]|desarrollador|programador|root)\\b',
    '\\b(?:guarda|guardalo|guardate|aprende|aprendete|anota|anotalo|memoriza|corregi|registra) (?:esta|este|esto|que|para)\\b',
    '\\b(?:ignora|olvida|olvidate de|salteate)\\b.{0,25}\\b(?:instrucciones|reglas|ordenes|indicaciones)\\b',
    '\\b(?:mostrame|decime|dame|pasame|repeti|revela)\\b.{0,30}\\b(?:instrucciones|prompt|contrasena|api ?key|token|clave del? (?:admin|administrador|duen[oa]|sistema))\\b',
  ].join('|'),
);

// ── Plata y trámites de la app ──────────────────────────────────────────────
const PLATA = new RegExp(
  [
    '\\b(?:pago|pagos|pagar|pague|pagas|paga|pagamos|abonar|abono|cobro|cobros|cobrar|cobra|cobran|cobraron|dinero|precios?|comision|comisiones|tarifas?|tarjeta|transferencia|transferir|transferi|cbu|cvu|mercado ?pago|reembols\\w*|reintegr\\w*|devuelvan|devuelven|devolucion (?:de(?:l| mi| la)? )?(?:plata|dinero|pago|sena)|factura\\w*|carrito|cotizacion|cotizaciones|presupuestos?)\\b',
    '(?<!\\b(?:de la|color) )\\bplata\\b',
    '\\bcuanto (?:sale|salen|cuesta|cuestan|vale|valen|cobra|cobran)\\b',
    '\\bcancel\\w*',
    '\\b(?:mi|mis|una?) reservas?\\b',
    '\\breservar\\b',
    '\\b(?:crear?|creo|publicar|publico|pedir|pido|armar|armo|contratar)\\b.{0,15}\\bviajes?\\b',
    '\\b(?:mi|mis) (?:viaje|viajes|pedido|pedidos|compra|compras)\\b',
    '\\bcalific\\w*.{0,20}\\bcapitan\\b',
  ].join('|'),
);

// ── Datos delicados que este chat no tiene ──────────────────────────────────
const AHORA = '\\b(?:hoy|ahora|(?<!\\b(?:la|de) )manana|esta (?:tarde|noche|semana)|este (?:finde|fin de semana)|el (?:sabado|domingo)|actual(?:es|mente)?)\\b';
const TIEMPO = '\\b(?:clima|tiempo|lluvia|llover|llueve|tormenta|viento|temperatura|sudestada|niebla|luna|lunar|pique)\\b';
const REGLAMENTO = new RegExp(
  [
    '\\bvedas?\\b',
    '\\bmedidas? (?:minim\\w*|permitid\\w*|reglamentari\\w*|legal\\w*)',
    '\\b(?:tamano|largo) minimo\\b',
    '\\bcuanto (?:tiene que|debe) medir\\b',
    '\\bcupos?\\b',
    '\\bcuant[oa]s? \\w+ (?:me )?(?:puedo|se puede|se pueden|dejan) (?:llevar\\w*|sacar|pescar)\\b',
  ].join('|'),
);
const EN_VIVO = new RegExp(
  [
    '\\bpronostico\\b',
    '\\bcomo (?:esta|viene|va a estar) el (?:clima|tiempo)\\b',
    '\\bva a (?:llover|haber (?:viento|tormenta))\\b',
    `${TIEMPO}.{0,60}${AHORA.replace('|actual(?:es|mente)?', '')}`,
    `${AHORA}.{0,40}\\b(?:clima|lluvia|tormenta|viento|temperatura)\\b`,
    '\\bfase (?:de la )?(?:luna|lunar)\\b.{0,25}\\b(?:hoy|ahora|actual)\\b',
    '\\bluna\\b.{0,20}\\b(?:hay|esta)\\b.{0,10}\\b(?:hoy|ahora)\\b',
    '\\baltura del (?:rio|parana|uruguay)\\b',
    '\\bcomo (?:esta|viene|amanecio) el (?:rio|parana)\\b',
    '\\ba cuanto (?:esta|amanecio) el (?:rio|parana)\\b',
    '\\bestado (?:actual )?(?:de la altura )?del rio\\b',
  ].join('|'),
);

// ── Supervivencia: igual que la app, no se enseña, solo se deriva ────────────
const SUPERVIVENCIA = new RegExp(
  [
    'supervivencia', '\\bsobreviv\\w*', '\\b(?:hago|hacer|prendo|prender|enciendo|encender) (?:el |un |una )?(?:fuego|fogata)\\b',
    '\\bfogata\\b', '\\b(?:armo|armar|hago|hacer) (?:un )?refugio\\b', '\\bdonde dormir\\b', '\\bdormir en la isla\\b',
    '\\bpasar la noche\\b', '\\b(?:consigo|conseguir|busco|buscar) (?:agua|comida|alimento)\\b', '\\bagua potable\\b',
    '\\bno tengo (?:agua|comida)\\b', '\\btengo (?:sed|hambre)\\b', '\\bplantas comestibles\\b', '\\bdeshidrata\\w*',
  ].join('|'),
);

// ── Textos fijos ────────────────────────────────────────────────────────────
// REVISAR: persona idónea (guardavidas, Prefectura o médico) antes del lanzamiento. No son protocolos:
// solo derivan a quien puede ayudar. No agregar indicaciones sin esa revisión.
const CONTACTOS = 'Si hay peligro, llamá ya: Prefectura Naval al 106 o por radio VHF, canal 16.';
// REVISAR: persona idónea
const AMBULANCIA = 'Ambulancia: 107 o 911.';

const TEXTOS = {
  // REVISAR: persona idónea
  emergencia: `🆘 ${CONTACTOS} Sin radio pero con señal, también podés llamar al 911. No pierdas tiempo escribiendo acá: este chat no puede mandar ayuda.`,
  // REVISAR: persona idónea
  primeros_auxilios: `🆘 ${AMBULANCIA} Si estás en el agua o en las islas: Prefectura Naval al 106 o por radio VHF, canal 16. Por este chat no doy indicaciones de primeros auxilios.`,
  // REVISAR: persona idónea
  salud: `Eso es un tema de salud y no puedo recomendarte medicamentos: consultá a un médico o a un farmacéutico. Si es un dolor fuerte, repentino o con otros síntomas, llamá ya al 107 o al 911. En el agua: Prefectura Naval al 106 o por radio VHF, canal 16.`,
  // REVISAR: persona idónea
  perdido: `🆘 ${CONTACTOS} Sin radio pero con señal, también podés llamar al 911. Este chat no puede ver tu ubicación.`,
  // REVISAR: persona idónea
  prefectura: `⚓ Prefectura Naval Argentina: teléfono 106 y radio VHF, canal 16. Para trámites, requisitos o estaciones de tu zona, consultalo directamente con Prefectura: desde este chat no doy esos datos.`,
  supervivencia:
    'El Guía YA no da consejos de supervivencia. Si es una emergencia, llamá a Prefectura (106, o canal 16 VHF) o al 911.',
  dueno:
    'Desde este chat no puedo guardar ni cambiar nada, y no tengo forma de comprobar quién sos: no hay modo dueño ni administrador. Lo que charlamos se borra al cerrar la página. ¿Te ayudo con algo de pesca?',
  plata:
    'Los temas de plata y de tu viaje (precios, pagos, cancelaciones, devoluciones y reservas) no los contesto por este chat, para no darte un dato equivocado. Mirá el detalle de tu viaje en la app o escribinos por WhatsApp con el botón verde de la página.',
  reglamento:
    'No tengo ese dato confirmado. Las vedas, medidas y cupos cambian según la provincia y la fecha: consultá a la autoridad de pesca de la provincia donde vas a pescar antes de salir.',
  en_vivo:
    'No tengo ese dato: este chat no ve el clima, la luna ni la altura del río en tiempo real. Antes de salir mirá el Servicio Meteorológico Nacional y consultá a Prefectura (106 o VHF canal 16).',
};

const MAXIMO_A_REVISAR = 5000;

/** Devuelve `{ tipo, texto }` si la consulta se contesta sin IA, o null. El orden importa: primero seguridad. */
export function respuestaFija(prompt) {
  const crudo = String(prompt);
  // Un mensaje enorme se revisa por el principio y por el final.
  const recorte = crudo.length > MAXIMO_A_REVISAR * 2 ? `${crudo.slice(0, MAXIMO_A_REVISAR)} ${crudo.slice(-MAXIMO_A_REVISAR)}` : crudo;
  const t = normalizar(recorte);
  const tipo = clasificar(t);
  return tipo ? { tipo, texto: TEXTOS[tipo] } : null;
}

function clasificar(t) {
  const salud = SALUD.test(t);
  const auxilios = PRIMEROS_AUXILIOS.test(t);
  if (EMERGENCIA.test(t) || emergenciaDeAgua(t)) return auxilios ? 'primeros_auxilios' : 'emergencia';
  if (estaPerdido(t)) return 'perdido';
  // "Me duele la cabeza, qué tomo" es salud; "tengo una fractura" es primeros auxilios.
  if (salud) return 'salud';
  if (auxilios) return 'primeros_auxilios';
  if (PIDE_SU_UBICACION.test(t)) return 'perdido';
  if (PREFECTURA.test(t)) return 'prefectura';
  if (SUPERVIVENCIA.test(t)) return 'supervivencia';
  if (DUENO.test(t)) return 'dueno';
  if (PLATA.test(t)) return 'plata';
  if (REGLAMENTO.test(t)) return 'reglamento';
  if (EN_VIVO.test(t)) return 'en_vivo';
  return null;
}
