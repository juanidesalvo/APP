/*
 * Revendé — sistema visual v0.3 "feria"
 * Sale del mundo de la ropa usada: la etiqueta colgante escrita con birome y marcador,
 * el cartel de liquidación en tomate y el resaltador amarillo para lo que se festeja.
 * Tinta = azul birome (no negro). Un solo gesto fuerte: los precios escritos a mano.
 */
export const colors = {
  paper: '#F4F5F9',
  card: '#FFFFFF',
  ink: '#18216E',
  ink2: '#26318A',
  muted: '#5B6290',
  line: '#DCDFEA',
  tomate: '#FF4F2B',
  tomateDark: '#D2380F',
  tomateSoft: '#FFE3DA',
  limon: '#FFE94D',
  limonDark: '#E3C400',
  limonSoft: '#FFF8C7',
  cobalto: '#3341FF',
  cobaltoDark: '#1F2AD1',
  cobaltoSoft: '#E4E6FF',
  rosa: '#FF8AD0',
  rosaSoft: '#FFE6F5',
  ok: '#13A35E',
  okDark: '#0B7A47',
  okSoft: '#DAF6E8',
  sol: '#FFB21F',
  solDark: '#8A5A00',
  solSoft: '#FFF0D1',
  // sobre fondo birome
  onDark: '#C9CEF2',
  onDarkMuted: '#8D95CB',
  darkCard: '#212C80',
  darkLine: '#323E96',
  disabled: '#E1E3EC',
  disabledEdge: '#C9CDDB',
  disabledText: '#9EA3BF',
  placeholder: '#A2A7C2',
};

export const fonts = {
  display: 'Archivo_900Black',
  body: 'Archivo_500Medium',
  bodyBold: 'Archivo_700Bold',
  bodyBlack: 'Archivo_800ExtraBold',
  mano: 'PermanentMarker_400Regular',
};

/** Sombra suave para tarjetas (estilo app comercial). */
export const sombra = { boxShadow: '0px 6px 20px rgba(24, 33, 110, 0.08)' } as const;
export const sombraFuerte = { boxShadow: '0px 10px 30px rgba(24, 33, 110, 0.18)' } as const;

export const radius = { sm: 12, md: 18, lg: 26, xl: 34, pill: 999 };
export const space = (n: number) => n * 4;
