import { GoogleGenerativeAI } from "@google/generative-ai";

// Modelo por defecto. Flash-Lite tiene mejor disponibilidad en el plan free y
// alcanza para extraer campos de una página de curso.
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

// Si el modelo configurado está saturado (503) o sin cuota (429), se prueba
// con estos antes de caer al extractor heurístico.
const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];

export function geminiModelNames(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const names = configured
    ? [configured, ...FALLBACK_MODELS]
    : [...FALLBACK_MODELS];

  return Array.from(new Set(names));
}

/**
 * Pide a Gemini una respuesta JSON. Devuelve el texto crudo o null si ningún
 * modelo respondió. Nunca lanza: el llamador decide el fallback.
 */
export async function generateGeminiJson(
  prompt: string,
  maxOutputTokens = 1200
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const genAI = new GoogleGenerativeAI(apiKey);
  const errors: string[] = [];

  for (const modelName of geminiModelNames()) {
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
        maxOutputTokens,
      },
    });

    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const response = await model.generateContent(prompt);
        const text = response.response.text().trim();
        if (text) return text;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        errors.push(`${modelName} (intento ${attempt}): ${message}`);

        // Un reintento corto sirve para los 503 por alta demanda.
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 700));
        }
      }
    }
  }

  console.warn(`[gemini] Ningún modelo respondió: ${errors.join(" | ")}`);
  return null;
}

export function stripJsonFence(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
}
