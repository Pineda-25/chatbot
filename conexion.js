import 'dotenv/config';
import sql from 'mssql';

const configuracion = {
  server: process.env.DB_SERVER || 'localhost',
  port: Number(process.env.DB_PORT || 1434),
  database: process.env.DB_DATABASE || 'STOREFINAL',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: true,
    trustServerCertificate: true
  }
};

export async function conectarBD() {
  if (!configuracion.user || !configuracion.password) {
    throw new Error('Configura DB_USER y DB_PASSWORD en el archivo .env');
  }
  return sql.connect(configuracion);
}
