// Valida un cupón para mostrar el descuento en el carrito. El precio final lo vuelve a calcular api/pagar.js.
const { validar } = require("./_lib/cupones");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const r = await validar(req.query.c, req.query.m);
    if (r.error || !r.tasa) return res.status(404).json({ error: r.error || "Ese cupón no existe o ya venció." });
    return res.status(200).json({ cupon: r.cupon, descuento: r.tasa, tipo: r.tipo || "fijo" });
  } catch (e) {
    console.error("cupon", e.message);
    return res.status(503).json({ error: "No pudimos revisar el cupón. Probá de nuevo en un rato." });
  }
};
