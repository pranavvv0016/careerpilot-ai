import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as discoverPost } from "@/app/api/discover/route";
import { POST as roadmapPost } from "@/app/api/roadmap/route";
import { POST as weeklyPlanPost } from "@/app/api/weekly-plan/route";
import { POST as replanPost } from "@/app/api/replan/route";
import {
  checkRateLimit,
  generateStructuredJson,
  getGeminiConfig,
  resetRateLimiterForTests,
} from "@/lib/gemini";
import {
  DEMO_RAVI_PROFILE,
  SAMPLE_CAREERS,
  SAMPLE_ROADMAPS,
  SAMPLE_WEEKLY_PLAN,
} from "@/lib/sample-data";

function makeJsonRequest(url: string, body: unknown, ip = "127.0.0.10"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Gemini Client & Error/Timeout/Retry Handling", () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    resetRateLimiterForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = originalModel;
  });

  it("falls back cleanly when GEMINI_API_KEY is missing or placeholder", async () => {
    process.env.GEMINI_API_KEY = "your_gemini_api_key_here";
    expect(getGeminiConfig().configured).toBe(false);

    const res = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "prompt",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(res.source).toBe("local-fallback");
    expect(res.data).toEqual({ ok: false });
    expect(res.fallbackReason).toContain("not configured");
  });

  it("returns live gemini output when upstream responds with valid fenced JSON", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyTestMockKeyValue1234567890";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    expect(getGeminiConfig()).toEqual({
      configured: true,
      model: "gemini-3.5-flash-lite",
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              { content: { parts: [{ text: '```json\n{"ok":true}\n```' }] } },
            ],
          }),
          { status: 200 }
        )
      )
    );

    const res = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-valid",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(res.source).toBe("gemini");
    expect(res.data).toEqual({ ok: true });
    expect(res.model).toBe("gemini-3.5-flash-lite");
  });

  it("retries once on 429 rate-limit and falls back if exhausted", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyTestMockKeyValue1234567890";
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("rate limited", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-429",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
      maxRetries: 1,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(res.source).toBe("local-fallback");
    expect(res.fallbackReason).toBe("Upstream status 429");
  });

  it("handles HTTP 400 without retrying, malformed JSON, schema mismatch, empty candidate, and timeouts", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyTestMockKeyValue1234567890";

    // HTTP 400
    const badAuthFetch = vi
      .fn()
      .mockResolvedValue(new Response("bad key", { status: 400 }));
    vi.stubGlobal("fetch", badAuthFetch);
    const res400 = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-400",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(badAuthFetch).toHaveBeenCalledTimes(1);
    expect(res400.fallbackReason).toBe("Upstream HTTP 400");

    // Empty response
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ candidates: [] }), { status: 200 }))
    );
    const resEmpty = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-empty",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(resEmpty.fallbackReason).toBe("Empty response from Gemini");

    // Malformed JSON
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: "{bad" }] } }] }),
          { status: 200 }
        )
      )
    );
    const resMalformed = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-malformed",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(resMalformed.fallbackReason).toBe("Malformed JSON from Gemini");

    // Schema mismatch
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"ok":"nope"}' }] } }] }),
          { status: 200 }
        )
      )
    );
    const resSchema = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-schema",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
    });
    expect(resSchema.fallbackReason).toBe("Response failed schema validation");

    // Abort timeout
    const abortErr = new Error("aborted");
    abortErr.name = "AbortError";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortErr));
    const resTimeout = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-timeout",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
      maxRetries: 0,
    });
    expect(resTimeout.fallbackReason).toBe("Request timed out");
  });

  it("deduplicates identical concurrent in-flight requests and enforces rate limits", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyTestMockKeyValue1234567890";
    const fetchMock = vi.fn().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
          }),
          { status: 200 }
        )
    );
    vi.stubGlobal("fetch", fetchMock);

    const [a, b] = await Promise.all([
      generateStructuredJson({
        systemInstruction: "sys",
        prompt: "same-prompt",
        responseSchema: { type: "OBJECT" },
        zodSchema: z.object({ ok: z.boolean() }),
        fallback: () => ({ ok: false }),
      }),
      generateStructuredJson({
        systemInstruction: "sys",
        prompt: "same-prompt",
        responseSchema: { type: "OBJECT" },
        zodSchema: z.object({ ok: z.boolean() }),
        fallback: () => ({ ok: false }),
      }),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(a.data.ok).toBe(true);
    expect(b.data.ok).toBe(true);

    expect(checkRateLimit("ip-1", 2).allowed).toBe(true);
    expect(checkRateLimit("ip-1", 2).allowed).toBe(true);
    const blocked = checkRateLimit("ip-1", 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);

    // Prune cap when > 500 unique clients tracked
    for (let i = 0; i < 505; i++) {
      expect(checkRateLimit(`client-${i}`, 5).allowed).toBe(true);
    }

    // Network rejection retry path
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));
    const netFail = await generateStructuredJson({
      systemInstruction: "sys",
      prompt: "test-net-fail",
      responseSchema: { type: "OBJECT" },
      zodSchema: z.object({ ok: z.boolean() }),
      fallback: () => ({ ok: false }),
      maxRetries: 1,
    });
    expect(netFail.source).toBe("local-fallback");
    expect(netFail.fallbackReason).toBe("Network or runtime error");
  });
});

