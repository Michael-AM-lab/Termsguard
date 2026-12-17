import { ai, GEMINI_MODEL, GEMINI_FALLBACK_MODEL } from "../gemini";
import { buildPrompt } from "./prompt";
import { aiResultSchema, type AiResult } from "./schema";

export class AiUnavailableError extends Error {}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isRetryable(error: unknown): boolean {
  const status = (error as { status?: number })?.status;
  if (status === 429 || status === 500 || status === 503) return true;
  const message = String(error);
  return message.includes("UNAVAILABLE") || message.includes("RESOURCE_EXHAUSTED");
}

async function callModel(model: string, prompt: string): Promise<AiResult> {
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { temperature: 0, responseMimeType: "application/json" },
  });
  const raw = (response.text ?? "").replace(/```json|```/g, "").trim();
  return aiResultSchema.parse(JSON.parse(raw));
}

export async function analyzeWithGemini(text: string): Promise<AiResult> {
  const prompt = buildPrompt(text);
  const models = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL].filter(Boolean);
  let lastError: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await callModel(model, prompt);
      } catch (error) {
        lastError = error;
        if (isRetryable(error) && attempt === 0) {
          await sleep(1500);
          continue;
        }
        break;
      }
    }
  }

  console.error("All Gemini models failed:", lastError);
  throw new AiUnavailableError("The AI service is busy. Please try again shortly.");
}