// Corre todos los días (vercel.json). Arma las compras pendientes y le manda el resumen al dueño.
const { procesar } = require("./_lib/procesar");
const { alDueno } = require("./_lib/mail");
const db = require("./_lib/db");
const crecimiento = require("./_lib/crecimiento");
const { sitio } = require("./_lib/config");

module.exports = async (req, res) => {
  const clave = process.env.CRON_SECRET;
  if (clave && req.headers.authorization !== `Bearer ${clave}`) return res.status(401).json({ error: "no autorizado" });
  if (!db.hayBase()) return res.status(200).json({ ok: true, sinBase: true });
  const r = await procesar();
  let c = { carritos: 0, resenas: 0, recompras: 0 };
  try { c = await crecimiento.todo(sitio(req)); } catch (e) { console.error("crecimiento", e.message); }
  const enviados = c.carritos + c.resenas + c.recompras ? `<p>Mails automáticos de hoy: ${c.carritos} carrito(s) abandonado(s), ${c.resenas} pedido(s) de reseña, ${c.recompras} recompra(s).</p>` : "";
  const abiertas = await db.listar("cc_pedidos", "estado=in.(comprado,en_camino)&select=id,estado,creado");
  const viejos = abiertas.filter((p) => Date.now() - new Date(p.creado).getTime() > 6 * 86400000);
  const extra = viejos.length ? `<p style="color:#b00">Pedidos con más de 6 días sin entregar: ${viejos.map((p) => `${p.id} (${p.estado})`).join(", ")}.</p>` : "";
  if (r.hayNovedad || extra || enviados) await alDueno("Resumen del día de Cucha Club", r.html + extra + enviados);
  return res.status(200).json({ ok: true, novedad: r.hayNovedad, ...c });
};