describe("API Route Integration Tests", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    resetRateLimiterForTests();
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
  });

  it("GET /api/health returns safe configuration status without leaking keys", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.app).toBe("CareerPilot AI");
    expect(body.geminiConfigured).toBe(false);
  });

  it("rejects oversized (>32KB), malformed JSON, and invalid schema payloads safely", async () => {
    const huge = "x".repeat(40_000);
    const resLarge = await discoverPost(
      makeJsonRequest("http://localhost/api/discover", { profile: { name: huge } }, "10.0.0.1")
    );
    expect(resLarge.status).toBe(413);

    const resHeaderLarge = await discoverPost(
      new NextRequest("http://localhost/api/discover", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "content-length": "99999",
          "x-real-ip": "10.0.0.11",
        },
        body: "{}",
      })
    );
    expect(resHeaderLarge.status).toBe(413);

    const resBadJson = await discoverPost(
      makeJsonRequest("http://localhost/api/discover", "{bad-json", "10.0.0.2")
    );
    expect(resBadJson.status).toBe(400);

    const resInvalid = await roadmapPost(
      makeJsonRequest("http://localhost/api/roadmap", { profile: {} }, "10.0.0.3")
    );
    expect(resInvalid.status).toBe(400);

    const resInvalidWeekly = await weeklyPlanPost(
      makeJsonRequest("http://localhost/api/weekly-plan", { profile: {} }, "10.0.0.4")
    );
    expect(resInvalidWeekly.status).toBe(400);

    const resInvalidReplan = await replanPost(
      makeJsonRequest("http://localhost/api/replan", { newWeeklyHours: 99 }, "10.0.0.5")
    );
    expect(resInvalidReplan.status).toBe(400);
  });

  it("executes discover, roadmap, weekly-plan, and replan endpoints end-to-end with demo and live mocks", async () => {
    const discRes = await discoverPost(
      makeJsonRequest("http://localhost/api/discover", { profile: DEMO_RAVI_PROFILE }, "10.0.1.1")
    );
    expect(discRes.status).toBe(200);
    const discJson = await discRes.json();
    expect(discJson.source).toBe("demo-ravi");
    expect(discJson.careers).toHaveLength(3);

    const rmRes = await roadmapPost(
      makeJsonRequest(
        "http://localhost/api/roadmap",
        { profile: DEMO_RAVI_PROFILE, career: SAMPLE_CAREERS[0] },
        "10.0.1.2"
      )
    );
    expect(rmRes.status).toBe(200);
    const rmJson = await rmRes.json();
    expect(rmJson.source).toBe("demo-ravi");
    expect(rmJson.roadmap.shortTermMilestones.length).toBeGreaterThanOrEqual(3);

    const wpRes = await weeklyPlanPost(
      makeJsonRequest(
        "http://localhost/api/weekly-plan",
        {
          profile: DEMO_RAVI_PROFILE,
          career: SAMPLE_CAREERS[0],
          roadmap: SAMPLE_ROADMAPS["embedded-iot-engineer"],
          tickedMilestones: [],
        },
        "10.0.1.3"
      )
    );
    expect(wpRes.status).toBe(200);
    const wpJson = await wpRes.json();
    expect(wpJson.source).toBe("demo-ravi");
    expect(wpJson.weeklyPlan.totalPlannedMinutes).toBeLessThanOrEqual(420);

    const rpRes = await replanPost(
      makeJsonRequest(
        "http://localhost/api/replan",
        {
          profile: DEMO_RAVI_PROFILE,
          career: SAMPLE_CAREERS[0],
          roadmap: SAMPLE_ROADMAPS["embedded-iot-engineer"],
          tickedMilestones: ["st-1"],
          previousPlan: SAMPLE_WEEKLY_PLAN,
          completedWeeklyTaskIds: ["wk-1"],
          newWeeklyHours: 3,
          reason: "examinations",
          reasonNote: "School exams",
        },
        "10.0.1.4"
      )
    );
    expect(rpRes.status).toBe(200);
    const rpJson = await rpRes.json();
    expect(rpJson.source).toBe("local-fallback");
    expect(rpJson.proposal.proposedPlan.totalPlannedMinutes).toBeLessThanOrEqual(180);

    // Verify rate-limit 429 response
    for (let i = 0; i < 30; i++) {
      await discoverPost(
        makeJsonRequest("http://localhost/api/discover", { profile: DEMO_RAVI_PROFILE }, "10.0.9.9")
      );
    }
    const rateLimited = await discoverPost(
      makeJsonRequest("http://localhost/api/discover", { profile: DEMO_RAVI_PROFILE }, "10.0.9.9")
    );
    expect(rateLimited.status).toBe(429);
  });

  it("reconciles live Gemini responses across discover, roadmap, weekly-plan, and replan", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyTestMockKeyValue1234567890";
    const roadmap = SAMPLE_ROADMAPS["embedded-iot-engineer"];

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
        const bodyStr = String(init?.body ?? "");
        if (bodyStr.includes("explained") || bodyStr.includes("postponedNotes")) {
          return new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          weekLabel: "Exam Week 3h",
                          coachingNote: "Stay calm and keep light coding momentum.",
                          explanationSummary: [
                            "Reduced budget from 7h to 3h.",
                            "Preserved completed milestone and task.",
                          ],
                          postponedNotes: [
                            { taskId: "wk-4", why: "Deferred for exam revision." },
                          ],
                          actionItems: [
                            {
                              ...SAMPLE_WEEKLY_PLAN.actionItems[1],
                              estimatedMinutes: 50,
                            },
                            {
                              ...SAMPLE_WEEKLY_PLAN.actionItems[2],
                              estimatedMinutes: 50,
                            },
                          ],
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200 }
          );
        }
        if (bodyStr.includes("Observe the student state")) {
          return new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          weekLabel: "Live Gemini Week",
                          coachingNote: "Tailored weekly focus from Gemini.",
                          actionItems: SAMPLE_WEEKLY_PLAN.actionItems,
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
            { status: 200 }
          );
        }
        if (bodyStr.includes("Build an adaptive")) {
          return new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: JSON.stringify(roadmap) }] } }],
            }),
            { status: 200 }
          );
        }
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        careers: SAMPLE_CAREERS.map((c) => ({
                          id: c.id,
                          title: c.title,
                          description: c.description,
                          whyItFits: c.whyItFits,
                          matchedSignals: c.matchedSignals,
                          recommendedStreamDegree: c.recommendedStreamDegree,
                          alternativePathways: c.alternativePathways,
                          keySkills: c.keySkills,
                          potentialChallenges: c.potentialChallenges,
                          immediateNextAction: c.immediateNextAction,
                          marketContextNote: c.marketContextNote,
                        })),
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      })
    );

    const discRes = await discoverPost(
      makeJsonRequest("http://localhost/api/discover", { profile: DEMO_RAVI_PROFILE }, "10.0.2.1")
    );
    expect((await discRes.json()).source).toBe("gemini");

    const rmRes = await roadmapPost(
      makeJsonRequest(
        "http://localhost/api/roadmap",
        { profile: DEMO_RAVI_PROFILE, career: SAMPLE_CAREERS[0] },
        "10.0.2.2"
      )
    );
    expect((await rmRes.json()).source).toBe("gemini");

    const wpRes = await weeklyPlanPost(
      makeJsonRequest(
        "http://localhost/api/weekly-plan",
        {
          profile: DEMO_RAVI_PROFILE,
          career: SAMPLE_CAREERS[0],
          roadmap,
          tickedMilestones: ["st-1"],
        },
        "10.0.2.3"
      )
    );
    const wpJson = await wpRes.json();
    expect(wpJson.source).toBe("gemini");
    expect(wpJson.weeklyPlan.totalPlannedMinutes).toBeLessThanOrEqual(420);

    const rpRes = await replanPost(
      makeJsonRequest(
        "http://localhost/api/replan",
        {
          profile: DEMO_RAVI_PROFILE,
          career: SAMPLE_CAREERS[0],
          roadmap,
          tickedMilestones: ["st-1"],
          previousPlan: SAMPLE_WEEKLY_PLAN,
          completedWeeklyTaskIds: ["wk-1"],
          newWeeklyHours: 3,
          reason: "examinations",
          reasonNote: "Exams",
        },
        "10.0.2.4"
      )
    );
    const rpJson = await rpRes.json();
    expect(rpJson.source).toBe("gemini");
    expect(rpJson.proposal.proposedPlan.totalPlannedMinutes).toBeLessThanOrEqual(180);
  });
});
