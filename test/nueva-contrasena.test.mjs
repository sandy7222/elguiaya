import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { leerEnlace, validar, crearCambio } from '../public/nueva-contrasena/logica.js';

const resp = (status, body = {}) => ({ ok: status < 300, status, json: async () => body });
function servidor(respuestas) {
  const pedidos = [];
  const fetch = async (url, op = {}) => {
    pedidos.push({ ruta: url.replace('https://x.supabase.co', ''), metodo: op.method, body: op.body && JSON.parse(op.body), auth: op.headers.Authorization });
    const r = respuestas.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  return { pedidos, cambio: crearCambio({ fetch, url: 'https://x.supabase.co', clave: 'publica' }) };
}

test('solo sirve un enlace de recuperación con su código', () => {
  assert.equal(leerEnlace('#token_hash=abc&type=recovery'), 'abc');
  assert.equal(leerEnlace('#token_hash=abc&type=signup'), null);
  assert.equal(leerEnlace('#type=recovery'), null);
  assert.equal(leerEnlace(''), null);
});

test('mismas reglas que la app: 6 caracteres y que coincidan', () => {
  assert.match(validar('12345', '12345'), /6 caracteres/);
  assert.match(validar('123456', '123457'), /no coinciden/);
  assert.equal(validar(' 123456 ', '123456'), null);
});

test('cambia la contraseña y cierra la sesión que abrió', async () => {
  const s = servidor([resp(200, { access_token: 't1' }), resp(200), resp(204)]);
  assert.deepEqual(await s.cambio('abc', 'nueva123'), { ok: true });
  assert.deepEqual(s.pedidos.map((p) => `${p.metodo} ${p.ruta}`),
    ['POST /auth/v1/verify', 'PUT /auth/v1/user', 'POST /auth/v1/logout?scope=local']);
  assert.deepEqual(s.pedidos[0].body, { type: 'recovery', token_hash: 'abc' });
  assert.equal(s.pedidos[1].auth, 'Bearer t1');
});

test('enlace vencido o ya usado: lo dice y no intenta cambiar nada', async () => {
  const s = servidor([resp(403, { error_code: 'otp_expired' })]);
  const r = await s.cambio('abc', 'nueva123');
  assert.equal(r.ok, false);
  assert.match(r.mensaje, /venció o ya se usó/);
  assert.equal(s.pedidos.length, 1);
});

test('si la contraseña es rechazada, se puede reintentar sin pedir otro enlace', async () => {
  const s = servidor([resp(200, { access_token: 't1' }), resp(422, { error_code: 'same_password' }), resp(200), resp(204)]);
  const r = await s.cambio('abc', 'vieja123');
  assert.match(r.mensaje, /distinta de la anterior/);
  assert.deepEqual(await s.cambio('abc', 'nueva123'), { ok: true });
  assert.equal(s.pedidos.filter((p) => p.ruta === '/auth/v1/verify').length, 1);
});

test('sin conexión: mensaje claro', async () => {
  const s = servidor([new Error('red')]);
  assert.match((await s.cambio('abc', 'nueva123')).mensaje, /conexión/);
});

test('la página existe, tiene su ruta y no llama a sitios ajenos al cargar', () => {
  const ruta = new URL('../public/nueva-contrasena/index.html', import.meta.url);
  assert.ok(existsSync(ruta));
  const html = readFileSync(ruta, 'utf8');
  assert.match(html, /name="referrer" content="no-referrer"/);
  assert.doesNotMatch(html, /(src|href)="https?:\/\/(?!(www|app)\.elguiaya\.com)/);
  const rutas = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url))).rewrites.map((r) => r.source);
  assert.ok(rutas.indexOf('/nueva-contrasena') >= 0 && rutas.indexOf('/nueva-contrasena') < rutas.indexOf('/(.*)'));
});

test('al terminar (y si el enlace no sirve) hay un enlace chico para volver al inicio', () => {
  const html = readFileSync(new URL('../public/nueva-contrasena/index.html', import.meta.url), 'utf8');
  for (const id of ['listo', 'invalido']) {
    const seccion = html.slice(html.indexOf(`id="${id}"`)).split('</section>')[0];
    assert.match(seccion, /class="inicio"><a href="https:\/\/app\.elguiaya\.com">Volver al inicio<\/a>/);
  }
});
