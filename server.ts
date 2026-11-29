/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory pre-registrations list
const registrations: any[] = [];

// API: Pre-registration
app.post('/api/pre-register', (req, res) => {
  const { name, email, role, location, experience, boatInfo } = req.body;
  if (!name || !email || !role) {
    res.status(400).json({ error: 'Faltan campos obligatorios.' });
    return;
  }
  const newReg = {
    id: Date.now().toString(),
    name,
    email,
    role,
    location: location || 'No especificada',
    experience: experience || '',
    boatInfo: boatInfo || '',
    timestamp: new Date().toISOString()
  };
  registrations.push(newReg);
  console.log('[Pre-Registro] Guardado:', newReg);
  const queueNumber = registrations.length + 154;
  res.json({ success: true, message: '¡Gracias por registrarte antes de tiempo en El Guía Ya!', data: newReg, queueNumber });
});

// API: Get total registrations count
app.get('/api/registrations/count', (req, res) => {
  res.json({ count: registrations.length + 154 }); // Offset for premium feeling
});
// API: chat de la página /app/ (Vercel: api/gemini/assistant.js). Es el mismo código que se publica.
app.post('/api/gemini/assistant', async (req, res) => {
  try {
    const mod = await import('./api/gemini/assistant.js');
    await mod.default(req, res);
  } catch (err) {
    console.error('[assistant local]', err);
    res.status(500).json({ error: 'Error interno del chat.' });
  }
});

// API: Chat híbrido de la tienda (Vercel: api/chat-tienda.js)
app.post('/api/chat-tienda', async (req, res) => {
  try {
    const mod = await import('./api/chat-tienda.js');
    await mod.default(req, res);
  } catch (err) {
    console.error('[chat-tienda local]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error al cargar el chat.' });
    }
  }
});

// API: Postulaciones / CV (Vercel: api/postulaciones.js)
app.post('/api/postulaciones', async (req, res) => {
  try {
    const mod = await import('./api/postulaciones.js');
    await mod.default(req, res);
  } catch (err) {
    console.error('[postulaciones local]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error al cargar postulaciones.' });
    }
  }
});

// API: Registrar descarga y redirigir
app.get('/api/track-download', async (req, res) => {
  const source = (req.query.source as string) || 'direct_url';
  const userAgent = req.headers['user-agent'] || '';
  
  // Determinar dispositivo
  let device = 'Otro';
  if (/android/i.test(userAgent)) {
    device = 'Android';
  } else if (/iphone|ipad|ipod/i.test(userAgent)) {
    device = 'iOS';
  }
  
  try {
    const SB_URL = 'https://ymgsxwfwntbqvguvbhoa.supabase.co';
    const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZ3N4d2Z3bnRicXZndXZiaG9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3ODgxMzQsImV4cCI6MjA5MzM2NDEzNH0.ZT2xlCIAnSyr_tR9qZAKIB7QAVQjJO2Jv0cwb51f1Uw';
    
    await fetch(`${SB_URL}/rest/v1/descargas_app`, {
      method: 'POST',
      headers: {
        'apikey': SB_KEY,
        'Authorization': `Bearer ${SB_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        origen: source,
        dispositivo: device
      })
    });
  } catch (err) {
    console.error('[Track Download Error]:', err);
  }
  
  // Redirigir al APK real en GitHub
  res.redirect('https://github.com/sandy7222/elguiaya-plataforma/releases/latest/download/ElGuiaYA-latest.apk');
});

// API: Registrar visita o evento web (pageview, whatsapp_click)
app.get('/api/track-visit', async (req, res) => {
  const tipo = (req.query.tipo as string) || 'pageview';
  const ruta = (req.query.ruta as string) || '/';
  const userAgent = req.headers['user-agent'] || '';

  let device = 'Otro';
  if (/android/i.test(userAgent)) device = 'Android';
  else if (/iphone|ipad|ipod/i.test(userAgent)) device = 'iOS';

  const pick = (v: unknown) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : null;

  try {
    const SB_URL = 'https://ymgsxwfwntbqvguvbhoa.supabase.co';
    const SB_KEY =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZ3N4d2Z3bnRicXZndXZiaG9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3ODgxMzQsImV4cCI6MjA5MzM2NDEzNH0.ZT2xlCIAnSyr_tR9qZAKIB7QAVQjJO2Jv0cwb51f1Uw';

    await fetch(`${SB_URL}/rest/v1/eventos_web`, {
      method: 'POST',
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        tipo: pick(tipo) || 'pageview',
        ruta: pick(ruta) || '/',
        dispositivo: device,
        utm_source: pick(req.query.utm_source),
        utm_medium: pick(req.query.utm_medium),
        utm_campaign: pick(req.query.utm_campaign),
        referrer: pick(req.query.referrer),
      }),
    });
  } catch (err) {
    console.error('[Track Visit Error]:', err);
  }

  res.status(204).end();
});

// Vite mode versus Production server mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Redirecciones
    app.get(['/tienda', '/tienda/*'], (req, res) => {
      res.redirect(301, '/');
    });
    app.get(['/descarga', '/descarga/*'], (req, res) => {
      res.redirect(301, '/app/descarga');
    });

    // Descarga del APK
    app.get(['/app/descarga', '/app/descarga/'], (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'descarga.html'));
    });

    // Tienda oficial en /
    app.get('/', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'tienda', 'index.html'));
    });

    app.get(['/cuenta', '/cuenta/'], (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'tienda', 'index.html'));
    });

    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });

    // Mapear la app de React en /app
    app.use('/app', (req, res, next) => {
      if (!req.url.includes('.')) {
        req.url = '/app.html';
      }
      vite.middlewares(req, res, next);
    });

    // Para resolver los archivos fuentes y dependencias que pide el navegador
    app.use(vite.middlewares);
  } else {
    // Redirecciones
    app.get(['/tienda', '/tienda/*'], (req, res) => {
      res.redirect(301, '/');
    });
    app.get(['/descarga', '/descarga/*'], (req, res) => {
      res.redirect(301, '/app/descarga');
    });

    // Descarga del APK
    app.get(['/app/descarga', '/app/descarga/'], (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'descarga.html'));
    });

    // Tienda oficial en /
    app.get('/', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'tienda', 'index.html'));
    });

    app.get(['/cuenta', '/cuenta/'], (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'tienda', 'index.html'));
    });

    // Servir recursos estáticos compilados en producción
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));

    // Si entran a la app de viajes
    app.get('/app*', (req, res) => {
      res.sendFile(path.join(distPath, 'app.html'));
    });

    // Fallback general a la tienda
    app.get('*', (req, res) => {
      res.sendFile(path.join(process.cwd(), 'public', 'tienda', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[El Guía Ya Server] Iniciado en http://localhost:${PORT}`);
  });
}

startServer();
