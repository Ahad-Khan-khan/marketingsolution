"use client";

import Link from "next/link";
import { ArrowRight, Image as ImageIcon, Info, PenLine, Scissors, Send } from "lucide-react";
import { AgentHeader } from "@/components/StudioShell";
import { useStore } from "@/lib/store";

export default function OverviewPage() {
  const { items } = useStore();

  const conceptCount = items.filter((i) => i.type === "concept").length;
  const clipCount = items.filter((i) => i.type === "clips").length;
  const designCount = items.filter((i) => i.type === "design").length;
  const videoCount = items.filter((i) => Boolean(i.videoUrl?.trim())).length;

  const cards = [
    {
      href: "/agents/producer",
      title: "Producer",
      badge: `${conceptCount} concept${conceptCount === 1 ? "" : "s"} saved`,
      description:
        "Researches a niche and writes the idea, the title and a 30-second script with camera shots.",
      icon: PenLine,
      iconClass: "bg-amber-50 text-amber-600 border-amber-200",
    },
    {
      href: "/agents/clipper",
      title: "Clipper",
      badge: `${clipCount} clip set${clipCount === 1 ? "" : "s"} saved`,
      description:
        "Upload a long video and its SRT. It finds the best clips and cuts them into real video files.",
      icon: Scissors,
      iconClass: "bg-pink-50 text-pink-600 border-pink-200",
    },
    {
      href: "/agents/designer",
      title: "Designer",
      badge: `${designCount} design prompt${designCount === 1 ? "" : "s"} saved`,
      description:
        "Chat with an art director who writes detailed image prompts for thumbnails, posts and posters.",
      icon: ImageIcon,
      iconClass: "bg-violet-50 text-violet-600 border-violet-200",
    },
    {
      href: "/agents/scheduler",
      title: "Scheduler",
      badge: `${videoCount} item${videoCount === 1 ? "" : "s"} with a final video`,
      description:
        "Pick a finished video from Content Studio, then publish it to Buffer or plan it on the calendar.",
      icon: Send,
      iconClass: "bg-rose-50 text-red-600 border-rose-200",
    },
  ];

  return (
    <div>
      <AgentHeader />

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.href}
              className="glass-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-rose-300/80"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.iconClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-zinc-900">{card.title}</h2>
                  </div>
                  <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                    {card.badge}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-500">{card.description}</p>
              </div>

              <div className="mt-5">
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-card mt-5 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs text-zinc-600">
        <Info className="h-4 w-4 shrink-0 text-zinc-400" />
        <span>
          These agents don&apos;t depend on each other. Save work to{" "}
          <Link href="/library" className="font-semibold text-red-600 underline underline-offset-2">
            Content Studio
          </Link>{" "}
          and the Scheduler picks finished items from there.
        </span>
      </div>
    </div>
  );
}
