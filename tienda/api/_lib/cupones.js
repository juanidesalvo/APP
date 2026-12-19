// Cupones: los fijos (HOLA10) y los de la base (referidos y premios).
const db = require("./db");
const FIJOS = { HOLA10: 0.1 };
const REFERIDO = 0.1, PREMIO = 0.1;

const limpio = (c) => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
const minusc = (m) => String(m || "").trim().toLowerCase();

async function yaCompro(mail) {
  const r = await db.listar("cc_pedidos", `cliente->>mail=ilike.${encodeURIComponent(minusc(mail))}&estado=not.in.(esperando_pago,cancelado)&select=id&limit=1`);
  return r.length > 0;
}

// Devuelve { tasa, cupon } si el cupón vale para este mail, o { error }.
async function validar(codigo, mail) {
  const c = limpio(codigo);
  if (!c) return { tasa: 0, cupon: "" };
  if (FIJOS[c]) return { tasa: FIJOS[c], cupon: c };
  if (!db.hayBase()) return { error: "Ese cupón no existe o ya venció." };
  const k = await db.uno("cc_cupones", c, "codigo");
  if (!k || (k.vence && new Date(k.vence) < new Date()) || (k.max_usos != null && k.usos >= k.max_usos)) return { error: "Ese cupón no existe o ya venció." };
  if (mail) {
    if (k.tipo === "referido") {
      if (minusc(k.mail) === minusc(mail)) return { error: "Tu propio código es para compartir: lo usan tus amigos." };
      if (await yaCompro(mail)) return { error: "El código de un amigo vale para la primera compra." };
    }
    if (k.tipo === "premio" && k.mail && minusc(k.mail) !== minusc(mail)) return { error: "Ese cupón es de otra persona. Usá el mismo mail al que te llegó." };
  }
  return { tasa: Number(k.descuento), cupon: c, tipo: k.tipo, dueno: k.mail };
}

const azar = (n) => Array.from({ length: n }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

// Código para compartir: uno por mail, con el nombre del cliente para que sea fácil de dictar.
async function codigoReferido(p) {
  const ya = await db.listar("cc_cupones", `tipo=eq.referido&mail=ilike.${encodeURIComponent(minusc(p.cliente.mail))}&limit=1`);
  if (ya.length) return ya[0].codigo;
  const base = String(p.cliente.nombre || "AMIGO").normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 8) || "AMIGO";
  for (let i = 0; i < 4; i++) {
    const codigo = `${base}-${azar(3)}`;
    try { await db.insertar("cc_cupones", { codigo, tipo: "referido", descuento: REFERIDO, mail: minusc(p.cliente.mail), pedido_origen: p.id }); return codigo; } catch (e) { /* repetido: otro intento */ }
  }
  return null;
}

async function premio(mail, prefijo, dias, pedido) {
  const codigo = `${prefijo}-${azar(5)}`;
  await db.insertar("cc_cupones", { codigo, tipo: "premio", descuento: PREMIO, mail: minusc(mail), pedido_origen: pedido, max_usos: 1, vence: new Date(Date.now() + dias * 86400000).toISOString() });
  return codigo;
}

async function usar(codigo) {
  const k = await db.uno("cc_cupones", codigo, "codigo");
  if (k) await db.actualizar("cc_cupones", `codigo=eq.${encodeURIComponent(codigo)}`, { usos: k.usos + 1 });
  return k;
}

module.exports = { FIJOS, REFERIDO, PREMIO, validar, codigoReferido, premio, usar, limpio };
