import { Request, Response } from 'express';
import { pool } from '../config/database';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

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

export const convertPieza = async (req: Request, res: Response) => {
  const { id, format } = req.params;
  const formatStr = format as string;
  
  // 1. Bloquear STEP explícitamente (Assimp no soporta Mesh -> CAD)
  if (formatStr === 'step') {
    res.status(400).json({ error: 'La conversión a STEP (CAD) no es posible desde un modelo de malla (GLB) automáticamente.' });
    return;
  }

  // Validación de seguridad para evitar inyección de comandos
  if (!['3mf', 'fbx'].includes(formatStr)) {
    res.status(400).json({ error: 'Formato no soportado para conversión servidor' });
    return;
  }

  try {
    // 1. Buscar la ruta física del archivo GLB en la BD
    const result = await pool.query("SELECT ruta_archivo FROM archivos_pieza WHERE pieza_id = $1 AND (ruta_archivo ILIKE '%.glb' OR ruta_archivo ILIKE '%.gltf') LIMIT 1", [id]);
    
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Modelo original no encontrado' });
      return;
    }

    // 2. Construir rutas de sistema de archivos
    let dbPath = result.rows[0].ruta_archivo;
    // LIMPIEZA CRÍTICA: Eliminar comillas si se guardaron por error en la BD
    dbPath = dbPath.replace(/['"]/g, '').trim();
    // Normalizar slashes (Windows -> Linux)
    dbPath = dbPath.replace(/\\/g, '/');

    // Si la ruta contiene 'uploads/', usamos solo la parte relativa para evitar rutas absolutas de Windows/Dev
    const uploadIndex = dbPath.indexOf('uploads/');
    if (uploadIndex !== -1) {
      dbPath = dbPath.substring(uploadIndex);
    } else if (dbPath.startsWith('/')) {
      dbPath = dbPath.substring(1);
    }

    // LÓGICA DE RESOLUCIÓN DE RUTAS (LOCAL vs VPS)
    // 1. Intentar resolver respecto al directorio de trabajo actual (Local)
    let inputPath = path.resolve(process.cwd(), dbPath); 
    
    // 1.1. FIX LOCAL: Si estamos corriendo desde 'frontend', buscar en el padre '../uploads'
    // Esto es necesario porque en local el CWD es 'frontend', pero uploads está fuera.
    if (!fs.existsSync(inputPath)) {
       const localParentPath = path.resolve(process.cwd(), '..', dbPath);
       if (fs.existsSync(localParentPath)) {
         inputPath = localParentPath;
       }
    }

    // 2. Si no existe, intentar con la ruta absoluta del VPS proporcionada (/var/www/mafoe/uploads/models)
    if (!fs.existsSync(inputPath)) {
        // Intento 2: Ruta compuesta (Base VPS + Ruta DB)
        let vpsPath = path.join('/var/www/mafoe', dbPath);
        if (fs.existsSync(vpsPath)) {
            inputPath = vpsPath;
        } else {
            // Intento 3: Búsqueda directa por nombre de archivo en la carpeta de modelos (INFALIBLE)
            // Esto soluciona casos donde la DB tiene rutas antiguas o diferentes a la estructura actual
            const filename = path.basename(dbPath);
            const directPath = path.join('/var/www/mafoe/uploads/models', filename);
            if (fs.existsSync(directPath)) {
                inputPath = directPath;
            }
        }
    }

    if (!fs.existsSync(inputPath)) {
      const filename = path.basename(dbPath);
      
      // DIAGNÓSTICO: Listar contenido real de la carpeta para ver por qué falla
      const debugDir = '/var/www/mafoe/uploads/models';
      let dirContent = 'No se pudo leer el directorio (¿Permisos?)';
      try {
        if (fs.existsSync(debugDir)) {
            dirContent = fs.readdirSync(debugDir).join(', ');
        }
      } catch (e: any) { dirContent = e.message; }

      console.error(`[Error Conversión] Archivo NO encontrado.\nBuscado en: ${inputPath}\nIntento Local (..): ${path.resolve(process.cwd(), '..', dbPath)}\nContenido real de ${debugDir}: [${dirContent}]`);
      res.status(404).json({ error: 'Archivo físico no encontrado en el servidor' });
      return;
    }

    const outputFilename = `temp_${id}_${Date.now()}.${formatStr}`;
    const outputPath = path.join(os.tmpdir(), outputFilename); // Guardar en carpeta temporal del sistema (evita errores de permisos)
    
    // CAMBIO: Usamos .glb de nuevo, pero procesado con @gltf-transform
    // Esta herramienta es más potente para "sanitizar" archivos y hacerlos compatibles con Assimp
    const cleanGlbPath = path.join(os.tmpdir(), `clean_${id}_${Date.now()}.glb`);

    // 3. Ejecutar conversión en dos pasos:
    // Paso A: @gltf-transform 'cp' lee el archivo, descomprime Draco y expande los accessors (repara el error 'Invalid accessor')
    // Paso B: assimp convierte el archivo limpio
    const command = `npx @gltf-transform/cli cp "${inputPath}" "${cleanGlbPath}" && assimp export "${cleanGlbPath}" "${outputPath}"`;

    exec(command, (error, stdout, stderr) => {
      // Limpieza del archivo intermedio (el limpio)
      if (fs.existsSync(cleanGlbPath)) fs.unlinkSync(cleanGlbPath);

      if (error) {
        const errorMsg = stderr || stdout || error.message;
        console.error(`Error Conversión: ${errorMsg}`);

        // Detectar error específico de CPU antigua (Sharp)
        if (errorMsg.includes('Unsupported CPU') || errorMsg.includes('sharp')) {
            res.status(500).json({ error: 'Error de compatibilidad en VPS: Tu CPU requiere una versión anterior de Sharp. Ejecuta "npm install sharp@0.32.6" en el servidor.' });
            return;
        }

        res.status(500).json({ error: `Error del motor de conversión: ${errorMsg}` });
        return;
      }

      if (!fs.existsSync(outputPath)) {
        res.status(500).json({ error: 'El motor de conversión finalizó pero no generó el archivo de salida (posible incompatibilidad de formato).' });
        return;
      }

      // 4. Enviar archivo y borrar el temporal
      res.download(outputPath, outputFilename, (err) => {
        if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath); // Limpieza
      });
    });

  } catch (error) {
    console.error('Error interno conversión:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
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