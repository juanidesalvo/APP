/*
 * "La IA" de Revendé: arma la publicación a partir de la foto y los datos.
 *
 * - Si existe EXPO_PUBLIC_IA_URL (la función de Supabase en supabase/functions/armar-publicacion),
 *   manda la foto a Claude, que la mira y escribe la publicación.
 * - Si no, usa reglas locales (modo demo, sin internet). Las pantallas no cambian en ningún caso.
 */
import { categoria, estado, factorMarca, redondear } from './catalogo';
import { Borrador, Entrada } from './types';

const IA_URL = process.env.EXPO_PUBLIC_IA_URL;

export const modoIA = IA_URL ? 'real' : 'demo';

export async function armarPublicacion(e: Entrada): Promise<Borrador> {
  const local = armarLocal(e);
  if (!IA_URL || !e.fotoBase64) {
    await new Promise((r) => setTimeout(r, 2400)); // que se vea el "pensando"
    return local;
  }
  try {
    const res = await fetch(IA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        foto: e.fotoBase64,
        categoria: e.categoria,
        marca: e.marca,
        talle: e.talle,
        estado: e.estado,
        color: e.color,
        precioReferencia: local.precio,
      }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const ia = (await res.json()) as Borrador;
    return { ...local, ...ia };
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
  const titulo = `${partes}${talle} · ${e.estado.toLowerCase()}`.slice(0, 60);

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
