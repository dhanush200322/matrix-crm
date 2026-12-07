import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env';

export interface GeminiClientConfig {
  model: string;
  maxOutputTokens: number;
  temperature: number;
  configured: boolean;
}

export function createGeminiClient(): GoogleGenAI | null {
  if (!env.GEMINI_API_KEY) {
    return null;
  }
  return new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

export function getGeminiConfig(): GeminiClientConfig {
  return {
    model: env.GEMINI_MODEL,
    maxOutputTokens: env.GEMINI_MAX_OUTPUT_TOKENS,
    temperature: env.GEMINI_TEMPERATURE,
    configured: Boolean(env.GEMINI_API_KEY),
  };
}
