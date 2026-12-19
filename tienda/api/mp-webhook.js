// Mercado Pago avisa acá cada cambio de un pago. Se consulta el pago en Mercado Pago (la fuente de verdad),
// y si está aprobado el pedido pasa a "pagado": aviso al dueño, mail al cliente y armado de compras.
const crypto = require("crypto");
const db = require("./_lib/db");
const { alDueno, esc, plata } = require("./_lib/mail");
const { avisarCliente, detalle } = require("./_lib/cliente");
const { procesar } = require("./_lib/procesar");
const { PRODUCTOS_PROV, sitio } = require("./_lib/config");
const cupones = require("./_lib/cupones");
const { premiarReferido } = require("./_lib/crecimiento");

// Firma x-signature de Mercado Pago. Si no hay clave cargada, se confía igual en la consulta del pago.
function firmaValida(req, id) {
  const clave = process.env.MP_WEBHOOK_SECRET;
  if (!clave) return true;
  const partes = Object.fromEntries(String(req.headers["x-signature"] || "").split(",").map((x) => x.trim().split("=")));
  if (!partes.ts || !partes.v1) return false;
  const manifiesto = `id:${String(id).toLowerCase()};request-id:${req.headers["x-request-id"] || ""};ts:${partes.ts};`;
  const esperado = crypto.createHmac("sha256", clave).update(manifiesto).digest("hex");
  return esperado.length === partes.v1.length && crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(partes.v1));
}

module.exports = async (req, res) => {
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const tipo = body.type || req.query.type || req.query.topic;
  const id = (body.data && body.data.id) || req.query["data.id"] || req.query.id;
  if (tipo !== "payment" || !id) return res.status(200).json({ ok: true, ignorado: true });
  if (!firmaValida(req, id)) return res.status(401).json({ error: "firma inválida" });

  const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN || process.env.MP}` } });
  if (!r.ok) return res.status(502).json({ error: "no se pudo consultar el pago" }); // Mercado Pago reintenta
  const pago = await r.json();
  const pedidoId = (pago.metadata && pago.metadata.pedido) || String(pago.external_reference || "").split(" | ")[0];
  if (!pedidoId || !db.hayBase()) return res.status(200).json({ ok: true, sinPedido: true });

  const p = await db.uno("cc_pedidos", pedidoId);
  if (!p) return res.status(200).json({ ok: true, sinPedido: true });

  if (pago.status === "approved") {
    if (Number(pago.transaction_amount) + 1 < Number(p.total)) {
      await db.actualizar("cc_pedidos", `id=eq.${p.id}`, { estado: "problema", historial: db.nota(p.historial, `Pago ${id} por ${pago.transaction_amount}, menor al total`) });
      await alDueno(`Revisar pedido ${p.id}`, `<p>Mercado Pago aprobó ${plata(pago.transaction_amount)} pero el pedido es de ${plata(p.total)}. Quedó marcado como problema.</p>`);
      return res.status(200).json({ ok: true });
    }
    // Solo el primer aviso cambia el estado: los repetidos no hacen nada.
    const cambiados = await db.actualizar("cc_pedidos", `id=eq.${p.id}&estado=eq.esperando_pago`, { estado: "pagado", mp_pago_id: String(id), pagado_en: new Date().toISOString(), historial: db.nota(p.historial, `Pago ${id} aprobado`) });
    if (!cambiados.length) return res.status(200).json({ ok: true, repetido: true });
    const ped = cambiados[0];

    const costo = ped.items.reduce((s, i) => s + (PRODUCTOS_PROV[i.id] ? PRODUCTOS_PROV[i.id].costo * i.q : 0), 0);
    const sinCosto = ped.items.filter((i) => !PRODUCTOS_PROV[i.id]).length;
    // Cupón usado: suma un uso y, si era el código de un amigo, le manda su premio.
    let referido = null, premio = false;
    try {
      if (ped.cupon && !cupones.FIJOS[ped.cupon]) { const k = await cupones.usar(ped.cupon); premio = await premiarReferido(k, ped, sitio(req)); }
      referido = await cupones.codigoReferido(ped);
    } catch (e) { console.error("referidos", e.message); }
    const mandado = await avisarCliente(ped, "pagado", sitio(req), { referido });
    let compras = { html: "" };
    try { compras = await procesar(); } catch (e) { console.error("procesar", e.message); }
    await alDueno(`Venta ${ped.id}: ${plata(ped.total)}`, `<p><b>${esc(ped.cliente.nombre)}</b> · ${esc(ped.cliente.wa)} · ${esc(ped.cliente.mail)}</p>${detalle(ped)}
      <p>Costo mayorista ${plata(costo)}${sinCosto ? ` (sin contar ${sinCosto} producto/s sin proveedor)` : ""}. Margen bruto antes de comisión y envío: ${plata(ped.total - ped.envio_cobrado - costo)}.</p>
      <p>${mandado ? "El cliente ya recibió su confirmación por mail." : "Al cliente no se le mandó mail (falta configurar el correo o los avisos están apagados)."}</p>
      ${ped.cupon ? `<p>Usó el cupón ${esc(ped.cupon)}${premio ? "; quien se lo pasó ya recibió su 10 % de premio" : ""}.</p>` : ""}
      ${ped.origen ? `<p>Llegó desde ${esc(ped.origen.fuente || "?")}${ped.origen.campana ? `, campaña ${esc(ped.origen.campana)}` : ""}.</p>` : ""}${compras.html}`);
  } else if (["rejected", "cancelled", "refunded", "charged_back"].includes(pago.status) && ["esperando_pago", "pagado"].includes(p.estado)) {
    await db.actualizar("cc_pedidos", `id=eq.${p.id}`, { estado: p.estado === "pagado" ? "problema" : "esperando_pago", historial: db.nota(p.historial, `Pago ${id}: ${pago.status}`) });
    if (p.estado === "pagado") await alDueno(`Pago ${pago.status} en ${p.id}`, `<p>Mercado Pago marcó el pago del pedido ${esc(p.id)} como ${esc(pago.status)}. Revisalo antes de comprar.</p>`);
  }
  return res.status(200).json({ ok: true });
};
