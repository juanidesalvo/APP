// Seguimiento público: con el número de pedido devuelve solo el estado y el envío, sin datos personales.
const db = require("./_lib/db");
const { ESTADOS } = require("./_lib/cliente");

module.exports = async (req, res) => {
  const id = String(req.query.pedido || "").trim().toUpperCase();
  if (!/^CC-[A-Z0-9]{4,}$/.test(id)) return res.status(400).json({ error: "Número de pedido inválido." });
  if (!db.hayBase()) return res.status(503).json({ error: "El seguimiento todavía no está habilitado." });
  const p = await db.uno("cc_pedidos", id);
  if (!p) return res.status(404).json({ error: "No encontramos ese pedido. Revisá el número." });
  const e = p.envio || {};
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ pedido: p.id, estado: p.estado, texto: ESTADOS[p.estado] || p.estado, empresa: e.empresa || null, codigo: e.codigo || null, link: e.link || null });
};
