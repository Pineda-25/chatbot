import sql from 'mssql';
import { conectarBD } from './conexion.js';

export async function consultarEspecificaciones(idProducto) {
  if (!Number.isInteger(idProducto) || idProducto < 1) {
    throw new Error('El identificador del producto debe ser un número entero positivo.');
  }

  const conexion = await conectarBD();
  const resultado = await conexion.request()
    .input('idProducto', sql.Int, idProducto)
    .query(`
      IF EXISTS (SELECT 1 FROM dbo.productos WHERE id = @idProducto)
      BEGIN
        INSERT INTO dbo.consultados (idproducto) VALUES (@idProducto);
        SELECT p.id, p.marca, p.modelo, e.especificacion, e.valor
        FROM dbo.productos AS p
        LEFT JOIN dbo.especificaciones AS e ON e.idproducto = p.id
        WHERE p.id = @idProducto
        ORDER BY e.id;
      END
    `);

  return resultado.recordset || [];
}
