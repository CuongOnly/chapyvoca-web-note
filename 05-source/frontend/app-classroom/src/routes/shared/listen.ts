/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/listen.ts
 * @purpose Nghe người học nói tiếng Trung (Web Speech API, zh-CN, tối đa 3 phương án): chỉ chạy khi người học bấm mic; nghe LIÊN TỤC + kết quả tạm (hiện chữ đang nghe), tự chốt sau 1,5 s im lặng kể từ khi đã nói; trình duyệt tự cắt phiên khi chưa nghe được gì (khoảng lặng đầu, vừa phát âm mẫu, điện thoại) → tự mở lại cho tới 8 s chờ; "Dừng" = chấm phần đã nói (không vứt bỏ); huỷ khi rời màn; dừng giọng đọc mẫu trước khi nghe
 * @exports canListen, listenZh, ListenError, Listening, ListenResult
 * @reuses shared/speak (stopSpeaking)
 * @standards SEC (âm thanh do trình duyệt gửi tới dịch vụ nhận dạng của hãng — chỉ khi người học bấm, có ghi chú; không bao giờ trong chế độ lớp học), rule 4 (huỷ = abort + gỡ hẹn giờ), ADR-0015
 * @change openspec/changes/zh-learning-plus, openspec/changes/fix-speech-listen
 */
import { stopSpeaking } from "./speak";

/** Lỗi nghe. */
export type ListenError = "unsupported" | "insecure" | "denied" | "no-speech" | "network" | "service" | "failed";
/** Kết quả một lần nghe. */
export type ListenResult = { readonly ok: true; readonly texts: readonly string[] } | { readonly ok: false; readonly error: ListenError };
/** Một lần nghe đang chạy. */
export interface Listening {
  /** Người học bấm "Dừng": chấm phần đã nghe (chưa nghe gì → "no-speech"). */
  stop(): void;
  /** Rời màn / đổi câu: huỷ, không gọi kết quả. */
  cancel(): void;
}

interface RecognitionLike {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: unknown) => void) | null; onerror: ((e: unknown) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
type RecognitionCtor = new () => RecognitionLike;

const isCtor = (x: unknown): x is RecognitionCtor => typeof x === "function";
const ALTERNATIVES = 3;
/** Im lặng chừng này sau khi đã nói → chốt câu. */
const SILENCE_MS = 1500;
/** Chưa nói gì sau chừng này → "không nghe thấy". */
const WAIT_MS = 8000;
/** Nói dài nhất cho một câu. */
const MAX_MS = 20_000;
/** Lỗi mạng ngay trong khoảng này sau khi bật = trình duyệt không có dịch vụ nhận dạng (Cốc Cốc, Brave, Opera…). */
const SERVICE_MS = 1500;

/** Trang có được dùng micro không (https hoặc localhost; http qua IP mạng LAN → trình duyệt cấm micro). */
const secure = (): boolean => typeof isSecureContext === "undefined" || isSecureContext;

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

const at = (o: unknown, k: string | number): unknown => Reflect.get(Object(o), k);
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const textOf = (alt: unknown): string => str(at(alt, "transcript")).trim();

/** Các phương án đã nghe (đọc an toàn): nối mọi đoạn theo phương án 1; một đoạn duy nhất → thêm các phương án khác của nó. */
export function transcriptsOf(e: unknown): string[] {
  const results = at(e, "results");
  const n = Number(at(results, "length") ?? 0);
  const segs = Array.from({ length: n }, (_, i) => at(results, i));
  const joined = segs.map((s) => textOf(at(s, 0))).join("");
  if (segs.length !== 1) return joined ? [joined] : [];
  const one = segs[0];
  const k = Math.min(Number(at(one, "length") ?? 0), ALTERNATIVES);
  return [...new Set(Array.from({ length: k }, (_, i) => textOf(at(one, i))).filter(Boolean))];
}

/** Mã lỗi của trình duyệt → lỗi của app (null = bỏ qua, có thể thử lại). */
function errorOf(e: unknown): ListenError | null {
  const code = str(at(e, "error"));
  if (code === "not-allowed" || code === "service-not-allowed") return "denied";
  if (code === "no-speech" || code === "aborted") return null; // tự cắt khi chưa nói → mở lại
  if (code === "network") return "network";
  return code === "audio-capture" ? "denied" : "failed";
}

/** Nghe một câu; gọi `done` đúng một lần (trừ khi huỷ). `onHeard` = chữ đang nghe (tạm). */
export function listenZh(done: (r: ListenResult) => void, onHeard?: (text: string) => void): Listening {
  const C = ctor();
  const none = { stop: () => undefined, cancel: () => undefined };
  if (!C) { done({ ok: false, error: "unsupported" }); return none; }
  if (!secure()) { done({ ok: false, error: "insecure" }); return none; }
  stopSpeaking(); // loa đang đọc mẫu sẽ làm trình duyệt cắt phiên nghe
  const s = session(C, done, onHeard);
  s.open();
  return { stop: s.stop, cancel: s.cancel };
}

/** Một phiên nghe có tự mở lại + hẹn giờ im lặng. */
function session(C: RecognitionCtor, done: (r: ListenResult) => void, onHeard?: (text: string) => void) {
  const started = Date.now();
  let heard: string[] = [];
  let finished = false;
  let rec: RecognitionLike | null = null;
  let quiet: ReturnType<typeof setTimeout> | undefined;
  const cap = setTimeout(() => { stop(); }, MAX_MS);
  const wait = setTimeout(() => { if (!heard.length) stop(); }, WAIT_MS); // có tiếng ồn mà không ra chữ: trình duyệt không tự dừng → tự kết thúc
  const finish = (r: ListenResult): void => {
    if (finished) return;
    finished = true;
    clearTimeout(quiet); clearTimeout(cap); clearTimeout(wait);
    rec?.abort();
    done(r);
  };
  const result = (): ListenResult => (heard.length ? { ok: true, texts: heard } : { ok: false, error: "no-speech" });
  const stop = (): void => { finish(result()); };
  const open = (): void => {
    const r = new C();
    rec = r;
    Object.assign(r, { lang: "zh-CN", interimResults: true, continuous: true, maxAlternatives: ALTERNATIVES });
    r.onresult = (e) => {
      const t = transcriptsOf(e);
      if (!t.length) return;
      heard = t;
      onHeard?.(t[0] ?? "");
      clearTimeout(quiet);
      quiet = setTimeout(stop, SILENCE_MS); // nói xong, im 1,5 s → chốt
    };
    r.onerror = (e) => {
      const err = errorOf(e);
      if (err) finish({ ok: false, error: err === "network" && Date.now() - started < SERVICE_MS ? "service" : err });
    };
    r.onend = () => { if (finished) return; if (heard.length || Date.now() - started >= WAIT_MS) stop(); else open(); }; // trình duyệt tự cắt khi chưa nghe gì → mở lại
    try { r.start(); } catch { finish({ ok: false, error: "failed" }); }
  };
  return { open, stop, cancel: () => { finished = true; clearTimeout(quiet); clearTimeout(cap); clearTimeout(wait); rec?.abort(); } };
}
