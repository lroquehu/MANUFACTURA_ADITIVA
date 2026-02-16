import 'dotenv/config';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join, resolve } from 'node:path';
import compression from 'compression'; 
import backendApp from './server/index';

const browserDistFolder = join(import.meta.dirname, '../browser');
// Ruta a la carpeta uploads (ajustada para salir de dist/frontend/server/...)
const uploadsFolder = resolve(import.meta.dirname, '../../../../uploads'); 

const app = express();
const angularApp = new AngularNodeAppEngine();

// --- CORRECCIÓN 1: OPTIMIZACIÓN GZIP ---
// Configuramos compression para que IGNORE los archivos pesados (3D e imágenes).
// Esto reduce drásticamente el uso de CPU y acelera la descarga.
app.use(compression({
  filter: (req, res) => {
    // Si la URL termina en alguna de estas extensiones, NO comprimir
    if (/\.(glb|gltf|bin|jpg|jpeg|png|webp|mp4)$/i.test(req.path)) {
      return false; 
    }
    // Para todo lo demás (HTML, CSS, JS, JSON), sí comprimir
    return compression.filter(req, res);
  }
}));

// 1. Montar tu Backend API (antes de los estáticos)
app.use(backendApp);

// --- CORRECCIÓN 2: SERVIR UPLOADS BLINDADO ---
// 'fallthrough: false' es la clave: si el archivo no está, da error aquí mismo.
// 'immutable: true' ayuda a que el navegador lo guarde en caché y no lo pida de nuevo.
app.use('/uploads', express.static(uploadsFolder, {
  maxAge: '1y',     
  immutable: true,  
  index: false,
  fallthrough: false // IMPORTANTE: Si no encuentra el archivo, lanza error inmediatamente
}), (err: any, req: any, res: any, next: any) => {
  // Middleware de error específico para esta ruta
  if (err.status === 404 || err.code === 'ENOENT') {
    // Respondemos 404 plano y rápido. Angular NO se entera.
    return res.status(404).send('Archivo no encontrado');
  }
  next(err);
});

// 3. Servir archivos estáticos de Angular (Frontend)
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

// 4. Manejar Angular (SSR) para el resto de rutas
// Solo llega aquí si NO es api, NO es upload y NO es archivo estático del frontend
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
    console.log(`Serving uploads from: ${uploadsFolder}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);