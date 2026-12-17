// Lista de espera del lanzamiento (tienda/espera.html). Si el mail ya está anotado, responde ok igual.
const db = require("./_lib/db");
const texto = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const mail = texto(b.mail, 120).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return res.status(400).json({ error: "Revisá el mail: parece que le falta algo." });
  if (!db.hayBase()) return res.status(503).json({ error: "No pudimos anotarte ahora. Probá de nuevo en un rato." });
  const mascota = ["perro", "gato", "los dos"].includes(b.mascota) ? b.mascota : null;
  try {
    if (!(await db.uno("cc_espera", mail, "mail")))
      await db.insertar("cc_espera", { mail, nombre: texto(b.nombre, 80) || null, wa: texto(b.wa, 30) || null, mascota, origen: texto(b.origen, 60) || null, utm_source: texto(b.utm_source, 40) || null, utm_campaign: texto(b.utm_campaign, 80) || null });
  } catch (e) {
    if (!/409|duplicate/.test(e.message)) {
      console.error("espera", e.message);
      return res.status(503).json({ error: "No pudimos anotarte ahora. Probá de nuevo en un rato." });
    }
  }
  return res.status(200).json({ ok: true });
};
