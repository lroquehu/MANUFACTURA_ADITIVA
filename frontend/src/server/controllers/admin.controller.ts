import { Request, Response } from 'express';
import { pool } from '../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';

const SECRET_KEY = process.env['JWT_SECRET'] || 'VITRINA_SECRET_KEY_TACNA';

// 1. OBTENER TODAS LAS PIEZAS (Versión Admin con más detalles)
export const getAdminPiezas = async (req: Request, res: Response) => {
  try {
    // Traemos el nombre de la categoría y la IMAGEN principal para el dashboard
    const query = `
      SELECT p.*, c.nombre as categoria_nombre,
      (SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = p.id AND (tipo_archivo ILIKE 'image/%' OR ruta_archivo ILIKE '%.jpg' OR ruta_archivo ILIKE '%.png') LIMIT 1) as imagen
      FROM piezas p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      ORDER BY p.creado_en DESC
    `;
    const result = await pool.query(query);
    
    // Procesar rutas de imagen para que el frontend las lea correctamente
    const piezas = result.rows.map((p: any) => {
      let img = p.imagen;
      if (img) {
        img = img.replace(/\\/g, '/'); // Normalizar slashes
        if (!img.startsWith('/')) img = '/' + img; // Asegurar ruta absoluta
      }
      return { ...p, imagen: img };
    });
    return res.json(piezas);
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
    const valuesPieza = [nombre, descripcion, categoria_id, estado || 'OCULTO'];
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
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };

  try {
    // 1. Actualizar datos de texto
    const query = `
      UPDATE piezas 
      SET nombre = $1, descripcion = $2, categoria_id = $3, estado = $4
      WHERE id = $5
      RETURNING *
    `;
    const result = await pool.query(query, [nombre, descripcion, categoria_id, estado, id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Pieza no encontrada' });
    
    // 2. Actualizar archivos si se enviaron nuevos (Lógica de Edición Completa)
    if (files) {
      // Si suben nueva IMAGEN, borramos la anterior de la BD e insertamos la nueva
      if (files['imagen']?.[0]) {
        const img = files['imagen'][0];
        const rutaLimpia = normalizarRuta(img.path);
        
        // 1. Borrar archivo físico anterior para liberar espacio
        const oldFile = await pool.query("SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = $1 AND (tipo_archivo ILIKE 'image/%' OR ruta_archivo ILIKE '%.jpg' OR ruta_archivo ILIKE '%.png')", [id]);
        if (oldFile.rows.length > 0) {
           try {
             const oldPath = path.resolve(oldFile.rows[0].ruta_archivo);
             if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
           } catch (e) { console.error('Error borrando imagen antigua', e); }
        }

        await pool.query("DELETE FROM archivos_pieza WHERE pieza_id = $1 AND (tipo_archivo ILIKE 'image/%' OR ruta_archivo ILIKE '%.jpg' OR ruta_archivo ILIKE '%.png')", [id]);
        await pool.query(
          `INSERT INTO archivos_pieza (pieza_id, ruta_archivo, tipo_archivo) VALUES ($1, $2, $3)`,
          [id, rutaLimpia, img.mimetype]
        );
      }

      // Si suben nuevo MODELO 3D
      if (files['modelo']?.[0]) {
        const model = files['modelo'][0];
        const rutaLimpia = normalizarRuta(model.path);

        // 1. Borrar archivo físico anterior para liberar espacio
        const oldFile = await pool.query("SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = $1 AND (ruta_archivo ILIKE '%.glb' OR ruta_archivo ILIKE '%.gltf')", [id]);
        if (oldFile.rows.length > 0) {
           try {
             const oldPath = path.resolve(oldFile.rows[0].ruta_archivo);
             if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
           } catch (e) { console.error('Error borrando modelo antiguo', e); }
        }

        await pool.query("DELETE FROM archivos_pieza WHERE pieza_id = $1 AND (ruta_archivo ILIKE '%.glb' OR ruta_archivo ILIKE '%.gltf')", [id]);
        await pool.query(
          `INSERT INTO archivos_pieza (pieza_id, ruta_archivo, tipo_archivo) VALUES ($1, $2, $3)`,
          [id, rutaLimpia, model.mimetype]
        );
      }
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando pieza:', error);
    return res.status(500).json({ error: 'Error al actualizar' });
  }
};

// 4. ELIMINAR PIEZA
export const deletePieza = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // 1. Obtener archivos asociados para borrarlos del disco
    const archivos = await pool.query('SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = $1', [id]);
    
    archivos.rows.forEach((archivo: any) => {
      try {
        if (archivo.ruta_archivo) {
          // Resolvemos la ruta absoluta y borramos
          const rutaFisica = path.resolve(archivo.ruta_archivo);
          if (fs.existsSync(rutaFisica)) {
            fs.unlinkSync(rutaFisica);
          }
        }
      } catch (e) {
        console.error('Error borrando archivo al eliminar pieza:', e);
      }
    });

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

// 5. LOGIN (Usando nombre_usuario y contrasena)
export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body; // Recibimos del frontend

  try {
    // 1. Buscar usuario por nombre_usuario
    const query = 'SELECT * FROM usuarios WHERE nombre_usuario = $1';
    const result = await pool.query(query, [username]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const user = result.rows[0];

    // 2. Verificar contraseña (comparar texto plano con el hash de la BD)
    const validPassword = await bcrypt.compare(password, user.contrasena);
    if (!validPassword) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    // 3. Generar Token (El "pase" VIP)
    const token = jwt.sign(
      { id: user.id, username: user.nombre_usuario, role: user.rol }, 
      SECRET_KEY, 
      { expiresIn: '8h' }
    );

    // 4. Responder con el token y datos básicos
    return res.json({ 
      token, 
      user: { 
        username: user.nombre_usuario, 
        role: user.rol 
      } 
    });

  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// 6. UTILIDAD: Generar Hash (Para que puedas actualizar tu BD manualmente)
export const generarHashAuxiliar = async (req: Request, res: Response) => {
  const { password } = req.body;
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  
  return res.json({ 
    password_original: password,
    hash_para_bd: hash,
    instruccion: "Copia el 'hash_para_bd' y pégalo en la columna 'contrasena' de tu tabla usuarios."
  });
};

// 7. ESTADÍSTICAS PARA EL DASHBOARD
export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    // 1. Totales Generales (Ejecutados en paralelo para máxima velocidad)
    const [
      totalPiezasReq,
      totalCategoriasReq,
      totalPublicadasReq,
      totalOcultasReq,
      totalArchivosReq,
      totalModelosReq,
      catUsadasReq,
      ultimaActReq,
      totalVistasReq,
      totalDescargasReq,
      topVistasReq,
      topDescargasReq,
      tendenciaReq,
      tendenciaDescargasReq,
      tendenciaMensualVistasReq,
      tendenciaMensualDescargasReq
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM piezas'),
      pool.query('SELECT COUNT(*) FROM categorias'),
      pool.query("SELECT COUNT(*) FROM piezas WHERE estado = 'PUBLICADO'"),
      pool.query("SELECT COUNT(*) FROM piezas WHERE estado = 'OCULTO'"),
      pool.query('SELECT COUNT(*) FROM archivos_pieza'),
      pool.query("SELECT COUNT(*) FROM archivos_pieza WHERE ruta_archivo ILIKE '%.glb' OR ruta_archivo ILIKE '%.gltf' OR ruta_archivo ILIKE '%.obj'"),
      pool.query('SELECT COUNT(DISTINCT categoria_id) FROM piezas WHERE categoria_id IS NOT NULL'),
      pool.query('SELECT MAX(creado_en) as ultima FROM piezas'),
      pool.query('SELECT COALESCE(SUM(vistas), 0) as total FROM piezas'),
      pool.query('SELECT COALESCE(SUM(descargas), 0) as total FROM piezas'),
      pool.query('SELECT id, nombre, vistas FROM piezas WHERE vistas > 0 ORDER BY vistas DESC LIMIT 5'),
      pool.query('SELECT id, nombre, descargas FROM piezas WHERE descargas > 0 ORDER BY descargas DESC LIMIT 5'),
      pool.query(`
        SELECT COALESCE(COUNT(v.id), 0) as cantidad
        FROM generate_series(current_date - interval '6 days', current_date, '1 day') AS d(fecha)
        LEFT JOIN visitas_log v ON DATE(v.fecha_vista) = DATE(d.fecha)
        GROUP BY d.fecha
        ORDER BY d.fecha ASC;
      `),
      pool.query(`
        SELECT COALESCE(COUNT(d_log.id), 0) as cantidad
        FROM generate_series(current_date - interval '6 days', current_date, '1 day') AS d(fecha)
        LEFT JOIN descargas_log d_log ON DATE(d_log.fecha_descarga) = DATE(d.fecha)
        GROUP BY d.fecha
        ORDER BY d.fecha ASC;
      `),
      pool.query(`
        SELECT TO_CHAR(d.fecha, 'YYYY-MM') as mes, COALESCE(COUNT(v.id), 0) as cantidad
        FROM generate_series(date_trunc('month', current_date) - interval '5 months', date_trunc('month', current_date), '1 month') AS d(fecha)
        LEFT JOIN visitas_log v ON date_trunc('month', v.fecha_vista) = d.fecha
        GROUP BY d.fecha
        ORDER BY d.fecha ASC;
      `),
      pool.query(`
        SELECT TO_CHAR(d.fecha, 'YYYY-MM') as mes, COALESCE(COUNT(d_log.id), 0) as cantidad
        FROM generate_series(date_trunc('month', current_date) - interval '5 months', date_trunc('month', current_date), '1 month') AS d(fecha)
        LEFT JOIN descargas_log d_log ON date_trunc('month', d_log.fecha_descarga) = d.fecha
        GROUP BY d.fecha
        ORDER BY d.fecha ASC;
      `)
    ]);

    const pCount = parseInt(totalPiezasReq.rows[0].count);
    const cCount = parseInt(totalCategoriasReq.rows[0].count);
    const pubCount = parseInt(totalPublicadasReq.rows[0].count);
    
    const tasaPublicacion = pCount === 0 ? 0 : Math.round((pubCount / pCount) * 100);
    const coberturaCategoria = cCount === 0 ? 0 : Math.round((parseInt(catUsadasReq.rows[0].count) / cCount) * 100);

    // 2. Datos para Gráfico: Piezas por Categoría
    const porCategoria = await pool.query(`
      SELECT c.nombre, COUNT(p.id) as cantidad
      FROM categorias c
      LEFT JOIN piezas p ON c.id = p.categoria_id
      GROUP BY c.id, c.nombre
    `);

    res.json({
      totales: {
        piezas: pCount,
        categorias: cCount,
        publicadas: pubCount,
        ocultas: parseInt(totalOcultasReq.rows[0].count),
        archivos: parseInt(totalArchivosReq.rows[0].count),
        modelos3d: parseInt(totalModelosReq.rows[0].count),
        tasaPublicacion: tasaPublicacion,
        coberturaCategoria: coberturaCategoria,
        ultimaActualizacion: ultimaActReq.rows[0].ultima,
        vistasTotales: parseInt(totalVistasReq.rows[0].total),
        descargasTotales: parseInt(totalDescargasReq.rows[0].total)
      },
      distribucion: porCategoria.rows,
      topVistas: topVistasReq.rows,
      topDescargas: topDescargasReq.rows,
      tendenciaVisitas: tendenciaReq.rows.map((r: any) => parseInt(r.cantidad)),
      tendenciaDescargas: tendenciaDescargasReq.rows.map((r: any) => parseInt(r.cantidad)),
      tendenciaMensualVisitas: tendenciaMensualVistasReq.rows.map((r: any) => ({ mes: r.mes, cantidad: parseInt(r.cantidad) })),
      tendenciaMensualDescargas: tendenciaMensualDescargasReq.rows.map((r: any) => ({ mes: r.mes, cantidad: parseInt(r.cantidad) }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
};

// 8. CRUD CATEGORÍAS
export const getAdminCategorias = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY id ASC');
    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ error: 'Error al obtener categorías' });
  }
};

export const createCategoria = async (req: Request, res: Response) => {
  const { nombre, descripcion } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *',
      [nombre, descripcion]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Error al crear categoría' });
  }
};

export const updateCategoria = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;
  try {
    const result = await pool.query(
      'UPDATE categorias SET nombre = $1, descripcion = $2 WHERE id = $3 RETURNING *',
      [nombre, descripcion, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
    return res.json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: 'Error al actualizar categoría' });
  }
};

export const deleteCategoria = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // Nota: Si hay FK constraints, esto fallará si hay piezas asociadas
    const result = await pool.query('DELETE FROM categorias WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Categoría no encontrada' });
    return res.json({ message: 'Categoría eliminada' });
  } catch (error) {
    return res.status(500).json({ error: 'Error al eliminar categoría (puede tener piezas asociadas)' });
  }
};