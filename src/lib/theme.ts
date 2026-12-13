/*
 * Arranque — sistema visual
 * Idea: energía de "arrancar". Fondos de color llenos, bordes de tinta y sombras duras
 * tipo sticker, botones gorditos que se hunden al tocarlos.
 */
export const colors = {
  paper: '#F4F2FF', // fondo general, lavanda muy clara
  card: '#FFFFFF',
  ink: '#16123A', // texto y bordes
  muted: '#6A6690',
  line: '#DCD8F2',
  lima: '#C8F53C', // color dominante (héroe)
  limaDark: '#9BC51D',
  violeta: '#6B4EFF', // acciones
  violetaDark: '#4A2FD6',
  violetaSoft: '#E6E0FF',
  chicle: '#FF5C9D', // acento
  chicleSoft: '#FFE0EC',
  sol: '#FFC83D',
  solSoft: '#FFF2CC',
  ok: '#17B26A',
  okSoft: '#D9F7E8',
};

export const fonts = {
  display: 'Unbounded_800ExtraBold',
  displayMid: 'Unbounded_600SemiBold',
  body: 'Figtree_500Medium',
  bodyBold: 'Figtree_700Bold',
  bodyBlack: 'Figtree_800ExtraBold',
};

export const radius = { sm: 12, md: 18, lg: 28, pill: 999 };
export const space = (n: number) => n * 4;
