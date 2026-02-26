import express from 'express';
import apiRoutes from './routes/api.routes';
import adminRoutes from './routes/admin.routes';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();

// Middleware JSON (si lo necesitas a futuro)
app.use(express.json());

// 2. CONFIGURACIÓN DEL PROXY (¡IMPORTANTE!) SOLO FUNCIONA EN LOCALHOST
// Esto intercepta cualquier petición a /uploads/... y la manda al VPS
/* app.use('/uploads', createProxyMiddleware({
  target: 'https://sv-nxl3qqrnhdueldczgte4.cloud.elastika.pe', // Tu VPS
  changeOrigin: true, // Esto engaña al VPS para que crea que la petición viene de él mismo
  secure: false, // Acepta el SSL aunque sea auto-firmado (por si acaso)
  logger: console, // Para que veas en la consola cuando se redirige algo
  pathRewrite: {
    '^/': '/uploads/' // Volvemos a pegar "/uploads/" al principio de la ruta
  }
})); */

// Rutas API
app.use('/api/public', apiRoutes);
app.use('/api/admin', adminRoutes);

export default app;