/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/listen.ts
 * @purpose Nghe người học nói tiếng Trung (Web Speech API, zh-CN, tối đa 3 phương án): chỉ chạy khi người học bấm mic; trả về các câu nghe được hoặc mã lỗi (không có quyền mic, không nghe thấy, trình duyệt không hỗ trợ); dừng/huỷ được
 * @exports canListen, listenZh, ListenError, Listening
 * @reuses -
 * @standards SEC (âm thanh do trình duyệt gửi tới dịch vụ nhận dạng của hãng — chỉ khi người học bấm, có ghi chú; không bao giờ trong chế độ lớp học), rule 4 (dừng = abort), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */

/** Lỗi nghe. */
export type ListenError = "unsupported" | "denied" | "no-speech" | "network" | "failed";
/** Một lần nghe đang chạy. */
export interface Listening { stop(): void }

interface RecognitionLike {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: unknown) => void) | null; onerror: ((e: unknown) => void) | null; onend: (() => void) | null;
  start(): void; abort(): void;
}
type RecognitionCtor = new () => RecognitionLike;

const isCtor = (x: unknown): x is RecognitionCtor => typeof x === "function";
const ALTERNATIVES = 3;

/** Lớp nhận dạng của trình duyệt (chuẩn hoặc tiền tố webkit). */
function ctor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const c: unknown = Reflect.get(window, "SpeechRecognition") ?? Reflect.get(window, "webkitSpeechRecognition");
  return isCtor(c) ? c : null;
}

/** Trình duyệt có nhận dạng giọng nói không? */
export function canListen(): boolean {
  return ctor() !== null;
}

/** Các phương án chữ trong sự kiện kết quả (đọc an toàn, không ép kiểu). */
function transcripts(e: unknown): string[] {
  const first: unknown = Reflect.get(Reflect.get(Object(e), "results") ?? {}, 0);
  const n = Number(Reflect.get(Object(first), "length") ?? 0);
  return Array.from({ length: Math.min(n, ALTERNATIVES) }, (_, i) => String(Reflect.get(Object(Reflect.get(Object(first), i)), "transcript") ?? "")).filter(Boolean);
}

/** Mã lỗi của trình duyệt → lỗi của app. */
function errorOf(e: unknown): ListenError {
  const code = String(Reflect.get(Object(e), "error") ?? "");
  if (code === "not-allowed" || code === "service-not-allowed") return "denied";
  if (code === "no-speech" || code === "aborted") return "no-speech";
  return code === "network" ? "network" : "failed";
}

/** Nghe một câu; gọi `done` đúng một lần (kết quả hoặc lỗi). */
export function listenZh(done: (r: { readonly ok: true; readonly texts: readonly string[] } | { readonly ok: false; readonly error: ListenError }) => void): Listening {
  const C = ctor();
  if (!C) { done({ ok: false, error: "unsupported" }); return { stop: () => undefined }; }
  const rec = new C();
  let finished = false;
  const finish = (r: Parameters<typeof done>[0]): void => { if (!finished) { finished = true; done(r); } };
  rec.lang = "zh-CN";
  rec.interimResults = false;
  rec.continuous = false;
  rec.maxAlternatives = ALTERNATIVES;
  rec.onresult = (e) => { const t = transcripts(e); finish(t.length ? { ok: true, texts: t } : { ok: false, error: "no-speech" }); };
  rec.onerror = (e) => { finish({ ok: false, error: errorOf(e) }); };
  rec.onend = () => { finish({ ok: false, error: "no-speech" }); };
  try { rec.start(); } catch { finish({ ok: false, error: "failed" }); }
  return { stop: () => { finished = true; rec.abort(); } };
}
