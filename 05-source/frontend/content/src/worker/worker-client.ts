/**
 * @file 05-source/frontend/content/src/worker/worker-client.ts
 * @purpose API Promise bọc Worker nhập file: một Worker mỗi lần nhập (dọn ngay khi xong), hết giờ → "timeout", lỗi Worker → "bad_csv"
 * @exports importFileInWorker
 * @reuses worker/run-import (kiểu), worker/import.worker (chunk riêng)
 * @standards rule 4 (giải phóng Worker), PERFORMANCE §5, CC-05 (lỗi dự kiến là Result)
 * @change openspec/changes/content-import
 */
import type { ImportRequest, ImportResponse } from "./run-import";

const TIMEOUT_MS = 20_000;

/** Nhập `req` trong Worker; luôn resolve (không ném lỗi). */
export function importFileInWorker(req: ImportRequest, timeoutMs = TIMEOUT_MS): Promise<ImportResponse | { readonly ok: false; readonly error: "timeout" }> {
  const worker = new Worker(new URL("./import.worker.ts", import.meta.url), { type: "module" });
  return new Promise((resolve) => {
    const done = (r: ImportResponse | { readonly ok: false; readonly error: "timeout" }): void => { clearTimeout(timer); worker.terminate(); resolve(r); };
    const timer = setTimeout(() => { done({ ok: false, error: "timeout" }); }, timeoutMs);
    worker.addEventListener("message", (e: MessageEvent<ImportResponse>) => { done(e.data); });
    worker.addEventListener("error", () => { done({ ok: false, error: "bad_csv" }); });
    worker.postMessage(req);
  });
}
