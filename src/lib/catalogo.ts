import type { IconName } from '../components/ui';
import { Estado } from './types';

/** Tipos de prenda/objeto. `base` = precio medio en pesos de algo usado, en buen estado, sin marca conocida. */
export const CATEGORIAS: { label: string; singular: string; icon: IconName; base: number; calzado?: boolean }[] = [
  { label: 'Remera', singular: 'Remera', icon: 'shirt-outline', base: 12000 },
  { label: 'Buzo / Campera', singular: 'Buzo', icon: 'snow-outline', base: 30000 },
  { label: 'Jean / Pantalón', singular: 'Pantalón', icon: 'git-merge-outline', base: 22000 },
  { label: 'Vestido / Pollera', singular: 'Vestido', icon: 'flower-outline', base: 20000 },
  { label: 'Zapatillas', singular: 'Zapatillas', icon: 'footsteps-outline', base: 40000, calzado: true },
  { label: 'Cartera / Mochila', singular: 'Cartera', icon: 'bag-handle-outline', base: 25000 },
  { label: 'Accesorio', singular: 'Accesorio', icon: 'glasses-outline', base: 9000 },
  { label: 'Otra cosa', singular: 'Artículo', icon: 'pricetag-outline', base: 15000 },
];

export const ESTADOS: { label: Estado; icon: IconName; factor: number; frase: string }[] = [
  { label: 'Nuevo con etiqueta', icon: 'pricetags-outline', factor: 1.6, frase: 'nuevo, con etiqueta, nunca usado' },
  { label: 'Como nuevo', icon: 'sparkles-outline', factor: 1.2, frase: 'como nuevo, usado muy pocas veces' },
  { label: 'Muy bueno', icon: 'thumbs-up-outline', factor: 1, frase: 'en muy buen estado, con uso normal' },
  { label: 'Con detalles', icon: 'bandage-outline', factor: 0.6, frase: 'con algún detalle de uso (ver fotos)' },
];

export const TALLES_ROPA = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Único'];
export const TALLES_CALZADO = ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
export const COLORES: { label: string; hex: string }[] = [
  { label: 'Negro', hex: '#151515' },
  { label: 'Blanco', hex: '#FFFFFF' },
  { label: 'Gris', hex: '#9A9AA0' },
  { label: 'Azul', hex: '#2747C9' },
  { label: 'Celeste', hex: '#8EC9F2' },
  { label: 'Rojo', hex: '#E0302B' },
  { label: 'Verde', hex: '#2E8B57' },
  { label: 'Beige', hex: '#D9C3A0' },
  { label: 'Marrón', hex: '#7A4E2D' },
  { label: 'Rosa', hex: '#F59AC4' },
  { label: 'Amarillo', hex: '#F6CF2B' },
  { label: 'Multicolor', hex: 'multi' },
];

/** Ideas para la pantalla de inicio. Datos de ejemplo, no de mercado. */
export const IDEAS: { cat: string; titulo: string; dias: number; desde: number; bg: string }[] = [
  { cat: 'Zapatillas', titulo: 'Zapatillas de marca', dias: 4, desde: 45000, bg: '#FFE94D' },
  { cat: 'Buzo / Campera', titulo: 'Camperas de invierno', dias: 6, desde: 30000, bg: '#FFE3DA' },
  { cat: 'Jean / Pantalón', titulo: 'Jeans Levi\'s', dias: 5, desde: 35000, bg: '#E4E6FF' },
  { cat: 'Cartera / Mochila', titulo: 'Carteras y mochilas', dias: 7, desde: 20000, bg: '#FFE6F5' },
];

/** Días estimados para vender según dónde cae el precio dentro del rango (0 = barato, 1 = caro). */
export function diasParaVender(pos: number) {
  return Math.max(1, Math.round(2 + pos * 12));
}

const PREMIUM = ['nike', 'adidas', 'the north face', "levi's", 'levis', 'vans', 'converse', 'new balance', 'puma', 'tommy hilfiger', 'lacoste', 'rapsodia', 'kosiuko', 'wanama', 'prüne', 'prune', 'jazmín chebar', 'jazmin chebar', 'ver', 'complot', 'akiabara', 'mishka', 'paula cahen d\'anvers', 'calvin klein', 'ralph lauren', 'columbia'];
const MEDIAS = ['zara', 'h&m', 'mango', 'bershka', 'pull&bear', 'stradivarius', 'uniqlo', 'topper', 'reebok', 'fila', 'kappa', 'gap', 'forever 21'];
const BAJAS = ['shein', 'temu', 'sin marca', 'genérica', 'generica'];

export const MARCAS_RAPIDAS = ['Nike', 'Adidas', 'Zara', 'H&M', "Levi's", 'Vans', 'Topper', 'Shein', 'Sin marca'];

export function factorMarca(marca: string) {
  const m = marca.trim().toLowerCase();
  if (!m) return 1;
  if (PREMIUM.includes(m)) return 1.8;
  if (MEDIAS.includes(m)) return 1.3;
  if (BAJAS.includes(m)) return 0.6;
  return 1.1; // otra marca conocida por quien vende
}

export const categoria = (label: string) => CATEGORIAS.find((c) => c.label === label) ?? CATEGORIAS[CATEGORIAS.length - 1];
export const estado = (label: string) => ESTADOS.find((e) => e.label === label) ?? ESTADOS[2];

export const redondear = (n: number) => Math.max(500, Math.round(n / 500) * 500);
export const pesos = (n: number) => '$ ' + Math.round(n).toLocaleString('es-AR');
