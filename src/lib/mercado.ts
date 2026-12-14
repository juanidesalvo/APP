/*
 * Datos de ejemplo del mercado: prendas, vendedores y chats.
 * Las fotos son del "Clothing dataset" de Alexey Grigorev (uso libre, incluso comercial).
 * Cuando esté Supabase, todo esto viene de la base de datos.
 */
import { ImageSourcePropType } from 'react-native';
import { IconName } from '../components/ui';
import { colors } from './theme';

export type CatId = 'remeras' | 'buzos' | 'camperas' | 'pantalones' | 'vestidos' | 'calzado' | 'polleras' | 'camisas' | 'sweaters' | 'sacos' | 'shorts' | 'accesorios';
export type EstadoPrenda = 'Nuevo con etiqueta' | 'Como nuevo' | 'Muy bueno' | 'Con detalles';

export type Producto = {
  id: string;
  cat: CatId;
  titulo: string;
  marca: string;
  talle: string;
  estado: EstadoPrenda;
  precio: number;
  antes?: number;
  vendedor: string;
  likes: number;
  horas: number; // hace cuántas horas se publicó
  envioGratis: boolean;
  foto: ImageSourcePropType;
};

export type Vendedor = { id: string; nombre: string; barrio: string; rating: number; resenas: number; ventas: number; responde: string; color: string; seguidores: number };

export const CATS: { id: CatId; label: string; icon: IconName; bg: string }[] = [
  { id: 'remeras', label: 'Remeras', icon: 'shirt-outline', bg: colors.cobaltoSoft },
  { id: 'buzos', label: 'Buzos', icon: 'snow-outline', bg: colors.tomateSoft },
  { id: 'camperas', label: 'Camperas', icon: 'cloudy-outline', bg: colors.limonSoft },
  { id: 'calzado', label: 'Calzado', icon: 'footsteps-outline', bg: colors.okSoft },
  { id: 'vestidos', label: 'Vestidos', icon: 'flower-outline', bg: colors.rosaSoft },
  { id: 'pantalones', label: 'Pantalones', icon: 'git-branch-outline', bg: colors.solSoft },
  { id: 'sweaters', label: 'Sweaters', icon: 'grid-outline', bg: colors.cobaltoSoft },
  { id: 'camisas', label: 'Camisas', icon: 'business-outline', bg: colors.tomateSoft },
  { id: 'polleras', label: 'Polleras', icon: 'triangle-outline', bg: colors.rosaSoft },
  { id: 'sacos', label: 'Sacos', icon: 'briefcase-outline', bg: colors.limonSoft },
  { id: 'shorts', label: 'Shorts', icon: 'sunny-outline', bg: colors.solSoft },
  { id: 'accesorios', label: 'Accesorios', icon: 'glasses-outline', bg: colors.okSoft },
];
export const catLabel = (id: string) => CATS.find((c) => c.id === id)?.label ?? 'Otros';

export const VENDEDORES: Vendedor[] = [
  { id: 'v0', nombre: 'Mica Rodríguez', barrio: 'Palermo, CABA', rating: 4.9, resenas: 87, ventas: 124, responde: 'en menos de 1 h', color: colors.rosa, seguidores: 1320 },
  { id: 'v1', nombre: 'Tomi García', barrio: 'Rosario', rating: 4.7, resenas: 41, ventas: 58, responde: 'en 2 h', color: colors.cobalto, seguidores: 410 },
  { id: 'v2', nombre: 'Sofi López', barrio: 'Nueva Córdoba', rating: 5.0, resenas: 33, ventas: 39, responde: 'en menos de 1 h', color: colors.sol, seguidores: 870 },
  { id: 'v3', nombre: 'Juli Martínez', barrio: 'La Plata', rating: 4.8, resenas: 112, ventas: 203, responde: 'en 1 h', color: colors.ok, seguidores: 2210 },
  { id: 'v4', nombre: 'Agus Pereyra', barrio: 'Belgrano, CABA', rating: 4.6, resenas: 19, ventas: 22, responde: 'en 3 h', color: colors.tomate, seguidores: 150 },
  { id: 'v5', nombre: 'Cami Vega', barrio: 'Mendoza', rating: 4.9, resenas: 64, ventas: 91, responde: 'en 1 h', color: colors.cobaltoDark, seguidores: 990 },
  { id: 'v6', nombre: 'Fede Benítez', barrio: 'Mar del Plata', rating: 4.5, resenas: 12, ventas: 15, responde: 'en 5 h', color: colors.limonDark, seguidores: 88 },
  { id: 'v7', nombre: 'Lu Domínguez', barrio: 'Caballito, CABA', rating: 4.9, resenas: 150, ventas: 260, responde: 'en menos de 1 h', color: colors.tomateDark, seguidores: 3400 },
];
export const vendedor = (id: string) => VENDEDORES.find((v) => v.id === id) ?? VENDEDORES[0];

