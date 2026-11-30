"use client";

import { useState } from "react";
import { AlertTriangle, Search, Trash2 } from "lucide-react";
import {
  buildBrandContext,
  itemTypeLabel,
  statusBadgeClass,
  useStore,
} from "@/lib/store";
import type { ItemStatus, ItemType } from "@/lib/types";

const STATUSES: ItemStatus[] = [
  "Saved",
  "Approved",
  "Planned",
  "Scheduled",
  "Published",
  "Rejected",
];

const TYPES: Array<{ value: "all" | ItemType; label: string }> = [
  { value: "all", label: "All" },
  { value: "concept", label: "Concepts" },
  { value: "clips", label: "Clips" },
  { value: "design", label: "Designs" },
  { value: "post", label: "Posts" },
];

export default function ContentStudioPage() {
  const { items, updateItem, deleteItem, brandKnowledge, setBrandKnowledge } = useStore();
  const [tab, setTab] = useState<"library" | "brand">("library");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ItemType>("all");
  const [statusFilter, setStatusFilter] = useState<"All" | ItemStatus>("All");

  const filtered = items.filter((item) => {
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    if (statusFilter !== "All" && item.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const brandPreview = buildBrandContext(brandKnowledge);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <span className="inline-block h-0.5 w-4 rounded-full bg-red-600" />
          <span>WORKSPACE</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Content <span className="text-red-600">Studio</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Review, approve, attach final videos, and manage Brand Knowledge sent to every agent.
        </p>
      </div>

      {/* 2-Tab Bar */}
      <div
        role="tablist"
        className="glass-subtle inline-flex items-center gap-1 rounded-xl p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "library"}
          onClick={() => setTab("library")}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            tab === "library"
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Library ({items.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "brand"}
          onClick={() => setTab("brand")}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            tab === "brand"
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-600 hover:text-zinc-900"
          }`}
        >
          Brand knowledge
        </button>
      </div>

      {tab === "library" ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTypeFilter(t.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    typeFilter === t.value
                      ? "bg-red-600 text-white"
                      : "border border-stone-200 bg-stone-50 text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved items"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-8 pr-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </div>

            <div className="flex w-full flex-wrap items-center gap-1.5 border-t border-stone-100 pt-3">
              <button
                type="button"
                onClick={() => setStatusFilter("All")}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  statusFilter === "All"
                    ? "bg-zinc-900 text-white"
                    : "border border-stone-200 bg-white text-zinc-600 hover:text-zinc-900"
                }`}
              >
                All
              </button>
              {STATUSES.map((s) => {
                const count = items.filter((i) => i.status === s).length;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      statusFilter === s
                        ? "bg-red-600 text-white"
                        : "border border-stone-200 bg-white text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    {s} · {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Items List */}
          {filtered.length === 0 ? (
            <div className="glass-card rounded-2xl border-dashed p-10 text-center">
              <p className="text-sm font-semibold text-zinc-800">Nothing saved yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Use Save on every agent&apos;s output. Everything lands here, ready to approve,
                schedule or publish.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="glass-card rounded-2xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-600">
                          {itemTypeLabel(item.type)}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-zinc-900">{item.title}</h3>
                      {item.summary && (
                        <p className="mt-1 text-xs text-zinc-500">{item.summary}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateItem(item.id, { status: e.target.value as ItemStatus })
                        }
                        className="rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 outline-none focus:border-red-500"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        aria-label="Delete item"
                        onClick={() => deleteItem(item.id)}
                        className="rounded-xl border border-stone-200 p-1.5 text-zinc-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <label className="block space-y-1 border-t border-stone-100 pt-2.5">
                    <span className="text-[11px] font-medium text-zinc-500">
                      Final Video URL (attach to make available in Scheduler)
                    </span>
                    <input
                      type="url"
                      value={item.videoUrl}
                      onChange={(e) => updateItem(item.id, { videoUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Brand Knowledge Tab */
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="glass-card space-y-4 rounded-2xl p-5 lg:col-span-7">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">Brand voice</span>
              <textarea
                rows={2}
                value={brandKnowledge.voice}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, voice: e.target.value })
                }
                placeholder="Plain-spoken, confident, partner-first. No jargon walls."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">Audience</span>
              <textarea
                rows={2}
                value={brandKnowledge.audience}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, audience: e.target.value })
                }
                placeholder="Who you are speaking to..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">
                Approved facts — Used as source material in every prompt
              </span>
              <textarea
                rows={3}
                value={brandKnowledge.approvedFacts}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, approvedFacts: e.target.value })
                }
                placeholder="Verified metrics, product capabilities, pricing rules..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">
                Never say (restricted claims) — The AI is told never to state or imply these
              </span>
              <textarea
                rows={2}
                value={brandKnowledge.neverSay}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, neverSay: e.target.value })
                }
                placeholder="Guaranteed returns, unapproved claims..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">Do / don&apos;t</span>
              <textarea
                rows={2}
                value={brandKnowledge.doDont}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, doDont: e.target.value })
                }
                placeholder="Formatting rules, hook styles, words to avoid..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-800">
                Notes &amp; past learnings
              </span>
              <textarea
                rows={2}
                value={brandKnowledge.notes}
                onChange={(e) =>
                  setBrandKnowledge({ ...brandKnowledge, notes: e.target.value })
                }
                placeholder="What performed well recently..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />
            </label>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Brand knowledge auto-saves locally and is injected into Producer &amp; Chat prompts
                to keep outputs accurate and on-brand.
              </span>
            </div>

            <div className="glass-card rounded-2xl p-4 space-y-2">
              <h3 className="text-xs font-bold text-zinc-900">What gets sent to the AI</h3>
              <p className="text-[11px] text-zinc-500">
                Attached to Producer and Agent Chat. Trimmed to 1,600 characters (
                {brandPreview.length}/1600).
              </p>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-stone-200 bg-stone-50 p-3 font-mono text-[11px] text-zinc-700">
                {brandPreview || "Nothing yet — brand knowledge is empty."}
              </pre>
            </div>

            <div className="glass-card rounded-2xl p-4 text-xs text-zinc-500">
              The AI can still get things wrong. &ldquo;Never say&rdquo; lowers the risk, so review
              every item in the library before approving it.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
