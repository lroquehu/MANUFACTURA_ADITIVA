import express from 'express';
import apiRoutes from './routes/api.routes';

const app = express();

// Middleware JSON (si lo necesitas a futuro)
app.use(express.json());

// Rutas API
app.use('/api/public', apiRoutes);

export default app;