// groq-client.ts - Shared Groq client singleton and configuration

import Groq from "groq-sdk";

export const GROQ_API_KEY = process.env.GROQ_API_KEY;
export const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
export const USE_MOCK_AI = process.env.USE_MOCK_AI === "true";

let groqClient: Groq | null = null;

export function getGroqClient(): Groq | null {
  if (!GROQ_API_KEY) return null;
  if (!groqClient) {
    groqClient = new Groq({ apiKey: GROQ_API_KEY });
  }
  return groqClient;
}
