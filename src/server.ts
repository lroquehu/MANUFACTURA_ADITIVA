import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
// 1. Cambio: Importar Pool de la librería 'pg' para PostgreSQL
import { Pool } from 'pg'; 

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// 2. Configuración de la base de datos para PostgreSQL (pgAdmin)
// Nota: Ajusta 'tu_contraseña' con la que configuraste en la instalación
const pool = new Pool({
  user: 'postgres',         // Usuario por defecto en Postgres
  host: '127.0.0.1',
  database: 'manufactura_aditiva',
  password: '7zM*mWJC3S-[7qp', // <--- CAMBIA ESTO
  port: 5432,               // Puerto por defecto de PostgreSQL
});

/**
 * 3. TUS ENDPOINTS (API)
 */

// Obtener todas las piezas desde PostgreSQL
app.get('/api/piezas', async (req, res) => {
  try {
    // Usamos el pool para realizar la consulta
    const result = await pool.query('SELECT * FROM piezas');
    
    // En PostgreSQL (librería 'pg'), los datos vienen en la propiedad .rows
    res.json(result.rows);
  } catch (error) {
    console.error('Error con PostgreSQL:', error);
    res.status(500).json({ error: 'No se pudo conectar a la base de datos PostgreSQL' });
  }
});

// Nuevo endpoint: Obtener UNA pieza por ID
app.get('/api/piezas/:id', async (req, res) => {
  try {
    const id = req.params.id;
    // Buscamos la pieza por ID
    const result = await pool.query('SELECT * FROM piezas WHERE id = $1', [id]);
    
    if (result.rows.length > 0) {
      res.json(result.rows[0]); // Devolvemos solo el objeto de la pieza
    } else {
      res.status(404).json({ error: 'Pieza no encontrada' });
    }
  } catch (error) {
    console.error('Error buscando pieza:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);