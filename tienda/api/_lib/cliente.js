// Mails al cliente en cada paso del pedido. Solo salen con AUTO_CLIENTE=1.
const { enviar, marco, esc, plata } = require("./mail");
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

function detalle(p) {
  const filas = p.items.map((i) => `<tr><td style="padding:4px 0">${i.q} × ${esc(i.t)}</td><td style="text-align:right">${plata(i.p * i.q)}</td></tr>`).join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${filas}<tr><td style="padding-top:8px;font-weight:700">Total pagado</td><td style="text-align:right;font-weight:700">${plata(p.total)}</td></tr></table>
  <p style="font-size:14px;color:#555">Entrega en ${esc(p.cliente.dir)}, ${esc(p.cliente.barrio)} (CP ${esc(p.cliente.cp)}).</p>`;
}

function textos(p, sitio) {
  const seguir = sitio ? `<p><a href="${sitio}/?seguir=${encodeURIComponent(p.id)}" style="background:#e63946;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:700">Ver el estado de mi pedido</a></p>` : "";
  const nombre = esc(String(p.cliente.nombre || "").split(" ")[0]);
  const env = p.envio || {};
  return {
    pagado: [`Recibimos tu pedido ${p.id}`, `<p>¡Hola ${nombre}! Ya se acreditó tu pago. Te avisamos por acá cuando salga.</p>${detalle(p)}${seguir}`],
    en_camino: [`Tu pedido ${p.id} está en camino`, `<p>¡Hola ${nombre}! Tu pedido ya salió${env.empresa ? ` con ${esc(env.empresa)}` : ""}.</p>${env.codigo ? `<p>Código de seguimiento: <b>${esc(env.codigo)}</b></p>` : ""}${env.link ? `<p><a href="${esc(env.link)}">Seguir el envío</a></p>` : ""}${seguir}`],
    entregado: [`Tu pedido ${p.id} fue entregado`, `<p>¡Hola ${nombre}! Nos figura entregado. Si algo no llegó bien, respondé este mail y lo solucionamos.</p>${seguir}`],
    cancelado: [`Tu pedido ${p.id} fue cancelado`, `<p>Hola ${nombre}. Cancelamos el pedido ${p.id}. Si ya pagaste, Mercado Pago te devuelve la plata al mismo medio de pago.</p>`],
  };
}

// Devuelve true si salió el mail.
async function avisarCliente(p, paso, sitio) {
  const t = textos(p, sitio)[paso];
  if (!t || !autoCliente()) return false;
  return enviar({ para: p.cliente.mail, asunto: t[0], html: marco(t[0], t[1]) });
}

module.exports = { avisarCliente, ESTADOS, detalle };
