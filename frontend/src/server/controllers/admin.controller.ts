import { Request, Response } from 'express';
import { pool } from '../config/database';

// 1. OBTENER TODAS LAS PIEZAS (Versión Admin con más detalles)
export const getAdminPiezas = async (req: Request, res: Response) => {
  try {
    // Traemos también el nombre de la categoría para mostrarlo en la tabla
    const query = `
      SELECT p.*, c.nombre as categoria_nombre 
      FROM piezas p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      ORDER BY p.creado_en DESC
    `;
    const result = await pool.query(query);
    return res.json(result.rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al obtener piezas' });
  }
};

// Helper para normalizar rutas (Windows usa \ y web usa /)
const normalizarRuta = (path: string) => {
  return path.replace(/\\/g, '/'); // Cambia todas las barras invertidas por normales
};

// 2. CREAR NUEVA PIEZA (Con archivos)
export const createPieza = async (req: Request, res: Response) => {
  const { nombre, descripcion, categoria_id, estado } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  try {
    // 1. Insertar la Pieza
    const queryPieza = `
      INSERT INTO piezas (nombre, descripcion, categoria_id, estado, creado_en)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING *
    `;
    const valuesPieza = [nombre, descripcion, categoria_id, estado || 'Borrador'];
    const resultPieza = await pool.query(queryPieza, valuesPieza);
    const nuevaPieza = resultPieza.rows[0];

    // 2. Insertar Archivos
    if (files) {
      const archivosQueries = [];

      // Procesar Imagen
      if (files['imagen']?.[0]) {
        const img = files['imagen'][0];
        // IMPORTANTE: Usamos img.path que ya incluye 'uploads/img/...'
        const rutaLimpia = normalizarRuta(img.path); 
        
        archivosQueries.push(pool.query(
          `INSERT INTO archivos_pieza (pieza_id, ruta_archivo, tipo_archivo) VALUES ($1, $2, $3)`,
          [nuevaPieza.id, rutaLimpia, img.mimetype]
        ));
      }

      // Procesar Modelo 3D
      if (files['modelo']?.[0]) {
        const model = files['modelo'][0];
        // IMPORTANTE: Usamos model.path que ya incluye 'uploads/models/...'
        const rutaLimpia = normalizarRuta(model.path);

        archivosQueries.push(pool.query(
          `INSERT INTO archivos_pieza (pieza_id, ruta_archivo, tipo_archivo) VALUES ($1, $2, $3)`,
          [nuevaPieza.id, rutaLimpia, model.mimetype]
        ));
      }

      await Promise.all(archivosQueries);
    }

    return res.status(201).json({ message: 'Pieza creada', pieza: nuevaPieza });
  } catch (error) {
    console.error('Error creando pieza:', error);
    return res.status(500).json({ error: 'Error al crear la pieza' });
  }
};

// 3. ACTUALIZAR PIEZA
export const updatePieza = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nombre, descripcion, categoria_id, estado } = req.body;
  try {
    const query = `
      UPDATE piezas 
      SET nombre = $1, descripcion = $2, categoria_id = $3, estado = $4
      WHERE id = $5
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion, categoria_id, estado, id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Pieza no encontrada' });
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Error al actualizar' });
  }
};

// 4. ELIMINAR PIEZA
export const deletePieza = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // Opcional: Borrar archivos relacionados primero si no tienes ON DELETE CASCADE
    await pool.query('DELETE FROM archivos_pieza WHERE pieza_id = $1', [id]);
    const result = await pool.query('DELETE FROM piezas WHERE id = $1', [id]);
    
    if (result.rowCount === 0) return res.status(404).json({ error: 'Pieza no encontrada' });
    return res.json({ message: 'Pieza eliminada correctamente' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al eliminar' });
  }
};