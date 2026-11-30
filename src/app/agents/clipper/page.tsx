"use client";

import { useRef, useState } from "react";
import { Check, FileVideo, Loader2, Save, Scissors, Upload } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import AgentChatPanel from "@/components/AgentChatPanel";
import { useStore } from "@/lib/store";
import type { ClipperOutput } from "@/lib/types";

const DEFAULT_SRT = `1
00:00:00,000 --> 00:00:12,000
Most marketing teams waste hours every week juggling disconnected AI tools and rewriting generic scripts.

2
00:00:12,500 --> 00:00:26,000
When you give AI your brand voice, approved facts, and strict guardrails first, every output sounds like your team wrote it.

3
00:00:26,500 --> 00:00:40,000
Instead of replacing marketers, four specialized agents handle research, clipping, thumbnail prompts, and scheduling together.

4
00:00:40,500 --> 00:00:54,000
You stay in full control—reviewing, approving, and publishing from one Content Studio.`;

export default function ClipperPage() {
  const { callWebhook, addItem } = useStore();
  const videoInputRef = useRef<HTMLInputElement>(null);
  const srtInputRef = useRef<HTMLInputElement>(null);

  const [videoFileName, setVideoFileName] = useState("sample_marketing_talk.mp4");
  const [videoUrl, setVideoUrl] = useState(
    "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4"
  );
  const [srt, setSrt] = useState(DEFAULT_SRT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ClipperOutput | null>(null);
  const [saved, setSaved] = useState(false);

  const hasSrt = srt.trim().length > 0;

  async function handleSrtUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSrt(text);
  }

  async function handleRun() {
    if (!hasSrt || loading) return;
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const res = await callWebhook<{ output?: ClipperOutput }>("v3/agent-clipper", {
        raw_video_url: videoUrl.trim() || videoFileName || "uploaded_video.mp4",
        srt: srt.trim(),
      });
      setOutput(res.output ?? (res as unknown as ClipperOutput));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Clipper webhook failed");
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!output) return;
    addItem({
      type: "clips",
      title: videoFileName || "Clipper cutouts",
      status: "Saved",
      videoUrl: videoUrl.trim(),
      summary: `${output.best_clips?.length || 0} clips extracted`,
      payload: output,
    });
    setSaved(true);
  }

  return (
    <div className="space-y-5">
      <AgentHeader />

      {/* 1. Source Video */}
      <section className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-pink-200 bg-pink-50 text-pink-600">
            <Scissors className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-zinc-900">1 · Source video</h2>
        </div>

        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setVideoFileName(f.name);
          }}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => videoInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50/70 px-4 py-6 text-center transition hover:border-red-300 hover:bg-red-50/30"
        >
          <FileVideo className="mb-2 h-6 w-6 text-zinc-400" />
          <span className="text-xs font-semibold text-zinc-800">
            {videoFileName
              ? `Selected: ${videoFileName}`
              : "Choose the long video from your computer"}
          </span>
          <span className="mt-1 text-[11px] text-zinc-500">
            MP4, MOV, M4V, WebM or MKV, up to 4 GB.
          </span>
        </button>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-600">
            Or paste a public video URL (optional)
          </span>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
          />
        </label>
      </section>

      {/* 2. Transcript (SRT) */}
      <section className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-bold text-zinc-900">2 · Transcript (SRT)</h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                hasSrt
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-dashed border-stone-300 bg-stone-50 text-zinc-500"
              }`}
            >
              {hasSrt ? "transcript loaded" : "no transcript yet"}
            </span>
          </div>

          <input
            ref={srtInputRef}
            type="file"
            accept=".srt,.txt"
            onChange={handleSrtUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => srtInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-red-300 hover:text-red-700"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload .srt
          </button>
        </div>

        <textarea
          rows={5}
          value={srt}
          onChange={(e) => setSrt(e.target.value)}
          placeholder={"1\n00:00:00,000 --> 00:00:04,200\nPaste your SRT here, or upload the file above."}
          className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 font-mono text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRun}
            disabled={!hasSrt || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Find the best clips
          </button>
          {!hasSrt && (
            <span className="text-xs text-zinc-400">
              Add the SRT transcript first. It is what the clips are chosen from.
            </span>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}
      </section>

      {/* Output Card */}
      <section className="glass-card rounded-2xl p-5">
        {!output ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center">
            <p className="text-sm font-semibold text-zinc-700">No clips yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Upload the video and its SRT, then let the Clipper read the whole transcript.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-900">Best Viral Cutouts</h3>
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-700"
              >
                {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                {saved ? "Saved to Content Studio" : "Save to Content Studio"}
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {(output.best_clips || []).map((clip) => (
                <div
                  key={clip.clip_id}
                  className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-red-600">
                      {clip.start_time} – {clip.end_time}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-zinc-700 border border-stone-200">
                      Score {clip.virality_score}
                    </span>
                  </div>
                  <p className="font-semibold text-zinc-900">{clip.hook_line}</p>
                  {clip.reason && <p className="text-zinc-500">{clip.reason}</p>}
                  <pre className="overflow-x-auto rounded-lg border border-stone-200 bg-white p-2 font-mono text-[10px] text-zinc-700">
                    {clip.ffmpeg_cut_cmd}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <AgentChatPanel
        target="clipper"
        title="Chat with Clipper"
        greeting="I'm the Clipper. Ask me which clip to post first, how to tighten hook captions, or ideal clip lengths."
        chips={[
          "Which clip should I post first?",
          "Rewrite the hook captions",
          "How long should each clip be?",
        ]}
        placeholder="Ask the Clipper…"
        extraState={{ clipper_output: output }}
      />
    </div>
  );
}
