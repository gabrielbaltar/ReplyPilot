/**
 * OpenAI client helper.
 * Uses fetch to avoid bundling heavy SDK. Expects VITE_OPENAI_API_KEY.
 */
import { env, requireEnv } from "./env";

export function assertOpenAIConfigured() {
  if (!env.openai.configured) {
    throw new Error("OpenAI nao configurado. Defina VITE_OPENAI_API_KEY.");
  }
}

export type BrandVoice = {
  tone: string;
  formality: number;
  emojiLevel: number;
  signature: string;
  cta: string;
  doNotSay: string[];
};

export async function generateResponse(prompt: string, voice: BrandVoice) {
  assertOpenAIConfigured();
  const apiKey = requireEnv("VITE_OPENAI_API_KEY", env.openai.apiKey);
  const system = `Você é um assistente que responde reviews seguindo a voz da marca. Tom: ${voice.tone}. Formalidade: ${voice.formality}. Emojis: ${voice.emojiLevel}. Assinatura: ${voice.signature}. CTA: ${voice.cta}. Proibido: ${voice.doNotSay.join(", ")}. Responda em pt-BR.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      max_tokens: 180,
      temperature: 0.5,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${text}`);
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content as string;
}
