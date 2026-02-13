import { Router } from 'express';
import { getPiezas, getPiezaById, getCategorias, getHomeData } from '../controllers/public.controller';

const router = Router();

// Prefijo base definido en server.ts será /api/public
router.get('/piezas', getPiezas);
router.get('/piezas/:id', getPiezaById);
router.get('/categorias', getCategorias);
router.get('/categorias/home', getHomeData);

export default router;