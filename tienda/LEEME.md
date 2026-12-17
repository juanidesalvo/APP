# Tienda Cucha Club

Sitio estático (`index.html`, `img/`, `prod/`, `vid/`) con una función de Vercel (`api/pagar.js`) que crea el pago en Mercado Pago.

- Los precios que se cobran salen de `api/_productos.json`. Si cambia un precio en `index.html`, hay que cambiarlo ahí también.
- Combos (8 %), cupones (`HOLA10`, 10 %), envío gratis desde $50.000 y costo de envío por código postal están definidos dos veces, con los mismos valores: en `index.html` (lo que ve el cliente) y en `api/pagar.js` (lo que se cobra). Cambiarlos en los dos lados.
- Datos de contacto de la tienda: constante `TIENDA` al comienzo del script de `index.html` (WhatsApp, mail, Instagram, razón social, CUIT, domicilio). Lo que queda vacío no se muestra. Sin WhatsApp ni mail, el botón de arrepentimiento y el seguimiento avisan que el mensaje no se envió.
- La credencial de Mercado Pago va en Vercel, en la variable de entorno `MP_ACCESS_TOKEN` (Production). Nunca en el código.
- Sin esa variable, el botón de pago avisa que el pago no está habilitado y no cobra nada.

## Pedidos automáticos

Circuito: el cliente paga → Mercado Pago avisa a `api/mp-webhook.js` → el pedido pasa a "pagado" en la base → mail al dueño con la venta y el margen → `api/_lib/procesar.js` junta los pedidos por proveedor y, cuando se llega al mínimo (o el pedido más viejo espera `max_dias`), arma la orden de compra → el dueño recibe la orden con el WhatsApp al proveedor ya escrito, la dirección de retiro y la lista de entregas. Todos los días a las 9 (hora argentina) `api/cron.js` repite el armado y manda un resumen si hay novedades.

- Base: Supabase, tablas `cc_pedidos` y `cc_compras` (RLS activado, solo las usa el servidor).
- Proveedores y costo de cada producto: `api/_proveedores.json`. Producto sin proveedor cargado = el dueño recibe un aviso para comprarlo aparte.
- Panel del dueño: `/admin.html` (clave `ADMIN_KEY`). Botones "Ya le pagué", "La moto retiró" (pasa los pedidos a "en camino" y avisa a cada cliente), "Entregado", "Problema", "Cancelar".
- Seguimiento público: `api/estado.js`, lo usa el formulario "Seguí tu pedido" de la tienda.

Variables de entorno en Vercel:

| Variable | Para qué |
|---|---|
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Base de pedidos (Supabase → Project Settings → API keys, clave `service_role` o secreta). Sin ellas la tienda cobra igual, pero no registra pedidos. |
| `SMTP_USER`, `SMTP_PASS` | Cuenta que manda los mails. Con Gmail: la dirección y una contraseña de aplicación. |
| `AVISOS_A` | Mail del dueño, donde llegan ventas y órdenes de compra. |
| `ADMIN_KEY` | Clave del panel, 12 caracteres o más. |
| `SITE_URL` | Dirección pública del sitio (para los links de los mails y el aviso de Mercado Pago). |
| `CRON_SECRET`, `MP_WEBHOOK_SECRET` | Opcionales: protegen el resumen diario y verifican la firma de Mercado Pago. |
| `AUTO_CLIENTE=0` | Apaga los mails al cliente (confirmación, en camino, entregado). Prendidos por defecto. |
| `AUTO_PROVEEDOR=1` | Prende el mail de la orden de compra a los proveedores que tengan `mail` en `_proveedores.json`. Apagado por defecto. |

Lo que todavía no es automático: pagarle al proveedor (transferencia) y pedir la moto. Ningún servicio de motos de Argentina publica una API abierta; Moova y PedidosYa Envíos la dan al abrir cuenta de empresa. Cuando haya credenciales, se agrega en `procesar.js` donde se arma la lista de entregas.

## Ventas que llegan solas

Corren en el resumen diario (`api/cron.js`) y solo si los mails al cliente están prendidos. Nunca le escriben a quien tocó "No quiero recibir más" (`api/baja.js`, tabla `cc_bajas`), y mandan un solo mail de cada tipo por pedido (`cc_pedidos.avisos`). Todo está en `api/_lib/crecimiento.js`.

- **Carrito abandonado:** pedidos sin pagar de hace 2 a 72 horas. Mail con el carrito y un botón que lo vuelve a armar (`/?carrito=a10.1,a16.2`). Si la persona ya compró después, no se manda.
- **Referidos:** cada cliente recibe en su mail de compra un código propio (`ANA-K3P`) y un link (`/?ref=...`). Su amigo tiene 10 % en la primera compra; cuando paga, quien lo recomendó recibe un cupón de 10 % de un uso, válido 90 días, atado a su mail. Validación en `api/_lib/cupones.js` y `api/cupon.js`.
- **Recompra:** a los días que dice `api/_recompra.json` para cada producto (30 a 60), mail con tres productos que combinan y un cupón de 10 % de un uso por 15 días. No se manda si la persona volvió a comprar.
- **Reseñas:** 7 días después de marcar "Entregado" en el panel, mail con estrellas por producto. Llevan a `resena.html` (link firmado) y se guardan en `cc_resenas`. Las de 3 estrellas o menos, y las que traen comentario, le llegan al dueño. En la tienda solo se ven las que el dueño aprueba en el panel (`GET /api/resena?producto=a10`).
- **Panel de números** (`/admin.html`, pestaña Números): facturado, ganancia estimada (mayorista, comisión de Mercado Pago 7,6 %, envío real estimado en `COSTO_ENVIO`, $6.500 por defecto, y publicidad), ventas por día, ventas y retorno por anuncio, margen por producto, carritos sin pagar, referidos y reseñas. El gasto en publicidad se carga a mano en esa pestaña.
- **De qué anuncio viene cada venta:** los links de los anuncios tienen que llevar `utm_source` (instagram, facebook, google, tiktok), `utm_campaign` y, si hay varias piezas, `utm_content`. La tienda los guarda 30 días y los manda con el pedido.

Variable opcional: `FIRMA_SECRET` (firma de los links de reseñas y bajas; si falta, usa la clave de Supabase).
