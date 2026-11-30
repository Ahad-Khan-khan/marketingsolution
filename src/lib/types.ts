export type AgentId = "producer" | "clipper" | "designer" | "scheduler";
export type ChatTarget = AgentId | "universal";

export interface ScriptSegment {
  dialogue: string;
  camera_shot: string;
}

export interface ProducerOutput {
  idea_summary: string;
  viral_title: string;
  visual_theme: string;
  script_30s: {
    "0_to_5s_hook": ScriptSegment;
    "5_to_10s_setup": ScriptSegment;
    "10_to_25s_value": ScriptSegment;
    "25_to_30s_cta": ScriptSegment;
  };
}

export interface ClipperClip {
  clip_id: string;
  start_time: string;
  end_time: string;
  hook_line: string;
  reason?: string;
  virality_score: number;
  ffmpeg_cut_cmd: string;
}

export interface ClipperOutput {
  best_clips: ClipperClip[];
  transcript_source?: "srt" | "simulated";
}

export interface DesignerOutput {
  thumbnail_prompt: string;
  thumbnail_text_overlay: string;
  color_palette: string;
  thumbnail_image_url?: string;
  thumbnail_vertical_url?: string;
}

export interface SchedulerOutput {
  caption: string;
  hashtags: string[];
  optimal_posting_time: string;
  scheduled_at: string;
  published?: boolean;
  buffer_api_response?: unknown;
}

export type ItemType = "concept" | "clips" | "design" | "post";
export type ItemStatus =
  | "Saved"
  | "Approved"
  | "Planned"
  | "Scheduled"
  | "Published"
  | "Rejected";

export interface StudioItem {
  id: string;
  type: ItemType;
  title: string;
  status: ItemStatus;
  videoUrl: string;
  summary: string;
  payload: unknown;
  createdAt: string;
}

export interface BrandKnowledge {
  voice: string;
  audience: string;
  approvedFacts: string;
  neverSay: string;
  doDont: string;
  notes: string;
}

export interface CalendarPost {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  title: string;
  caption: string;
  videoUrl: string;
  itemId?: string;
  status: "Planned" | "Scheduled" | "Published";
}

export interface ConnectionSettings {
  n8nUrl: string;
  webhookMode: "production" | "test";
  bufferProfileId: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}
