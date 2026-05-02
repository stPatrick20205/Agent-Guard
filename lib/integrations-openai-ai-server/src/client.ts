import OpenAI from "openai";

/**
 * Lazily-constructed OpenAI client. We avoid throwing at import time so the
 * API server can still boot in environments where the OpenAI integration has
 * not been provisioned (the AI routes will simply error out with a clean
 * message at request time instead of taking the whole server down).
 */
let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (_client) return _client;
  const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!baseURL || !apiKey) {
    throw new Error(
      "OpenAI AI integration is not provisioned (missing AI_INTEGRATIONS_OPENAI_BASE_URL or AI_INTEGRATIONS_OPENAI_API_KEY).",
    );
  }
  _client = new OpenAI({ apiKey, baseURL });
  return _client;
}

export function isOpenAiConfigured(): boolean {
  return Boolean(
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL && process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  );
}

export const openai: OpenAI = new Proxy({} as OpenAI, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
