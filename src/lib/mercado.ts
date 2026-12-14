/*
 * Datos de ejemplo del mercado: prendas, vendedores y chats.
 * Fotos de Unsplash (licencia Unsplash, uso libre). Ids en assets/catalogo/CREDITOS.txt.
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
  { id: 'u00', cat: 'sweaters', titulo: 'Poncho tejido crudo', marca: 'Sin marca', talle: 'Único', estado: 'Como nuevo', precio: 18000, antes: undefined, vendedor: 'v0', likes: 4, horas: 1, envioGratis: true, foto: require('../../assets/catalogo/u00.jpg') },
  { id: 'u08', cat: 'remeras', titulo: 'Remera blanca básica', marca: 'Uniqlo', talle: 'L', estado: 'Como nuevo', precio: 9000, antes: undefined, vendedor: 'v5', likes: 83, horas: 4, envioGratis: false, foto: require('../../assets/catalogo/u08.jpg') },
  { id: 'u22', cat: 'camperas', titulo: 'Campera biker de cuero', marca: 'AllSaints', talle: 'S', estado: 'Muy bueno', precio: 140000, antes: 190000, vendedor: 'v4', likes: 24, horas: 7, envioGratis: false, foto: require('../../assets/catalogo/u22.jpg') },
  { id: 'u15', cat: 'pantalones', titulo: 'Jean 501 azul oscuro', marca: "Levi's", talle: '32', estado: 'Como nuevo', precio: 55000, antes: undefined, vendedor: 'v7', likes: 35, horas: 10, envioGratis: false, foto: require('../../assets/catalogo/u15.jpg') },
  { id: 'u02', cat: 'calzado', titulo: 'Zapatillas negras running', marca: 'Nike', talle: '41', estado: 'Nuevo con etiqueta', precio: 120000, antes: 160000, vendedor: 'v6', likes: 78, horas: 13, envioGratis: false, foto: require('../../assets/catalogo/u02.jpg') },
  { id: 'u60', cat: 'vestidos', titulo: 'Vestido rojo largo', marca: 'Sin marca', talle: 'S', estado: 'Como nuevo', precio: 68000, antes: undefined, vendedor: 'v4', likes: 38, horas: 16, envioGratis: false, foto: require('../../assets/catalogo/u60.jpg') },
  { id: 'u24', cat: 'accesorios', titulo: 'Mochila urbana azul', marca: 'Herschel', talle: 'Único', estado: 'Como nuevo', precio: 45000, antes: undefined, vendedor: 'v2', likes: 8, horas: 19, envioGratis: false, foto: require('../../assets/catalogo/u24.jpg') },
  { id: 'u34', cat: 'pantalones', titulo: 'Jean vintage tiro alto', marca: "Levi's", talle: '30', estado: 'Muy bueno', precio: 45000, antes: undefined, vendedor: 'v2', likes: 34, horas: 22, envioGratis: true, foto: require('../../assets/catalogo/u34.jpg') },
  { id: 'u55', cat: 'calzado', titulo: 'Zapatillas verde flúor', marca: 'Nike', talle: '42', estado: 'Nuevo con etiqueta', precio: 115000, antes: undefined, vendedor: 'v5', likes: 33, horas: 25, envioGratis: false, foto: require('../../assets/catalogo/u55.jpg') },
  { id: 'u13', cat: 'camperas', titulo: 'Trench camel', marca: 'Mango', talle: 'M', estado: 'Como nuevo', precio: 89000, antes: 120000, vendedor: 'v1', likes: 51, horas: 28, envioGratis: false, foto: require('../../assets/catalogo/u13.jpg') },
  { id: 'u44', cat: 'camperas', titulo: 'Campera bomber terracota', marca: 'Zara', talle: 'M', estado: 'Nuevo con etiqueta', precio: 52000, antes: 65000, vendedor: 'v5', likes: 7, horas: 31, envioGratis: true, foto: require('../../assets/catalogo/u44.jpg') },
  { id: 'u17', cat: 'camperas', titulo: 'Campera de jean con corderito', marca: "Levi's", talle: 'M', estado: 'Muy bueno', precio: 58000, antes: undefined, vendedor: 'v5', likes: 19, horas: 34, envioGratis: true, foto: require('../../assets/catalogo/u17.jpg') },
  { id: 'u29', cat: 'accesorios', titulo: 'Anteojos Wayfarer', marca: 'Ray-Ban', talle: 'Único', estado: 'Muy bueno', precio: 120000, antes: undefined, vendedor: 'v6', likes: 66, horas: 37, envioGratis: false, foto: require('../../assets/catalogo/u29.jpg') },
  { id: 'u51', cat: 'calzado', titulo: 'Air Max 1 blancas', marca: 'Nike', talle: '41', estado: 'Muy bueno', precio: 95000, antes: undefined, vendedor: 'v4', likes: 12, horas: 40, envioGratis: false, foto: require('../../assets/catalogo/u51.jpg') },
  { id: 'u06', cat: 'calzado', titulo: 'Borcegos de cuero marrón', marca: 'Timberland', talle: '43', estado: 'Muy bueno', precio: 85000, antes: undefined, vendedor: 'v7', likes: 9, horas: 43, envioGratis: false, foto: require('../../assets/catalogo/u06.jpg') },
  { id: 'u18', cat: 'calzado', titulo: 'Stilettos estampados', marca: 'Sarkany', talle: '37', estado: 'Como nuevo', precio: 62000, antes: undefined, vendedor: 'v0', likes: 56, horas: 46, envioGratis: false, foto: require('../../assets/catalogo/u18.jpg') },
  { id: 'u23', cat: 'camperas', titulo: 'Campera de jean oversize', marca: 'Zara', talle: 'L', estado: 'Muy bueno', precio: 42000, antes: undefined, vendedor: 'v7', likes: 61, horas: 49, envioGratis: true, foto: require('../../assets/catalogo/u23.jpg') },
  { id: 'u26', cat: 'calzado', titulo: 'Zapatillas chunky multicolor', marca: 'Fila', talle: '38', estado: 'Como nuevo', precio: 68000, antes: undefined, vendedor: 'v0', likes: 82, horas: 52, envioGratis: true, foto: require('../../assets/catalogo/u26.jpg') },
  { id: 'u38', cat: 'pantalones', titulo: 'Jean skinny celeste', marca: 'Wrangler', talle: '28', estado: 'Muy bueno', precio: 30000, antes: undefined, vendedor: 'v3', likes: 55, horas: 55, envioGratis: true, foto: require('../../assets/catalogo/u38.jpg') },
  { id: 'u45', cat: 'pantalones', titulo: 'Pantalón cargo rosa', marca: 'Kosiuko', talle: 'S', estado: 'Como nuevo', precio: 32000, antes: undefined, vendedor: 'v0', likes: 44, horas: 58, envioGratis: false, foto: require('../../assets/catalogo/u45.jpg') },
  { id: 'u01', cat: 'calzado', titulo: 'Zapatillas SB grises', marca: 'Nike', talle: '42', estado: 'Muy bueno', precio: 52000, antes: undefined, vendedor: 'v3', likes: 41, horas: 61, envioGratis: false, foto: require('../../assets/catalogo/u01.jpg') },
  { id: 'u68', cat: 'pantalones', titulo: 'Jean recto oscuro', marca: "Levi's", talle: '34', estado: 'Muy bueno', precio: 40000, antes: undefined, vendedor: 'v6', likes: 80, horas: 64, envioGratis: false, foto: require('../../assets/catalogo/u68.jpg') },
  { id: 'u07', cat: 'camperas', titulo: 'Campera de cuero negra', marca: 'Zara', talle: 'M', estado: 'Muy bueno', precio: 75000, antes: undefined, vendedor: 'v2', likes: 46, horas: 67, envioGratis: true, foto: require('../../assets/catalogo/u07.jpg') },
  { id: 'u32', cat: 'remeras', titulo: 'Remera Original estampada', marca: 'Sin marca', talle: 'L', estado: 'Nuevo con etiqueta', precio: 16000, antes: undefined, vendedor: 'v7', likes: 87, horas: 70, envioGratis: false, foto: require('../../assets/catalogo/u32.jpg') },
  { id: 'u59', cat: 'camperas', titulo: 'Campera de jean cuello corderoy', marca: "Levi's", talle: 'L', estado: 'Muy bueno', precio: 60000, antes: undefined, vendedor: 'v1', likes: 91, horas: 73, envioGratis: true, foto: require('../../assets/catalogo/u59.jpg') },
  { id: 'u19', cat: 'camperas', titulo: 'Parka verde militar', marca: 'Wanama', talle: 'L', estado: 'Muy bueno', precio: 70000, antes: undefined, vendedor: 'v3', likes: 93, horas: 76, envioGratis: false, foto: require('../../assets/catalogo/u19.jpg') },
  { id: 'u10', cat: 'calzado', titulo: 'Vans Old Skool bordó', marca: 'Vans', talle: '40', estado: 'Muy bueno', precio: 48000, antes: undefined, vendedor: 'v3', likes: 67, horas: 79, envioGratis: true, foto: require('../../assets/catalogo/u10.jpg') },
  { id: 'u41', cat: 'calzado', titulo: 'Zapatillas blancas urbanas', marca: 'Topper', talle: '39', estado: 'Como nuevo', precio: 42000, antes: undefined, vendedor: 'v4', likes: 76, horas: 82, envioGratis: true, foto: require('../../assets/catalogo/u41.jpg') },
  { id: 'u52', cat: 'calzado', titulo: 'Air Force 1 blancas', marca: 'Nike', talle: '43', estado: 'Como nuevo', precio: 105000, antes: 140000, vendedor: 'v7', likes: 49, horas: 85, envioGratis: true, foto: require('../../assets/catalogo/u52.jpg') },
  { id: 'u30', cat: 'vestidos', titulo: 'Vestido rojo estampado', marca: 'Rapsodia', talle: 'S', estado: 'Como nuevo', precio: 55000, antes: undefined, vendedor: 'v1', likes: 13, horas: 88, envioGratis: true, foto: require('../../assets/catalogo/u30.jpg') },
  { id: 'u14', cat: 'pantalones', titulo: 'Jean mom con parches', marca: "Levi's", talle: '26', estado: 'Muy bueno', precio: 38000, antes: undefined, vendedor: 'v4', likes: 88, horas: 91, envioGratis: true, foto: require('../../assets/catalogo/u14.jpg') },
  { id: 'u03', cat: 'remeras', titulo: 'Remera negra estampada', marca: 'Sin marca', talle: 'M', estado: 'Muy bueno', precio: 12000, antes: undefined, vendedor: 'v1', likes: 25, horas: 94, envioGratis: true, foto: require('../../assets/catalogo/u03.jpg') },
  { id: 'u65', cat: 'buzos', titulo: 'Buzo blanco', marca: 'Uniqlo', talle: 'M', estado: 'Como nuevo', precio: 26000, antes: undefined, vendedor: 'v5', likes: 59, horas: 97, envioGratis: false, foto: require('../../assets/catalogo/u65.jpg') },
  { id: 'u20', cat: 'accesorios', titulo: 'Cartera Marmont negra', marca: 'Gucci', talle: 'Único', estado: 'Muy bueno', precio: 850000, antes: undefined, vendedor: 'v6', likes: 40, horas: 100, envioGratis: true, foto: require('../../assets/catalogo/u20.jpg') },
  { id: 'u47', cat: 'calzado', titulo: 'Air Force 1 Shadow pastel', marca: 'Nike', talle: '38', estado: 'Como nuevo', precio: 130000, antes: undefined, vendedor: 'v3', likes: 81, horas: 103, envioGratis: false, foto: require('../../assets/catalogo/u47.jpg') },
  { id: 'u35', cat: 'buzos', titulo: 'Buzo naranja', marca: 'Nike', talle: 'S', estado: 'Muy bueno', precio: 28000, antes: undefined, vendedor: 'v5', likes: 71, horas: 106, envioGratis: false, foto: require('../../assets/catalogo/u35.jpg') },
  { id: 'u25', cat: 'sweaters', titulo: 'Sweater gris trenzado', marca: 'Sin marca', talle: 'M', estado: 'Muy bueno', precio: 26000, antes: undefined, vendedor: 'v5', likes: 45, horas: 109, envioGratis: false, foto: require('../../assets/catalogo/u25.jpg') },
  { id: 'u11', cat: 'remeras', titulo: 'Remera blanca bordada', marca: 'Sin marca', talle: 'M', estado: 'Nuevo con etiqueta', precio: 14000, antes: undefined, vendedor: 'v6', likes: 14, horas: 112, envioGratis: false, foto: require('../../assets/catalogo/u11.jpg') },
  { id: 'u42', cat: 'accesorios', titulo: 'Gorra trucker blanca', marca: 'Sin marca', talle: 'Único', estado: 'Nuevo con etiqueta', precio: 9000, antes: undefined, vendedor: 'v7', likes: 23, horas: 115, envioGratis: false, foto: require('../../assets/catalogo/u42.jpg') },
  { id: 'u56', cat: 'calzado', titulo: 'Zapatillas blancas de cuero', marca: 'Puma', talle: '41', estado: 'Muy bueno', precio: 48000, antes: undefined, vendedor: 'v0', likes: 70, horas: 118, envioGratis: true, foto: require('../../assets/catalogo/u56.jpg') },
  { id: 'u05', cat: 'buzos', titulo: 'Conjunto jogging amarillo', marca: 'Adidas', talle: 'S', estado: 'Como nuevo', precio: 45000, antes: undefined, vendedor: 'v4', likes: 62, horas: 121, envioGratis: false, foto: require('../../assets/catalogo/u05.jpg') },
  { id: 'u61', cat: 'calzado', titulo: 'Zapatos de cuero marrón', marca: 'Febo', talle: '42', estado: 'Como nuevo', precio: 70000, antes: undefined, vendedor: 'v7', likes: 75, horas: 124, envioGratis: false, foto: require('../../assets/catalogo/u61.jpg') },
  { id: 'u28', cat: 'remeras', titulo: 'Remera celeste melange', marca: 'H&M', talle: 'M', estado: 'Muy bueno', precio: 8000, antes: undefined, vendedor: 'v3', likes: 29, horas: 127, envioGratis: false, foto: require('../../assets/catalogo/u28.jpg') },
  { id: 'u67', cat: 'remeras', titulo: 'Remera azul marino', marca: 'Sin marca', talle: 'M', estado: 'Como nuevo', precio: 15000, antes: undefined, vendedor: 'v3', likes: 43, horas: 130, envioGratis: true, foto: require('../../assets/catalogo/u67.jpg') },
  { id: 'u16', cat: 'calzado', titulo: 'Zapatillas Free rojas', marca: 'Nike', talle: '40', estado: 'Muy bueno', precio: 65000, antes: undefined, vendedor: 'v2', likes: 72, horas: 133, envioGratis: false, foto: require('../../assets/catalogo/u16.jpg') },
  { id: 'u54', cat: 'camisas', titulo: 'Camisa blanca', marca: 'Zara', talle: 'L', estado: 'Como nuevo', precio: 22000, antes: undefined, vendedor: 'v2', likes: 86, horas: 136, envioGratis: false, foto: require('../../assets/catalogo/u54.jpg') },
  { id: 'u21', cat: 'calzado', titulo: 'Air Force 1 marrón', marca: 'Nike', talle: '42', estado: 'Como nuevo', precio: 110000, antes: undefined, vendedor: 'v1', likes: 77, horas: 139, envioGratis: false, foto: require('../../assets/catalogo/u21.jpg') },
  { id: 'u31', cat: 'accesorios', titulo: 'Gorra beige bordada', marca: 'Sin marca', talle: 'Único', estado: 'Muy bueno', precio: 12000, antes: undefined, vendedor: 'v4', likes: 50, horas: 142, envioGratis: false, foto: require('../../assets/catalogo/u31.jpg') },
  { id: 'u39', cat: 'accesorios', titulo: 'Cartera roja de cuero', marca: 'Prüne', talle: 'Único', estado: 'Como nuevo', precio: 160000, antes: 210000, vendedor: 'v6', likes: 92, horas: 145, envioGratis: false, foto: require('../../assets/catalogo/u39.jpg') },
  { id: 'u57', cat: 'calzado', titulo: 'Botas de cuero', marca: 'Febo', talle: '42', estado: 'Muy bueno', precio: 78000, antes: undefined, vendedor: 'v3', likes: 17, horas: 148, envioGratis: false, foto: require('../../assets/catalogo/u57.jpg') },
  { id: 'u09', cat: 'camisas', titulo: 'Camisa verde de lino', marca: 'Uniqlo', talle: 'M', estado: 'Como nuevo', precio: 24000, antes: undefined, vendedor: 'v0', likes: 30, horas: 151, envioGratis: false, foto: require('../../assets/catalogo/u09.jpg') },
  { id: 'u48', cat: 'camisas', titulo: 'Camisa de jean con lunares', marca: 'Sin marca', talle: 'M', estado: 'Muy bueno', precio: 19000, antes: undefined, vendedor: 'v6', likes: 28, horas: 154, envioGratis: true, foto: require('../../assets/catalogo/u48.jpg') },
  { id: 'u64', cat: 'remeras', titulo: 'Remera negra con logo', marca: 'Sin marca', talle: 'L', estado: 'Muy bueno', precio: 10000, antes: undefined, vendedor: 'v2', likes: 22, horas: 157, envioGratis: true, foto: require('../../assets/catalogo/u64.jpg') },
  { id: 'u43', cat: 'accesorios', titulo: 'Cartera de mimbre', marca: 'Sin marca', talle: 'Único', estado: 'Como nuevo', precio: 38000, antes: undefined, vendedor: 'v2', likes: 60, horas: 160, envioGratis: false, foto: require('../../assets/catalogo/u43.jpg') },
  { id: 'u36', cat: 'remeras', titulo: 'Remera negra con texto', marca: 'Sin marca', talle: 'M', estado: 'Como nuevo', precio: 11000, antes: undefined, vendedor: 'v0', likes: 18, horas: 163, envioGratis: false, foto: require('../../assets/catalogo/u36.jpg') },
  { id: 'u50', cat: 'pantalones', titulo: 'Jean wide leg', marca: 'Zara', talle: '38', estado: 'Muy bueno', precio: 36000, antes: undefined, vendedor: 'v1', likes: 65, horas: 166, envioGratis: false, foto: require('../../assets/catalogo/u50.jpg') },
  { id: 'u58', cat: 'camisas', titulo: 'Blusa blanca con volados', marca: 'Akiabara', talle: 'S', estado: 'Como nuevo', precio: 29000, antes: undefined, vendedor: 'v6', likes: 54, horas: 169, envioGratis: false, foto: require('../../assets/catalogo/u58.jpg') },
  { id: 'u40', cat: 'vestidos', titulo: 'Vestido bordó de corderoy', marca: 'Ayres', talle: 'M', estado: 'Muy bueno', precio: 42000, antes: undefined, vendedor: 'v1', likes: 39, horas: 172, envioGratis: false, foto: require('../../assets/catalogo/u40.jpg') },
  { id: 'u66', cat: 'accesorios', titulo: 'Reloj cronógrafo', marca: 'Fossil', talle: 'Único', estado: 'Muy bueno', precio: 95000, antes: undefined, vendedor: 'v0', likes: 6, horas: 175, envioGratis: false, foto: require('../../assets/catalogo/u66.jpg') },
  { id: 'u69', cat: 'sweaters', titulo: 'Sweater tejido beige', marca: 'Zara', talle: 'S', estado: 'Como nuevo', precio: 34000, antes: undefined, vendedor: 'v1', likes: 27, horas: 178, envioGratis: false, foto: require('../../assets/catalogo/u69.jpg') },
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
  { id: 'c1', vendedor: 'v0', producto: 'u17', noLeidos: 2, mensajes: [
    { de: 'yo', texto: 'Hola! Sigue disponible la campera?', h: '18:02' },
    { de: 'otro', texto: 'Hola! Sí, sigue disponible 😊', h: '18:05' },
    { de: 'yo', texto: 'Te ofrezco esto', h: '18:06', oferta: 34000 },
    { de: 'otro', texto: 'Te la dejo en 36.000 y te la mando hoy', h: '18:10' },
    { de: 'otro', texto: '¿Te sirve?', h: '18:10' },
  ] },
  { id: 'c2', vendedor: 'v4', producto: 'u52', noLeidos: 0, mensajes: [
    { de: 'yo', texto: 'Hola, ¿cuánto calzan? ¿Talle normal?', h: 'Ayer' },
    { de: 'otro', texto: 'Calzan justo, si sos 42 te van perfecto', h: 'Ayer' },
    { de: 'yo', texto: 'Genial, gracias!', h: 'Ayer' },
  ] },
  { id: 'c3', vendedor: 'v5', producto: 'u22', noLeidos: 1, mensajes: [
    { de: 'otro', texto: 'Hola! Vi que le diste me gusta a la campera. Hoy la bajé de precio 🙌', h: 'Lun' },
  ] },
  { id: 'c4', vendedor: 'v3', producto: 'u47', noLeidos: 0, mensajes: [
    { de: 'yo', texto: '¿Hacés envío a Córdoba?', h: 'Dom' },
    { de: 'otro', texto: 'Sí, por correo. Llega en 3 o 4 días.', h: 'Dom' },
  ] },
  { id: 'c5', vendedor: 'v2', producto: 'u30', noLeidos: 0, mensajes: [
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
  { icon: 'pricetag', color: colors.tomate, titulo: 'Bajó de precio', texto: 'La campera biker de cuero que te gustó ahora está a $ 140.000.', h: 'hace 2 h', producto: 'u22' },
  { icon: 'chatbubble', color: colors.cobalto, titulo: 'Mica te respondió', texto: '“Te la dejo en 36.000 y te la mando hoy”', h: 'hace 3 h' },
  { icon: 'heart', color: colors.rosa, titulo: 'A 12 personas les gusta lo tuyo', texto: 'Tus publicaciones tuvieron 340 visitas esta semana.', h: 'ayer' },
  { icon: 'sparkles', color: colors.sol, titulo: 'Nuevo en tu talle', texto: 'Llegaron 8 prendas talle M de marcas que seguís.', h: 'ayer' },
  { icon: 'cube', color: colors.ok, titulo: 'Tu compra está en camino', texto: 'El vestido rojo estampado llega el jueves.', h: 'hace 2 días', producto: 'u30' },
];
