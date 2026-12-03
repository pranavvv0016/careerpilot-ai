import { NextRequest, NextResponse } from "next/server";
import { ZodType } from "zod";
import { checkRateLimit } from "./gemini";
import { isRaviDemoProfile } from "./planning-engine";
import { DataSourceKind, StudentProfile } from "./types";

/** Maximum accepted JSON request body size in bytes (32 KB) to mitigate payload abuse. */
export const MAX_REQUEST_BODY_BYTES = 32_768;

/** Shared Gemini structured JSON schema for WeeklyActionItem objects. */
export const ACTION_ITEM_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    id: { type: "STRING" },
    title: { type: "STRING" },
    description: { type: "STRING" },
    estimatedMinutes: { type: "INTEGER" },
    priority: { type: "STRING", enum: ["High", "Medium", "Low"] },
    category: {
      type: "STRING",
      enum: ["Learn", "Build", "Explore", "Practice"],
    },
    relatedSkill: { type: "STRING" },
    relatedMilestone: { type: "STRING" },
    suggestedDay: { type: "STRING" },
    completionCriteria: { type: "STRING" },
    reason: { type: "STRING" },
  },
  required: [
    "id",
    "title",
    "description",
    "estimatedMinutes",
    "priority",
    "category",
    "relatedSkill",
    "relatedMilestone",
    "suggestedDay",
    "completionCriteria",
    "reason",
  ],
};

/** Extracts a rate-limiting client identifier from incoming request headers. */
export function getClientIpKey(req: NextRequest, routeTag: string): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  return `${routeTag}:${forwarded || realIp || "local"}`;
}

/**
 * Applies rate limiting, enforces maximum payload size, parses JSON safely,
 * and validates against a Zod schema before executing route business logic.
 */
export async function parseAndValidateRequest<T>(
  req: NextRequest,
  routeTag: string,
  schema: ZodType<T>,
  invalidMessage: string
): Promise<
  { ok: true; data: T } | { ok: false; response: NextResponse }
> {
  const rate = checkRateLimit(getClientIpKey(req, routeTag));
  if (!rate.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Too many requests. Please wait a moment and try again." },
        {
          status: 429,
          headers: rate.retryAfterSec
            ? { "Retry-After": String(rate.retryAfterSec) }
            : undefined,
        }
      ),
    };
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > MAX_REQUEST_BODY_BYTES) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request payload exceeds maximum allowed size." },
          { status: 413 }
        ),
      };
    }
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: invalidMessage }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_REQUEST_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload exceeds maximum allowed size." },
        { status: 413 }
      ),
    };
  }

  let parsedJson: unknown = null;
  try {
    parsedJson = rawText ? JSON.parse(rawText) : null;
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: invalidMessage }, { status: 400 }),
    };
  }

  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    return {
      ok: false,
      response: NextResponse.json({ error: invalidMessage }, { status: 400 }),
    };
  }

  return { ok: true, data: validated.data };
}

/**
 * Resolves the honest provenance label (`gemini`, `demo-ravi`, or `local-fallback`)
 * without ever mislabeling fallback output as live AI.
 */
export function resolveResponseSource(
  geminiSource: "gemini" | "local-fallback",
  profile: StudentProfile,
  isDefaultDemoState = true
): DataSourceKind {
  if (geminiSource === "gemini") return "gemini";
  if (isRaviDemoProfile(profile) && isDefaultDemoState) return "demo-ravi";
  return "local-fallback";
}

/** Generic safe 500 JSON error response that never leaks stack traces or secrets. */
export function internalApiError(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 500 });
}
