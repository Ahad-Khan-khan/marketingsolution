import { NextResponse } from "next/server";
import { generateWithFallback } from "@/lib/gemini";

function parseJsonResponse(raw: string): unknown {
  const cleaned = raw
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
  return JSON.parse(cleaned);
}

async function fallbackForPath(
  path: string,
  payload: Record<string, unknown>
): Promise<unknown> {
  if (path === "v3/agent-chat") {
    const agent = String(payload.agent || "producer");
    const message = String(payload.message || "");
    const state = JSON.stringify(payload.state || {}).slice(0, 9000);
    const personas: Record<string, string> = {
      producer:
        "You are the Producer agent of an AI marketing studio. You research ideas and write viral titles and 30-second scripts with camera shots.",
      clipper:
        "You are the Clipper agent of an AI marketing studio. You find the highest-retention clips from transcripts and write hook captions.",
      designer:
        "You are the Designer agent of an AI marketing studio. You design high-CTR thumbnails and write detailed image generation prompts.",
      scheduler:
        "You are the Scheduler agent of an AI marketing studio. You write captions and hashtags and decide optimal posting times.",
    };
    const sys = `${personas[agent] || personas.producer} Be concise, concrete and practical. Current project context (JSON): ${state}`;
    const reply = await generateWithFallback(message, { systemInstruction: sys });
    return { reply };
  }

  if (path === "v3/agent-producer") {
    const mem = payload.memory ? ` Brand context to respect: ${payload.memory}.` : "";
    const prompt =
      `[AGENT 1: PRODUCER] Niche: ${payload.niche || "General"}. Topic: ${payload.topic || "Brand Story"}.${mem} ` +
      `Act as the Executive Producer. Create a winning video concept, high-CTR title, and 30-second script with camera shots. ` +
      `Return ONLY valid JSON: {"idea_summary":"string","viral_title":"string","visual_theme":"string","script_30s":{"0_to_5s_hook":{"dialogue":"string","camera_shot":"string"},"5_to_10s_setup":{"dialogue":"string","camera_shot":"string"},"10_to_25s_value":{"dialogue":"string","camera_shot":"string"},"25_to_30s_cta":{"dialogue":"string","camera_shot":"string"}}}`;
    const raw = await generateWithFallback(prompt, { jsonMode: true });
    return { agent: "producer", output: parseJsonResponse(raw) };
  }

  if (path === "v3/agent-clipper") {
    const srt = String(payload.srt || "").slice(0, 60000);
    const prompt =
      `[AGENT 3: CLIPPER] SRT transcript:\n${srt}\n\n` +
      `Identify the TOP 3 highest-retention clips (15-60 seconds each). ` +
      `Return ONLY valid JSON: {"best_clips":[{"clip_id":"clip_1","start_time":"mm:ss","end_time":"mm:ss","hook_line":"string","reason":"string","virality_score":95,"ffmpeg_cut_cmd":"ffmpeg -i input.mp4 -ss START -to END -c copy clip.mp4"}]}`;
    const raw = await generateWithFallback(prompt, { jsonMode: true });
    return { agent: "clipper", output: parseJsonResponse(raw) };
  }

  if (path === "v3/agent-scheduler") {
    const prompt =
      `[AGENT 5: SCHEDULER] Caption draft: ${payload.caption || ""}. ` +
      `Write an engaging social media caption with hashtags and an optimal posting time. ` +
      `Return ONLY valid JSON: {"final_caption":"string","hashtags":["string"],"optimal_posting_time":"string"}`;
    const raw = await generateWithFallback(prompt, { jsonMode: true });
    const meta = parseJsonResponse(raw) as {
      final_caption?: string;
      hashtags?: string[];
      optimal_posting_time?: string;
    };
    return {
      agent: "scheduler",
      output: {
        caption: String(payload.caption || meta.final_caption || ""),
        hashtags: meta.hashtags || [],
        optimal_posting_time: meta.optimal_posting_time || "",
        scheduled_at: payload.scheduled_at || new Date().toISOString(),
        published: false,
      },
    };
  }

  throw new Error(`No fallback handler for path: ${path}`);
}

export async function POST(req: Request) {
  let path = "";
  let payload: Record<string, unknown> = {};

  try {
    const body = await req.json();
    const baseUrl = String(body.n8nUrl || "").replace(/\/+$/, "");
    const mode = body.webhookMode === "test" ? "webhook-test" : "webhook";
    path = String(body.path || "").replace(/^\/+/, "");
    payload = (body.payload ?? {}) as Record<string, unknown>;

    if (baseUrl) {
      const targetUrl = `${baseUrl}/${mode}/${path}`;
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const text = await res.text();
        try {
          return NextResponse.json(text ? JSON.parse(text) : {});
        } catch {
          return NextResponse.json({ raw: text });
        }
      }
    }
  } catch {
    // Fall through to Gemini fallback
  }

  try {
    const fallbackResult = await fallbackForPath(path, payload);
    return NextResponse.json(fallbackResult);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "All AI providers failed" },
      { status: 502 }
    );
  }
}
