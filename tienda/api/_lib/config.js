// Interruptores. Todo arranca apagado: hasta que el dueño los prenda en Vercel,
// el sistema no le escribe a clientes ni a proveedores y le manda todo a él.
const prendido = (k) => process.env[k] === "1";
const { proveedores: PROVEEDORES, productos: PRODUCTOS_PROV } = require("../_proveedores.json");

module.exports = {
  PROVEEDORES,
  PRODUCTOS_PROV,
  autoCliente: () => prendido("AUTO_CLIENTE"), // mails al cliente: confirmación, en camino, entregado
  autoProveedor: () => prendido("AUTO_PROVEEDOR"), // mail con la orden de compra al proveedor que tenga mail cargado
  sitio: (req) => process.env.SITE_URL || (req ? `https://${req.headers["x-forwarded-host"] || req.headers.host}` : ""),
};
