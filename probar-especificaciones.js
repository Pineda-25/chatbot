import sql from 'mssql';
import { consultarEspecificaciones } from './especificaciones.js';

const idProducto = Number(process.argv[2]);

try {
  const datos = await consultarEspecificaciones(idProducto);
  if (datos.length) console.table(datos);
  else console.log('No se encontró el producto.');
} catch (error) {
  console.error('Error al consultar especificaciones:', error.message);
  process.exitCode = 1;
} finally {
  await sql.close();
}
