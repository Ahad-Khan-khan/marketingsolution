# Marketing Solution · Content Studio

A universal, human-in-the-loop AI Content Studio built to **empower marketing teams — not replace them**. Designed to drop into any company, it combines structured brand guardrails, multi-agent content workflows, and interactive AI chat so marketers stay in full creative and compliance control.

---

## Core Philosophy

- **Universal & Company-Agnostic**: Configure your own brand voice, target audience, approved facts, and restricted claims in **Brand Knowledge** so every AI response adapts to your organization.
- **Augments Your Team**: Agents draft concepts, scripts, clip timestamps, image prompts, and social schedules—humans review, approve, and publish in **Content Studio**.
- **Resilient by Default**: Routes requests through your **n8n** workflow webhooks and automatically falls back to a multi-model Gemini chain (`gemini-2.0-flash` → `gemini-1.5-flash` → `gemini-1.5-pro` → `gemini-2.0-flash-lite`) if n8n or a primary model is unavailable.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (frosted glassmorphism UI on a warm reddish-beige canvas)
- **Icons**: Lucide React
- **Workflow Orchestration**: n8n Webhooks (`v3/agent-producer`, `v3/agent-clipper`, `v3/agent-designer`, `v3/agent-scheduler`, `v3/agent-chat`)
- **AI Fallback**: Google Gemini REST API (`generateWithFallback`)

---

## Studio Sections

1. **Overview (`/agents/overview`)**: Live dashboard of saved items across all 4 agents.
2. **Producer (`/agents/producer`)**: Generates video concepts, viral titles, visual themes, and 30-second scripts with camera shots, grounded in Brand Knowledge.
3. **Clipper (`/agents/clipper`)**: Analyzes `.srt` transcripts to extract top viral clip timestamps and FFmpeg cut commands.
4. **Designer (`/agents/designer`)**: Interactive art-director chat for crafting format- and model-specific image prompts (16:9, 4:5, 9:16, 3:4, 1:1).
5. **Scheduler (`/agents/scheduler`)**: Content Studio video picker, monthly content calendar, and Buffer publishing integration.
6. **Universal Chat (`/agents/chat`)**: Unified chat interface across all 4 agent personas with full Content Studio and Brand Knowledge context.
7. **Content Studio (`/library`)**: Central library with status filters (`Saved`, `Approved`, `Planned`, `Scheduled`, `Published`, `Rejected`) and auto-saving **Brand Knowledge** controls.

---

## Screenshots

> Add your screenshots to `docs/screenshots/` and link them here:
>
> - `docs/screenshots/overview.png` — Agent Studio Overview
> - `docs/screenshots/producer.png` — Producer & Embedded Chat
> - `docs/screenshots/library.png` — Content Studio & Brand Knowledge

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and add your Gemini API key (used server-side only for automatic model fallback):
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` and configure your n8n instance URL and Buffer profile ID in **Connection settings** in the sidebar.
