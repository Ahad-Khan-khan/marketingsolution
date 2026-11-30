"use client";

import { useState } from "react";
import { Check, Image as ImageIcon, Info, Loader2, Save, Send } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import { useStore } from "@/lib/store";

const FORMATS = [
  "YouTube thumbnail · 16:9",
  "Instagram post · 4:5",
  "Reel / Story cover · 9:16",
  "Poster · 3:4",
  "Square post · 1:1",
];

const MODELS = [
  "Nano Banana (Gemini image)",
  "Midjourney",
  "Flux",
  "GPT Image / DALL·E",
  "Any top-tier image model",
];

const STARTER_CHIPS = [
  "YouTube thumbnail for a video about earning residuals on every transaction",
  "Instagram post announcing our partner program for ISVs and ISOs",
  "Poster for a webinar on embedded payments",
];

export default function DesignerPage() {
  const { chatHistories, setChatHistory, callWebhook, buildAiState, addItem } = useStore();

  const [format, setFormat] = useState(FORMATS[0]);
  const [targetModel, setTargetModel] = useState(MODELS[0]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIndex, setSavedIndex] = useState<number | null>(null);

  const history = chatHistories.designer || [];

  async function sendDesignMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const fullPrompt = `[Format: ${format} | Target model: ${targetModel}] ${trimmed}`;
    const next = [...history, { role: "user" as const, text: trimmed }];
    setChatHistory("designer", next);
    setInput("");
    setLoading(true);
    setError(null);
    setSavedIndex(null);

    try {
      const res = await callWebhook<{ reply?: string }>("v3/agent-chat", {
        agent: "designer",
        message: fullPrompt,
        history,
        state: {
          ...buildAiState(),
          design_format: format,
          target_image_model: targetModel,
        },
      });
      setChatHistory("designer", [
        ...next,
        { role: "model", text: res.reply || "(no reply)" },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Designer webhook failed");
    } finally {
      setLoading(false);
    }
  }

  function savePromptToLibrary(promptText: string, idx: number) {
    addItem({
      type: "design",
      title: `${format} (${targetModel})`,
      status: "Saved",
      videoUrl: "",
      summary: promptText.slice(0, 140),
      payload: { format, targetModel, prompt: promptText },
    });
    setSavedIndex(idx);
  }

  return (
    <div className="space-y-5">
      <AgentHeader />

      {/* Notice Banner */}
      <div className="glass-card flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs text-zinc-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
        <span>
          No image model is connected yet, so the Designer writes the prompt and you paste it into
          your image tool. Once a model is connected, this chat can generate the image itself.
        </span>
      </div>

      {/* Format & Model Selectors */}
      <section className="glass-card grid gap-4 rounded-2xl p-5 md:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-700">Design format</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
          >
            {FORMATS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-zinc-700">Write the prompt for</span>
          <select
            value={targetModel}
            onChange={(e) => setTargetModel(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
          >
            {MODELS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* Design Chat */}
      <section className="glass-card flex flex-col rounded-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-violet-600">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Design chat</h2>
              <p className="text-xs text-zinc-500">
                {format} · for {targetModel}
              </p>
            </div>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setChatHistory("designer", [])}
              className="text-xs font-medium text-zinc-400 hover:text-zinc-700"
            >
              Clear
            </button>
          )}
        </div>

        <div className="max-h-[420px] min-h-64 space-y-3 overflow-y-auto p-5">
          <div className="max-w-[85%] rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700">
            Tell me what thumbnail, social post, or poster you need. I&apos;ll craft a detailed
            prompt formatted for {targetModel} at {format}.
          </div>

          {history.length === 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendDesignMessage(chip)}
                  className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-left text-xs text-zinc-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {history.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "bg-red-600 text-white"
                    : "border border-white/80 bg-white/55 text-zinc-800 backdrop-blur-sm"
                }`}
              >
                {m.text}
              </div>
              {m.role === "model" && (
                <button
                  type="button"
                  onClick={() => savePromptToLibrary(m.text, idx)}
                  disabled={savedIndex === idx}
                  className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-red-300 hover:text-red-700 disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-700"
                >
                  {savedIndex === idx ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Save className="h-3 w-3" />
                  )}
                  {savedIndex === idx ? "Saved to Content Studio" : "Save prompt"}
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-zinc-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-red-600" />
                Crafting prompt...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendDesignMessage(input);
          }}
          className="border-t border-stone-200 p-3"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe the design you need…"
              className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </div>
          <p className="mt-2 text-[11px] text-zinc-400">
            Each reply is one prompt. Ask for changes (&ldquo;make it darker&rdquo;, &ldquo;add our
            logo space top left&rdquo;) and I&apos;ll rewrite it.
          </p>
        </form>
      </section>
    </div>
  );
}
