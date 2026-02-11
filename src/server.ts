import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { Pool } from 'pg'; 

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Configuración de la BASE DE DATOS OFICIAL
const pool = new Pool({
  user: 'postgres',
  host: '161.132.4.211',
  database: 'mafoebd',
  password: 'MANUFACTURA.3d',
  port: 5432,
});

// --- FUNCIÓN DE AYUDA: LIMPIAR RUTAS ---
function limpiarRuta(rutaSucia: string): string | null {
  if (!rutaSucia) return null;
  let ruta = rutaSucia.replace(/\\/g, '/');
  const indiceAssets = ruta.indexOf('assets');
  if (indiceAssets !== -1) {
    return ruta.substring(indiceAssets);
  }
  return ruta;
}

/**
 * API ENDPOINTS
 */

// 1. Obtener lista de piezas
app.get('/api/piezas', async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id, 
        p.categoria_id,  /* <--- ¡ESTO ES LO IMPORTANTE! Agregamos la columna */
        p.nombre, 
        p.descripcion, 
        p.creado_en,
        p.estado,
        (
          SELECT ruta_archivo 
          FROM archivos_pieza 
          WHERE pieza_id = p.id 
          AND (tipo_archivo ILIKE 'image/%' OR ruta_archivo ILIKE '%.jpg' OR ruta_archivo ILIKE '%.png')
          LIMIT 1
        ) as ruta_imagen_cruda
      FROM piezas p
      ORDER BY p.id ASC
    `;

    const result = await pool.query(query);
    
    const piezasLimpias = result.rows.map(row => ({
      ...row,
      imagen_url: limpiarRuta(row.ruta_imagen_cruda),
      ruta_imagen_cruda: undefined
    }));

    return res.json(piezasLimpias);
  } catch (error) {
    console.error('Error obteniendo piezas:', error);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
});

// 2. Obtener UNA pieza completa
app.get('/api/piezas/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const piezaResult = await pool.query('SELECT * FROM piezas WHERE id = $1', [id]);
    
    if (piezaResult.rows.length === 0) {
      // Ya teníamos return aquí
      return res.status(404).json({ error: 'Pieza no encontrada' });
    }

    const pieza = piezaResult.rows[0];
    const archivosResult = await pool.query('SELECT * FROM archivos_pieza WHERE pieza_id = $1', [id]);
    const archivos = archivosResult.rows;

    const archivoImagen = archivos.find(a => 
      a.tipo_archivo?.includes('image') || a.ruta_archivo.match(/\.(jpg|jpeg|png|webp)$/i)
    );
    
    const archivoModelo = archivos.find(a => 
      a.ruta_archivo.match(/\.(glb|gltf)$/i)
    );

    const respuestaFinal = {
      ...pieza,
      imagen_url: limpiarRuta(archivoImagen?.ruta_archivo),
      modelo_url: limpiarRuta(archivoModelo?.ruta_archivo),
      detalles_tecnicos: null 
    };

    // ¡CORRECCIÓN AQUÍ! Agregamos el return
    return res.json(respuestaFinal);

  } catch (error) {
    console.error('Error buscando pieza:', error);
    // ¡CORRECCIÓN AQUÍ! Agregamos el return
    return res.status(500).json({ error: 'Error en el servidor' });
  }
});

/**
 * Serve static files
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle Angular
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
 * Start server
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

// --- NUEVO: Obtener Categorías para el Home con Modelo 3D Aleatorio ---
app.get('/api/categorias-home', async (req, res) => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.nombre as label, 
        c.descripcion,
        -- Subconsulta para obtener un modelo 3D aleatorio de esta categoría
        (
          SELECT ruta_archivo 
          FROM archivos_pieza ap
          JOIN piezas p ON p.id = ap.pieza_id
          WHERE p.categoria_id = c.id 
          AND (ap.ruta_archivo ILIKE '%.glb' OR ap.ruta_archivo ILIKE '%.gltf')
          ORDER BY RANDOM() 
          LIMIT 1
        ) as modelo_raw,
        -- Subconsulta para obtener imagen de respaldo si no hay 3D
        (
          SELECT ruta_archivo 
          FROM archivos_pieza ap
          JOIN piezas p ON p.id = ap.pieza_id
          WHERE p.categoria_id = c.id 
          AND (ap.tipo_archivo ILIKE 'image/%' OR ap.ruta_archivo ILIKE '%.jpg' OR ap.ruta_archivo ILIKE '%.png')
          ORDER BY RANDOM() 
          LIMIT 1
        ) as imagen_raw
      FROM categorias c
      ORDER BY c.id ASC
    `;

    const result = await pool.query(query);
    
    // Procesamos y asignamos colores fijos para mantener el diseño
    const colores = ['#fb923c', '#f472b6', '#818cf8', '#fbbf24', '#34d399']; // Naranja, Rosa, Indigo, Amarillo, Verde
    
    const categoriasProcesadas = result.rows.map((row, index) => ({
      id: row.id,
      label: row.label.toUpperCase(), // Ej: "GASTRONOMÍA"
      title: row.label.toUpperCase(), // Usamos el nombre como título principal
      description: row.descripcion,
      // Limpiamos rutas
      model: limpiarRuta(row.modelo_raw),
      image: limpiarRuta(row.imagen_raw) || 'assets/img/placeholder.jpg',
      // Asignamos color rotativo
      accentColor: colores[index % colores.length]
    }));

    return res.json(categoriasProcesadas);
  } catch (error) {
    console.error('Error cargando categorías home:', error);
    return res.status(500).json({ error: 'Error de servidor' });
  }
});

export const reqHandler = createNodeRequestHandler(app);