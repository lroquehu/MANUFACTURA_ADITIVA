import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getAdminPiezas, createPieza, updatePieza, deletePieza, login, generarHashAuxiliar, getDashboardStats, getAdminCategorias, createCategoria, updateCategoria, deleteCategoria } from '../controllers/admin.controller';

const router = Router();

// Configuración de almacenamiento inteligente
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = '../uploads/'; // Ruta base

    // LÓGICA DE DETECCIÓN:
    // 1. Si el tipo de archivo empieza por 'image/' -> carpeta img
    if (file.mimetype.startsWith('image/')) {
      uploadPath = path.join('../uploads/', 'img'); 
    } 
    // 2. Si es un modelo 3D (por extensión o mimetype) -> carpeta models
    else if (
      file.mimetype.includes('model') || 
      file.originalname.match(/\.(glb|gltf)$/i)
    ) {
      uploadPath = path.join('../uploads/', 'models');
    }

    // Asegurar que la carpeta exista (crearla si no existe)
    // NOTA: Si tu carpeta 'uploads' está fuera de frontend, esto creará una dentro.
    // Para desarrollo local, está bien que se cree dentro para evitar permisos.
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Limpiamos el nombre original de espacios y caracteres raros
    const cleanName = file.originalname.replace(/\s+/g, '-').toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + cleanName);
  }
});

const upload = multer({ storage: storage });

// Definición de Rutas
router.get('/piezas', getAdminPiezas);

// Ruta de Estadísticas (Dashboard)
router.get('/dashboard-stats', getDashboardStats);

// Aceptamos los campos 'imagen' y 'modelo'
router.post('/piezas', upload.fields([
  { name: 'imagen', maxCount: 1 },
  { name: 'modelo', maxCount: 1 }
]), createPieza);

// RUTAS NUEVAS: Editar Pieza (PUT)
router.put('/piezas/:id', upload.fields([
  { name: 'imagen', maxCount: 1 },
  { name: 'modelo', maxCount: 1 }
]), updatePieza);

router.delete('/piezas/:id', deletePieza);

// --- RUTAS DE CATEGORÍAS ---
router.get('/categorias', getAdminCategorias);
router.post('/categorias', createCategoria);
router.put('/categorias/:id', updateCategoria);
router.delete('/categorias/:id', deleteCategoria);

// 2. Autenticación
router.post('/login', login);
router.post('/generar-hash', generarHashAuxiliar); // Ruta temporal útil

export default router;