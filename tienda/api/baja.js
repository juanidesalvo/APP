// Baja de los mails de marketing (carrito, recompra, reseñas, premios). Los avisos del pedido siguen llegando.
const db = require("./_lib/db");
const { valida } = require("./_lib/firma");

const pagina = (t) => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cucha Club</title></head>
<body style="margin:0;background:#f6f1e7;font-family:Arial,sans-serif;color:#1d2340;display:grid;place-items:center;min-height:100vh"><div style="background:#fff;border-radius:18px;padding:28px;max-width:420px;margin:16px;text-align:center"><h1 style="font-size:22px">${t[0]}</h1><p style="color:#6b7088">${t[1]}</p><p><a href="/" style="color:#e63946;font-weight:700">Ir a la tienda</a></p></div></body></html>`;

module.exports = async (req, res) => {
  const mail = String(req.query.m || "").trim().toLowerCase();
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  if (!mail || !valida(req.query.t, "baja", mail)) return res.status(400).send(pagina(["El link no es válido", "Respondé cualquier mail nuestro pidiendo la baja y la hacemos a mano."]));
  try {
    if (!(await db.uno("cc_bajas", mail, "mail"))) await db.insertar("cc_bajas", { mail });
  } catch (e) {
    console.error("baja", e.message);
    return res.status(503).send(pagina(["No pudimos hacer la baja", "Probá de nuevo en un rato o respondé el mail pidiendo la baja."]));
  }
  return res.status(200).send(pagina(["Listo, no te mandamos más", "No vas a recibir más recordatorios ni promociones. Los avisos de tus pedidos siguen llegando."]));
};
