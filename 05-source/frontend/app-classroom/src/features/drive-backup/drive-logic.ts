/**
 * @file 05-source/frontend/app-classroom/src/features/drive-backup/drive-logic.ts
 * @purpose Phần thuần của sao lưu ảnh lên Google Drive (ADR-0020 §5, có test): gom mã ảnh của mọi câu hỏi (không trùng), lọc ảnh chưa sao lưu, tên tệp theo kiểu ảnh, thân multipart giữ NGUYÊN byte ảnh gốc (không nén lại), đọc mã client từ biến môi trường công khai
 * @exports imageIdsOf, pendingIds, fileNameOf, multipartBody, MULTIPART_MAX, DRIVE_FOLDER, clientIdOf
 * @reuses -
 * @standards ADR-0020 §3 (độ phân giải không đổi), SEC-10 (chỉ VITE_PUBLIC_*), rule 6
 * @change openspec/changes/add-drive-backup
 */

/** Ảnh lớn hơn mức này dùng kiểu tải "resumable" (Drive: multipart ≤ 5 MB). */
export const MULTIPART_MAX = 5 * 1024 * 1024;
/** Thư mục trên Drive của giáo viên (drive.file: app chỉ thấy tệp nó tạo). */
export const DRIVE_FOLDER = "ChapyVoca - anh cau hoi";

interface WithMedia { readonly media?: readonly { readonly kind: string; readonly assetId: string }[] }

/** Mã ảnh của mọi câu hỏi, giữ thứ tự gặp đầu, không trùng. */
export function imageIdsOf(questions: readonly WithMedia[]): string[] {
  const out = new Set<string>();
  for (const q of questions) for (const m of q.media ?? []) if (m.kind === "image") out.add(m.assetId);
  return [...out];
}

/** Ảnh trên máy chưa có trên Drive. */
export function pendingIds(local: readonly string[], backed: ReadonlySet<string>): string[] {
  return local.filter((id) => !backed.has(id));
}

const EXT = new Map([["image/png", "png"], ["image/jpeg", "jpg"], ["image/webp", "webp"], ["image/gif", "gif"]]);

/** Tên tệp trên Drive. */
export function fileNameOf(id: string, type: string): string {
  return `${id}.${EXT.get(type) ?? "bin"}`;
}

/** Thân multipart/related: phần JSON siêu dữ liệu + byte ảnh gốc. */
export function multipartBody(meta: object, blob: Blob, boundary: string): Blob {
  const head = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${blob.type || "application/octet-stream"}\r\n\r\n`;
  return new Blob([head, blob, `\r\n--${boundary}--`]);
}

/** Mã OAuth client công khai (không phải bí mật) hoặc null khi chưa cấu hình. */
export function clientIdOf(env: Readonly<Record<string, unknown>>): string | null {
  const v = env["VITE_PUBLIC_GOOGLE_CLIENT_ID"];
  return typeof v === "string" && /^[\w.-]+\.apps\.googleusercontent\.com$/u.test(v.trim()) ? v.trim() : null;
}
