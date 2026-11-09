/**
 * @file 05-source/backend/server/src/core/assistant/gemini-client.ts
 * @purpose Gọi Google Gemini (generateContent) bằng fetch — không SDK: khoá trong header x-goog-api-key (không bao giờ trên URL/log), hết giờ 30 s, thử lại một lần khi 429/503, lỗi dự kiến trả mã ngắn (Result) — không ném, không log nội dung
 * @exports geminiGenerate, mergeTurns, GeminiTurn, GeminiError, GEMINI_URL
 * @reuses schemas (Result, ok, err)
 * @standards SEC-01 (khoá không vào URL/log), SEC-11, CC-05 (Result), ALG (thử lại có giới hạn), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { err, ok, type Result } from "@classplay/schemas";

/** Gốc API Gemini. */
export const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/";
/** Một lượt hội thoại gửi lên (model = trợ lý). */
export interface GeminiTurn { readonly role: "user" | "model"; readonly text: string }
/** Lỗi dự kiến. */
export type GeminiError = "config" | "rate" | "blocked" | "unavailable";

const TIMEOUT_MS = 30_000;
const RETRY_MS = 1500;
const MAX_TOKENS = 900;
const TEMPERATURE = 0.4;
const MODEL = /^[a-z0-9.-]{1,60}$/;
const TOO_MANY = 429;
const UNAVAILABLE = 503;
const RETRYABLE = new Set([TOO_MANY, UNAVAILABLE]);
// eslint-disable-next-line no-magic-numbers -- mã HTTP chuẩn: khoá/model sai
const CONFIG_STATUSES = new Set([400, 401, 403, 404]);
const ATTEMPTS = 2;

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
const wait = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });

/** Chữ trả lời từ thân phản hồi (đọc an toàn, không ép kiểu). */
function textOf(data: unknown): string {
  const first: unknown = Reflect.get(Object(Reflect.get(Object(data), "candidates")), 0);
  const parts: unknown = Reflect.get(Object(Reflect.get(Object(first), "content")), "parts");
  return Array.isArray(parts) ? parts.map((p: unknown) => String(Reflect.get(Object(p), "text") ?? "")).join("").trim() : "";
}

/** Mã HTTP lỗi → lỗi dự kiến. */
function errorOf(status: number): GeminiError {
  if (status === TOO_MANY) return "rate";
  return CONFIG_STATUSES.has(status) ? "config" : "unavailable";
}

/** Gửi một lần (thử lại một lần khi quá tải). */
async function post(fetcher: Fetch, url: string, init: RequestInit): Promise<Response | null> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const res = await fetcher(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch(() => null);
    if (res && !(RETRYABLE.has(res.status) && attempt === 0)) return res;
    if (attempt === 0) await wait(RETRY_MS);
  }
  return null;
}

/** Gộp các lượt liền nhau cùng vai (Gemini cần xen kẽ người dùng / trợ lý). */
export function mergeTurns(turns: readonly GeminiTurn[]): GeminiTurn[] {
  const out: GeminiTurn[] = [];
  for (const t of turns) {
    const last = out.at(-1);
    if (last?.role === t.role) out.splice(-1, 1, { role: t.role, text: `${last.text}

${t.text}` });
    else out.push(t);
  }
  return out;
}

/** Sinh câu trả lời. */
export async function geminiGenerate(o: { readonly apiKey: string; readonly model: string; readonly system: string; readonly turns: readonly GeminiTurn[]; readonly fetcher?: Fetch }): Promise<Result<string, GeminiError>> {
  if (!MODEL.test(o.model)) return err("config");
  const body = {
    systemInstruction: { parts: [{ text: o.system }] },
    contents: mergeTurns(o.turns).map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    generationConfig: { temperature: TEMPERATURE, maxOutputTokens: MAX_TOKENS },
  };
  const res = await post(o.fetcher ?? fetch, `${GEMINI_URL}${o.model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": o.apiKey }, body: JSON.stringify(body) });
  if (!res) return err("unavailable");
  if (!res.ok) return err(errorOf(res.status));
  const text = textOf(await res.json().catch(() => null));
  return text ? ok(text) : err("blocked");
}
