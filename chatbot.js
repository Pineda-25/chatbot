import { createInterface } from 'node:readline/promises';
import sql from 'mssql';
import { crearAsistente } from './asistente.js';

const preguntar = crearAsistente();
const terminal = createInterface({ input: process.stdin, output: process.stdout });
console.log('Asistente de la tienda. Escribe "salir" para terminar.');

try {
  while (true) {
    const mensaje = (await terminal.question('\nTú: ')).trim();
    if (mensaje.toLowerCase() === 'salir') break;
    if (!mensaje) continue;
    try {
      console.log(`\nAsistente: ${await preguntar(mensaje)}`);
    } catch (error) {
      console.error('No se pudo procesar la consulta:', error.message);
    }
  }
} finally {
  terminal.close();
  await sql.close();
}
