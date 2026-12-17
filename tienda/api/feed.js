// Catálogo para Google Merchant Center (Google Shopping). Dirección: /api/feed
// Se arma con la dirección real del sitio, así sirve igual con el dominio de Vercel o con uno propio.
// Los datos salen de _catalogo.json y el precio de _productos.json, que es el que se cobra.
const CATALOGO = require("./_catalogo.json");
const PRECIOS = require("./_productos.json");
const ENVIO = 4500, MIN_GRATIS = 50000; // mismo costo que cobra pagar.js en CABA y GBA

const x = (s) => String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

module.exports = (req, res) => {
  const base = `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  const items = CATALOGO.filter((p) => PRECIOS[p.id]).map((p) => {
    const precio = PRECIOS[p.id].p;
    const envio = (monto) => `<g:shipping><g:country>AR</g:country><g:service>Envío a domicilio</g:service><g:price>${monto}.00 ARS</g:price></g:shipping>`;
    return `<item>
<g:id>${p.id}</g:id>
<g:title>${x(p.titulo)}</g:title>
<g:description>${x(`${p.descripcion} ${p.detalles.join(". ")}. ${p.para}. ${p.medidas}.`)}</g:description>
<g:link>${base}/p/${p.slug}.html</g:link>
<g:image_link>${base}/prod/${p.id}.jpg</g:image_link>
<g:additional_image_link>${base}/prod/${p.id}b.jpg</g:additional_image_link>
<g:availability>in_stock</g:availability>
<g:condition>new</g:condition>
<g:price>${precio}.00 ARS</g:price>
<g:identifier_exists>no</g:identifier_exists>
<g:google_product_category>${p.gcat}</g:google_product_category>
<g:product_type>${x(p.categoria)}</g:product_type>
${precio >= MIN_GRATIS ? envio(0) : envio(ENVIO)}
</item>`;
  });
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>Cucha Club</title>
<link>${base}/</link>
<description>Accesorios para perros y gatos</description>
${items.join("\n")}
</channel></rss>`);
};
