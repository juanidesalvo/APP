// Envío de mails por SMTP (por ejemplo Gmail con una contraseña de aplicación).
// Sin SMTP_USER y SMTP_PASS no manda nada: lo deja en el registro de Vercel.
const nodemailer = require("nodemailer");

let transporte;
function smtp() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  transporte ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporte;
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const plata = (n) => "$" + Math.round(Number(n) || 0).toLocaleString("es-AR");

function marco(titulo, cuerpo) {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1d2340">
  <div style="background:#1d2340;color:#ffd23f;padding:14px 18px;border-radius:12px 12px 0 0;font-weight:800;font-size:18px">Cucha Club</div>
  <div style="border:1px solid #e3e5ee;border-top:0;padding:18px;border-radius:0 0 12px 12px"><h2 style="margin:0 0 12px;font-size:20px">${esc(titulo)}</h2>${cuerpo}</div></div>`;
}

async function enviar({ para, asunto, html, texto, responderA }) {
  const t = smtp();
  if (!t || !para) {
    console.log("[mail no enviado]", para || "(sin destinatario)", asunto);
    return false;
  }
  await t.sendMail({ from: `"Cucha Club" <${process.env.SMTP_USER}>`, to: para, subject: asunto, html, text: texto || undefined, replyTo: responderA || process.env.AVISOS_A || undefined });
  return true;
}

// Aviso al dueño de la tienda.
const alDueno = (asunto, html) => enviar({ para: process.env.AVISOS_A || process.env.SMTP_USER, asunto, html: marco(asunto, html) });

module.exports = { enviar, alDueno, marco, esc, plata };
