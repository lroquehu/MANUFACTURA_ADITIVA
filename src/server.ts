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

// Configuración de la BASE DE DATOS (VPS)
const pool = new Pool({
  user: 'postgres',
  host: '161.132.4.211',
  database: 'mafoebd',
  password: 'MANUFACTURA.3d',
  port: 5432,
});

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
 * API ENDPOINTS - SEGÚN DOCUMENTACIÓN TÉCNICA
 * Base URL: /api/public
 */

// 2.1. Gestión de Piezas (Vista Pública) - Listar Catálogo
// Doc Ref: Página 1, Sección 2.1
app.get('/api/public/piezas', async (req, res) => {
  try {
    // Solo piezas con estado PUBLICADO según doc, pero mantenemos tu lógica
    // si quieres filtrar por estado agregamos: WHERE p.estado = 'PUBLICADO'
    const query = `
      SELECT 
        p.id, 
        p.categoria_id, 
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

// 2.1. Gestión de Piezas - Ver Detalle de Pieza
// Doc Ref: Página 1, Sección 2.1
app.get('/api/public/piezas/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const piezaResult = await pool.query('SELECT * FROM piezas WHERE id = $1', [id]);
    
    if (piezaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Pieza no encontrada' });
    }

    const pieza = piezaResult.rows[0];
    
    // Validación de estado OCULTO según doc (Pág 1)
    /* if (pieza.estado === 'OCULTO') {
       return res.status(404).json({ error: 'Pieza no disponible' });
    } 
    */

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

    return res.json(respuestaFinal);

  } catch (error) {
    console.error('Error buscando pieza:', error);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
});

// 2.2. Gestión de Categorías - Listar Categorías
// Doc Ref: Página 2, Sección 2.2
app.get('/api/public/categorias', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY id ASC');
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ error: 'Error obteniendo categorías' });
  }
});

// Endpoint Especial para el HOME (Personalizado)
// Lo movemos bajo /api/public para consistencia
app.get('/api/public/categorias/home', async (req, res) => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.nombre as label, 
        c.descripcion,
        (
          SELECT ruta_archivo 
          FROM archivos_pieza ap
          JOIN piezas p ON p.id = ap.pieza_id
          WHERE p.categoria_id = c.id 
          AND (ap.ruta_archivo ILIKE '%.glb' OR ap.ruta_archivo ILIKE '%.gltf')
          ORDER BY RANDOM() 
          LIMIT 1
        ) as modelo_raw,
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
    const colores = ['#fb923c', '#f472b6', '#818cf8', '#fbbf24', '#34d399'];
    
    const categoriasProcesadas = result.rows.map((row, index) => ({
      id: row.id,
      label: row.label.toUpperCase(),
      title: row.label.toUpperCase(),
      description: row.descripcion,
      model: limpiarRuta(row.modelo_raw),
      image: limpiarRuta(row.imagen_raw) || 'assets/img/placeholder.jpg',
      accentColor: colores[index % colores.length]
    }));

    return res.json(categoriasProcesadas);
  } catch (error) {
    return res.status(500).json({ error: 'Error de servidor' });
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

export const reqHandler = createNodeRequestHandler(app);