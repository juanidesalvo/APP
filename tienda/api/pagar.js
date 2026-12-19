// Crea el pago en Mercado Pago (Checkout Pro) y devuelve la dirección a la que va el cliente.
// La credencial se lee de la variable de entorno MP_ACCESS_TOKEN; nunca va en el código.
// Precios, combos, cupones y envío se calculan acá: nunca se confía en lo que manda el navegador.
const PRODUCTOS = require("./_productos.json");
const db = require("./_lib/db");
const cupones = require("./_lib/cupones");
const MIN_GRATIS = 50000, COMBO = 0.08, CUPONES = { HOLA10: 0.1 };
const COMBOS = [
  { n: "Perro feliz", ids: ["a15", "a18", "a13"] },
  { n: "Cuidado en casa", ids: ["a2", "a18"] },
  { n: "Paseo completo", ids: ["a13", "a19", "a20"] },
  { n: "Primer perro", ids: ["a13", "a15", "a20", "a19"] },
  { n: "Verano fresco", ids: ["a22", "a15", "a19"] },
  { n: "Adiestramiento", ids: ["a24", "a15", "a13"] },
  { n: "Tarde en casa", ids: ["a23", "a15"] },
  { n: "Paseo largo", ids: ["a21", "a13"] },
];

const texto = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

// Mismas zonas que muestra la tienda.
function zona(cp) {
  const n = parseInt(String(cp || "").replace(/\D/g, "").slice(0, 4), 10);
  if (!(n >= 1000 && n <= 9499)) return null;
  if (n < 1500) return { z: "CABA", c: 4500 };
  if (n < 1900) return { z: "Gran Buenos Aires", c: 4500 };
  return { z: "interior del país", c: 7500 };
}

