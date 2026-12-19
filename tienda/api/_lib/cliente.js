// Mails al cliente en cada paso del pedido, con diseño de la marca y el detalle de su compra.
// Salen solos salvo AUTO_CLIENTE=0. HTML con tablas y estilos en línea para que se vea bien en Gmail, Outlook y el celular.
const { enviar, esc, plata } = require("./mail");
const { autoCliente } = require("./config");

const ESTADOS = {
  esperando_pago: "Esperando que Mercado Pago confirme el pago.",
  pagado: "Pago recibido. Estamos preparando tu pedido.",
  comprado: "Tu pedido está en preparación y sale en los próximos días hábiles.",
  en_camino: "Tu pedido está en camino.",
  entregado: "Tu pedido fue entregado.",
  cancelado: "El pedido fue cancelado.",
  problema: "Tuvimos un inconveniente con tu pedido y te vamos a escribir.",
};

const C = { noche: "#1d2340", rojo: "#e63946", amarillo: "#ffd23f", crema: "#f6f1e7", gris: "#6b7088", linea: "#ece7dc", verde: "#1f9d55" };
const FUENTE = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif";

const fecha = (d) => new Date(d || Date.now()).toLocaleDateString("es-AR", { day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });
const primerNombre = (p) => String((p.cliente && p.cliente.nombre) || "").trim().split(/\s+/)[0] || "";

// Paso 0 pagado, 1 preparando, 2 en camino, 3 entregado.
const PASOS = ["Pago recibido", "Preparando", "En camino", "Entregado"];
function progreso(n) {
  const celdas = PASOS.map((t, i) => {
    const hecho = i <= n, actual = i === n;
    const fondo = hecho ? C.rojo : "#ffffff", borde = hecho ? C.rojo : "#d9d4c7", color = hecho ? "#ffffff" : "#b5b0a3";
    return `<td align="center" valign="top" width="25%" style="padding:0 2px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td width="30" height="30" align="center" valign="middle" style="width:30px;height:30px;border-radius:15px;background:${fondo};border:2px solid ${borde};color:${color};${FUENTE};font-size:14px;font-weight:700;line-height:30px">${hecho && !actual ? "&#10003;" : i + 1}</td></tr></table>
      <div style="${FUENTE};font-size:12px;line-height:16px;margin-top:6px;color:${hecho ? C.noche : "#9a958a"};font-weight:${actual ? 700 : 400}">${t}</div></td>`;
  }).join("");
  const ancho = Math.round((Math.max(n, 0) / 3) * 75);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 12.5%">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="4" style="height:4px;font-size:0;line-height:0;background:#e6e1d5;border-radius:2px">
      <table role="presentation" width="${Math.round((ancho / 75) * 100)}%" cellpadding="0" cellspacing="0" border="0"><tr><td height="4" style="height:4px;font-size:0;line-height:0;background:${C.rojo};border-radius:2px">&nbsp;</td></tr></table></td></tr></table>
    </td></tr></table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:-17px"><tr>${celdas}</tr></table>`;
}

function productos(p, sitio) {
  const filas = p.items.map((i) => `<tr>
      <td width="76" valign="middle" style="padding:12px 0;border-bottom:1px solid ${C.linea}">
        ${sitio ? `<img src="${sitio}/prod/${encodeURIComponent(i.id)}.jpg" width="64" height="64" alt="" style="display:block;width:64px;height:64px;border-radius:12px;object-fit:cover;background:${C.crema}">` : ""}</td>
      <td valign="middle" style="padding:12px 8px;border-bottom:1px solid ${C.linea};${FUENTE}">
        <div style="font-size:15px;line-height:20px;font-weight:700;color:${C.noche}">${esc(i.t)}</div>
        <div style="font-size:13px;line-height:18px;color:${C.gris}">Cantidad: ${i.q}${i.q > 1 ? ` · ${plata(i.p)} c/u` : ""}</div></td>
      <td align="right" valign="middle" style="padding:12px 0;border-bottom:1px solid ${C.linea};${FUENTE};font-size:15px;font-weight:700;color:${C.noche};white-space:nowrap">${plata(i.p * i.q)}</td>
    </tr>`).join("");
  const sub = p.items.reduce((s, i) => s + i.p * i.q, 0);
  const fila = (a, b, fuerte) => `<tr><td style="${FUENTE};padding:${fuerte ? "12px" : "4px"} 0 4px;font-size:${fuerte ? 17 : 14}px;color:${fuerte ? C.noche : C.gris};font-weight:${fuerte ? 800 : 400}">${a}</td><td align="right" style="${FUENTE};padding:${fuerte ? "12px" : "4px"} 0 4px;font-size:${fuerte ? 17 : 14}px;color:${C.noche};font-weight:${fuerte ? 800 : 600}">${b}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${filas}</table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px">
      ${fila("Productos", plata(sub))}
      ${fila("Envío", Number(p.envio_cobrado) ? plata(p.envio_cobrado) : `<span style="color:${C.verde}">Gratis</span>`)}
      ${fila("Total pagado", plata(p.total), true)}
    </table>`;
}

