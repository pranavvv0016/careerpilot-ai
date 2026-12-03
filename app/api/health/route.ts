import { NextResponse } from "next/server";
import { getGeminiConfig } from "@/lib/gemini";

export async function GET() {
  const { configured, model } = getGeminiConfig();
  return NextResponse.json({
    status: "ok",
    app: "CareerPilot AI",
    geminiConfigured: configured,
    model,
  });
}
