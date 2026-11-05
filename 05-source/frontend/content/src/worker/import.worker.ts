/**
 * @file 05-source/frontend/content/src/worker/import.worker.ts
 * @purpose Điểm vào Web Worker: nhận ImportRequest, chạy runImport ngoài luồng giao diện (file lớn không làm giật màn chiếu), gửi kết quả về; chỉ giao thức tin nhắn
 * @exports -
 * @reuses worker/run-import
 * @standards PERFORMANCE §5 (việc nặng ngoài luồng chính), SEC-24 (kiểm tra hình dạng tin nhắn)
 * @change openspec/changes/content-import
 */
import { runImport, type ImportRequest } from "./run-import";

/** Tin nhắn có đúng hình dạng yêu cầu không (cùng nguồn, nhưng vẫn kiểm tra). */
function isRequest(v: unknown): v is ImportRequest {
  if (typeof v !== "object" || v === null) return false;
  const kind: unknown = Reflect.get(v, "kind");
  return (kind === "questions" || kind === "roster") && Reflect.get(v, "file") instanceof Blob && typeof Reflect.get(v, "name") === "string";
}

self.addEventListener("message", (e: MessageEvent<unknown>) => {
  if (!isRequest(e.data)) { self.postMessage({ ok: false, error: "unsupported" }); return; }
  void runImport(e.data).then((r) => { self.postMessage(r); }, () => { self.postMessage({ ok: false, error: "bad_csv" }); });
});
