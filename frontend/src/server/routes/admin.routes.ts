import { Router } from 'express';
import { getAdminPiezas, createPieza, updatePieza, deletePieza } from '../controllers/admin.controller';

const router = Router();

router.get('/piezas', getAdminPiezas);
router.post('/piezas', createPieza);
router.put('/piezas/:id', updatePieza);
router.delete('/piezas/:id', deletePieza);

export default router;