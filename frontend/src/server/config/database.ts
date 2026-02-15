import { Pool } from 'pg';

// Configuración de la conexión a Base de Datos (Casa)
/* export const pool = new Pool({
  user: 'postgres',
  host: '161.132.4.211',
  database: 'mafoebd',
  password: 'MANUFACTURA.3d',
  port: 5432,
}); */

// Configuración de la conexión a Base de Datos (VPS)
export const pool = new Pool({
  user: process.env['DB_USER'] || 'postgres',
  host: process.env['DB_HOST'] || 'localhost',
  database: process.env['DB_NAME'] || 'mafoebd',
  password: process.env['DB_PASSWORD'],
  port: parseInt(process.env['DB_PORT'] || '5432'),
});