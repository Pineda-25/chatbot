import sql from 'mssql';
import { buscarProductos } from './productos.js';

const consulta = process.argv.slice(2).join(' ').trim();
if (!consulta) {
  console.log('Escribe una búsqueda: node probar-productos.js "Dell"');
  process.exit(1);
}

try {
  const productos = await buscarProductos(consulta);
  if (productos.length) console.table(productos);
  else console.log('No se encontraron productos.');
} catch (error) {
  console.error('Error al consultar productos:', error.message);
  process.exitCode = 1;
} finally {
  await sql.close();
}
