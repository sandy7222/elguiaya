// La página /app/: qué no puede decir y qué tiene que decir. Se revisa solo el código que de verdad
// entra en la página (lo que se importa desde src/main.tsx).
// Correr: node --test test/pagina-app.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8');

function archivosDeLaPagina() {
  const vistos = new Set();
  const cola = [join(raiz, 'src/main.tsx')];
  while (cola.length) {
    const archivo = cola.pop();
    if (vistos.has(archivo)) continue;
    vistos.add(archivo);
    for (const [, desde] of readFileSync(archivo, 'utf8').matchAll(/(?:from|import)\s+['"](\.[^'"]+)['"]/g)) {
      const base = resolve(dirname(archivo), desde);
      const real = ['', '.tsx', '.ts'].map((ext) => base + ext).find((p) => existsSync(p) && statSync(p).isFile());
      assert.ok(real, `no encuentro ${desde}`);
      cola.push(real);
    }
  }
  return [...vistos];
}

const codigo = () => archivosDeLaPagina().filter((a) => a.endsWith('.tsx')).map((a) => readFileSync(a, 'utf8')).join('\n');

const PROHIBIDO = {
  'la palabra gratis': /gratis|gratuit/i,
  'Sancor': /sancor/i,
  'cifras inventadas': /150\+|\b154\b|142\b|342\.800|218\.400/,
  'comisión del 10 %': /comisi[oó]n[^.\n]{0,40}\b10 ?%/i,
  'plata retenida o en custodia': /escrow|custodia|retenid/i,
  'SOS o antipánico': /\bSOS\b|antip[aá]nico/i,
  'descarga que hoy no funciona': /descarg[aá] la app|app\/descarga|\.apk/i,
  'pre-registro que no guarda nada': /pre-?registr|registrations|pre-register/i,
  'el teléfono sin probar': /4899/,
  '106 como emergencia médica': /emergencias m[eé]dicas/i,
  'verificaciones sin respaldo': /seguro n[aá]utico|regulad[oa]s|habilitad[oa]s?\b/i,
};

test('la página no dice nada de lo que no se puede sostener', () => {
  const todo = codigo() + leer('app.html');
  const fallas = Object.entries(PROHIBIDO).filter(([, re]) => re.test(todo)).map(([nombre]) => nombre);
  assert.deepEqual(fallas, []);
});

test('el pago se explica igual que en la política, sin promocionar la cancelación', () => {
  const texto = codigo().replace(/\s+/g, ' ');
  for (const frase of [
    /1 hora después de la (hora de )?salida/,
    /menos de 24 horas/,
    /50 %/,
    /no te presentás/,
    /mal clima/i,
    /el capitán no puede hacer el viaje/i,
    /mayor de 18/,
    /todavía en prueba/i,
  ]) assert.match(texto, frase);
});

