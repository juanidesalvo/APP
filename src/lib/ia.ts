/*
 * "La IA" de Revendé: arma la publicación a partir de las fotos y los datos.
 *
 * - Con Supabase configurado y sesión iniciada, achica las fotos y se las manda a la función
 *   supabase/functions/armar-publicacion, donde Claude las mira, completa marca/color/talle
 *   si se leen en la prenda, escribe la publicación y sugiere el precio.
 * - Si no hay Supabase, no hay sesión o algo falla, usa reglas locales: siempre sale una publicación.
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { categoria, estado, factorMarca, redondear } from './catalogo';
import { supabase } from './supabase';
import { Borrador, Entrada } from './types';

export const modoIA: 'real' | 'demo' = supabase ? 'real' : 'demo';

/** Lo que vuelve: la publicación y, si la IA los leyó en la foto, marca, color o talle. */
export type Resultado = Borrador & Partial<Pick<Entrada, 'marca' | 'color' | 'talle'>>;

const ANCHO = 1024;

async function achicar(uri: string): Promise<string | null> {
  try {
    const img = await ImageManipulator.manipulate(uri).resize({ width: ANCHO }).renderAsync();
    const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
    return out.base64 ?? null;
  } catch {
    return null;
  }
}

export async function armarPublicacion(e: Entrada): Promise<Resultado> {
  const local = armarLocal(e);
  const sesion = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!supabase || !sesion || e.fotos.length === 0) {
    await new Promise((r) => setTimeout(r, 2400)); // que se vea el "pensando"
    return local;
  }
  try {
    const fotos = (await Promise.all(e.fotos.slice(0, 3).map(achicar))).filter((f): f is string => !!f);
    if (fotos.length === 0 && e.fotoBase64) fotos.push(e.fotoBase64);
    if (fotos.length === 0) return local;

    const { data, error } = await supabase.functions.invoke('armar-publicacion', {
      body: {
        fotos,
        categoria: e.categoria,
        marca: e.marca,
        talle: e.talle,
        estado: e.estado,
        color: e.color,
        precioReferencia: local.precio,
      },
    });
    if (error || !data || typeof data.titulo !== 'string') throw error ?? new Error('respuesta rara');
    const ia = data as Borrador & { marca?: string; color?: string; talle?: string };
    const precio = Number(ia.precio) > 0 ? Math.round(ia.precio) : local.precio;
    return {
      titulo: ia.titulo.slice(0, 60) || local.titulo,
      descripcion: ia.descripcion || local.descripcion,
      precio,
      precioMin: Number(ia.precioMin) > 0 ? Math.min(Math.round(ia.precioMin), precio) : local.precioMin,
      precioMax: Number(ia.precioMax) > 0 ? Math.max(Math.round(ia.precioMax), precio) : local.precioMax,
      hashtags: Array.isArray(ia.hashtags) && ia.hashtags.length ? ia.hashtags.map((h) => (h.startsWith('#') ? h : '#' + h)) : local.hashtags,
      // Solo completa lo que la persona dejó vacío
      ...(!e.marca && ia.marca ? { marca: ia.marca } : {}),
      ...(!e.color && ia.color ? { color: ia.color } : {}),
      ...(!e.talle && ia.talle ? { talle: ia.talle } : {}),
    };
  } catch {
    return local; // si falla internet o la IA, igual sale una publicación
  }
}

function armarLocal(e: Entrada): Borrador {
  const cat = categoria(e.categoria);
  const est = estado(e.estado);
  const marca = e.marca.trim();
  const precio = redondear(cat.base * est.factor * factorMarca(marca));

  const partes = [cat.singular, marca && marca.toLowerCase() !== 'sin marca' ? marca : '', e.color ? e.color.toLowerCase() : '']
    .filter(Boolean)
    .join(' ');
  const talle = e.talle ? (cat.calzado ? ` talle ${e.talle}` : e.talle === 'Único' ? ' talle único' : ` talle ${e.talle}`) : '';
  const titulo = `${partes}${talle}, ${e.estado.toLowerCase()}`.slice(0, 60);

  const lineas = [
    `${cat.singular}${marca && marca.toLowerCase() !== 'sin marca' ? ` ${marca}` : ''}${e.color ? ` color ${e.color.toLowerCase()}` : ''}, ${est.frase}.`,
    '',
    `• Talle: ${e.talle || 'consultar'}`,
    `• Estado: ${e.estado}`,
    marca ? `• Marca: ${marca}` : '',
    e.color ? `• Color: ${e.color}` : '',
    '',
    'Envíos a todo el país o retiro a coordinar.',
    'Cualquier duda, escribime.',
  ].filter((l, i, arr) => l !== '' || arr[i - 1] !== '');

  const tag = (s: string) => '#' + s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const hashtags = [tag('ropausada'), tag(cat.singular), marca && marca.toLowerCase() !== 'sin marca' ? tag(marca) : '', tag('segundamano'), tag('feriaamericana')].filter(Boolean);

  return {
    titulo,
    descripcion: lineas.join('\n').trim(),
    precio,
    precioMin: redondear(precio * 0.8),
    precioMax: redondear(precio * 1.2),
    hashtags,
  };
}

/** Texto final para pegar en Instagram, WhatsApp o Marketplace. */
export function textoParaCompartir(p: Borrador, conMarcaDeAgua: boolean) {
  const precio = '$ ' + Math.round(p.precio).toLocaleString('es-AR');
  return [p.titulo, precio, '', p.descripcion, '', p.hashtags.join(' '), conMarcaDeAgua ? '\n— Publicado con Revendé' : '']
    .join('\n')
    .trim();
}
