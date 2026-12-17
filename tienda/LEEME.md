# Tienda Plato Lleno

Sitio estático (`index.html` + `img/`) con una función de Vercel (`api/pagar.js`) que crea el pago en Mercado Pago.

- Los precios que se cobran salen de `api/_productos.json`. Si cambia un precio en `index.html`, hay que cambiarlo ahí también.
- La credencial de Mercado Pago va en Vercel, en la variable de entorno `MP_ACCESS_TOKEN` (Production). Nunca en el código.
- Sin esa variable, el botón de pago avisa que el pago no está habilitado y no cobra nada.
