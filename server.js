import express from 'express';
import { fileURLToPath } from 'node:url';
import { crearAsistente } from './asistente.js';

const app = express();
const conversaciones = new Map();

app.use(express.json({ limit: '16kb' }));
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));

app.post('/api/chat', async (req, res) => {
  const { mensaje, sesion } = req.body || {};
  if (typeof mensaje !== 'string' || !mensaje.trim() || mensaje.length > 2000 ||
      typeof sesion !== 'string' || sesion.length !== 36) {
    return res.status(400).json({ error: 'Escribe un mensaje válido para continuar.' });
  }

  if (!conversaciones.has(sesion)) conversaciones.set(sesion, crearAsistente());
  try {
    const respuesta = await conversaciones.get(sesion)(mensaje.trim());
    res.json({ respuesta });
  } catch (error) {
    console.error('Error en el chat:', error.message);
    res.status(500).json({ error: 'Disculpa, no pude responder en este momento. Inténtalo otra vez.' });
  }
});

app.listen(3000, '127.0.0.1', () => {
  console.log('Chat disponible en http://localhost:3000');
});
