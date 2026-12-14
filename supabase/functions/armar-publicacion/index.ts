// Supabase Edge Function "armar-publicacion".
// Recibe hasta 3 fotos (base64, ya achicadas por la app) y lo que cargó la persona,
// y le pide a Claude que mire las fotos, complete los datos que falten y escriba la publicación.
//
// Necesita el secreto ANTHROPIC_API_KEY (Supabase > Edge Functions > Secrets).
// Solo la pueden llamar usuarios con sesión iniciada (verify_jwt activado).
import Anthropic from "npm:@anthropic-ai/sdk";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SCHEMA = {
  type: "object",
  properties: {
    titulo: { type: "string", description: "Máximo 60 caracteres, como en Mercado Libre" },
    descripcion: { type: "string" },
    precio: { type: "integer", description: "Precio sugerido en pesos argentinos" },
    precioMin: { type: "integer", description: "Precio para vender rápido" },
    precioMax: { type: "integer", description: "Precio si no hay apuro" },
    hashtags: { type: "array", items: { type: "string" } },
    marca: { type: "string", description: "Marca que cargó la persona o la que se lee en la prenda o etiqueta; vacío si no se sabe" },
    color: { type: "string", description: "Color principal, en una o dos palabras" },
    talle: { type: "string", description: "Talle cargado o leído en la etiqueta; vacío si no se ve" },
    detalles: { type: "string", description: "Detalles de uso que se ven en las fotos; vacío si no hay" },
  },
  required: ["titulo", "descripcion", "precio", "precioMin", "precioMax", "hashtags", "marca", "color", "talle", "detalles"],
  additionalProperties: false,
};

const SISTEMA = `Sos el asistente de Revendé, una app argentina para vender ropa y cosas usadas.
Mirás las fotos y los datos que cargó la persona y escribís una publicación lista para Mercado Libre, Instagram o Marketplace.
Escribí en español rioplatense, claro y honesto: si en las fotos se ve un detalle de uso, mencionalo.
Si la persona dejó marca, color o talle vacíos y se pueden leer en la prenda o la etiqueta, completalos. Si no se ven, dejalos vacíos: nunca inventes.
El título va sin emojis ni mayúsculas sostenidas, con tipo de prenda, marca, color y talle.
La descripción tiene una frase de presentación y luego viñetas con "• " para talle, estado, marca, color y medidas si se pueden estimar. Cerrá con una línea sobre envíos o retiro.
Para el precio, partí del precio de referencia (pesos argentinos de hoy) y ajustalo según lo que ves: calidad, modelo, marca y estado real. Redondeá a múltiplos de 500.
Usá 4 a 6 hashtags en minúscula, sin tildes.`;

const MAX_FOTOS = 3;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Usá POST" }, 405);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return json({ error: "Falta configurar ANTHROPIC_API_KEY" }, 503);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }
  const fotos = (Array.isArray(body.fotos) ? body.fotos : body.foto ? [body.foto] : [])
    .filter((f): f is string => typeof f === "string" && f.length > 0)
    .slice(0, MAX_FOTOS);
  if (fotos.length === 0) return json({ error: "Falta la foto" }, 400);
  if (fotos.some((f) => f.length > 3_000_000)) return json({ error: "Foto demasiado grande" }, 413);

  const txt = (k: string) => (typeof body[k] === "string" ? (body[k] as string).slice(0, 80) : "");
  const ref = Number(body.precioReferencia) || 0;

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SISTEMA,
      messages: [
        {
          role: "user",
          content: [
            ...fotos.map((data) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: "image/jpeg" as const, data },
            })),
            {
              type: "text",
              text: `Datos que cargó la persona:
- Tipo: ${txt("categoria") || "no indicado"}
- Marca: ${txt("marca") || "no indicada"}
- Talle: ${txt("talle") || "no indicado"}
- Estado: ${txt("estado") || "no indicado"}
- Color: ${txt("color") || "no indicado"}
- Precio de referencia: $ ${ref}`,
            },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") return json({ error: "La IA no pudo armar esta publicación" }, 422);
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") return json({ error: "Respuesta vacía" }, 502);
    return json(JSON.parse(text.text));
  } catch (e) {
    console.error(e);
    return json({ error: "No se pudo hablar con la IA" }, 502);
  }
});
