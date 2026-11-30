"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type {
  BrandKnowledge,
  CalendarPost,
  ChatMessage,
  ChatTarget,
  ConnectionSettings,
  ItemStatus,
  ItemType,
  StudioItem,
} from "./types";

const STORAGE_KEY = "marketing_solution_studio_v1";

const DEFAULT_BRAND: BrandKnowledge = {
  voice: "Clear, confident, human-first, and practical. No buzzword fluff.",
  audience: "In-house marketing teams, founders, and brand managers.",
  approvedFacts:
    "Marketing Solution assists marketing teams with Producer, Clipper, Designer, and Scheduler agents backed by Brand Knowledge.",
  neverSay: "Guaranteed viral views, 100% automated replacement of human marketers.",
  doDont: "Do use concrete hooks and short sentences. Don't make unverified ROI promises.",
  notes: "Short 30-second hooks with clear camera directions perform best.",
};

const DEFAULT_SETTINGS: ConnectionSettings = {
  n8nUrl: "https://isahaddeveloper.app.n8n.cloud",
  webhookMode: "production",
  bufferProfileId: "",
};

const EMPTY_CHATS: Record<ChatTarget, ChatMessage[]> = {
  producer: [],
  clipper: [],
  designer: [],
  scheduler: [],
  universal: [],
};

export function buildBrandContext(bk: BrandKnowledge): string {
  const parts = [
    bk.voice && `Brand voice: ${bk.voice}`,
    bk.audience && `Audience: ${bk.audience}`,
    bk.approvedFacts && `Approved facts: ${bk.approvedFacts}`,
    bk.neverSay && `Never say (restricted): ${bk.neverSay}`,
    bk.doDont && `Do / don't: ${bk.doDont}`,
    bk.notes && `Notes & learnings: ${bk.notes}`,
  ].filter(Boolean);
  return parts.join("\n").slice(0, 1600);
}

interface StoreContextValue {
  hydrated: boolean;
  items: StudioItem[];
  brandKnowledge: BrandKnowledge;
  calendarPosts: CalendarPost[];
  settings: ConnectionSettings;
  chatHistories: Record<ChatTarget, ChatMessage[]>;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  addItem: (item: Omit<StudioItem, "id" | "createdAt">) => StudioItem;
  updateItem: (id: string, patch: Partial<StudioItem>) => void;
  deleteItem: (id: string) => void;
  setBrandKnowledge: (bk: BrandKnowledge) => void;
  addCalendarPost: (post: Omit<CalendarPost, "id">) => CalendarPost;
  setSettings: (s: ConnectionSettings) => void;
  setChatHistory: (target: ChatTarget, msgs: ChatMessage[]) => void;
  eraseAllData: () => void;
  callWebhook: <T = unknown>(path: string, payload: Record<string, unknown>) => Promise<T>;
  buildAiState: () => Record<string, unknown>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [items, setItems] = useState<StudioItem[]>([]);
  const [brandKnowledge, setBrandKnowledgeState] = useState<BrandKnowledge>(DEFAULT_BRAND);
  const [calendarPosts, setCalendarPosts] = useState<CalendarPost[]>([]);
  const [settings, setSettingsState] = useState<ConnectionSettings>(DEFAULT_SETTINGS);
  const [chatHistories, setChatHistories] = useState<Record<ChatTarget, ChatMessage[]>>(EMPTY_CHATS);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (parsed.brandKnowledge) setBrandKnowledgeState({ ...DEFAULT_BRAND, ...parsed.brandKnowledge });
        if (Array.isArray(parsed.calendarPosts)) setCalendarPosts(parsed.calendarPosts);
        if (parsed.settings) {
          const loaded = { ...DEFAULT_SETTINGS, ...parsed.settings };
          if (loaded.n8nUrl === "https://ahadisdeveloper.app.n8n.cloud") {
            loaded.n8nUrl = DEFAULT_SETTINGS.n8nUrl;
          }
          setSettingsState(loaded);
        }
        if (parsed.chatHistories) setChatHistories({ ...EMPTY_CHATS, ...parsed.chatHistories });
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, brandKnowledge, calendarPosts, settings, chatHistories })
      );
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, items, brandKnowledge, calendarPosts, settings, chatHistories]);

  function addItem(item: Omit<StudioItem, "id" | "createdAt">): StudioItem {
    const created: StudioItem = {
      ...item,
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setItems((prev) => [created, ...prev]);
    return created;
  }

  function updateItem(id: string, patch: Partial<StudioItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  function deleteItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function setBrandKnowledge(bk: BrandKnowledge) {
    setBrandKnowledgeState(bk);
  }

  function addCalendarPost(post: Omit<CalendarPost, "id">): CalendarPost {
    const created: CalendarPost = {
      ...post,
      id: `cal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setCalendarPosts((prev) => [...prev, created]);
    return created;
  }

  function setSettings(s: ConnectionSettings) {
    setSettingsState(s);
  }

  function setChatHistory(target: ChatTarget, msgs: ChatMessage[]) {
    setChatHistories((prev) => ({ ...prev, [target]: msgs }));
  }

  function eraseAllData() {
    setItems([]);
    setBrandKnowledgeState(DEFAULT_BRAND);
    setCalendarPosts([]);
    setChatHistories(EMPTY_CHATS);
    localStorage.removeItem(STORAGE_KEY);
  }

  async function callWebhook<T = unknown>(
    path: string,
    payload: Record<string, unknown>
  ): Promise<T> {
    const res = await fetch("/api/n8n", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        n8nUrl: settings.n8nUrl,
        webhookMode: settings.webhookMode,
        path,
        payload,
      }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || `Webhook failed (${res.status})`);
    }
    return data as T;
  }

  function buildAiState(): Record<string, unknown> {
    const latestConcept = items.find((i) => i.type === "concept")?.payload ?? null;
    const latestClips = items.find((i) => i.type === "clips")?.payload ?? null;
    const latestDesign = items.find((i) => i.type === "design")?.payload ?? null;
    const latestPost = items.find((i) => i.type === "post")?.payload ?? null;
    return {
      brand_knowledge: buildBrandContext(brandKnowledge),
      producer_output: latestConcept,
      clipper_output: latestClips,
      designer_output: latestDesign,
      scheduler_output: latestPost,
      saved_items_count: items.length,
    };
  }

  return (
    <StoreContext.Provider
      value={{
        hydrated,
        items,
        brandKnowledge,
        calendarPosts,
        settings,
        chatHistories,
        settingsOpen,
        setSettingsOpen,
        addItem,
        updateItem,
        deleteItem,
        setBrandKnowledge,
        addCalendarPost,
        setSettings,
        setChatHistory,
        eraseAllData,
        callWebhook,
        buildAiState,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function statusBadgeClass(status: ItemStatus): string {
  switch (status) {
    case "Approved":
    case "Scheduled":
    case "Published":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Planned":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Rejected":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
  }
}

export function itemTypeLabel(type: ItemType): string {
  switch (type) {
    case "concept":
      return "Concept";
    case "clips":
      return "Clips";
    case "design":
      return "Design";
    case "post":
      return "Post";
  }
}
