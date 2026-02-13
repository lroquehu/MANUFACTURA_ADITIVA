import { Pool } from 'pg';

// Configuración de la conexión a Base de Datos
export const pool = new Pool({
  user: 'postgres',
  host: '161.132.4.211',
  database: 'mafoebd',
  password: 'MANUFACTURA.3d',
  port: 5432,
});