test('dice que está en prueba, muestra Prefectura, WhatsApp, privacidad y la tienda', () => {
  const texto = codigo().replace(/\s+/g, ' ');
  assert.match(texto, /etapa de prueba/i);
  assert.match(texto, /106/);
  assert.match(texto, /canal 16/i);
  assert.match(texto, /wa\.me\/5491171548464/);
  assert.match(texto, /WhatsApp 11 7154-8464/, 'el número tiene que leerse, no solo estar en el enlace');
  assert.match(texto, /href="\/privacidad"/);
  assert.match(texto, /https:\/\/www\.elguiaya\.com\//);
});

test('usa las capturas reales de los dos menús y el escudo vigente', () => {
  const texto = codigo();
  for (const imagen of ['/pagina/app-inicio.webp', '/capturas/pescador-2.jpg', '/capturas/capitan-1.jpg', '/escudo-guia-ya.png']) {
    assert.ok(texto.includes(imagen), `no usa ${imagen}`);
    assert.ok(existsSync(join(raiz, 'public', imagen)), `falta public${imagen}`);
    assert.ok(statSync(join(raiz, 'public', imagen)).size < 200_000, `${imagen} pesa demasiado`);
  }
  assert.doesNotMatch(texto, /logo-mark/);
});

test('sigue poco expuesta: en español y pidiendo a los buscadores que no la muestren', () => {
  const html = leer('app.html');
  assert.match(html, /<html lang="es">/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
});

// El botón flotante de WhatsApp volvió a pedido del dueño (2026-12-25): uno solo, y del lado opuesto al robot.
test('el robot no tapa la página y hay un solo botón de WhatsApp fijo, del otro lado', () => {
  const chat = leer('src/components/SmartFishingAssistant.tsx');
  // Agrandado un 50 % a pedido del dueño (2026-12-25): cada tamaño tiene que entrar en el margen de su pantalla.
  const tamanos = [...chat.matchAll(/<FloatingRobot size=\{(\d+)\} \/>/g)].map((m) => Number(m[1]));
  const css = leer('src/index.css');
  const margenes = ['64rem', '80rem'].map((ancho) => 16 * Number(css.match(new RegExp(`min-width: ${ancho}\\) \\{ :root \\{ --margen: ([\\d.]+)rem`))?.[1]));
  assert.deepEqual(tamanos, [98, 147]);
  tamanos.forEach((t, i) => assert.ok(t <= margenes[i], `robot de ${t}px en un margen de ${margenes[i]}px`));
  assert.equal(codigo().match(/whatsapp-float-button/g)?.length, 1);
  assert.match(leer('src/components/WhatsAppButton.tsx'), /flotante fixed bottom-0 left-0/);
  assert.match(chat, /flotante group fixed bottom-0 right-0/);
});

test('el menú tiene las seis secciones pedidas y cada botón lleva a una que existe', () => {
  const texto = codigo();
  for (const nombre of ['Inicio', 'Cómo funciona', 'Mapa', 'Chat El GuIA', 'Seguridad', 'Tienda']) assert.ok(texto.includes(`nombre: '${nombre}'`), `falta ${nombre}`);
  const ids = new Set([...texto.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]));
  const destinos = [...texto.matchAll(/href="#([^"]+)"|\{ id: '([^']+)', nombre:/g)].map((m) => m[1] ?? m[2]);
  assert.ok(destinos.length >= 9);
  for (const d of destinos) assert.ok(ids.has(d), `el botón a #${d} no lleva a ninguna sección`);
});

test('las demostraciones avisan que los datos son de ejemplo', () => {
  for (const vista of ['FishermanDashboard', 'CaptainDashboard']) assert.match(leer(`src/components/${vista}.tsx`), /<Ejemplo \/>/);
  assert.match(leer('src/components/InteractiveMap.tsx'), /No sirve para navegar/);
});

test('El Guía es el robot original animado, con foto fija y sin frenar la carga de la página', () => {
  const comp = leer('src/components/Guia.tsx');
  assert.match(comp, /<img src=\{a\.fijo\}/);
  assert.match(comp, /prefers-reduced-motion: reduce/);
  assert.match(comp, /saveData/);
  assert.match(comp, /IntersectionObserver/);
  assert.match(comp, /addEventListener\('load'/);
  assert.match(comp, /muted loop playsInline/);
  assert.match(comp, /esTransparente/); // nunca un recuadro negro o verde alrededor
  // 53C0 = marca de canal transparente (AlphaMode) del formato WebM.
  for (const f of ['guia.webm']) assert.ok(readFileSync(join(raiz, 'public/pagina', f)).includes(Buffer.from([0x53, 0xc0, 0x81, 0x01])), `${f} perdió la transparencia`);
  const pesos = { 'guia-fijo.webp': 130_000, 'guia-chico-fijo.webp': 25_000, 'guia-cara.webp': 15_000, 'guia.webm': 2_500_000, 'guia-safari.webp': 2_500_000, 'guia-chico.webp': 900_000 };
  for (const [f, tope] of Object.entries(pesos)) assert.ok(statSync(join(raiz, 'public/pagina', f)).size < tope, `${f} pesa demasiado`);
});

test('hay un lugar de descarga y un botón en el menú, y no promete una descarga que todavía no existe', () => {
  assert.match(leer('src/components/DownloadSection.tsx'), /<section id="descarga"/);
  assert.equal(leer('src/components/Navbar.tsx').match(/href="#descarga"/g)?.length, 2); // computadora y celular
  const enlace = leer('src/components/comun.tsx').match(/export const GOOGLE_PLAY: string = '([^']*)'/);
  assert.ok(enlace, 'falta el interruptor GOOGLE_PLAY');
  // Vacío mientras Google no la publique; después, solo la ficha oficial.
  assert.ok(['', 'https://play.google.com/store/apps/details?id=com.elguiaya.app'].includes(enlace[1]), `enlace raro: ${enlace[1]}`);
  assert.match(leer('src/components/DownloadSection.tsx'), /GOOGLE_PLAY\s*\?/);
  assert.match(codigo(), /Muy pronto en Google Play/);
});
