/*
 * Revendé — sistema visual
 * Idea: la etiqueta de precio. Tinta negra, papel blanco, tomate de "liquidación",
 * limón para lo que se festeja y cobalto para la IA. Bordes de tinta y sombras duras, como un sticker.
 */
export const colors = {
  paper: '#F3F2EE',
  card: '#FFFFFF',
  ink: '#111014',
  ink2: '#2A2930',
  muted: '#6E6D76',
  line: '#E2E1DC',
  tomate: '#FF4F2B',
  tomateDark: '#D2380F',
  tomateSoft: '#FFE3DA',
  limon: '#E4FF3F',
  limonDark: '#B5CE12',
  limonSoft: '#F7FFD0',
  cobalto: '#3341FF',
  cobaltoDark: '#1F2AD1',
  cobaltoSoft: '#E4E6FF',
  rosa: '#FF8AD0',
  rosaSoft: '#FFE6F5',
  ok: '#14B26B',
  okSoft: '#DAF6E8',
  sol: '#FFB21F',
  solSoft: '#FFF0D1',
};

export const fonts = {
  display: 'ArchivoBlack_400Regular',
  body: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  bodyBlack: 'Manrope_800ExtraBold',
};

export const radius = { sm: 12, md: 18, lg: 26, xl: 34, pill: 999 };
export const space = (n: number) => n * 4;
