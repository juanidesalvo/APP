// Interruptores. Lo que le escribe a proveedores arranca apagado: hasta que el dueño lo prenda en Vercel,
// el sistema le manda las órdenes de compra a él.
const prendido = (k) => process.env[k] === "1";
const { proveedores: PROVEEDORES, productos: PRODUCTOS_PROV } = require("../_proveedores.json");

module.exports = {
  PROVEEDORES,
  PRODUCTOS_PROV,
  // Mails al cliente (confirmación, en camino, entregado): prendidos por decisión del dueño (17/12/2026); AUTO_CLIENTE=0 los apaga.
  autoCliente: () => process.env.AUTO_CLIENTE !== "0",
  autoProveedor: () => prendido("AUTO_PROVEEDOR"), // mail con la orden de compra al proveedor que tenga mail cargado
  sitio: (req) => process.env.SITE_URL || (req ? `https://${req.headers["x-forwarded-host"] || req.headers.host}` : ""),
};