export const PRODUCTOS: Producto[] = [
  { id: 'p00', cat: 'camperas', titulo: 'Campera de jean clásica', marca: "Levi's", talle: 'M', estado: 'Muy bueno', precio: 38000, antes: 52000, vendedor: 'v0', likes: 4, horas: 1, envioGratis: true, foto: require('../../assets/catalogo/p00.jpg') },
  { id: 'p01', cat: 'sacos', titulo: 'Saco gris de lana', marca: 'Zara', talle: 'S', estado: 'Como nuevo', precio: 29000, antes: undefined, vendedor: 'v3', likes: 41, horas: 8, envioGratis: false, foto: require('../../assets/catalogo/p01.jpg') },
  { id: 'p02', cat: 'camperas', titulo: 'Campera de jean corta', marca: 'Wanama', talle: 'S', estado: 'Muy bueno', precio: 26000, antes: undefined, vendedor: 'v6', likes: 78, horas: 15, envioGratis: false, foto: require('../../assets/catalogo/p02.jpg') },
  { id: 'p03', cat: 'sacos', titulo: 'Blazer verde esmeralda', marca: 'Mango', talle: 'M', estado: 'Nuevo con etiqueta', precio: 45000, antes: 69000, vendedor: 'v1', likes: 25, horas: 22, envioGratis: true, foto: require('../../assets/catalogo/p03.jpg') },
  { id: 'p04', cat: 'sacos', titulo: 'Blazer negro entallado', marca: 'Zara', talle: 'M', estado: 'Nuevo con etiqueta', precio: 42000, antes: undefined, vendedor: 'v4', likes: 62, horas: 29, envioGratis: false, foto: require('../../assets/catalogo/p04.jpg') },
  { id: 'p05', cat: 'sacos', titulo: 'Saco tweed con coderas', marca: 'Vintage', talle: 'L', estado: 'Muy bueno', precio: 33000, antes: undefined, vendedor: 'v7', likes: 9, horas: 36, envioGratis: false, foto: require('../../assets/catalogo/p05.jpg') },
  { id: 'p06', cat: 'vestidos', titulo: 'Vestido estampado rojo', marca: 'Rapsodia', talle: 'S', estado: 'Como nuevo', precio: 31000, antes: undefined, vendedor: 'v2', likes: 46, horas: 43, envioGratis: true, foto: require('../../assets/catalogo/p06.jpg') },
  { id: 'p07', cat: 'vestidos', titulo: 'Vestido floral corto', marca: 'Ayres', talle: 'XS', estado: 'Muy bueno', precio: 24000, antes: undefined, vendedor: 'v5', likes: 83, horas: 50, envioGratis: false, foto: require('../../assets/catalogo/p07.jpg') },
  { id: 'p08', cat: 'vestidos', titulo: 'Vestido negro de noche', marca: 'Akiabara', talle: 'S', estado: 'Como nuevo', precio: 36000, antes: 48000, vendedor: 'v0', likes: 30, horas: 57, envioGratis: false, foto: require('../../assets/catalogo/p08.jpg') },
  { id: 'p09', cat: 'vestidos', titulo: 'Vestido camisero coral', marca: 'H&M', talle: 'M', estado: 'Muy bueno', precio: 19000, antes: undefined, vendedor: 'v3', likes: 67, horas: 64, envioGratis: true, foto: require('../../assets/catalogo/p09.jpg') },
  { id: 'p10', cat: 'accesorios', titulo: 'Gorra Los Angeles bordada', marca: 'New Era', talle: 'Único', estado: 'Como nuevo', precio: 18000, antes: undefined, vendedor: 'v6', likes: 14, horas: 71, envioGratis: false, foto: require('../../assets/catalogo/p10.jpg') },
  { id: 'p11', cat: 'accesorios', titulo: 'Gorro de lana tejido', marca: 'Sin marca', talle: 'Único', estado: 'Muy bueno', precio: 7000, antes: undefined, vendedor: 'v1', likes: 51, horas: 78, envioGratis: false, foto: require('../../assets/catalogo/p11.jpg') },
  { id: 'p12', cat: 'accesorios', titulo: 'Gorro rosa con pompones', marca: 'Sin marca', talle: 'Único', estado: 'Como nuevo', precio: 9000, antes: undefined, vendedor: 'v4', likes: 88, horas: 85, envioGratis: true, foto: require('../../assets/catalogo/p12.jpg') },
  { id: 'p13', cat: 'buzos', titulo: 'Buzo corto fucsia', marca: 'Nike', talle: 'S', estado: 'Muy bueno', precio: 27000, antes: undefined, vendedor: 'v7', likes: 35, horas: 92, envioGratis: false, foto: require('../../assets/catalogo/p13.jpg') },
  { id: 'p14', cat: 'buzos', titulo: 'Buzo azul universitario', marca: 'Champion', talle: 'L', estado: 'Muy bueno', precio: 25000, antes: undefined, vendedor: 'v2', likes: 72, horas: 3, envioGratis: false, foto: require('../../assets/catalogo/p14.jpg') },
  { id: 'p15', cat: 'buzos', titulo: 'Buzo con capucha azul', marca: 'Adidas', talle: 'M', estado: 'Con detalles', precio: 16000, antes: undefined, vendedor: 'v5', likes: 19, horas: 10, envioGratis: true, foto: require('../../assets/catalogo/p15.jpg') },
  { id: 'p16', cat: 'buzos', titulo: 'Buzo rosa oversize', marca: 'Kosiuko', talle: 'M', estado: 'Como nuevo', precio: 23000, antes: undefined, vendedor: 'v0', likes: 56, horas: 17, envioGratis: false, foto: require('../../assets/catalogo/p16.jpg') },
  { id: 'p17', cat: 'buzos', titulo: 'Campera de algodón con cierre', marca: 'Puma', talle: 'L', estado: 'Muy bueno', precio: 22000, antes: undefined, vendedor: 'v3', likes: 93, horas: 24, envioGratis: false, foto: require('../../assets/catalogo/p17.jpg') },
  { id: 'p18', cat: 'sweaters', titulo: 'Sweater tejido con rombos', marca: 'Tommy Hilfiger', talle: 'M', estado: 'Muy bueno', precio: 34000, antes: undefined, vendedor: 'v6', likes: 40, horas: 31, envioGratis: true, foto: require('../../assets/catalogo/p18.jpg') },
  { id: 'p19', cat: 'sweaters', titulo: 'Sweater a rayas gris', marca: 'Uniqlo', talle: 'L', estado: 'Como nuevo', precio: 21000, antes: undefined, vendedor: 'v1', likes: 77, horas: 38, envioGratis: false, foto: require('../../assets/catalogo/p19.jpg') },
  { id: 'p20', cat: 'sweaters', titulo: 'Remera manga larga naranja', marca: 'Topper', talle: 'M', estado: 'Muy bueno', precio: 9000, antes: undefined, vendedor: 'v4', likes: 24, horas: 45, envioGratis: false, foto: require('../../assets/catalogo/p20.jpg') },
  { id: 'p21', cat: 'sweaters', titulo: 'Sweater amarillo mostaza', marca: 'Zara', talle: 'S', estado: 'Como nuevo', precio: 24000, antes: undefined, vendedor: 'v7', likes: 61, horas: 52, envioGratis: true, foto: require('../../assets/catalogo/p21.jpg') },
  { id: 'p22', cat: 'camperas', titulo: 'Tapado gris de paño', marca: 'Vintage', talle: 'M', estado: 'Muy bueno', precio: 48000, antes: 60000, vendedor: 'v2', likes: 8, horas: 59, envioGratis: false, foto: require('../../assets/catalogo/p22.jpg') },
  { id: 'p23', cat: 'camperas', titulo: 'Campera inflable azul', marca: 'The North Face', talle: 'M', estado: 'Como nuevo', precio: 85000, antes: 110000, vendedor: 'v5', likes: 45, horas: 66, envioGratis: false, foto: require('../../assets/catalogo/p23.jpg') },
  { id: 'p24', cat: 'camperas', titulo: 'Parka negra con capucha', marca: 'Columbia', talle: 'L', estado: 'Muy bueno', precio: 62000, antes: undefined, vendedor: 'v0', likes: 82, horas: 73, envioGratis: true, foto: require('../../assets/catalogo/p24.jpg') },
  { id: 'p25', cat: 'pantalones', titulo: 'Jean negro skinny', marca: "Levi's", talle: '28', estado: 'Muy bueno', precio: 26000, antes: undefined, vendedor: 'v3', likes: 29, horas: 80, envioGratis: false, foto: require('../../assets/catalogo/p25.jpg') },
  { id: 'p26', cat: 'pantalones', titulo: 'Jean azul recto', marca: 'Wrangler', talle: '32', estado: 'Con detalles', precio: 17000, antes: undefined, vendedor: 'v6', likes: 66, horas: 87, envioGratis: false, foto: require('../../assets/catalogo/p26.jpg') },
  { id: 'p27', cat: 'pantalones', titulo: 'Jogger negro', marca: 'Adidas', talle: 'M', estado: 'Como nuevo', precio: 21000, antes: undefined, vendedor: 'v1', likes: 13, horas: 94, envioGratis: true, foto: require('../../assets/catalogo/p27.jpg') },
  { id: 'p28', cat: 'pantalones', titulo: 'Pantalón blanco de gabardina', marca: 'Zara', talle: '38', estado: 'Nuevo con etiqueta', precio: 23000, antes: undefined, vendedor: 'v4', likes: 50, horas: 5, envioGratis: false, foto: require('../../assets/catalogo/p28.jpg') },
  { id: 'p29', cat: 'remeras', titulo: 'Chomba azul marino', marca: 'Lacoste', talle: 'M', estado: 'Muy bueno', precio: 39000, antes: 55000, vendedor: 'v7', likes: 87, horas: 12, envioGratis: false, foto: require('../../assets/catalogo/p29.jpg') },
  { id: 'p30', cat: 'remeras', titulo: 'Chomba turquesa', marca: 'Polo Ralph Lauren', talle: 'L', estado: 'Como nuevo', precio: 32000, antes: undefined, vendedor: 'v2', likes: 34, horas: 19, envioGratis: true, foto: require('../../assets/catalogo/p30.jpg') },
  { id: 'p31', cat: 'remeras', titulo: 'Chomba rayada', marca: 'Tommy Hilfiger', talle: 'M', estado: 'Muy bueno', precio: 28000, antes: undefined, vendedor: 'v5', likes: 71, horas: 26, envioGratis: false, foto: require('../../assets/catalogo/p31.jpg') },
  { id: 'p32', cat: 'remeras', titulo: 'Chomba verde', marca: 'Lacoste', talle: 'L', estado: 'Con detalles', precio: 19000, antes: undefined, vendedor: 'v0', likes: 18, horas: 33, envioGratis: false, foto: require('../../assets/catalogo/p32.jpg') },
  { id: 'p33', cat: 'camisas', titulo: 'Camisa escocesa', marca: 'Uniqlo', talle: 'M', estado: 'Muy bueno', precio: 18000, antes: undefined, vendedor: 'v3', likes: 55, horas: 40, envioGratis: true, foto: require('../../assets/catalogo/p33.jpg') },
  { id: 'p34', cat: 'camisas', titulo: 'Camisa de jean', marca: "Levi's", talle: 'M', estado: 'Como nuevo', precio: 27000, antes: undefined, vendedor: 'v6', likes: 92, horas: 47, envioGratis: false, foto: require('../../assets/catalogo/p34.jpg') },
  { id: 'p35', cat: 'camisas', titulo: 'Camisa leñadora', marca: 'Wanama', talle: 'L', estado: 'Muy bueno', precio: 22000, antes: undefined, vendedor: 'v1', likes: 39, horas: 54, envioGratis: false, foto: require('../../assets/catalogo/p35.jpg') },
  { id: 'p36', cat: 'calzado', titulo: 'Zapatillas running azules', marca: 'Nike', talle: '42', estado: 'Nuevo con etiqueta', precio: 98000, antes: 135000, vendedor: 'v4', likes: 76, horas: 61, envioGratis: true, foto: require('../../assets/catalogo/p36.jpg') },
  { id: 'p37', cat: 'calzado', titulo: 'Sandalias negras de dos tiras', marca: 'Birkenstock', talle: '39', estado: 'Muy bueno', precio: 45000, antes: undefined, vendedor: 'v7', likes: 23, horas: 68, envioGratis: false, foto: require('../../assets/catalogo/p37.jpg') },
  { id: 'p38', cat: 'calzado', titulo: 'Stilettos blancos calados', marca: 'Sarkany', talle: '37', estado: 'Como nuevo', precio: 52000, antes: undefined, vendedor: 'v2', likes: 60, horas: 75, envioGratis: false, foto: require('../../assets/catalogo/p38.jpg') },
  { id: 'p39', cat: 'calzado', titulo: 'Alpargatas con plataforma', marca: 'Paez', talle: '38', estado: 'Muy bueno', precio: 21000, antes: undefined, vendedor: 'v5', likes: 7, horas: 82, envioGratis: true, foto: require('../../assets/catalogo/p39.jpg') },
  { id: 'p40', cat: 'calzado', titulo: 'Mocasines de cuero', marca: 'Febo', talle: '43', estado: 'Muy bueno', precio: 38000, antes: undefined, vendedor: 'v0', likes: 44, horas: 89, envioGratis: false, foto: require('../../assets/catalogo/p40.jpg') },
  { id: 'p41', cat: 'calzado', titulo: 'Zapatillas blancas urbanas', marca: 'Adidas', talle: '40', estado: 'Como nuevo', precio: 64000, antes: 80000, vendedor: 'v3', likes: 81, horas: 96, envioGratis: false, foto: require('../../assets/catalogo/p41.jpg') },
  { id: 'p42', cat: 'calzado', titulo: 'Botas negras de cuero', marca: 'Prüne', talle: '38', estado: 'Muy bueno', precio: 58000, antes: undefined, vendedor: 'v6', likes: 28, horas: 7, envioGratis: true, foto: require('../../assets/catalogo/p42.jpg') },
  { id: 'p43', cat: 'shorts', titulo: 'Short de jean', marca: "Levi's", talle: '30', estado: 'Muy bueno', precio: 15000, antes: undefined, vendedor: 'v1', likes: 65, horas: 14, envioGratis: false, foto: require('../../assets/catalogo/p43.jpg') },
  { id: 'p44', cat: 'shorts', titulo: 'Short de baño rayado', marca: 'Quiksilver', talle: 'L', estado: 'Como nuevo', precio: 17000, antes: undefined, vendedor: 'v4', likes: 12, horas: 21, envioGratis: false, foto: require('../../assets/catalogo/p44.jpg') },
  { id: 'p45', cat: 'polleras', titulo: 'Pollera de tul', marca: 'Rapsodia', talle: 'S', estado: 'Como nuevo', precio: 26000, antes: undefined, vendedor: 'v7', likes: 49, horas: 28, envioGratis: true, foto: require('../../assets/catalogo/p45.jpg') },
  { id: 'p46', cat: 'polleras', titulo: 'Pollera azul plato', marca: 'Zara', talle: 'S', estado: 'Muy bueno', precio: 16000, antes: undefined, vendedor: 'v2', likes: 86, horas: 35, envioGratis: false, foto: require('../../assets/catalogo/p46.jpg') },
  { id: 'p47', cat: 'polleras', titulo: 'Mini de corderoy negra', marca: 'H&M', talle: 'M', estado: 'Muy bueno', precio: 14000, antes: undefined, vendedor: 'v5', likes: 33, horas: 42, envioGratis: false, foto: require('../../assets/catalogo/p47.jpg') },
  { id: 'p48', cat: 'polleras', titulo: 'Mini animal print', marca: 'Mango', talle: 'S', estado: 'Nuevo con etiqueta', precio: 22000, antes: undefined, vendedor: 'v0', likes: 70, horas: 49, envioGratis: true, foto: require('../../assets/catalogo/p48.jpg') },
  { id: 'p49', cat: 'remeras', titulo: 'Remera estampada California', marca: 'Sin marca', talle: 'M', estado: 'Muy bueno', precio: 8000, antes: undefined, vendedor: 'v3', likes: 17, horas: 56, envioGratis: false, foto: require('../../assets/catalogo/p49.jpg') },
  { id: 'p50', cat: 'remeras', titulo: 'Remera gris con elefante', marca: 'Sin marca', talle: 'L', estado: 'Como nuevo', precio: 8500, antes: undefined, vendedor: 'v6', likes: 54, horas: 63, envioGratis: false, foto: require('../../assets/catalogo/p50.jpg') },
  { id: 'p51', cat: 'remeras', titulo: 'Remera blanca con lobo', marca: 'Sin marca', talle: 'M', estado: 'Como nuevo', precio: 9500, antes: undefined, vendedor: 'v1', likes: 91, horas: 70, envioGratis: true, foto: require('../../assets/catalogo/p51.jpg') },
  { id: 'p52', cat: 'remeras', titulo: 'Remera roja con logo', marca: 'Puma', talle: 'M', estado: 'Muy bueno', precio: 12000, antes: undefined, vendedor: 'v4', likes: 38, horas: 77, envioGratis: false, foto: require('../../assets/catalogo/p52.jpg') },
  { id: 'p53', cat: 'remeras', titulo: 'Top estampado', marca: 'Ayres', talle: 'S', estado: 'Como nuevo', precio: 11000, antes: undefined, vendedor: 'v7', likes: 75, horas: 84, envioGratis: false, foto: require('../../assets/catalogo/p53.jpg') },
  { id: 'p54', cat: 'remeras', titulo: 'Top de seda', marca: 'Akiabara', talle: 'S', estado: 'Muy bueno', precio: 15000, antes: undefined, vendedor: 'v2', likes: 22, horas: 91, envioGratis: true, foto: require('../../assets/catalogo/p54.jpg') },
];
export const producto = (id: string) => PRODUCTOS.find((p) => p.id === id);
export const delVendedor = (id: string) => PRODUCTOS.filter((p) => p.vendedor === id);
export const recientes = () => [...PRODUCTOS].sort((a, b) => a.horas - b.horas);
export const populares = () => [...PRODUCTOS].sort((a, b) => b.likes - a.likes);
export const ofertas = () => PRODUCTOS.filter((p) => p.antes);
export const parecidos = (p: Producto) => PRODUCTOS.filter((x) => x.cat === p.cat && x.id !== p.id).concat(PRODUCTOS.filter((x) => x.cat !== p.cat && x.talle === p.talle)).slice(0, 8);
export const descuento = (p: Producto) => (p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0);

