/**
 * @file 05-source/frontend/content/src/zh/lexicon-client.ts
 * @purpose Nạp từ điển tra từ trong Worker (một Worker một lần, dọn ngay khi xong): chỉ khi KHÔNG có Worker mới nạp ở luồng chính (không tải lại tệp vài MB khi Worker lỗi — trả lỗi để lần sau thử lại); dựng Map theo lát, nhường luồng giữa các lát (không có tác vụ dài)
 * @exports lexiconInWorker, buildLexicon
 * @reuses zh/lexicon.worker (chunk riêng), schemas (Result, ZhLexiconPack, err), zh/zh-model (ZhWord)
 * @standards rule 4 (giải phóng Worker + timer), PERFORMANCE §5 (tác vụ < 50 ms), SEC-24 (kiểm dạng tin nhắn), CC-05 (Result)
 * @change openspec/changes/zh-games-plus
 */
import { err, type Result, type ZhLexiconPack } from "@classplay/schemas";
import type { ZhLoadError } from "./fetch-pack";
import type { ZhWord } from "./zh-model";

type LexResult = Result<ZhLexiconPack, ZhLoadError>;
const TIMEOUT_MS = 20_000;
const SLICE = 2000;

/** Kết quả từ Worker có đúng dạng không (cùng nguồn, vẫn kiểm: ok + mảng rows hoặc mã lỗi). */
function isResult(v: unknown): v is LexResult {
  if (typeof v !== "object" || v === null) return false;
  const okFlag: unknown = Reflect.get(v, "ok");
  if (okFlag === false) return typeof Reflect.get(v, "error") === "string";
  const value: unknown = Reflect.get(v, "value");
  return okFlag === true && typeof value === "object" && value !== null && Array.isArray(Reflect.get(value, "rows"));
}

/** Từ điển qua Worker; không có Worker → `fallback()` ở luồng chính; Worker lỗi/quá giờ → lỗi mạng (không tải lại). */
export function lexiconInWorker(fallback: () => Promise<LexResult>): Promise<LexResult> {
  if (typeof Worker === "undefined") return fallback();
  let worker: Worker;
  try { worker = new Worker(new URL("./lexicon.worker.ts", import.meta.url), { type: "module" }); } catch { return fallback(); }
  return new Promise<LexResult>((resolve) => {
    const done = (r: LexResult): void => { clearTimeout(timer); worker.terminate(); resolve(r); };
    const timer = setTimeout(() => { done(err("network")); }, TIMEOUT_MS);
    worker.addEventListener("message", (e: MessageEvent<unknown>) => { done(isResult(e.data) ? e.data : err("invalid")); });
    worker.addEventListener("error", () => { done(err("network")); });
    worker.postMessage("load");
  });
}

const yieldTask = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 0); });

/** Hàng từ điển → Map, theo lát SLICE hàng, nhường luồng giữa các lát. */
export async function buildLexicon(rows: ZhLexiconPack["rows"]): Promise<ReadonlyMap<string, ZhWord>> {
  const out = new Map<string, ZhWord>();
  for (let i = 0; i < rows.length; i += SLICE) {
    for (const [zh, pinyin, meaning, wordType, hanViet] of rows.slice(i, i + SLICE)) out.set(zh, { zh, pinyin, meaning, wordType, hanViet });
    if (i + SLICE < rows.length) await yieldTask();
  }
  return out;
}
