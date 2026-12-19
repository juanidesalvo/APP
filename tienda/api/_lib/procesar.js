// Junta los pedidos pagados por proveedor y arma las órdenes de compra cuando se llega al mínimo
// (o cuando el pedido más viejo ya esperó max_dias). Devuelve un resumen en HTML para el dueño.
const db = require("./db");
const { PROVEEDORES, PRODUCTOS_PROV, autoProveedor } = require("./config");
const { enviar, marco, esc, plata } = require("./mail");

const DIA = 86400000;
const idCompra = () => "OC-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();

function agrupar(pedidos) {
  const grupos = {}, sinProveedor = [];
  for (const p of pedidos) {
    const faltan = p.items.filter((i) => !PRODUCTOS_PROV[i.id] || !PROVEEDORES[PRODUCTOS_PROV[i.id].prov]);
    if (faltan.length) sinProveedor.push({ p, faltan });
    for (const i of p.items) {
      const m = PRODUCTOS_PROV[i.id];
      if (!m || !PROVEEDORES[m.prov] || (p.compras || {})[m.prov]) continue;
      const g = (grupos[m.prov] ||= { lineas: {}, pedidos: new Set(), desde: Infinity });
      const l = (g.lineas[i.id] ||= { id: i.id, codigo: m.codigo, t: m.t, q: 0, costo: m.costo });
      l.q += i.q;
      g.pedidos.add(p.id);
      g.desde = Math.min(g.desde, new Date(p.pagado_en || p.creado).getTime());
    }
  }
  return { grupos, sinProveedor };
}

function textoOrden(prov, c) {
  const lineas = c.lineas.map((l) => `- ${l.q} x ${l.t} (cód. ${l.codigo})`).join("\n");
  return `Hola, ¿cómo están? Les hago un pedido para Cucha Club (orden ${c.id}):\n${lineas}\nTotal estimado: ${plata(c.costo_total)}.\n¿Me confirman disponibilidad y el total final para transferir? Lo retira una mensajería${prov.retiro ? ` en ${prov.retiro}` : ""}. ¡Gracias!`;
}

async function procesar(ahora = Date.now()) {
  const pedidos = await db.listar("cc_pedidos", "estado=eq.pagado&order=pagado_en.asc");
  const { grupos, sinProveedor } = agrupar(pedidos);
  const partes = [];

  for (const [clave, g] of Object.entries(grupos)) {
    const prov = PROVEEDORES[clave];
    const lineas = Object.values(g.lineas);
    const costo = lineas.reduce((s, l) => s + l.q * l.costo, 0);
    const dias = Math.floor((ahora - g.desde) / DIA);
    const listo = prov.modo === "unidad" || costo >= prov.minimo || dias >= prov.max_dias;

    if (!listo) {
      partes.push(`<p><b>${esc(prov.nombre)}</b>: juntando pedidos. Van ${plata(costo)} de ${plata(prov.minimo)} de mínimo (faltan ${plata(prov.minimo - costo)}). El más viejo espera hace ${dias} día(s); a los ${prov.max_dias} se compra igual.</p>`);
      continue;
    }

    const c = { id: idCompra(), proveedor: clave, lineas, costo_total: costo, pedidos: [...g.pedidos], historial: db.nota([], "Orden armada") };
    // Primero se marca cada pedido; si otro proceso ya lo tomó, no se repite la compra.
    const tomados = [];
    for (const id of c.pedidos) {
      const p = pedidos.find((x) => x.id === id);
      const compras = { ...(p.compras || {}), [clave]: c.id };
      const listoTodo = p.items.every((i) => !PRODUCTOS_PROV[i.id] || compras[PRODUCTOS_PROV[i.id].prov]);
      const filtro = `id=eq.${encodeURIComponent(id)}&estado=eq.pagado&compras=eq.${encodeURIComponent(JSON.stringify(p.compras || {}))}`;
      const r = await db.actualizar("cc_pedidos", filtro, { compras, estado: listoTodo && !sinProveedor.some((s) => s.p.id === id) ? "comprado" : "pagado", historial: db.nota(p.historial, `En la orden ${c.id} (${prov.nombre})`) });
      if (r.length) tomados.push(p);
    }
    if (!tomados.length) continue;
    await db.insertar("cc_compras", c);

    const orden = textoOrden(prov, c);
    let mandado = false;
    if (prov.mail && autoProveedor()) {
      mandado = await enviar({ para: prov.mail, asunto: `Pedido Cucha Club ${c.id}`, html: marco(`Pedido ${c.id}`, `<pre style="font-family:inherit;white-space:pre-wrap">${esc(orden)}</pre>`) });
      if (mandado) await db.actualizar("cc_compras", `id=eq.${c.id}`, { estado: "enviada", historial: db.nota(c.historial, "Orden enviada por mail al proveedor") });
    }
    const entregas = tomados.map((p) => `<li>${esc(p.id)}: ${esc(p.cliente.nombre)}, ${esc(p.cliente.dir)}, ${esc(p.cliente.barrio)} (CP ${esc(p.cliente.cp)}), tel. ${esc(p.cliente.wa)}</li>`).join("");
    const wa = prov.whatsapp ? `<p><a href="https://wa.me/${prov.whatsapp}?text=${encodeURIComponent(orden)}">Mandar la orden por WhatsApp a ${esc(prov.nombre)}</a> (un toque, el mensaje ya está escrito)</p>` : "";
    partes.push(`<h3 style="margin:18px 0 6px">Orden ${c.id} para ${esc(prov.nombre)}: ${plata(costo)}</h3>
      <ul>${lineas.map((l) => `<li>${l.q} × ${esc(l.t)} (cód. ${esc(l.codigo)}) a ${plata(l.costo)}</li>`).join("")}</ul>
      ${mandado ? "<p>Ya se le mandó por mail al proveedor.</p>" : wa}
      <p><b>Retiro:</b> ${esc(prov.retiro || "falta cargar la dirección del proveedor")}. <b>Entregas:</b></p><ul>${entregas}</ul>
      ${dias >= prov.max_dias && costo < prov.minimo ? `<p style="color:#b00">No llega al mínimo de ${plata(prov.minimo)}, pero el pedido más viejo ya espera ${dias} días.</p>` : ""}`);
  }

  for (const { p, faltan } of sinProveedor)
    partes.push(`<p style="color:#b00">El pedido ${esc(p.id)} tiene productos sin proveedor cargado: ${faltan.map((i) => esc(i.t)).join(", ")}. Hay que comprarlos aparte (por ejemplo, en Mercado Libre).</p>`);

  return { hayNovedad: partes.some((x) => x.includes("<h3") || x.includes("#b00")), html: partes.join("") };
}

module.exports = { procesar, agrupar, textoOrden };
