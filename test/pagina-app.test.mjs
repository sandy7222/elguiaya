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
  'cifras inventadas': /150\+|154\b|142\b|342\.800|218\.400/,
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
  assert.match(texto, /href="\/privacidad"/);
  assert.match(texto, /https:\/\/www\.elguiaya\.com\//);
});

test('usa las capturas reales de los dos menús y el escudo vigente', () => {
  const texto = codigo();
  for (const imagen of ['/capturas/pescador-1.jpg', '/capturas/pescador-2.jpg', '/capturas/capitan-1.jpg', '/escudo-guia-ya.png']) {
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

test('el robot no tapa la página y hay un solo botón de WhatsApp fijo como máximo', () => {
  const chat = leer('src/components/SmartFishingAssistant.tsx');
  const tamano = Number(chat.match(/<FloatingRobot size=\{(\d+)\} \/>/)?.[1]);
  assert.ok(tamano > 0 && tamano <= 100, `robot de ${tamano}px`);
  assert.doesNotMatch(codigo(), /whatsapp-float-button/);
});
