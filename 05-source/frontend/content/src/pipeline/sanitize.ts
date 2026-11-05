/**
 * @file 05-source/frontend/content/src/pipeline/sanitize.ts
 * @purpose Làm sạch ô: Unicode NFC, bỏ ký tự điều khiển (giữ xuống dòng), gộp khoảng trắng, trim; khoá tiêu đề so khớp không dấu / không hoa / không khoảng trắng
 * @exports cleanCell, headerKey
 * @reuses -
 * @standards SEC-24, TS-03, rule 7 (tiếng Việt có/không dấu)
 * @change openspec/changes/content-import
 */

/** Ô sạch: NFC, không ký tự điều khiển (trừ \n), khoảng trắng gọn. */
export function cleanCell(raw: string): string {
  return raw.normalize("NFC").replace(/[^\P{Cc}\n]/gu, "").replace(/[ \t\u00A0]+/gu, " ").replace(/ *\n */gu, "\n").trim();
}

/** Khoá so khớp tiêu đề: "Đáp án đúng" → "dapandung". */
export function headerKey(raw: string): string {
  return raw.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/gu, "d").toLowerCase().replace(/[^a-z0-9]/gu, "");
}
