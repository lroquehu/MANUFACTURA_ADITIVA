import { Pool } from 'pg';

// Configuración de la conexión a Base de Datos
export const pool = new Pool({
  user: process.env['DB_USER'] || 'postgres',
  host: process.env['DB_HOST'] || '161.132.4.211',
  database: process.env['DB_NAME'] || 'mafoebd',
  password: process.env['DB_PASSWORD'],
  port: parseInt(process.env['DB_PORT'] || '5432'),
});