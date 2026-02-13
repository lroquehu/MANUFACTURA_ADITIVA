export interface Category {
  id: number;
  label: string;
  title?: string;
  description?: string;
  image?: string;
  model?: string;
  accentColor?: string;
}

export interface Piece {
  id: number;
  categoria_id: number;
  nombre: string;
  descripcion: string;
  imagen_url?: string;
  modelo_url?: string;
  creado_en?: string;
  detalles_tecnicos?: any;
}