function calcular(pedidos, cupon, cp) {
  const cant = {};
  for (const l of pedidos) {
    const q = Math.floor(Number(l && l.q));
    if (!l || !PRODUCTOS[l.id] || !(q >= 1 && q <= 20)) return { error: "Hay un producto que ya no está disponible. Actualizá la página." };
    cant[l.id] = (cant[l.id] || 0) + q;
  }
  const ids = Object.keys(cant);
  if (!ids.length) return { error: "El carrito está vacío." };
  const z = zona(cp);
  if (!z) return { error: "El código postal no es válido." };
  const sub = ids.reduce((s, id) => s + PRODUCTOS[id].p * cant[id], 0);
  // 8 % sobre cada producto que forma parte de algún combo completo. Un producto que está en dos combos se descuenta una sola vez.
  const enCombo = {};
  for (const c of COMBOS) {
    const k = Math.min(...c.ids.map((id) => cant[id] || 0));
    if (k > 0) for (const id of c.ids) enCombo[id] = Math.max(enCombo[id] || 0, k);
  }
  const dCombo = Object.keys(enCombo).reduce((s, id) => s + enCombo[id] * PRODUCTOS[id].p, 0) * COMBO;
  const cup = CUPONES[String(cupon || "").toUpperCase()] || 0;
  const desc = Math.round(Math.max(dCombo, sub * cup));
  const neto = sub - desc;
  const envio = neto >= MIN_GRATIS ? 0 : z.c;
  // Mercado Pago no acepta renglones negativos: el descuento se reparte en el precio de cada producto.
  const items = ids.map((id) => ({ id, title: PRODUCTOS[id].t, quantity: cant[id], unit_price: Math.round((PRODUCTOS[id].p * neto) / sub * 100) / 100, currency_id: "ARS" }));
  const cobrado = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const ajuste = Math.round((neto - cobrado) * 100) / 100;
  if (ajuste > 0) items.push({ id: "ajuste", title: "Ajuste por redondeo", quantity: 1, unit_price: ajuste, currency_id: "ARS" });
  if (ajuste < 0) { const i = items.find((x) => x.quantity === 1) || items[0]; i.unit_price = Math.round((i.unit_price + ajuste / i.quantity) * 100) / 100; }
  if (envio) items.push({ id: "envio", title: `Envío a ${z.z}`, quantity: 1, unit_price: envio, currency_id: "ARS" });
  return { items, sub, desc, neto, envio, total: neto + envio, zona: z.z };
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  // En Vercel la variable quedó guardada con el nombre corto MP; se aceptan los dos.
  const token = process.env.MP_ACCESS_TOKEN || process.env.MP;
  if (!token) return res.status(503).json({ error: "El pago todavía no está habilitado. No se cobró nada." });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const c = body.cliente || {};
  const cliente = { nombre: texto(c.nombre, 80), dir: texto(c.dir, 120), barrio: texto(c.barrio, 60), cp: texto(c.cp, 8), wa: texto(c.wa, 30), mail: texto(c.mail, 120) };
  if (!cliente.nombre || !cliente.dir || !cliente.barrio || !cliente.wa || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cliente.mail))
    return res.status(400).json({ error: "Faltan datos de entrega o el mail no es válido." });

  let cup = { tasa: 0, cupon: "" };
  try { cup = await cupones.validar(body.cupon, cliente.mail); } catch (e) { console.error("cupon", e.message); cup = { error: "No pudimos revisar el cupón. Sacalo o probá de nuevo en un rato." }; }
  if (cup.error) return res.status(400).json({ error: cup.error });
  // Los cupones de referidos y premios se validaron recién contra la base: se suman a la lista para este cálculo.
  if (cup.cupon) CUPONES[cup.cupon] = cup.tasa;
  const k = calcular(Array.isArray(body.items) ? body.items.slice(0, 40) : [], cup.cupon, cliente.cp);
  const o = body.origen || {};
  const origen = o.s || o.c ? { fuente: texto(o.s, 40), campana: texto(o.c, 80), anuncio: texto(o.n, 80) } : null;
  if (k.error) return res.status(400).json({ error: k.error });

  const pedido = "CC-" + Date.now().toString(36).toUpperCase();
  const sitio = process.env.SITE_URL || `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  const vuelta = (estado) => `${sitio}/?pago=${estado}&pedido=${pedido}`;
  const entrega = `${cliente.nombre} | ${cliente.wa} | ${cliente.dir}, ${cliente.barrio} (CP ${cliente.cp})`;

  // El pedido se guarda antes de cobrar; cuando Mercado Pago avisa el pago, pasa a "pagado" y arranca el circuito.
  if (db.hayBase()) {
    try {
      await db.insertar("cc_pedidos", {
        id: pedido, cliente, total: k.total, envio_cobrado: k.envio, cupon: cup.cupon || null, origen,
        items: k.items.filter((i) => PRODUCTOS[i.id]).map((i) => ({ id: i.id, t: i.title, q: i.quantity, p: i.unit_price })),
        historial: db.nota([], `Pedido creado${k.desc ? `, descuento ${k.desc}` : ""}`),
      });
    } catch (e) {
      console.error("No se pudo guardar el pedido", pedido, e.message);
      return res.status(503).json({ error: "No pudimos registrar el pedido. No se cobró nada. Probá de nuevo en un rato." });
    }
  }

  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: k.items,
      payer: { name: cliente.nombre, email: cliente.mail },
      back_urls: { success: vuelta("aprobado"), pending: vuelta("pendiente"), failure: vuelta("fallido") },
      auto_return: "approved",
      // Se ve en el detalle del cobro en Mercado Pago: número de pedido y a dónde entregar.
      external_reference: `${pedido} | ${entrega}`.slice(0, 256),
      metadata: { pedido, ...cliente, descuento: k.desc, cupon: cup.cupon },
      statement_descriptor: "CUCHA CLUB",
      notification_url: `${sitio}/api/mp-webhook?source_news=webhooks`,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.init_point) {
    console.error("Mercado Pago rechazó la preferencia", r.status, j && j.message);
    return res.status(502).json({ error: "Mercado Pago no pudo abrir el pago. No se cobró nada. Probá de nuevo en un rato." });
  }
  console.log("Pedido creado", pedido, entrega, k.items.map((i) => `${i.quantity} x ${i.title}`).join("; "));
  return res.status(200).json({ url: j.init_point, pedido });
};
module.exports.calcular = calcular;
