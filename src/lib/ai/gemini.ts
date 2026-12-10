import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return cachedClient;
}

export interface StructuredAIResult<T> {
  data: T;
  modelUsed: string;
  usedFallback: boolean;
}

/**
 * Invokes Google Gemini with strict JSON output + Zod validation, falling back
 * deterministically if GEMINI_API_KEY is absent, disabled, or the call fails.
 */
export async function runStructuredGemini<T>(params: {
  prompt: string;
  schema: z.ZodType<T>;
  fallback: () => T;
  allowAi?: boolean;
}): Promise<StructuredAIResult<T>> {
  const client = params.allowAi === false ? null : getClient();
  if (!client) {
    return {
      data: params.fallback(),
      modelUsed: "deterministic-fallback",
      usedFallback: true,
    };
  }

  try {
    const modelName = "gemini-2.5-flash";
    const response = await Promise.race([
      client.models.generateContent({
        model: modelName,
        contents: params.prompt,
        config: {
          temperature: 0.2,
          maxOutputTokens: 800,
          responseMimeType: "application/json",
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Gemini request timeout")), 6500)
      ),
    ]);

    const rawText = response.text?.trim() ?? "";
    if (!rawText) {
      throw new Error("Empty Gemini response");
    }

    const parsedJson = JSON.parse(rawText);
    const validated = params.schema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error("Gemini output failed Zod validation");
    }

    return {
      data: validated.data,
      modelUsed: modelName,
      usedFallback: false,
    };
  } catch {
    return {
      data: params.fallback(),
      modelUsed: "deterministic-fallback",
      usedFallback: true,
    };
  }
}
