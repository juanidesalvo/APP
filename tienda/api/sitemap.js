// Mapa del sitio para Google Search Console. Dirección: /api/sitemap
const CATALOGO = require("./_catalogo.json");

module.exports = (req, res) => {
  const base = `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  const urls = ["/", ...CATALOGO.map((p) => `/p/${p.slug}.html`)];
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${base}${u}</loc></url>`).join("\n")}
</urlset>`);
};