export function descripcion(p: Producto) {
  const det: Record<EstadoPrenda, string> = {
    'Nuevo con etiqueta': 'Nunca la usé, todavía tiene la etiqueta.',
    'Como nuevo': 'La usé muy pocas veces, está impecable.',
    'Muy bueno': 'Tiene uso pero está muy bien cuidada, sin manchas ni roturas.',
    'Con detalles': 'Tiene un detalle mínimo (te mando foto por mensaje), por eso el precio.',
  };
  return `${p.titulo}${p.marca !== 'Sin marca' ? ` de ${p.marca}` : ''}, talle ${p.talle}. ${det[p.estado]}\n\nLa vendo porque ya no la uso. Hago envíos a todo el país o la podés retirar por ${vendedor(p.vendedor).barrio.split(',')[0]}.`;
}

export function haceH(h: number) {
  if (h < 1) return 'recién';
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
}

/* ---------- Chats de ejemplo ---------- */
export type Msg = { de: 'yo' | 'otro'; texto: string; h: string; oferta?: number };
export type Chat = { id: string; vendedor: string; producto: string; noLeidos: number; mensajes: Msg[] };

export const CHATS: Chat[] = [
  { id: 'c1', vendedor: 'v0', producto: 'p00', noLeidos: 2, mensajes: [
    { de: 'yo', texto: 'Hola! Sigue disponible la campera?', h: '18:02' },
    { de: 'otro', texto: 'Hola! Sí, sigue disponible 😊', h: '18:05' },
    { de: 'yo', texto: 'Te ofrezco esto', h: '18:06', oferta: 34000 },
    { de: 'otro', texto: 'Te la dejo en 36.000 y te la mando hoy', h: '18:10' },
    { de: 'otro', texto: '¿Te sirve?', h: '18:10' },
  ] },
  { id: 'c2', vendedor: 'v4', producto: 'p36', noLeidos: 0, mensajes: [
    { de: 'yo', texto: 'Hola, ¿cuánto calzan? ¿Talle normal?', h: 'Ayer' },
    { de: 'otro', texto: 'Calzan justo, si sos 42 te van perfecto', h: 'Ayer' },
    { de: 'yo', texto: 'Genial, gracias!', h: 'Ayer' },
  ] },
  { id: 'c3', vendedor: 'v5', producto: 'p23', noLeidos: 1, mensajes: [
    { de: 'otro', texto: 'Hola! Vi que le diste me gusta a la campera. Hoy la bajé de precio 🙌', h: 'Lun' },
  ] },
  { id: 'c4', vendedor: 'v3', producto: 'p41', noLeidos: 0, mensajes: [
    { de: 'yo', texto: '¿Hacés envío a Córdoba?', h: 'Dom' },
    { de: 'otro', texto: 'Sí, por correo. Llega en 3 o 4 días.', h: 'Dom' },
  ] },
  { id: 'c5', vendedor: 'v2', producto: 'p06', noLeidos: 0, mensajes: [
    { de: 'otro', texto: '¡Gracias por la compra! Ya lo despaché 📦', h: '12/12' },
    { de: 'yo', texto: 'Llegó perfecto, muchas gracias!', h: '12/12' },
  ] },
];

