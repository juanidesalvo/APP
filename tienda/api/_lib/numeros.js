// Números del negocio para el panel: ventas, margen, publicidad y de dónde vienen las ventas.
const db = require("./db");
const { PRODUCTOS_PROV } = require("./config");

const COMISION_MP = 0.0761; // 6,29 % + IVA, cobro al instante (estimado)
const DIA = 86400000;
// Costo real estimado de cada envío (moto o correo). Se ajusta con la variable COSTO_ENVIO.
const ENVIO = () => Number(process.env.COSTO_ENVIO || 6500);
const fechaAR = (d) => new Date(new Date(d).getTime() - 3 * 3600000).toISOString().slice(0, 10);
const clave = (s) => String(s || "").trim().toLowerCase();

async function numeros(dias = 30) {
  const desde = new Date(Date.now() - dias * DIA);
  const [pedidos, gastos, resenas, cupones, espera] = await Promise.all([
    db.listar("cc_pedidos", `creado=gte.${desde.toISOString()}&select=id,creado,estado,total,envio_cobrado,items,origen,cupon,pagado_en`),
    db.listar("cc_gastos", `fecha=gte.${fechaAR(desde)}&order=fecha.desc`),
    db.listar("cc_resenas", "select=estrellas,publicar,producto"),
    db.listar("cc_cupones", "select=codigo,tipo,usos"),
    db.listar("cc_espera", "select=mail,mascota").catch(() => []),
  ]);
  const pagados = pedidos.filter((p) => !["esperando_pago", "cancelado"].includes(p.estado));
  const abandonados = pedidos.filter((p) => p.estado === "esperando_pago" && Date.now() - new Date(p.creado) > 2 * 3600000);

  const porDia = {};
  for (let i = dias - 1; i >= 0; i--) porDia[fechaAR(Date.now() - i * DIA)] = { ventas: 0, monto: 0 };
  const porProd = {}, porOrigen = {};
  let facturado = 0, envios = 0, costo = 0, sinCosto = 0;

  for (const p of pagados) {
    const d = porDia[fechaAR(p.pagado_en || p.creado)];
    if (d) { d.ventas++; d.monto += Number(p.total); }
    facturado += Number(p.total); envios += Math.max(Number(p.envio_cobrado), ENVIO());
    for (const i of p.items) {
      const x = (porProd[i.id] ||= { id: i.id, t: i.t, unidades: 0, ingresos: 0, costo: 0, conCosto: Boolean(PRODUCTOS_PROV[i.id]) });
      x.unidades += i.q; x.ingresos += i.p * i.q;
      if (PRODUCTOS_PROV[i.id]) { x.costo += PRODUCTOS_PROV[i.id].costo * i.q; costo += PRODUCTOS_PROV[i.id].costo * i.q; } else sinCosto += i.p * i.q;
    }
    const o = p.origen || {};
    const k = o.fuente ? `${clave(o.fuente)}|${clave(o.campana)}` : "directo|";
    const x = (porOrigen[k] ||= { fuente: o.fuente ? clave(o.fuente) : "directo / sin dato", campana: clave(o.campana), ventas: 0, ingresos: 0, gasto: 0 });
    x.ventas++; x.ingresos += Number(p.total);
  }
  let gastoTotal = 0;
  for (const g of gastos) {
    gastoTotal += Number(g.monto);
    const k = `${clave(g.canal)}|${clave(g.campana)}`;
    const x = (porOrigen[k] ||= { fuente: clave(g.canal), campana: clave(g.campana), ventas: 0, ingresos: 0, gasto: 0 });
    x.gasto += Number(g.monto);
  }

  const comision = facturado * COMISION_MP;
  const productos = Object.values(porProd).map((x) => ({ ...x, margen: x.conCosto ? x.ingresos - x.costo - x.ingresos * COMISION_MP : null })).sort((a, b) => b.ingresos - a.ingresos);
  const origenes = Object.values(porOrigen).map((x) => ({ ...x, costoPorVenta: x.ventas && x.gasto ? x.gasto / x.ventas : null, retorno: x.gasto ? x.ingresos / x.gasto : null })).sort((a, b) => b.ingresos - a.ingresos);
  const ref = cupones.filter((c) => c.tipo === "referido");
  const est = resenas.map((r) => r.estrellas);

  return {
    dias,
    resumen: {
      ventas: pagados.length, facturado, ticket: pagados.length ? facturado / pagados.length : 0,
      costoMayorista: costo, costoEnvios: envios, ventasSinCosto: sinCosto, comision, gastoPublicidad: gastoTotal,
      margen: facturado - envios - costo - comision - gastoTotal - sinCosto, // productos sin costo cargado se cuentan como costo total, para no inflar
      costoPorVenta: pagados.length ? gastoTotal / pagados.length : null,
      abandonados: abandonados.length, tasaPago: pagados.length + abandonados.length ? pagados.length / (pagados.length + abandonados.length) : null,
      conCupon: pagados.filter((p) => p.cupon).length,
      espera: espera.length,
      referidos: { codigos: ref.length, usos: ref.reduce((s, c) => s + c.usos, 0) },
      resenas: { cantidad: est.length, promedio: est.length ? est.reduce((a, b) => a + b, 0) / est.length : null, pendientes: resenas.filter((r) => !r.publicar).length },
    },
    porDia: Object.entries(porDia).map(([fecha, v]) => ({ fecha, ...v })),
    productos, origenes, gastos,
  };
}

module.exports = { numeros, COMISION_MP };
