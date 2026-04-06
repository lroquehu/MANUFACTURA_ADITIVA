import { Request, Response } from 'express';
import { pool } from '../config/database';

// Helper para limpiar rutas (VPS)
function limpiarRuta(rutaSucia: string): string | null {
  if (!rutaSucia) return null;

  // 1. Convertir barras invertidas de Windows a normales
  let ruta = rutaSucia.replace(/\\/g, '/');

  // 2. Si es una imagen antigua (assets), dejarla como está
  const indiceAssets = ruta.indexOf('assets');
  if (indiceAssets !== -1) {
    return ruta.substring(indiceAssets);
  }

  // 3. NUEVO: Si es una subida al VPS (uploads)
  // Si la ruta empieza con 'uploads/', le agregamos la '/' al inicio obligatoriamente
  if (ruta.startsWith('uploads/')) {
    return '/' + ruta;
  }

  // Si ya tiene la barra, perfecto, la devolvemos tal cual
  if (ruta.startsWith('/uploads/')) {
    return ruta;
  }

  return ruta;
}

// Helper para limpiar rutas (LOCAL)
/* function limpiarRuta(rutaSucia: string): string | null {
  if (!rutaSucia) return null;

  const ruta = rutaSucia.replace(/\\/g, '/');

  if (ruta.includes('assets')) {
    const index = ruta.indexOf('assets');
    return ruta.substring(index);
  }

  const nombreArchivo = ruta.split('/').pop(); 
  if (!nombreArchivo) return ruta;

  const esImagen = /\.(jpg|jpeg|png|webp|svg)$/i.test(nombreArchivo);
  const esModelo = /\.(glb|gltf)$/i.test(nombreArchivo);

  // --- CAMBIO IMPORTANTE: Rutas relativas ---
  // Quitamos el dominio https://... y dejamos solo la carpeta.
  // El proxy en server/index.ts capturará esto.

  if (esImagen) {
    return `/uploads/img/${nombreArchivo}`; 
  } 
  
  if (esModelo) {
    return `/uploads/models/${nombreArchivo}`;
  }

  return `/uploads/${nombreArchivo}`;
} */

