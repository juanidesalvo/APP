// Mails que traen ventas solos: carrito abandonado, pedido de reseña, recompra y premio por referido.
// Los corre el cron diario. Nunca a quien pidió la baja; un solo mail de cada tipo por pedido.
const db = require("./db");
const PRODUCTOS = require("../_productos.json");
const RECOMPRA = require("../_recompra.json");
const { enviar, esc, plata } = require("./mail");
const { plantilla, productos, caja, boton, primerNombre, C, FUENTE } = require("./cliente");
const { firmar } = require("./firma");
const cupones = require("./cupones");
const { autoCliente } = require("./config");

const DIA = 86400000, HORA = 3600000;
const minusc = (m) => String(m || "").trim().toLowerCase();
const linkBaja = (sitio, mail) => `${sitio}/api/baja?m=${encodeURIComponent(minusc(mail))}&t=${firmar("baja", minusc(mail))}`;
const linkCarrito = (sitio, items, cupon) => `${sitio}/?carrito=${items.map((i) => `${i.id}.${i.q}`).join(",")}${cupon ? `&cupon=${encodeURIComponent(cupon)}` : ""}`;

async function bajas() {
  return new Set((await db.listar("cc_bajas", "select=mail")).map((b) => b.mail));
}

function tarjetas(ids, sitio) {
  const lista = ids.filter((id) => PRODUCTOS[id]).slice(0, 3);
  const celdas = lista.map((id) => `<td width="33%" valign="top" style="padding:0 5px">
      <a href="${linkCarrito(sitio, [{ id, q: 1 }])}" style="text-decoration:none">
      <img src="${sitio}/prod/${id}.jpg" width="160" alt="" style="display:block;width:100%;max-width:160px;height:auto;border-radius:12px;background:${C.crema}">
      <div style="${FUENTE};font-size:14px;line-height:18px;font-weight:700;color:${C.noche};margin-top:8px">${esc(PRODUCTOS[id].t)}</div>
      <div style="${FUENTE};font-size:14px;color:${C.rojo};font-weight:800;margin-top:2px">${plata(PRODUCTOS[id].p)}</div>
      <div style="${FUENTE};font-size:13px;color:${C.noche};text-decoration:underline;margin-top:4px">Agregar al carrito</div></a></td>`).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px"><tr>${celdas}</tr></table>`;
}