/** Chat de ejemplo o uno nuevo con el vendedor de un producto ("n-p12"). */
export function chatPorId(id: string): Chat {
  const c = CHATS.find((x) => x.id === id);
  if (c) return c;
  const p = producto(id.replace(/^n-/, '')) ?? PRODUCTOS[0];
  return { id: 'n-' + p.id, vendedor: p.vendedor, producto: p.id, noLeidos: 0, mensajes: [] };
}
/** El chat para hablar del producto: el que ya existe o uno nuevo. */
export const chatDeProducto = (pid: string) => CHATS.find((c) => c.producto === pid)?.id ?? 'n-' + pid;

export const NOTIFICACIONES: { icon: IconName; color: string; titulo: string; texto: string; h: string; producto?: string }[] = [
  { icon: 'pricetag', color: colors.tomate, titulo: 'Bajó de precio', texto: 'La campera inflable azul que te gustó ahora está a $ 85.000.', h: 'hace 2 h', producto: 'p23' },
  { icon: 'chatbubble', color: colors.cobalto, titulo: 'Mica te respondió', texto: '“Te la dejo en 36.000 y te la mando hoy”', h: 'hace 3 h' },
  { icon: 'heart', color: colors.rosa, titulo: 'A 12 personas les gusta lo tuyo', texto: 'Tus publicaciones tuvieron 340 visitas esta semana.', h: 'ayer' },
  { icon: 'sparkles', color: colors.sol, titulo: 'Nuevo en tu talle', texto: 'Llegaron 8 prendas talle M de marcas que seguís.', h: 'ayer' },
  { icon: 'cube', color: colors.ok, titulo: 'Tu compra está en camino', texto: 'El vestido estampado rojo llega el jueves.', h: 'hace 2 días', producto: 'p06' },
];
