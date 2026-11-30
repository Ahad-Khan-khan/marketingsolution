"use client";

import { useState } from "react";
import { Check, Loader2, PenLine, Save } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import AgentChatPanel from "@/components/AgentChatPanel";
import { buildBrandContext, useStore } from "@/lib/store";
import type { ProducerOutput } from "@/lib/types";

export default function ProducerPage() {
  const { brandKnowledge, callWebhook, addItem } = useStore();

  const [projectName, setProjectName] = useState("AI Marketing Launch");
  const [niche, setNiche] = useState("B2B SaaS & Marketing Teams");
  const [topic, setTopic] = useState(
    "How AI agents help marketing teams ship 5x faster without losing brand voice"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<ProducerOutput | null>(null);
  const [saved, setSaved] = useState(false);

  const canRun = niche.trim().length > 0 && topic.trim().length > 0;

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (!canRun || loading) return;
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const res = await callWebhook<{ output?: ProducerOutput }>("v3/agent-producer", {
        project_name: projectName,
        niche: niche.trim(),
        topic: topic.trim(),
        memory: buildBrandContext(brandKnowledge),
      });
      setOutput(res.output ?? (res as unknown as ProducerOutput));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Producer webhook failed");
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!output) return;
    addItem({
      type: "concept",
      title: output.viral_title || projectName || "Untitled concept",
      status: "Saved",
      videoUrl: "",
      summary: output.idea_summary || "",
      payload: output,
    });
    setSaved(true);
  }

  return (
    <div className="space-y-5">
      <AgentHeader />

      {/* Input Card */}
      <form
        onSubmit={handleRun}
        className="glass-card rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
            <PenLine className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900">1 · Producer brief</h2>
            <p className="text-xs text-zinc-500">
              Brand knowledge from Content Studio is automatically attached.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-700">Project name</span>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. Residuals explainer"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-700">Niche</span>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Payments for ISOs"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-700">Topic</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Earning on every transaction"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!canRun || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Run Producer
          </button>
          {!canRun && (
            <span className="text-xs text-zinc-400">Add a niche and a topic first.</span>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}
      </form>

      {/* Output Card */}
      <section className="glass-card rounded-2xl p-5">
        {!output ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center">
            <p className="text-sm font-semibold text-zinc-700">No concept yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Fill in the niche and topic, then run the Producer.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-red-600">
                  Viral Title
                </div>
                <h3 className="mt-0.5 text-base font-bold text-zinc-900">
                  {output.viral_title}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={saved}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:border-emerald-200 disabled:bg-emerald-50 disabled:text-emerald-700"
              >
                {saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                {saved ? "Saved to Content Studio" : "Save to Content Studio"}
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
                <div className="font-semibold text-zinc-700">Idea summary</div>
                <p className="mt-1 text-zinc-600">{output.idea_summary}</p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
                <div className="font-semibold text-zinc-700">Visual theme</div>
                <p className="mt-1 text-zinc-600">{output.visual_theme}</p>
              </div>
            </div>

            <div className="grid gap-2.5 md:grid-cols-2">
              {Object.entries(output.script_30s || {}).map(([slot, seg]) => (
                <div
                  key={slot}
                  className="rounded-xl border border-stone-200 bg-white p-3 text-xs"
                >
                  <div className="font-mono text-[11px] font-semibold text-red-600">{slot}</div>
                  <p className="mt-1 text-zinc-800">{seg.dialogue}</p>
                  <p className="mt-1 text-[11px] text-zinc-500">Shot: {seg.camera_shot}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Embedded Chat */}
      <AgentChatPanel
        target="producer"
        title="Chat with Producer"
        greeting="I'm the Producer. I can brainstorm angles, rewrite hooks, or tighten your 30-second script."
        chips={[
          "Give me 3 alternative hooks",
          "Make the script punchier",
          "Suggest a stronger title",
        ]}
        placeholder="Ask the Producer…"
        extraState={{ producer_output: output }}
      />
    </div>
  );
}
