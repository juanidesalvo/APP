# Tienda Cucha Club

Sitio estático (`index.html`, `img/`, `prod/`, `vid/`) con una función de Vercel (`api/pagar.js`) que crea el pago en Mercado Pago.

Pedidos, mails a clientes, cupones, reseñas y panel del dueño: ver `AUTOMATICO.md`.

- Los precios que se cobran salen de `api/_productos.json`. Si cambia un precio en `index.html`, hay que cambiarlo ahí también.
- Combos (8 %), cupones (`HOLA10`, 10 %), envío gratis desde $50.000 y costo de envío por código postal están definidos dos veces, con los mismos valores: en `index.html` (lo que ve el cliente) y en `api/pagar.js` (lo que se cobra). Cambiarlos en los dos lados.
- Datos de contacto de la tienda: constante `TIENDA` al comienzo del script de `index.html` (WhatsApp, mail, Instagram, razón social, CUIT, domicilio). Lo que queda vacío no se muestra. Sin WhatsApp ni mail, el botón de arrepentimiento y el seguimiento avisan que el mensaje no se envió.
- La credencial de Mercado Pago va en Vercel, en la variable de entorno `MP_ACCESS_TOKEN` (Production). Nunca en el código.
- Sin esa variable, el botón de pago avisa que el pago no está habilitado y no cobra nada.
