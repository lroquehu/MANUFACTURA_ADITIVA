import 'dotenv/config';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join, resolve } from 'node:path'; // Importamos resolve
import compression from 'compression'; // NUEVO: Importar compresión
import backendApp from './server/index';

const browserDistFolder = join(import.meta.dirname, '../browser');
// Subimos 4 niveles: server -> manufactura-aditiva -> dist -> frontend -> mafoe (RAÍZ)
const uploadsFolder = resolve(import.meta.dirname, '../../../../uploads'); 

const app = express();
const angularApp = new AngularNodeAppEngine();

// NUEVO: Activar compresión GZIP (Vital para modelos 3D)
app.use(compression());

// 1. Montar tu Backend API
app.use(backendApp);

// 2. NUEVO: Servir carpeta de UPLOADS explícitamente
// Esto evita que Angular intente procesar los GLB/JPG
app.use('/uploads', express.static(uploadsFolder, {
  maxAge: '1y', // Cachear por 1 año
  index: false
}));

// 3. Servir archivos estáticos de Angular (Frontend)
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

// 4. Manejar Angular (SSR) para el resto de rutas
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
    console.log(`Serving uploads from: ${uploadsFolder}`); // Log para verificar ruta en VPS
  });
}

export const reqHandler = createNodeRequestHandler(app);