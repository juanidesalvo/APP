// Reseñas: POST las guarda (desde el link firmado del mail); GET devuelve las aprobadas de un producto.
const db = require("./_lib/db");
const { valida } = require("./_lib/firma");
const { alDueno, esc } = require("./_lib/mail");
const texto = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (!db.hayBase()) return res.status(503).json({ error: "Todavía no está habilitado." });
  if (req.method === "GET") {
    const prod = texto(req.query.producto, 10);
    if (!/^a\d+$/.test(prod)) return res.status(400).json({ error: "Producto inválido." });
    const r = await db.listar("cc_resenas", `producto=eq.${prod}&publicar=is.true&order=creado.desc&limit=30&select=estrellas,texto,nombre,creado`);
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.status(200).json({ resenas: r });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const pedido = texto(b.p, 20), prod = texto(b.i, 10), e = Math.round(Number(b.e));
  if (!valida(b.t, "resena", pedido)) return res.status(403).json({ error: "El link no es válido. Usá el del mail." });
  if (!(e >= 1 && e <= 5)) return res.status(400).json({ error: "Elegí de 1 a 5 estrellas." });
  const p = await db.uno("cc_pedidos", pedido);
  if (!p || !p.items.some((i) => i.id === prod)) return res.status(404).json({ error: "No encontramos ese producto en tu pedido." });
  const nombre = texto(b.nombre, 40) || String(p.cliente.nombre || "").split(" ")[0];
  const fila = { pedido, producto: prod, estrellas: e, texto: texto(b.texto, 800) || null, nombre };
  const ya = await db.listar("cc_resenas", `pedido=eq.${encodeURIComponent(pedido)}&producto=eq.${prod}`);
  if (ya.length) await db.actualizar("cc_resenas", `id=eq.${ya[0].id}`, { estrellas: e, texto: fila.texto ?? ya[0].texto, nombre });
  else await db.insertar("cc_resenas", fila);
  if (fila.texto || e <= 3) {
    const item = p.items.find((i) => i.id === prod);
    await alDueno(`Reseña de ${e} estrella(s): ${item.t}`, `<p><b>${esc(nombre)}</b> (${esc(pedido)}) le puso ${e}/5 a ${esc(item.t)}.</p>${fila.texto ? `<p>"${esc(fila.texto)}"</p>` : ""}${e <= 3 ? "<p style=\"color:#b00\">Conviene escribirle para solucionarlo.</p>" : ""}<p>Para mostrarla en la tienda, aprobala en el panel.</p>`);
  }
  return res.status(200).json({ ok: true });
};
