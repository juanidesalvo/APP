// Panel del dueño (admin.html). Protegido con la clave ADMIN_KEY que se carga en Vercel.
const crypto = require("crypto");
const db = require("./_lib/db");
const { avisarCliente } = require("./_lib/cliente");
const { sitio } = require("./_lib/config");
const { numeros } = require("./_lib/numeros");

function autorizado(req) {
  const k = process.env.ADMIN_KEY || "", v = String(req.headers["x-clave"] || "");
  return k.length >= 12 && v.length === k.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(v));
}
const texto = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

async function pasoPedido(p, paso, envio, req) {
  const cambios = { estado: paso, historial: db.nota(p.historial, `Marcado ${paso} desde el panel`) };
  if (paso === "entregado") cambios.entregado_en = new Date().toISOString();
  if (envio) cambios.envio = envio;
  const [n] = await db.actualizar("cc_pedidos", `id=eq.${encodeURIComponent(p.id)}`, cambios);
  const mail = await avisarCliente(n, paso, sitio(req));
  return { id: n.id, estado: n.estado, mailCliente: mail };
}

module.exports = async (req, res) => {
  if (!autorizado(req)) return res.status(401).json({ error: "Clave incorrecta." });
  if (!db.hayBase()) return res.status(503).json({ error: "Falta conectar la base de pedidos." });
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET" && req.query.vista === "numeros") {
    const dias = [7, 30, 90].includes(Number(req.query.dias)) ? Number(req.query.dias) : 30;
    return res.status(200).json(await numeros(dias));
  }
  if (req.method === "GET" && req.query.vista === "resenas") {
    return res.status(200).json({ resenas: await db.listar("cc_resenas", "order=creado.desc&limit=200") });
  }
  if (req.method === "GET") {
    const [pedidos, compras] = await Promise.all([
      db.listar("cc_pedidos", "estado=neq.esperando_pago&order=creado.desc&limit=100"),
      db.listar("cc_compras", "order=creado.desc&limit=50"),
    ]);
    return res.status(200).json({ pedidos, compras });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const envio = b.empresa || b.codigo || b.link ? { empresa: texto(b.empresa, 40), codigo: texto(b.codigo, 60), link: /^https:\/\//.test(b.link || "") ? texto(b.link, 300) : "" } : null;

  if (b.gasto) {
    const g = b.gasto, monto = Math.round(Number(g.monto));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.fecha || "") || !texto(g.canal, 30) || !(monto > 0)) return res.status(400).json({ error: "Completá fecha, canal y monto." });
    return res.status(200).json(await db.insertar("cc_gastos", { fecha: g.fecha, canal: texto(g.canal, 30).toLowerCase(), campana: texto(g.campana, 80).toLowerCase() || null, monto }));
  }
  if (b.borrarGasto) {
    await db.q(`cc_gastos?id=eq.${Number(b.borrarGasto)}`, { method: "DELETE" });
    return res.status(200).json({ ok: true });
  }
  if (b.resena) {
    const [r] = await db.actualizar("cc_resenas", `id=eq.${Number(b.resena)}`, { publicar: Boolean(b.publicar) });
    return res.status(r ? 200 : 404).json(r || { error: "No existe esa reseña." });
  }
  if (b.pedido) {
    if (!["en_camino", "entregado", "cancelado", "problema"].includes(b.accion)) return res.status(400).json({ error: "Acción inválida." });
    const p = await db.uno("cc_pedidos", b.pedido);
    if (!p) return res.status(404).json({ error: "No existe ese pedido." });
    return res.status(200).json(await pasoPedido(p, b.accion, envio, req));
  }
  if (b.compra) {
    if (!["pagada", "retirada", "problema"].includes(b.accion)) return res.status(400).json({ error: "Acción inválida." });
    const c = await db.uno("cc_compras", b.compra);
    if (!c) return res.status(404).json({ error: "No existe esa compra." });
    await db.actualizar("cc_compras", `id=eq.${encodeURIComponent(c.id)}`, { estado: b.accion, historial: db.nota(c.historial, `Marcada ${b.accion} desde el panel`) });
    const hechos = [];
    // Cuando la mensajería retira, los pedidos de esa compra pasan a "en camino" y se avisa a cada cliente.
    if (b.accion === "retirada")
      for (const id of c.pedidos) {
        const p = await db.uno("cc_pedidos", id);
        if (p && p.estado === "comprado") hechos.push(await pasoPedido(p, "en_camino", envio || { empresa: "mensajería en moto" }, req));
      }
    return res.status(200).json({ compra: c.id, estado: b.accion, pedidos: hechos });
  }
  return res.status(400).json({ error: "Falta el pedido o la compra." });
};
