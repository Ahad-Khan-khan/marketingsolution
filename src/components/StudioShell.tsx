"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Database,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  PenLine,
  Scissors,
  Send,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";

const AGENT_TABS = [
  { href: "/agents/overview", label: "Overview", icon: Layers },
  { href: "/agents/producer", label: "Producer", icon: PenLine },
  { href: "/agents/clipper", label: "Clipper", icon: Scissors },
  { href: "/agents/designer", label: "Designer", icon: ImageIcon },
  { href: "/agents/scheduler", label: "Scheduler", icon: Send },
  { href: "/agents/chat", label: "Universal Chat", icon: MessageSquare },
];

export function AgentHeader() {
  const pathname = usePathname();

  return (
    <div className="mb-6 space-y-4">
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <span className="inline-block h-0.5 w-4 rounded-full bg-red-600" />
          <span>4 AGENTS · CONNECTED TO N8N</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Agent <span className="text-red-600">Studio</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Four tools, each with one job. Save their work to Content Studio, then pick it up from there.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Agent Studio navigation"
        className="glass-subtle inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl p-1"
      >
        {AGENT_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              role="tab"
              aria-selected={active}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-red-600" : "text-zinc-400"}`} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { items, settings, setSettings, settingsOpen, setSettingsOpen, eraseAllData } = useStore();

  const [n8nUrl, setN8nUrl] = useState(settings.n8nUrl);
  const [webhookMode, setWebhookMode] = useState<"production" | "test">(settings.webhookMode);
  const [bufferProfileId, setBufferProfileId] = useState(settings.bufferProfileId);

  useEffect(() => {
    setN8nUrl(settings.n8nUrl);
    setWebhookMode(settings.webhookMode);
    setBufferProfileId(settings.bufferProfileId);
  }, [settings, settingsOpen]);

  const hasConcept = items.some((i) => i.type === "concept");
  const hasClips = items.some((i) => i.type === "clips");
  const hasDesign = items.some((i) => i.type === "design");
  const hasPost = items.some((i) => i.type === "post");

  function navClass(href: string) {
    const active = pathname === href;
    return `flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
      active
        ? "bg-red-50 text-red-700"
        : "text-zinc-600 hover:bg-stone-100 hover:text-zinc-900"
    }`;
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettings({
      n8nUrl: n8nUrl.trim(),
      webhookMode,
      bufferProfileId: bufferProfileId.trim(),
    });
    setSettingsOpen(false);
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Elevated Frosted Sidebar (separated by surface tone & soft shadow, no line) */}
      <aside className="flex w-full shrink-0 flex-col justify-between bg-white/88 backdrop-blur-xl shadow-[12px_0_40px_-12px_rgba(153,27,27,0.12)] md:sticky md:top-0 md:h-screen md:w-64">
        <div className="p-4">
          {/* Brand */}
          <Link href="/agents/overview" className="mb-5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight tracking-tight text-zinc-900">
                Marketing <span className="text-red-600">Solution</span>
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                CONTENT STUDIO
              </div>
            </div>
          </Link>

          <nav aria-label="Studio navigation" className="space-y-5">
            <div>
              <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Pipeline
              </div>
              <Link href="/agents/overview" className={navClass("/agents/overview")}>
                <span className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4" />
                  Overview
                </span>
              </Link>
            </div>

            <div>
              <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Agents
              </div>
              <div className="space-y-0.5">
                <Link href="/agents/producer" className={navClass("/agents/producer")}>
                  <span className="flex items-center gap-2.5">
                    <PenLine className="h-4 w-4" />
                    1. Producer
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      hasConcept ? "bg-red-500" : "bg-zinc-300"
                    }`}
                  />
                </Link>
                <Link href="/agents/clipper" className={navClass("/agents/clipper")}>
                  <span className="flex items-center gap-2.5">
                    <Scissors className="h-4 w-4" />
                    2. Clipper
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      hasClips ? "bg-red-500" : "bg-zinc-300"
                    }`}
                  />
                </Link>
                <Link href="/agents/designer" className={navClass("/agents/designer")}>
                  <span className="flex items-center gap-2.5">
                    <ImageIcon className="h-4 w-4" />
                    3. Designer
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      hasDesign ? "bg-red-500" : "bg-zinc-300"
                    }`}
                  />
                </Link>
                <Link href="/agents/scheduler" className={navClass("/agents/scheduler")}>
                  <span className="flex items-center gap-2.5">
                    <Send className="h-4 w-4" />
                    4. Scheduler
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      hasPost ? "bg-red-500" : "bg-zinc-300"
                    }`}
                  />
                </Link>
              </div>
            </div>

            <div>
              <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Chat
              </div>
              <Link href="/agents/chat" className={navClass("/agents/chat")}>
                <span className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4" />
                  Universal Chat
                </span>
              </Link>
            </div>

            <div>
              <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Workspace
              </div>
              <Link href="/library" className={navClass("/library")}>
                <span className="flex items-center gap-2.5">
                  <Database className="h-4 w-4" />
                  Content Studio
                </span>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                  {items.length}
                </span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Sidebar Footer: n8n connection */}
        <div className="border-t border-rose-200/40 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span
              className={`h-2 w-2 rounded-full ${
                settings.n8nUrl ? "bg-red-500" : "bg-zinc-300"
              }`}
            />
            <span className="truncate">
              n8n · {settings.webhookMode === "test" ? "Test" : "Production"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex w-full items-center gap-2 rounded-xl border border-white/80 bg-white/70 px-3 py-2 text-xs font-medium text-zinc-700 shadow-xs transition hover:border-red-300 hover:bg-white hover:text-red-700"
          >
            <Settings className="h-3.5 w-3.5" />
            Connection settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-5 md:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {/* Connection Settings Modal */}
      {settingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Connection settings"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 p-4"
        >
          <div className="glass-modal w-full max-w-md rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900">n8n Connection Settings</h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-stone-100 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-700">n8n instance URL</span>
                <input
                  type="url"
                  required
                  value={n8nUrl}
                  onChange={(e) => setN8nUrl(e.target.value)}
                  placeholder="https://your-instance.app.n8n.cloud"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-700">Webhook mode</span>
                <select
                  value={webhookMode}
                  onChange={(e) =>
                    setWebhookMode(e.target.value === "test" ? "test" : "production")
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                >
                  <option value="production">Production — /webhook/ (workflow active)</option>
                  <option value="test">Test — /webhook-test/ (execute in n8n first)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-700">
                  Buffer profile ID (optional)
                </span>
                <input
                  type="text"
                  value={bufferProfileId}
                  onChange={(e) => setBufferProfileId(e.target.value)}
                  placeholder="e.g. 5f3c..."
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                />
              </label>

              <div className="flex items-center justify-between border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    eraseAllData();
                    setSettingsOpen(false);
                  }}
                  className="text-xs font-medium text-red-600 hover:text-red-700"
                >
                  Erase local data
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