function caja(titulo, cuerpo) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td style="background:${C.crema};border-radius:14px;padding:16px 18px;${FUENTE}">
    <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${C.gris};font-weight:700;margin-bottom:6px">${titulo}</div>
    <div style="font-size:14px;line-height:21px;color:${C.noche}">${cuerpo}</div></td></tr></table>`;
}

function boton(texto, link, color = C.rojo) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:26px auto 4px"><tr><td align="center" style="border-radius:999px;background:${color}">
    <a href="${esc(link)}" style="display:inline-block;padding:14px 28px;${FUENTE};font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:999px">${texto}</a></td></tr></table>`;
}

// Marco común de todos los mails al cliente: logo, franja de color con el título, cuerpo y pie.
// Con baja (mails de marketing) suma el link para no recibir más.
function plantilla({ asunto, previa, fondo, tinta, etiqueta, titulo, bajada, cuerpo, sitio, baja }) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(asunto)}</title></head>
<body style="margin:0;padding:0;background:${C.crema}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(previa)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.crema}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden">
  <tr><td align="center" style="background:${C.noche};padding:22px 24px">
    ${sitio ? `<a href="${sitio}"><img src="${sitio}/img/logo-mail.png" width="190" height="39" alt="Cucha Club" style="display:block;width:190px;height:auto;border:0"></a>` : `<div style="${FUENTE};font-size:24px;font-weight:800;color:${C.amarillo}">Cucha Club</div>`}
  </td></tr>
  <tr><td align="center" style="background:${fondo};padding:30px 28px 28px;${FUENTE}">
    <div style="display:inline-block;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:800;color:${tinta};opacity:.85">${etiqueta}</div>
    <div style="font-size:30px;line-height:36px;font-weight:800;color:${tinta};margin-top:8px">${titulo}</div>
    <div style="font-size:16px;line-height:23px;color:${tinta};margin-top:8px">${bajada}</div>
  </td></tr>
  ${cuerpo}
  <tr><td style="padding:22px 28px 26px;${FUENTE};font-size:13px;line-height:20px;color:${C.gris};text-align:center">
    ¿Dudas? Respondé este mail y te contestamos nosotros, no un robot.
  </td></tr>
  <tr><td align="center" style="background:${C.noche};padding:18px 24px;${FUENTE};font-size:12px;line-height:19px;color:#c9cbe0">
    Cucha Club · Accesorios para perros y gatos${sitio ? `<br><a href="${sitio}" style="color:${C.amarillo};text-decoration:none">Ir a la tienda</a> · <a href="${sitio}/#arrepentimiento" style="color:#c9cbe0">Botón de arrepentimiento</a>` : ""}
    ${baja ? `<br><a href="${esc(baja)}" style="color:#9fa3c0">No quiero recibir más estos mails</a>` : ""}
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function bloqueReferido(codigo, sitio) {
  const link = sitio ? `${sitio}/?ref=${encodeURIComponent(codigo)}` : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td align="center" style="background:${C.noche};border-radius:16px;padding:22px 20px;${FUENTE}">
    <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${C.amarillo};font-weight:800">Regalá 10 % y ganá 10 %</div>
    <div style="font-size:15px;line-height:22px;color:#ffffff;margin:8px 0 12px">Pasale tu código a quien tenga perro o gato. Tiene 10 % en su primera compra y, cuando compra, te mandamos otro 10 % para vos.</div>
    <div style="display:inline-block;background:${C.amarillo};color:${C.noche};font-size:22px;font-weight:800;letter-spacing:2px;padding:10px 20px;border-radius:12px">${esc(codigo)}</div>
    ${link ? `<div style="font-size:13px;color:#c9cbe0;margin-top:10px">O compartí este link: <a href="${esc(link)}" style="color:${C.amarillo}">${esc(link.replace(/^https?:\/\//, ""))}</a></div>` : ""}
  </td></tr></table>`;
}

// Arma el mail completo de un paso. Devuelve { asunto, html, texto } o null si el paso no lleva mail.
function armar(p, paso, sitio, extra = {}) {
  const nombre = esc(primerNombre(p));
  const env = p.envio || {};
  const seguir = sitio ? `${sitio}/?seguir=${encodeURIComponent(p.id)}` : "";
  const dir = `${esc(p.cliente.nombre)}<br>${esc(p.cliente.dir)}, ${esc(p.cliente.barrio)} (CP ${esc(p.cliente.cp)})<br>Tel. ${esc(p.cliente.wa)}`;
  const envioTxt = [env.empresa && `Sale con <b>${esc(env.empresa)}</b>.`, env.codigo && `Código de seguimiento: <b>${esc(env.codigo)}</b>.`, env.link && `<a href="${esc(env.link)}" style="color:${C.rojo};font-weight:700">Seguir el envío</a>`].filter(Boolean).join(" ");

  const P = {
    pagado: {
      asunto: `¡Recibimos tu pedido ${p.id}!`, previa: "Ya se acreditó tu pago. Te contamos cómo sigue.",
      fondo: C.amarillo, tinta: C.noche, etiqueta: "Pago confirmado", titulo: `¡Gracias${nombre ? `, ${nombre}` : ""}!`,
      bajada: "Ya se acreditó tu pago y tu pedido entró en preparación.", n: 0,
      sigue: "Lo preparamos y te avisamos por mail apenas salga, con el seguimiento. En CABA y GBA suele llegar en 1 a 4 días hábiles.",
    },
    en_camino: {
      asunto: `Tu pedido ${p.id} está en camino 🚚`, previa: "Tu pedido ya salió. Mirá cómo seguirlo.",
      fondo: C.rojo, tinta: "#ffffff", etiqueta: "En camino", titulo: `${nombre ? `${nombre}, t` : "T"}u pedido ya salió`,
      bajada: "Preparale un lugarcito: en breve llega a tu casa.", n: 2,
      sigue: `${envioTxt || "Sale con mensajería en moto."} Si no vas a estar, respondé este mail y coordinamos otro horario.`,
    },
    entregado: {
      asunto: `Tu pedido ${p.id} fue entregado`, previa: "¡Que lo disfruten! Si algo no llegó bien, lo solucionamos.",
      fondo: C.noche, tinta: "#ffffff", etiqueta: "Entregado", titulo: "¡Que lo disfruten!",
      bajada: "Nos figura entregado. Gracias por elegir Cucha Club.", n: 3,
      sigue: "Si algo llegó dañado o no es lo que esperabas, respondé este mail dentro de las 48 horas con una foto y lo cambiamos o te devolvemos la plata.",
    },
    cancelado: {
      asunto: `Cancelamos tu pedido ${p.id}`, previa: "Te devolvemos la plata al mismo medio de pago.",
      fondo: "#e8e4da", tinta: C.noche, etiqueta: "Pedido cancelado", titulo: `${nombre ? `${nombre}, c` : "C"}ancelamos tu pedido`,
      bajada: "Si ya pagaste, Mercado Pago te devuelve la plata al mismo medio de pago.", n: -1,
      sigue: "La devolución puede tardar unos días hábiles en verse, según tu banco o tarjeta. Cualquier duda, respondé este mail.",
    },
  }[paso];
  if (!P) return null;

  const html = plantilla({ ...P, sitio, cuerpo: `
  <tr><td style="padding:26px 28px 6px;${FUENTE}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="${FUENTE};font-size:13px;color:${C.gris}">Pedido<br><span style="font-size:18px;font-weight:800;color:${C.noche};letter-spacing:.5px">${esc(p.id)}</span></td>
      <td align="right" style="${FUENTE};font-size:13px;color:${C.gris}">Fecha<br><span style="font-size:15px;font-weight:700;color:${C.noche}">${fecha(p.pagado_en || p.creado)}</span></td>
    </tr></table>
  </td></tr>
  ${P.n >= 0 ? `<tr><td style="padding:22px 16px 8px">${progreso(P.n)}</td></tr>` : ""}
  <tr><td style="padding:14px 28px 4px;${FUENTE}">
    <div style="font-size:18px;font-weight:800;color:${C.noche};margin-bottom:2px">Tu compra</div>
    ${productos(p, sitio)}
    ${caja(paso === "entregado" ? "Entregado en" : "Te lo llevamos a", dir)}
    ${caja("Qué sigue", P.sigue)}
    ${extra.referido && paso === "pagado" ? bloqueReferido(extra.referido, sitio) : ""}
    ${seguir && paso !== "cancelado" ? boton("Ver el estado de mi pedido", seguir) : ""}
  </td></tr>` });

  const texto = `${P.titulo.replace(/<[^>]+>/g, "")}\n${P.bajada}\n\nPedido ${p.id}\n${p.items.map((i) => `${i.q} x ${i.t}: ${plata(i.p * i.q)}`).join("\n")}\nEnvío: ${Number(p.envio_cobrado) ? plata(p.envio_cobrado) : "gratis"}\nTotal pagado: ${plata(p.total)}\n\n${P.sigue.replace(/<[^>]+>/g, "")}\n${seguir ? `\nEstado del pedido: ${seguir}\n` : ""}\nCucha Club`;
  return { asunto: P.asunto, html, texto };
}

// Devuelve true si salió el mail.
async function avisarCliente(p, paso, sitio, extra) {
  const m = armar(p, paso, sitio, extra);
  if (!m || !autoCliente()) return false;
  return enviar({ para: p.cliente.mail, asunto: m.asunto, html: m.html, texto: m.texto });
}

// Detalle simple para los avisos al dueño.
function detalle(p) {
  const filas = p.items.map((i) => `<tr><td style="padding:4px 0">${i.q} × ${esc(i.t)}</td><td style="text-align:right">${plata(i.p * i.q)}</td></tr>`).join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${filas}<tr><td style="padding-top:8px;font-weight:700">Total pagado</td><td style="text-align:right;font-weight:700">${plata(p.total)}</td></tr></table>
  <p style="font-size:14px;color:#555">Entrega en ${esc(p.cliente.dir)}, ${esc(p.cliente.barrio)} (CP ${esc(p.cliente.cp)}).</p>`;
}

module.exports = { avisarCliente, armar, ESTADOS, detalle, plantilla, productos, caja, boton, primerNombre, C, FUENTE };