export const getPiezas = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT p.id, p.categoria_id, p.nombre, p.descripcion, p.creado_en, p.estado,
        (SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = p.id AND (tipo_archivo ILIKE 'image/%' OR ruta_archivo ILIKE '%.jpg' OR ruta_archivo ILIKE '%.png') LIMIT 1) as ruta_imagen_cruda,
        (SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = p.id AND (ruta_archivo ILIKE '%.glb' OR ruta_archivo ILIKE '%.gltf') LIMIT 1) as ruta_modelo_cruda
      FROM piezas p WHERE p.estado = 'PUBLICADO' ORDER BY p.id ASC
    `;
    const result = await pool.query(query);
    const piezasLimpias = result.rows.map(row => ({
      ...row,
      imagen_url: limpiarRuta(row.ruta_imagen_cruda),
      modelo_url: limpiarRuta(row.ruta_modelo_cruda),
      ruta_imagen_cruda: undefined,
      ruta_modelo_cruda: undefined
    }));
    return res.json(piezasLimpias);
  } catch (error) {
    console.error('Error obteniendo piezas:', error);
    return res.status(500).json({ error: 'Error de base de datos' });
  }
};

export const getPiezaById = async (req: Request, res: Response) => {
  try {
    const id = req.params['id'];
    const piezaResult = await pool.query("SELECT * FROM piezas WHERE id = $1 AND estado = 'PUBLICADO'", [id]);

    if (piezaResult.rows.length === 0) return res.status(404).json({ error: 'Pieza no encontrada' });

    const pieza = piezaResult.rows[0];
    const archivosResult = await pool.query('SELECT * FROM archivos_pieza WHERE pieza_id = $1', [id]);
    const archivos = archivosResult.rows;

    const archivosProcesados = archivos.map((a: any) => {
      const rutaLimpia = limpiarRuta(a.ruta_archivo);
      return {
        ...a,
        ruta_archivo: rutaLimpia,
        es_imagen: !!(a.tipo_archivo?.includes('image') || rutaLimpia?.match(/\.(jpg|jpeg|png|webp)$/i)),
        es_modelo: !!rutaLimpia?.match(/\.(glb|gltf)$/i)
      };
    });

    const archivoImagen = archivosProcesados.find(a => a.es_imagen);
    const archivoModelo = archivosProcesados.find(a => a.es_modelo);

    // Obtener ID anterior y siguiente para navegación
    const prevResult = await pool.query("SELECT id FROM piezas WHERE id < $1 AND estado = 'PUBLICADO' ORDER BY id DESC LIMIT 1", [id]);
    const nextResult = await pool.query("SELECT id FROM piezas WHERE id > $1 AND estado = 'PUBLICADO' ORDER BY id ASC LIMIT 1", [id]);

    const prevId = prevResult.rows.length ? prevResult.rows[0].id : null;
    const nextId = nextResult.rows.length ? nextResult.rows[0].id : null;

    const respuestaFinal = {
      ...pieza,
      imagen_url: archivoImagen?.ruta_archivo || null,
      modelo_url: archivoModelo?.ruta_archivo || null,
      archivos: archivosProcesados,
      detalles_tecnicos: null,
      anterior_id: prevId,
      siguiente_id: nextId
    };
    return res.json(respuestaFinal);
  } catch (error) {
    console.error('Error buscando pieza:', error);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

export const getCategorias = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY id ASC');

    // Asignamos los mismos colores que en el Home para consistencia visual
    const colores = ['#fb923c', '#f472b6', '#818cf8', '#fbbf24', '#34d399'];

    const categoriasConEstilo = result.rows.map((cat, index) => ({
      id: cat.id,
      label: cat.nombre, // Normalizamos a 'label' para el frontend
      color: colores[index % colores.length]
    }));

    return res.json(categoriasConEstilo);
  } catch (error) {
    return res.status(500).json({ error: 'Error obteniendo categorías' });
  }
};

export const getHomeData = async (req: Request, res: Response) => {
  try {
    const query = `
      SELECT c.id, c.nombre as label, c.descripcion,
        (SELECT ruta_archivo FROM archivos_pieza ap JOIN piezas p ON p.id = ap.pieza_id WHERE p.categoria_id = c.id AND p.estado = 'PUBLICADO' AND (ap.ruta_archivo ILIKE '%.glb' OR ap.ruta_archivo ILIKE '%.gltf') ORDER BY RANDOM() LIMIT 1) as modelo_raw,
        (SELECT ruta_archivo FROM archivos_pieza ap JOIN piezas p ON p.id = ap.pieza_id WHERE p.categoria_id = c.id AND p.estado = 'PUBLICADO' AND (ap.tipo_archivo ILIKE 'image/%' OR ap.ruta_archivo ILIKE '%.jpg' OR ap.ruta_archivo ILIKE '%.png') ORDER BY RANDOM() LIMIT 1) as imagen_raw
      FROM categorias c ORDER BY c.id ASC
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
};

// SUMAR +1 VISTA
export const registrarVista = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.query('UPDATE piezas SET vistas = vistas + 1 WHERE id = $1', [id]);
    await pool.query('INSERT INTO visitas_log (pieza_id) VALUES ($1)', [id]); // Guardar en historial
    return res.json({ message: '+1 vista registrada' });
  } catch (error) {
    console.error('Error registrando vista:', error);
    return res.status(500).json({ error: 'Error registrando vista' });
  }
};

// SUMAR +1 DESCARGA
export const registrarDescarga = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.query('UPDATE piezas SET descargas = descargas + 1 WHERE id = $1', [id]);
    await pool.query('INSERT INTO descargas_log (pieza_id) VALUES ($1)', [id]); // Guardar en historial
    return res.json({ message: '+1 descarga registrada' });
  } catch (error) {
    console.error('Error registrando descarga:', error);
    return res.status(500).json({ error: 'Error registrando descarga' });
  }
};