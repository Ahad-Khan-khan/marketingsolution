"use client";

import { useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import { useStore } from "@/lib/store";
import type { AgentId } from "@/lib/types";

const TARGETS: Array<{ id: AgentId; label: string }> = [
  { id: "producer", label: "Producer" },
  { id: "clipper", label: "Clipper" },
  { id: "designer", label: "Designer" },
  { id: "scheduler", label: "Scheduler" },
];

export default function UniversalChatPage() {
  const { chatHistories, setChatHistory, callWebhook, buildAiState } = useStore();
  const [selectedAgent, setSelectedAgent] = useState<AgentId>("producer");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const history = chatHistories.universal || [];

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const next = [...history, { role: "user" as const, text: `[${selectedAgent}] ${trimmed}` }];
    setChatHistory("universal", next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await callWebhook<{ reply?: string }>("v3/agent-chat", {
        agent: selectedAgent,
        message: trimmed,
        history,
        state: buildAiState(),
      });
      setChatHistory("universal", [
        ...next,
        { role: "model", text: res.reply || "(no reply)" },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach n8n chat webhook");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <AgentHeader />

      <section className="glass-card flex flex-col rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-red-600">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Universal Studio Chat</h2>
              <p className="text-xs text-zinc-500">
                Connected to Content Studio &amp; Brand Knowledge. Choose which agent responds.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1">
            {TARGETS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedAgent(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  selectedAgent === t.id
                    ? "bg-red-600 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[460px] min-h-72 space-y-3 overflow-y-auto p-5">
          {history.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center text-xs text-zinc-500">
              Start a conversation with any agent above. Your saved Content Studio items and Brand
              Knowledge are automatically included.
            </div>
          ) : (
            history.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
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
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-zinc-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-red-600" />
                Thinking...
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
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-stone-200 p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask ${TARGETS.find((t) => t.id === selectedAgent)?.label}…`}
            className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
          />
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setChatHistory("universal", [])}
              className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-stone-50"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