function cajaCupon(codigo, texto) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td align="center" style="background:${C.amarillo};border-radius:16px;padding:18px;${FUENTE}">
    <div style="font-size:14px;color:${C.noche}">${texto}</div>
    <div style="display:inline-block;background:#ffffff;color:${C.noche};font-size:22px;font-weight:800;letter-spacing:2px;padding:8px 18px;border-radius:12px;margin-top:8px">${esc(codigo)}</div></td></tr></table>`;
}

const fila = (html) => `<tr><td style="padding:24px 28px 4px;${FUENTE}">${html}</td></tr>`;

// --- Mails ---
function mailCarrito(p, sitio) {
  const nombre = esc(primerNombre(p));
  return {
    asunto: `${nombre ? nombre + ", t" : "T"}e guardamos el carrito`,
    html: plantilla({
      asunto: "Te guardamos el carrito", previa: "Tus productos siguen esperándote. Terminá la compra en un toque.", sitio, baja: linkBaja(sitio, p.cliente.mail),
      fondo: C.amarillo, tinta: C.noche, etiqueta: "Tu carrito", titulo: "¿Te quedó algo pendiente?",
      bajada: "El pago no se completó, así que no se cobró nada. Dejamos tu carrito listo por si lo querés terminar.",
      cuerpo: fila(`<div style="font-size:18px;font-weight:800;color:${C.noche}">Lo que elegiste</div>${productos(p, sitio)}
        ${boton("Terminar mi compra", linkCarrito(sitio, p.items, p.cupon))}
        <div style="font-size:13px;color:${C.gris};text-align:center">Si tuviste un problema con el pago, respondé este mail y te ayudamos.</div>`),
    }),
  };
}

function mailResena(p, sitio) {
  const nombre = esc(primerNombre(p));
  const estrellas = (id) => [1, 2, 3, 4, 5].map((e) => `<a href="${sitio}/resena.html?p=${encodeURIComponent(p.id)}&i=${id}&e=${e}&t=${firmar("resena", p.id)}" style="text-decoration:none;font-size:30px;line-height:34px;color:${C.amarillo}">&#9733;</a>`).join("&nbsp;");
  const filas = p.items.map((i) => `<tr><td width="76" style="padding:14px 0;border-bottom:1px solid ${C.linea}"><img src="${sitio}/prod/${i.id}.jpg" width="64" height="64" alt="" style="display:block;width:64px;height:64px;border-radius:12px;background:${C.crema}"></td>
      <td style="padding:14px 8px;border-bottom:1px solid ${C.linea};${FUENTE}"><div style="font-size:15px;font-weight:700;color:${C.noche}">${esc(i.t)}</div><div style="margin-top:4px">${estrellas(i.id)}</div></td></tr>`).join("");
  return {
    asunto: `${nombre ? nombre + ", ¿" : "¿"}qué tal lo que compraste?`,
    html: plantilla({
      asunto: "¿Qué tal lo que compraste?", previa: "Tocá las estrellas: son 10 segundos y ayudan a otras familias a elegir.", sitio, baja: linkBaja(sitio, p.cliente.mail),
      fondo: C.noche, tinta: "#ffffff", etiqueta: "Tu opinión", titulo: "¿Qué tal le fue?",
      bajada: "Tocá las estrellas. Son 10 segundos y ayudan a otras familias a elegir.",
      cuerpo: fila(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filas}</table>
        ${caja("¿Algo no salió bien?", "Respondé este mail con una foto y lo solucionamos: lo cambiamos o te devolvemos la plata.")}`),
    }),
  };
}

function mailRecompra(p, sitio, cfg, codigo) {
  const nombre = esc(primerNombre(p));
  const ya = new Set(p.items.map((i) => i.id));
  // Sugeridos que existan en el catálogo y no haya comprado; si quedan menos de 3, se completa con los más elegidos.
  const sug = [...new Set([...cfg.sugeridos, ...RECOMPRA.otros.sugeridos])].filter((id) => PRODUCTOS[id] && (!ya.has(id) || id === "a15")).slice(0, 3);
  return {
    asunto: `${nombre ? nombre + ", u" : "U"}n 10 % para lo que sigue`,
    html: plantilla({
      asunto: "Un 10 % para lo que sigue", previa: "Elegimos algo que combina con lo que compraste, y te dejamos un descuento.", sitio, baja: linkBaja(sitio, p.cliente.mail),
      fondo: C.rojo, tinta: "#ffffff", etiqueta: "Para vos", titulo: "¿Cómo le va con lo nuevo?",
      bajada: `Hace un tiempo te llevamos ${esc(p.items[0].t.toLowerCase())}${p.items.length > 1 ? " y más" : ""}. Esperamos que lo estén disfrutando.`,
      cuerpo: fila(`<div style="font-size:15px;line-height:22px;color:${C.noche}">${esc(cfg.motivo)}</div>${sug.length ? tarjetas(sug, sitio) : ""}
        ${codigo ? cajaCupon(codigo, "Tu 10 % de descuento, válido por 15 días:") : ""}`),
    }),
  };
}

function mailPremio(dueno, amigo, codigo, sitio) {
  return {
    asunto: "Tu código funcionó: te ganaste 10 %",
    html: plantilla({
      asunto: "Te ganaste 10 %", previa: "Alguien compró con tu código. Acá está tu premio.", sitio, baja: linkBaja(sitio, dueno),
      fondo: C.amarillo, tinta: C.noche, etiqueta: "Premio por recomendar", titulo: "¡Gracias por recomendarnos!",
      bajada: `${esc(amigo)} hizo su primera compra con tu código. Te ganaste un 10 % para tu próxima compra.`,
      cuerpo: fila(`${cajaCupon(codigo, "Usalo con este mismo mail. Vale por 90 días:")}${boton("Ir a la tienda", `${sitio}/?cupon=${encodeURIComponent(codigo)}`)}
        <div style="font-size:13px;color:${C.gris};text-align:center">Tu código para compartir sigue activo: cada amigo que compra te suma otro 10 %.</div>`),
    }),
  };
}

// --- Tareas del cron ---
async function marcar(p, tipo) {
  await db.actualizar("cc_pedidos", `id=eq.${encodeURIComponent(p.id)}`, { avisos: { ...(p.avisos || {}), [tipo]: new Date().toISOString() } });
}

async function carritos(sitio, ahora = Date.now(), fuera) {
  const desde = new Date(ahora - 72 * HORA).toISOString(), hasta = new Date(ahora - 2 * HORA).toISOString();
  const lista = await db.listar("cc_pedidos", `estado=eq.esperando_pago&creado=gte.${desde}&creado=lte.${hasta}&order=creado.desc`);
  let n = 0; const vistos = new Set();
  for (const p of lista) {
    const m = minusc(p.cliente.mail);
    if ((p.avisos || {}).carrito || vistos.has(m) || fuera.has(m)) continue;
    vistos.add(m);
    // Si después compró (otro pedido pagado), no se le recuerda nada.
    const despues = await db.listar("cc_pedidos", `cliente->>mail=ilike.${encodeURIComponent(m)}&estado=neq.esperando_pago&creado=gte.${p.creado}&select=id&limit=1`);
    if (despues.length) { await marcar(p, "carrito"); continue; }
    const mm = mailCarrito(p, sitio);
    if (await enviar({ para: p.cliente.mail, asunto: mm.asunto, html: mm.html })) { await marcar(p, "carrito"); n++; }
  }
  return n;
}

async function resenas(sitio, ahora = Date.now(), fuera) {
  const limite = new Date(ahora - 7 * DIA).toISOString();
  const lista = await db.listar("cc_pedidos", `estado=eq.entregado&entregado_en=lte.${limite}&order=entregado_en.asc&limit=50`);
  let n = 0;
  for (const p of lista) {
    if ((p.avisos || {}).resena) continue;
    if (fuera.has(minusc(p.cliente.mail))) { await marcar(p, "resena"); continue; }
    const mm = mailResena(p, sitio);
    if (await enviar({ para: p.cliente.mail, asunto: mm.asunto, html: mm.html })) { await marcar(p, "resena"); n++; }
  }
  return n;
}

async function recompras(sitio, ahora = Date.now(), fuera) {
  const lista = await db.listar("cc_pedidos", `estado=in.(entregado,en_camino,comprado)&pagado_en=lte.${new Date(ahora - 30 * DIA).toISOString()}&pagado_en=gte.${new Date(ahora - 120 * DIA).toISOString()}&order=pagado_en.asc`);
  let n = 0; const vistos = new Set();
  for (const p of lista) {
    const m = minusc(p.cliente.mail);
    if ((p.avisos || {}).recompra || vistos.has(m)) continue;
    const cfg = p.items.map((i) => RECOMPRA[i.id]).find(Boolean) || RECOMPRA.otros;
    if (ahora - new Date(p.pagado_en).getTime() < cfg.dias * DIA) continue;
    vistos.add(m);
    if (fuera.has(m)) { await marcar(p, "recompra"); continue; }
    // Si volvió a comprar hace poco, no hace falta.
    const reciente = await db.listar("cc_pedidos", `cliente->>mail=ilike.${encodeURIComponent(m)}&estado=neq.esperando_pago&pagado_en=gt.${p.pagado_en}&select=id&limit=1`);
    if (reciente.length) { await marcar(p, "recompra"); continue; }
    const codigo = await cupones.premio(m, "VUELVE", 15, p.id);
    const mm = mailRecompra(p, sitio, cfg, codigo);
    if (await enviar({ para: p.cliente.mail, asunto: mm.asunto, html: mm.html })) { await marcar(p, "recompra"); n++; }
  }
  return n;
}

async function todo(sitio) {
  if (!autoCliente()) return { carritos: 0, resenas: 0, recompras: 0 };
  const fuera = await bajas();
  return { carritos: await carritos(sitio, Date.now(), fuera), resenas: await resenas(sitio, Date.now(), fuera), recompras: await recompras(sitio, Date.now(), fuera) };
}

// Cuando un amigo paga con un código de referido: premio de 10 % para quien lo compartió.
async function premiarReferido(k, pedido, sitio) {
  if (!k || k.tipo !== "referido" || !k.mail || !autoCliente()) return false;
  const fuera = await bajas();
  const codigo = await cupones.premio(k.mail, "GRACIAS", 90, pedido.id);
  if (fuera.has(minusc(k.mail))) return false;
  const mm = mailPremio(k.mail, primerNombre(pedido) || "Un amigo", codigo, sitio);
  return enviar({ para: k.mail, asunto: mm.asunto, html: mm.html });
}

module.exports = { todo, carritos, resenas, recompras, premiarReferido, mailCarrito, mailResena, mailRecompra, mailPremio, linkBaja };
