import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "node:fs";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter(l => /^[A-Z_]+=/.test(l))
    .map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
);

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: env.GEMINI_MODEL || "gemini-3.6-flash",
  generationConfig: { responseMimeType: "application/json", temperature: 0.2, maxOutputTokens: 800 },
});

const prompt = `Extraé los datos del curso y devolvé solo JSON con esta forma:
{"title": string|null, "description": string|null, "provider": string|null, "category": string|null, "registration_deadline": string|null, "access_url": string|null, "confidence": number}

Texto: "Ada ITW abre inscripción a su curso gratuito de Python para mujeres. Modalidad online, sin costo. Cierre de inscripción: 30 de marzo de 2027. Más info en https://adaitw.org/cursos"`;

const res = await model.generateContent(prompt);
console.log(res.response.text());
