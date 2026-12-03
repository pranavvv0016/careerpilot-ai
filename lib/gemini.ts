import crypto from "crypto";
import { ZodType } from "zod";

export interface GeminiJsonOptions<T> {
  systemInstruction: string;
  prompt: string;
  responseSchema: Record<string, unknown>;
  zodSchema: ZodType<T>;
  fallback: () => T;
  timeoutMs?: number;
  maxRetries?: number;
  dedupeKey?: string;
}

export interface GeminiJsonResult<T> {
  data: T;
  source: "gemini" | "local-fallback";
  fallbackReason?: string;
  model: string;
}

const DEFAULT_MODEL = "gemini-2.5-flash";
const DEFAULT_TIMEOUT_MS = 18_000;
const MAX_RATE_LIMIT_CLIENTS = 500;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Lightweight in-memory rate limiter & in-flight deduplication (server-only)
const ipWindows = new Map<string, { count: number; resetAt: number }>();
const inflightRequests = new Map<string, Promise<GeminiJsonResult<unknown>>>();

/** Clears in-memory rate-limit counters (intended for isolated test suites). */
export function resetRateLimiterForTests(): void {
  ipWindows.clear();
}

export function getGeminiConfig(): { configured: boolean; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const configured = Boolean(
    apiKey &&
      apiKey !== "your_gemini_api_key_here" &&
      apiKey.length >= 10
  );
  return { configured, model };
}

/**
 * Sliding fixed-window per-IP rate limiter for server-only API routes.
 * Note: In-memory counters protect single-instance deployments; multi-region
 * serverless deployments should pair this with edge/WAF rate limiting.
 */
export function checkRateLimit(
  clientKey: string,
  maxPerMinute = 30
): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  if (ipWindows.size >= MAX_RATE_LIMIT_CLIENTS) {
    for (const [k, v] of ipWindows.entries()) {
      if (now >= v.resetAt) ipWindows.delete(k);
    }
    if (ipWindows.size >= MAX_RATE_LIMIT_CLIENTS) {
      const oldestKey = ipWindows.keys().next().value;
      if (oldestKey) ipWindows.delete(oldestKey);
    }
  }

  const entry = ipWindows.get(clientKey);
  if (!entry || now >= entry.resetAt) {
    ipWindows.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (entry.count >= maxPerMinute) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true };
}

export function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export function safeParseJson(raw: string): { ok: true; value: unknown } | { ok: false } {
  try {
    const cleaned = stripJsonFences(raw);
    const parsed: unknown = JSON.parse(cleaned);
    return { ok: true, value: parsed };
  } catch {
    return { ok: false };
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function generateStructuredJson<T>(
  options: GeminiJsonOptions<T>
): Promise<GeminiJsonResult<T>> {
  const { configured, model } = getGeminiConfig();
  if (!configured) {
    return {
      data: options.fallback(),
      source: "local-fallback",
      fallbackReason: "GEMINI_API_KEY not configured on server",
      model,
    };
  }

  const hash =
    options.dedupeKey ||
    crypto
      .createHash("sha256")
      .update(`${model}:${options.systemInstruction}:${options.prompt}`)
      .digest("hex");

  const existingInflight = inflightRequests.get(hash);
  if (existingInflight) {
    return existingInflight as Promise<GeminiJsonResult<T>>;
  }

  const runner = (async (): Promise<GeminiJsonResult<T>> => {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const safeModel = encodeURIComponent(model);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent`;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const maxRetries = options.maxRetries ?? 1;

    let lastReason = "Gemini request failed";

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetchWithTimeout(
          endpoint,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: options.systemInstruction }],
              },
              contents: [
                {
                  role: "user",
                  parts: [{ text: options.prompt }],
                },
              ],
              generationConfig: {
                temperature: 0.55,
                responseMimeType: "application/json",
                responseSchema: options.responseSchema,
              },
            }),
            cache: "no-store",
          },
          timeoutMs
        );

        if (response.status === 429 || response.status >= 500) {
          lastReason = `Upstream status ${response.status}`;
          if (attempt < maxRetries) {
            await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
            continue;
          }
          break;
        }

        if (!response.ok) {
          lastReason = `Upstream HTTP ${response.status}`;
          break;
        }

        const payload = (await response.json()) as {
          candidates?: Array<{
            content?: {
              parts?: Array<{ text?: string }>;
            };
          }>;
        };

        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          lastReason = "Empty response from Gemini";
          break;
        }

        const parsed = safeParseJson(rawText);
        if (!parsed.ok) {
          lastReason = "Malformed JSON from Gemini";
          break;
        }

        const validated = options.zodSchema.safeParse(parsed.value);
        if (!validated.success) {
          lastReason = "Response failed schema validation";
          break;
        }

        return {
          data: validated.data,
          source: "gemini",
          model,
        };
      } catch (err) {
        lastReason =
          err instanceof Error && err.name === "AbortError"
            ? "Request timed out"
            : "Network or runtime error";
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
          continue;
        }
      }
    }

    return {
      data: options.fallback(),
      source: "local-fallback",
      fallbackReason: lastReason,
      model,
    };
  })();

  inflightRequests.set(hash, runner as Promise<GeminiJsonResult<unknown>>);
  try {
    return await runner;
  } finally {
    inflightRequests.delete(hash);
  }
}
