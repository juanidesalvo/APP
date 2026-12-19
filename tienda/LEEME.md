# Tienda Cucha Club

Sitio estático (`index.html`, `img/`, `prod/`, `vid/`) con una función de Vercel (`api/pagar.js`) que crea el pago en Mercado Pago.

Pedidos, mails a clientes, cupones, reseñas y panel del dueño: ver `AUTOMATICO.md`.

- Los precios que se cobran salen de `api/_productos.json`. Si cambia un precio en `index.html`, hay que cambiarlo ahí también.
- Combos (8 %), cupones (`HOLA10`, 10 %), envío gratis desde $50.000 y costo de envío por código postal están definidos dos veces, con los mismos valores: en `index.html` (lo que ve el cliente) y en `api/pagar.js` (lo que se cobra). Cambiarlos en los dos lados.
- Datos de contacto de la tienda: constante `TIENDA` al comienzo del script de `index.html` (WhatsApp, mail, Instagram, razón social, CUIT, domicilio). Lo que queda vacío no se muestra. Sin WhatsApp ni mail, el botón de arrepentimiento y el seguimiento avisan que el mensaje no se envió.
- La credencial de Mercado Pago va en Vercel, en la variable de entorno `MP_ACCESS_TOKEN` (Production). Nunca en el código.
- Sin esa variable, el botón de pago avisa que el pago no está habilitado y no cobra nada.

## Buscadores y Google Shopping

- Cada producto tiene su página en `p/<nombre>.html`, con título, descripción y datos estructurados. El botón Comprar lleva a `/?producto=<nombre>`, que abre la ficha en la tienda.
- `/api/feed` es el catálogo para Google Merchant Center y `/api/sitemap` el mapa del sitio para Search Console. Los dos usan la dirección real del sitio, así que no hay que tocarlos al cambiar de dominio.
- Los textos salen de `api/_catalogo.json` y el precio de `api/_productos.json`.
- Antes de cargar el catálogo en Merchant Center hay que reemplazar las fotos por fotos reales del producto: Google no acepta imágenes ilustrativas.

## Asistente y recomendador

- El asistente de la página responde con reglas escritas en `index.html` (función `chatResponder`). No usa ningún servicio externo ni clave.
- El recomendador elige tres productos según mascota, tamaño, edad y necesidad (tabla `REC`).

## Páginas para anuncios y lista de espera

- `l/<nombre>.html`: página corta para llevar tráfico de anuncios (pretal, bolso y alfombra olfativa; la fuente se sacó porque no tiene proveedor confirmado). El botón manda a `/?comprar=<nombre>`, que agrega el producto y abre el carrito, y conserva las etiquetas `utm_*` del anuncio. No se indexan en Google.
- `espera.html`: lista de espera con 10% para la primera compra. Guarda en `/api/espera`; si falla, avisa que no se anotó.

## Catálogo de arranque (18/12)

- 9 productos que se venden sueltos y 2 complementos (bebedero y chapita) que solo van dentro de combos: constante `SOLO` en `index.html`.
- 8 combos con 8 %. El descuento se aplica una sola vez por producto aunque esté en dos combos; la misma regla está en `index.html` (`totales`) y en `api/pagar.js` (`calcular`).
- Las fichas usan los datos reales de cada aviso donde se compra. Las fotos siguen siendo ilustrativas.
