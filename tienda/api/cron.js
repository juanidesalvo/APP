// Corre todos los días (vercel.json). Arma las compras pendientes y le manda el resumen al dueño.
const { procesar } = require("./_lib/procesar");
const { alDueno } = require("./_lib/mail");
const db = require("./_lib/db");

module.exports = async (req, res) => {
  const clave = process.env.CRON_SECRET;
  if (clave && req.headers.authorization !== `Bearer ${clave}`) return res.status(401).json({ error: "no autorizado" });
  if (!db.hayBase()) return res.status(200).json({ ok: true, sinBase: true });
  const r = await procesar();
  const abiertas = await db.listar("cc_pedidos", "estado=in.(comprado,en_camino)&select=id,estado,creado");
  const viejos = abiertas.filter((p) => Date.now() - new Date(p.creado).getTime() > 6 * 86400000);
  const extra = viejos.length ? `<p style="color:#b00">Pedidos con más de 6 días sin entregar: ${viejos.map((p) => `${p.id} (${p.estado})`).join(", ")}.</p>` : "";
  if (r.hayNovedad || extra) await alDueno("Resumen del día de Cucha Club", r.html + extra);
  return res.status(200).json({ ok: true, novedad: r.hayNovedad });
};
