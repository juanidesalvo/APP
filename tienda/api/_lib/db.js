// Acceso a la base de pedidos (Supabase, API REST). Solo corre en el servidor con la clave de servicio.
const URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_KEY;

const hayBase = () => Boolean(URL && KEY);

async function q(ruta, { method = "GET", body } = {}) {
  if (!hayBase()) throw new Error("Falta SUPABASE_URL o SUPABASE_SERVICE_KEY");
  const r = await fetch(`${URL}/rest/v1/${ruta}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : [];
}

const listar = (tabla, filtro = "") => q(`${tabla}?${filtro}`);
const uno = async (tabla, id, col = "id") => (await q(`${tabla}?${col}=eq.${encodeURIComponent(id)}`))[0] || null;
const insertar = async (tabla, fila) => (await q(tabla, { method: "POST", body: fila }))[0];
// Cambia solo las filas que cumplen el filtro y devuelve las cambiadas (sirve para no procesar dos veces lo mismo).
const actualizar = (tabla, filtro, cambios) => q(`${tabla}?${filtro}`, { method: "PATCH", body: cambios });

const nota = (historial, texto) => [...(historial || []), { en: new Date().toISOString(), texto }];

module.exports = { q, hayBase, listar, uno, insertar, actualizar, nota };
