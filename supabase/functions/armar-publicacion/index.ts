// Supabase Edge Function: recibe la foto (base64) y los datos que cargó la persona,
// y le pide a Claude que mire la foto y escriba la publicación.
//
// Deploy (cuando juani dé el OK para crear la cuenta de Supabase):
//   supabase secrets set ANTHROPIC_API_KEY=...
//   supabase functions deploy armar-publicacion --no-verify-jwt
// Después, en la app: EXPO_PUBLIC_IA_URL=https://<proyecto>.supabase.co/functions/v1/armar-publicacion
//
// Sin probar todavía contra la API real: falta la cuenta y la clave.
import Anthropic from "npm:@anthropic-ai/sdk";

const client = new Anthropic(); // lee ANTHROPIC_API_KEY

const SCHEMA = {
  type: "object",
  properties: {
    titulo: { type: "string", description: "Máximo 60 caracteres, como en Mercado Libre" },
    descripcion: { type: "string" },
    precio: { type: "integer", description: "Precio sugerido en pesos argentinos" },
    precioMin: { type: "integer" },
    precioMax: { type: "integer" },
    hashtags: { type: "array", items: { type: "string" } },
  },
  required: ["titulo", "descripcion", "precio", "precioMin", "precioMax", "hashtags"],
  additionalProperties: false,
};

const SISTEMA = `Sos el asistente de Revendé, una app argentina para vender ropa y cosas usadas.
Mirás la foto y los datos que cargó la persona y escribís una publicación lista para Mercado Libre, Instagram o Marketplace.
Escribí en español rioplatense, claro y honesto: si en la foto se ve un detalle de uso, mencionalo.
El título va sin emojis ni mayúsculas sostenidas, con tipo de prenda, marca, color y talle.
La descripción tiene una frase de presentación y luego viñetas con talle, estado, marca, color y medidas si se pueden estimar.
Para el precio, partí del precio de referencia que te pasan y ajustalo según lo que ves (calidad, modelo, estado real).`;

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Usá POST", { status: 405 });
  const { foto, categoria, marca, talle, estado, color, precioReferencia } = await req.json();
  if (!foto) return Response.json({ error: "Falta la foto" }, { status: 400 });

  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SISTEMA,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: foto } },
          {
            type: "text",
            text: `Datos que cargó la persona:
- Tipo: ${categoria}
- Marca: ${marca || "no indicada"}
- Talle: ${talle || "no indicado"}
- Estado: ${estado}
- Color: ${color || "no indicado"}
- Precio de referencia: $ ${precioReferencia}`,
          },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    return Response.json({ error: "La IA no pudo armar esta publicación" }, { status: 422 });
  }
  const text = response.content.find((b) => b.type === "text");
  if (!text || text.type !== "text") return Response.json({ error: "Respuesta vacía" }, { status: 502 });
  return Response.json(JSON.parse(text.text));
});
