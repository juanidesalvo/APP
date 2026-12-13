# Revendé — sacale una foto, vendelo hoy

App para vender ropa y cosas usadas en Argentina. Sacás una foto, elegís qué es y en qué estado está,
y la IA te arma la publicación: título, descripción, hashtags y precio sugerido. Después la compartís
en Instagram, WhatsApp o Marketplace con un toque.

## Qué hay en esta versión (v0.2)
- **Identidad propia**: logo de etiqueta de precio, ícono de la app, splash, colores tomate/limón/cobalto y tipografías Archivo Black + Manrope.
- **Bienvenida**: 3 pantallas ilustradas, tu nombre y tu meta de plata por mes.
- **Inicio**: cuánto ganaste en el mes contra tu meta, lo que más se vende (datos de ejemplo) y lo que tenés en venta.
- **Vender (botón de la cámara)**: cámara dentro de la app con marco guía y consejos, hasta 4 fotos o galería.
- **Preguntas de a una**: qué es, estado, marca, talle y color, con un toque cada una.
- **La IA arma todo**: animación de escaneo y la publicación lista con papelitos.
- **Tu publicación**: precio sugerido con zonas (rápido / justo / paciencia) y días estimados para vender, vista previa de cómo queda en Instagram, en una tienda tipo Mercado Libre y en WhatsApp, texto editable, compartir, copiar y "¡La vendí!".
- **Mis ventas**: total ganado, promedio, gráfico de las últimas 6 semanas y filtros.
- **Perfil**: plan, invitar amigos con código (1 mes de Pro), meta del mes y ajustes.
- **Pro**: comparación gratis vs Pro y planes. En esta versión es de prueba: no cobra nada.

## Cómo probarla en el celular
1. Instalá **Expo Go** en el celular (Play Store o App Store).
2. En la compu, abrí esta carpeta en VS Code y abrí la terminal (Terminal > Nueva terminal).
3. La primera vez: `npm install`
4. Después: `npx expo start` y escaneá el código QR con Expo Go (Android) o con la cámara (iPhone).
   - Celular y compu en el mismo WiFi. Si no conecta: `npx expo start --tunnel`.

## La IA
- Hoy funciona en **modo demo**: el precio y el texto salen de reglas (`src/lib/ia.ts` y `src/lib/catalogo.ts`).
  Los precios son de ejemplo, no de mercado.
- La IA real ya está escrita en `supabase/functions/armar-publicacion/index.ts`: manda la foto a Claude,
  que la mira y escribe la publicación. Para prenderla hace falta una cuenta de Supabase y una clave de la API de Claude.
  Después se pone la dirección de la función en `EXPO_PUBLIC_IA_URL` (archivo `.env`) y la app la usa sola.

## Dónde está cada cosa
- `src/app/` — una pantalla por archivo. Las pestañas están en `src/app/(tabs)/` (inicio, ventas, perfil); el flujo de vender es `camara` → `preguntas` → `armando` → `publicacion`.
- `src/lib/theme.ts` — colores y tipografías. Cambiás un color ahí y cambia en toda la app.
- `src/components/ui.tsx` — botones, tarjetas y demás piezas.
- `src/lib/store.tsx` — guarda todo en el celular y cuenta las publicaciones gratis del mes.

## Próximos pasos (cada uno necesita tu OK porque son cuentas o servicios)
1. Supabase + clave de Claude para la IA real.
2. Publicar en Mercado Libre con un toque (cuenta de desarrollador de Mercado Libre).
3. Cobro real del plan Pro con RevenueCat (App Store y Google Play).
