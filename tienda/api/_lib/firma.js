// Firma corta para links de los mails (reseñas, bajas): evita que alguien arme links ajenos.
const crypto = require("crypto");
const clave = () => process.env.FIRMA_SECRET || process.env.SUPABASE_SERVICE_KEY || "sin-clave";
const firmar = (...partes) => crypto.createHmac("sha256", clave()).update(partes.join("|")).digest("base64url").slice(0, 22);
function valida(t, ...partes) {
  const e = firmar(...partes), v = String(t || "");
  return v.length === e.length && crypto.timingSafeEqual(Buffer.from(v), Buffer.from(e));
}
module.exports = { firmar, valida };
