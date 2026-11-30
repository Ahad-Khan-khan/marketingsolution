import { NextResponse } from "next/server";
import { generateWithFallback } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body.prompt || "").trim();
    if (!prompt) {
      return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    }

    const text = await generateWithFallback(prompt, {
      systemInstruction: body.systemInstruction,
      jsonMode: Boolean(body.jsonMode),
    });

    return NextResponse.json({ text });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "All Gemini models failed" },
      { status: 502 }
    );
  }
}
