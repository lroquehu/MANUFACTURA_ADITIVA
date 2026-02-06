import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'pieza/:id',             // 1. Para las rutas de detalle (dinámicas)
    renderMode: RenderMode.Server, // Usamos SSR: Se genera en vivo cuando alguien entra
  },
  {
    path: '**',                    // 2. Para todo lo demás (Inicio, Publicaciones, etc.)
    renderMode: RenderMode.Prerender, // Seguimos generando HTML estático (más rápido)
  }
];