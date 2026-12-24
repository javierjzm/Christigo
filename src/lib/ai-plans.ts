/**
 * El modelo más barato que contesta bien en español, cita referencias correctas y no guarda datos.
 * Los que cuestan menos se inventaban versículos. Se cambia con variables de entorno, sin tocar código;
 * debe tener en OpenRouter algún proveedor sin retención (https://openrouter.ai/api/v1/endpoints/zdr).
 */
const MODEL = "deepseek/deepseek-v4.1-flash-1214";

/** Modelo de la IA. Solo se usa con Premium: lo comprueba quien la llama. */
export const aiModel = () => ({
  model: process.env.OPENROUTER_MODEL || MODEL,
  effort: process.env.OPENROUTER_EFFORT || "none",
});
