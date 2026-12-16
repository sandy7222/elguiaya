// Cambio de contraseña desde el enlace del correo. Sin librerías: tres pedidos a Supabase Auth.

/** El código del enlace viaja después del # para que no quede en los registros del servidor. */
export function leerEnlace(hash) {
  const p = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  return p.get('type') === 'recovery' && p.get('token_hash') ? p.get('token_hash') : null;
}

/** Mismas reglas que la app (nueva_password_screen.dart). */
export function validar(pass, confirmacion) {
  if (pass.trim().length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  if (pass.trim() !== confirmacion.trim()) return 'Las contraseñas no coinciden.';
  return null;
}

const ERRORES = {
  same_password: 'La contraseña nueva tiene que ser distinta de la anterior.',
  weak_password: 'Esa contraseña es muy débil. Probá con una más larga.',
};

export function crearCambio({ fetch, url, clave }) {
  let sesion = null; // El enlace sirve una sola vez: si falla la contraseña, se reintenta con esta sesión.
  const pedir = (ruta, metodo, cuerpo) =>
    fetch(url + ruta, {
      method: metodo,
      headers: { apikey: clave, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (sesion || clave) },
      body: cuerpo && JSON.stringify(cuerpo),
    });

  return async function cambiar(tokenHash, password) {
    try {
      if (!sesion) {
        const r = await pedir('/auth/v1/verify', 'POST', { type: 'recovery', token_hash: tokenHash });
        if (!r.ok) return { ok: false, vencido: true, mensaje: 'El enlace venció o ya se usó. Pedí uno nuevo desde la app.' };
        sesion = (await r.json()).access_token;
      }
      const r = await pedir('/auth/v1/user', 'PUT', { password: password.trim() });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        return { ok: false, mensaje: ERRORES[e.error_code] || 'No pudimos guardar la contraseña. Intentá de nuevo.' };
      }
      await pedir('/auth/v1/logout?scope=local', 'POST').catch(() => {});
      sesion = null;
      return { ok: true };
    } catch {
      return { ok: false, mensaje: 'No hay conexión. Revisá internet e intentá de nuevo.' };
    }
  };
}
