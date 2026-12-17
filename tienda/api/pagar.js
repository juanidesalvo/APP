// Crea el pago en Mercado Pago (Checkout Pro) y devuelve la dirección a la que va el cliente.
// La credencial se lee de la variable de entorno MP_ACCESS_TOKEN; nunca va en el código.
const PRODUCTOS = require("./_productos.json");
const DESC = 0.05, MIN_GRATIS = 60000, ENVIO = 4500;

const texto = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return res.status(503).json({ error: "El pago todavía no está habilitado. No se cobró nada." });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const pedidos = Array.isArray(body.items) ? body.items.slice(0, 40) : [];
  const c = body.cliente || {};
  const cliente = { nombre: texto(c.nombre, 80), dir: texto(c.dir, 120), barrio: texto(c.barrio, 60), wa: texto(c.wa, 30), mail: texto(c.mail, 120) };
  if (!cliente.nombre || !cliente.dir || !cliente.barrio || !cliente.wa || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cliente.mail))
    return res.status(400).json({ error: "Faltan datos de entrega o el mail no es válido." });

  // Los precios salen siempre de la lista del servidor, nunca de lo que manda el navegador.
  const items = [];
  let neto = 0, auto = false;
  for (const l of pedidos) {
    const p = PRODUCTOS[l && l.id], q = Math.floor(Number(l && l.q));
    if (!p || !(q >= 1 && q <= 20)) return res.status(400).json({ error: "Hay un producto que ya no está disponible. Actualizá la página." });
    const precio = Math.round(p.p * (l.a ? 1 - DESC : 1));
    if (l.a) auto = true;
    neto += precio * q;
    items.push({ id: l.id, title: p.t + (l.a ? ` (envío automático cada ${[2, 4, 6, 8].includes(l.f) ? l.f : 4} semanas)` : ""), quantity: q, unit_price: precio, currency_id: "ARS" });
  }
  if (!items.length) return res.status(400).json({ error: "El carrito está vacío." });
  if (!auto && neto < MIN_GRATIS) items.push({ id: "envio", title: "Envío a domicilio", quantity: 1, unit_price: ENVIO, currency_id: "ARS" });

  const pedido = "PL-" + Date.now().toString(36).toUpperCase();
  const sitio = process.env.SITE_URL || `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  const vuelta = (estado) => `${sitio}/?pago=${estado}&pedido=${pedido}`;
  const entrega = `${cliente.nombre} | ${cliente.wa} | ${cliente.dir}, ${cliente.barrio}`;

  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items,
      payer: { name: cliente.nombre, email: cliente.mail },
      back_urls: { success: vuelta("aprobado"), pending: vuelta("pendiente"), failure: vuelta("fallido") },
      auto_return: "approved",
      // Se ve en el detalle del cobro en Mercado Pago: número de pedido y a dónde entregar.
      external_reference: `${pedido} | ${entrega}`.slice(0, 256),
      metadata: { pedido, ...cliente },
      statement_descriptor: "PLATO LLENO",
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.init_point) {
    console.error("Mercado Pago rechazó la preferencia", r.status, j && j.message);
    return res.status(502).json({ error: "Mercado Pago no pudo abrir el pago. No se cobró nada. Probá de nuevo en un rato." });
  }
  console.log("Pedido creado", pedido, entrega, items.map((i) => `${i.quantity} x ${i.title}`).join("; "));
  return res.status(200).json({ url: j.init_point, pedido });
};
