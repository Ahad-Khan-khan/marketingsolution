"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ChatTarget } from "@/lib/types";

interface AgentChatPanelProps {
  target: ChatTarget;
  title: string;
  subtitle?: string;
  greeting: string;
  chips: string[];
  placeholder: string;
  extraState?: Record<string, unknown>;
}

export default function AgentChatPanel({
  target,
  title,
  subtitle = "Ask anything about your work here",
  greeting,
  chips,
  placeholder,
  extraState,
}: AgentChatPanelProps) {
  const { chatHistories, setChatHistory, callWebhook, buildAiState } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const history = chatHistories[target] || [];

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const next = [...history, { role: "user" as const, text: trimmed }];
    setChatHistory(target, next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const agentParam = target === "universal" ? "producer" : target;
      const res = await callWebhook<{ reply?: string }>("v3/agent-chat", {
        agent: agentParam,
        message: trimmed,
        history,
        state: {
          ...buildAiState(),
          ...(extraState || {}),
        },
      });
      setChatHistory(target, [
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
    <section className="glass-card flex flex-col rounded-2xl">
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
          <p className="text-xs text-zinc-500">{subtitle}</p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setChatHistory(target, [])}
            className="text-xs font-medium text-zinc-400 hover:text-zinc-700"
          >
            Clear
          </button>
        )}
      </div>

      <div className="max-h-96 min-h-56 space-y-3 overflow-y-auto p-5">
        <div className="max-w-[85%] rounded-2xl border border-white/80 bg-white/55 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 backdrop-blur-sm">
          {greeting}
        </div>

        {history.length === 0 && chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs text-zinc-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {history.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-red-600 text-white"
                  : "border border-stone-200 bg-stone-50 text-zinc-800"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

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
          placeholder={placeholder}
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
      </form>
    </section>
  );
}
