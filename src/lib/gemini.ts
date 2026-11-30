const FALLBACK_MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-2.0-flash-lite",
] as const;

const RETRY_DELAY_MS = 1500;
const DEFAULT_TIMEOUT_MS = 20000;

export interface GenerateOptions {
  systemInstruction?: string;
  jsonMode?: boolean;
  timeoutMs?: number;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callModel(
  model: string,
  apiKey: string,
  prompt: string,
  options: GenerateOptions
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  );

  try {
    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      ...(options.systemInstruction
        ? { systemInstruction: { parts: [{ text: options.systemInstruction }] } }
        : {}),
      ...(options.jsonMode
        ? { generationConfig: { responseMimeType: "application/json" } }
        : {}),
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const data = (await res.json()) as GeminiResponse;
    if (!res.ok) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }

    const text = (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text ?? "")
      .join("")
      .trim();

    if (!text) {
      throw new Error(data.candidates?.[0]?.finishReason || "Empty response");
    }

    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateWithFallback(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }

  let lastError: unknown;

  for (let i = 0; i < FALLBACK_MODELS.length; i++) {
    const model = FALLBACK_MODELS[i];
    try {
      const text = await callModel(model, apiKey, prompt, options);
      console.log(`[gemini] succeeded with model: ${model}`);
      return text;
    } catch (err) {
      lastError = err;
      if (i < FALLBACK_MODELS.length - 1) {
        await sleep(RETRY_DELAY_MS);
      }
    }
  }

  throw new Error(
    `All Gemini models failed. Last error: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`
  );
}
