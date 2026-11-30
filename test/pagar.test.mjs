// Cobro repartido, paso C3.2: la página de pago de un viaje (/pagar). Es una revisión del código fuente: el formulario de la tarjeta
// es de Mercado Pago y no se puede probar sin red. Lo que se cuida acá es lo que NO puede pasar: que los datos de la tarjeta toquen
// nuestro código, que se escriban respuestas del servidor como HTML, o que haya claves en la página.
// Correr: node --test test/pagar.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const RUTA = new URL('../public/pagar/index.html', import.meta.url);
const html = () => readFileSync(RUTA, 'utf8');
const script = () => html().split('<script>')[1].split('</script>')[0];

test('la página existe y no se indexa', () => {
  assert.ok(existsSync(RUTA), 'falta public/pagar/index.html');
  assert.match(html(), /<meta name="robots" content="noindex/);
  assert.match(html(), /<html lang="es/);
  assert.match(html(), /<meta name="viewport"/);
});

test('el sitio la sirve en /pagar, antes de la regla que manda todo a la tienda', () => {
  const cfg = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const reglas = cfg.rewrites.map((r) => r.source);
  const i = reglas.indexOf('/pagar');
  assert.ok(i >= 0, 'falta el rewrite de /pagar');
  assert.equal(cfg.rewrites[i].destination, '/pagar/index.html');
  assert.ok(i < reglas.indexOf('/(.*)'), '/pagar tiene que ir antes de /(.*)');
});

test('el formulario de la tarjeta es el de Mercado Pago: el código propio nunca lee número, vencimiento ni código de seguridad', () => {
  const s = script();
  for (const prohibido of ['cardNumber', 'card_number', 'securityCode', 'security_code', 'expirationDate', 'cardholderName', 'getElementById(\'card']) {
    assert.ok(!s.includes(prohibido), `no tiene que tocar ${prohibido}`);
  }
  assert.match(html(), /<script src="https:\/\/sdk\.mercadopago\.com\/js\/v2"><\/script>/);
  assert.match(s, /bricks\(\)\.create\('cardPayment'/);
  assert.match(s, /maxInstallments: 1/);
});

test('solo se hablan dos funciones del servidor y con el ticket: nunca se manda monto, comisión ni capitán', () => {
  const s = script();
  assert.match(s, /llamar\('datos-pago-viaje', \{ ticket \}\)/);
  assert.match(s, /llamar\('reservar-pago-viaje'/);
  const reserva = s.slice(s.indexOf("llamar('reservar-pago-viaje'"));
  const cuerpo = reserva.slice(0, reserva.indexOf('});') + 3);
  for (const campo of ['monto', 'amount', 'application_fee', 'capitan', 'comision']) {
    assert.ok(!cuerpo.includes(campo), `la reserva no puede mandar ${campo}`);
  }
  for (const campo of ['ticket', 'token', 'payment_method_id', 'issuer_id', 'email', 'doc_tipo', 'doc_numero']) {
    assert.ok(cuerpo.includes(campo), `la reserva tiene que mandar ${campo}`);
  }
});

test('lo que contesta el servidor se escribe como texto, nunca como HTML', () => {
  const s = script();
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/.test(s));
  assert.match(s, /textContent/);
});

test('el ticket se valida antes de llamar y no se guardan datos en el navegador', () => {
  const s = script();
  assert.match(s, /\[0-9a-f\]\{8\}/i);
  assert.ok(!/localStorage|sessionStorage|document\.cookie/.test(s));
});

test('sin claves ni tokens: solo la dirección pública del servidor', () => {
  const h = html();
  assert.ok(!/service_role|secret|access_token|APP_USR|TEST-[0-9a-f]{8}/i.test(h));
  assert.match(h, /https:\/\/ymgsxwfwntbqvguvbhoa\.supabase\.co\/functions\/v1/);
});

test('antes de pagar avisa que si no se presenta se cobra el 50 % y el resto se libera', () => {
  const h = html();
  assert.match(h, /id="condicion-ausencia"/);
  assert.match(h, /no te present[aá]s/);
  assert.match(h, /50 %/);
  // Tiene que estar ANTES del formulario de la tarjeta, no después.
  assert.ok(h.indexOf('id="condicion-ausencia"') < h.indexOf('id="correo"'));
});

// Texto aprobado por el dueño el 2026-11-29: coincide con la política de pago y cancelación (AGENTS.md de la app) y con lo que cobra
// el servidor. El mismo texto está en la pantalla «Reservar el pago» de la app.
// Solo lo que se ve antes de la tarjeta, sin etiquetas ni comentarios.
const visibleAntes = () => html().split('<body>')[1].split('id="correo"')[0]
  .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('antes de pagar ya no promete que cualquier cancelación sale sin pagar, y no dice «gratis»', () => {
  const t = visibleAntes();
  assert.ok(!t.includes('no pagás nada'));
  assert.ok(!t.includes('Si el viaje se cancela'));
  assert.ok(!t.includes('cuando el viaje empieza'));
  assert.ok(!/gratis/i.test(html()));
});

test('antes de pagar dice cuándo se cobra y los dos casos del 50 %', () => {
  const t = visibleAntes();
  for (const frase of [
    'No se cobra ahora : se cobra 1 hora después de la hora de salida, salvo en los casos de abajo.',
    'se te cobra el 50 % del viaje en estos dos casos, y el otro 50 % se libera en tu tarjeta',
    'si cancelás cuando faltan menos de 24 horas para la salida y no es por el clima',
    'ese cobro se hace al cancelar, sin esperar al viaje',
    'si no te presentás a la hora de salida y el capitán lo marca',
  ]) {
    assert.ok(t.includes(frase), `falta: ${frase}`);
  }
});

test('antes de pagar dice qué pasa con más de 24 h, con mal clima y con el cambio de fecha, después de lo que cuesta', () => {
  const t = visibleAntes();
  for (const frase of [
    'Si cancelás con más de 24 horas de anticipación, la reserva se libera.',
    'Si cancelás por mal clima (desde 24 horas antes hasta 1 hora después de la salida), la reserva se libera entera: se te cobra $0.',
    'Antes de la salida podés pedir un cambio de fecha sin costo; el capitán tiene que aceptarlo y hay un máximo de cambios por viaje.',
    'Si lo pedís con menos de 24 horas y el capitán lo rechaza o lo deja vencer, podés cancelar sin que se te cobre.',
  ]) {
    assert.ok(t.includes(frase), `falta: ${frase}`);
  }
  assert.ok(t.indexOf('se te cobra el 50 %') < t.indexOf('con más de 24 horas de anticipación'));
  assert.match(html(), /<!-- REVISAR: abogado/);
});

test('al terminar vuelve a la app por el enlace profundo, y avisa si es una cuenta de prueba', () => {
  const h = html();
  assert.match(h, /capitanya:\/\/pago\/reservado\?pedido_id=/);
  assert.match(h, /id="aviso-prueba"/);
  assert.match(h, /No se cobra ahora/);
});
