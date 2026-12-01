import sql from 'mssql';
import { conectarBD } from './conexion.js';

export async function buscarProductos(consulta, precioMinimo = null, precioMaximo = null) {
  const conexion = await conectarBD();
  const resultado = await conexion.request()
    .input('consulta', sql.NVarChar(150), consulta.trim())
    .input('precioMinimo', sql.Decimal(10, 2), precioMinimo)
    .input('precioMaximo', sql.Decimal(10, 2), precioMaximo)
    .query(`
      SELECT id, categoria, marca, modelo, descripcion, precio, stock, disponible, metodopago
      FROM dbo.productos
      WHERE (@consulta = '' OR CHARINDEX(@consulta, categoria) > 0
         OR CHARINDEX(@consulta, marca) > 0
         OR CHARINDEX(@consulta, modelo) > 0
         OR CHARINDEX(@consulta, descripcion) > 0)
        AND (@precioMinimo IS NULL OR precio >= @precioMinimo)
        AND (@precioMaximo IS NULL OR precio <= @precioMaximo)
      ORDER BY marca, modelo
    `);
  return resultado.recordset;
}
