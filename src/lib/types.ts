export type Estado = 'Nuevo con etiqueta' | 'Como nuevo' | 'Muy bueno' | 'Con detalles';
export type Status = 'borrador' | 'publicada' | 'vendida';

/** Lo que la persona carga antes de pedirle la publicación a la IA. */
export type Entrada = {
  fotos: string[]; // uris locales
  fotoBase64?: string; // primera foto, solo para mandar a la IA (no se guarda)
  categoria: string;
  marca: string;
  talle: string;
  estado: Estado;
  color: string;
};

/** Lo que devuelve la IA. */
export type Borrador = {
  titulo: string;
  descripcion: string;
  precio: number;
  precioMin: number;
  precioMax: number;
  hashtags: string[];
};

export type Publicacion = Entrada &
  Borrador & {
    id: string;
    status: Status;
    creada: number;
    vendidaEn?: number;
  };

export type Plan = 'gratis' | 'pro';

export type AppState = {
  publicaciones: Publicacion[];
  plan: Plan;
  /** Cuántas publicaciones armó con IA en cada mes ("2027-01": 3). */
  uso: Record<string, number>;
  nombre: string;
  bienvenida: boolean; // ya vio la bienvenida
  meta: number; // meta de plata por mes
  favoritos: string[]; // ids de productos del mercado
  siguiendo: string[]; // ids de vendedores
  chatsExtra: Record<string, { de: 'yo' | 'otro'; texto: string; h: string; oferta?: number }[]>;
  leidos: string[]; // chats abiertos
  compras: { id: string; producto: string; total: number; fecha: number }[];
  busquedas: string[];
};
