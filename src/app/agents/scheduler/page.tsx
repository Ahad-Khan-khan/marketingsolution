"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Send } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import AgentChatPanel from "@/components/AgentChatPanel";
import { useStore } from "@/lib/store";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function SchedulerPage() {
  const { items, calendarPosts, addCalendarPost, settings, callWebhook, addItem } = useStore();

  const videoItems = items.filter((i) => Boolean(i.videoUrl?.trim()));
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(toIsoDate(today));

  const [selectedItemId, setSelectedItemId] = useState("");
  const [title, setTitle] = useState("AI Content Studio Launch Reel");
  const [caption, setCaption] = useState(
    "Your marketing team doesn't need replacing—it needs the right AI workflow behind it. #AIMarketing #ContentStudio"
  );
  const [time, setTime] = useState("18:00");
  const [videoUrl, setVideoUrl] = useState(
    "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4"
  );
  const [publishNow, setPublishNow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthLabel = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewMonth]);

  const dayPosts = calendarPosts.filter((p) => p.date === selectedDate);

  function handleSelectStudioItem(id: string) {
    setSelectedItemId(id);
    const found = items.find((i) => i.id === id);
    if (found) {
      setTitle(found.title);
      setVideoUrl(found.videoUrl);
      if (!caption && found.summary) setCaption(found.summary);
    }
  }

  async function handleAddPost(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() && !caption.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const scheduledIso = new Date(`${selectedDate}T${time || "18:00"}:00`).toISOString();
      let finalCaption = caption.trim();
      let status: "Planned" | "Scheduled" | "Published" = "Planned";

      if (publishNow) {
        const res = await callWebhook<{
          output?: { caption?: string; published?: boolean };
        }>("v3/agent-scheduler", {
          caption: finalCaption,
          publish: true,
          buffer_profile_id: settings.bufferProfileId,
          scheduled_at: scheduledIso,
        });
        if (res.output?.caption) finalCaption = res.output.caption;
        status = res.output?.published ? "Scheduled" : "Planned";
      }

      addCalendarPost({
        date: selectedDate,
        time,
        title: title.trim() || "Scheduled Post",
        caption: finalCaption,
        videoUrl: videoUrl.trim(),
        itemId: selectedItemId || undefined,
        status,
      });

      addItem({
        type: "post",
        title: title.trim() || "Scheduled Post",
        status,
        videoUrl: videoUrl.trim(),
        summary: finalCaption,
        payload: { date: selectedDate, time, caption: finalCaption },
      });

      setTitle("");
      setCaption("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scheduler webhook failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <AgentHeader />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Content Studio Picker + Calendar */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Pick a video from Content Studio */}
          <section className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-red-600">
                  <Send className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-zinc-900">
                  1 · Pick a video from Content Studio
                </h2>
              </div>
              <Link
                href="/library"
                className="text-xs font-semibold text-red-600 hover:text-red-700"
              >
                Open Content Studio
              </Link>
            </div>

            {videoItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-stone-50/70 p-5 text-center">
                <p className="text-xs font-semibold text-zinc-700">No finished videos yet</p>
                <p className="mt-1 text-xs text-zinc-500">
                  In Content Studio, open a saved concept, script, post or clip and attach its
                  final video. It will show up here, ready to publish.
                </p>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {videoItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectStudioItem(item.id)}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      selectedItemId === item.id
                        ? "border-red-500 bg-red-50/60"
                        : "border-stone-200 bg-stone-50 hover:border-red-300"
                    }`}
                  >
                    <div className="font-semibold text-zinc-900">{item.title}</div>
                    <div className="mt-1 truncate text-[11px] text-zinc-500">{item.videoUrl}</div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 2. Calendar & Add a post */}
          <section className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-zinc-900">Calendar · {monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewMonth(
                      new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1)
                    )
                  }
                  className="rounded-lg border border-stone-200 p-1.5 text-zinc-600 hover:bg-stone-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setViewMonth(
                      new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1)
                    )
                  }
                  className="rounded-lg border border-stone-200 p-1.5 text-zinc-600 hover:bg-stone-50"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-zinc-400">
              {DAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="h-9" />;
                const iso = `${viewMonth.getFullYear()}-${String(
                  viewMonth.getMonth() + 1
                ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isSelected = iso === selectedDate;
                const count = calendarPosts.filter((p) => p.date === iso).length;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`relative flex h-9 items-center justify-center rounded-lg text-xs font-medium transition ${
                      isSelected
                        ? "bg-red-600 text-white"
                        : "bg-stone-50 text-zinc-700 hover:bg-red-50 hover:text-red-700"
                    }`}
                  >
                    {day}
                    {count > 0 && (
                      <span
                        className={`absolute bottom-1 h-1 w-1 rounded-full ${
                          isSelected ? "bg-white" : "bg-red-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected day */}
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs">
              <div className="font-semibold text-zinc-800">{selectedDate}</div>
              {dayPosts.length === 0 ? (
                <p className="mt-1 text-zinc-500">Nothing planned for this day.</p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {dayPosts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-2.5 py-1.5"
                    >
                      <span className="font-medium text-zinc-800">
                        {p.time} · {p.title}
                      </span>
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add a post form */}
            <form onSubmit={handleAddPost} className="space-y-3 border-t border-stone-200 pt-4">
              <h3 className="text-xs font-bold text-zinc-900">Add a post</h3>

              <select
                value={selectedItemId}
                onChange={(e) => handleSelectStudioItem(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              >
                <option value="">
                  {items.length === 0
                    ? "Pick from Content Studio — nothing saved yet"
                    : "Pick from Content Studio (optional)"}
                </option>
                {items.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.title} ({it.status})
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="…or write your own title"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />

              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Caption"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-zinc-600">Time</span>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-zinc-600">Video URL</span>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="optional"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-red-500 focus:bg-white"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-700">
                <input
                  type="checkbox"
                  checked={publishNow}
                  onChange={(e) => setPublishNow(e.target.checked)}
                  className="rounded border-stone-300 text-red-600 focus:ring-red-500"
                />
                Send to n8n Scheduler &amp; Buffer
              </label>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (!title.trim() && !caption.trim())}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Add to {selectedDate}
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Chat with Scheduler */}
        <div className="lg:col-span-5">
          <AgentChatPanel
            target="scheduler"
            title="Chat with Scheduler"
            greeting="I'm the Scheduler. Ask me for optimal posting times, tighter captions, or hashtag sets."
            chips={[
              "Best time to post this?",
              "Write a shorter caption",
              "Suggest 10 hashtags",
            ]}
            placeholder="Ask the Scheduler…"
          />
        </div>
      </div>
    </div>
  );
}
