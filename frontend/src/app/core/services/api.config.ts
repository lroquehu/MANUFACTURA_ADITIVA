// Detectamos si estamos en el navegador
const isBrowser = typeof window !== 'undefined';

// Si estamos en el navegador Y el host es 'localhost', asumimos desarrollo local
const isLocal = isBrowser && window.location.hostname === 'localhost';

export const API_CONFIG = {
  // Si es local, forzamos el puerto 4000. Si es producción (VPS), usamos ruta relativa.
  baseUrl: isLocal ? 'http://localhost:4000/api/public' : '/api/public',
  adminUrl: isLocal ? 'http://localhost:4000/api/admin' : '/api/admin'
};