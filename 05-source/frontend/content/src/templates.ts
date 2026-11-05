/**
 * @file 05-source/frontend/content/src/templates.ts
 * @purpose File mẫu câu hỏi dạng CSV (UTF-8 có BOM để Excel đọc đúng tiếng Việt) với 3 loại câu làm ví dụ
 * @exports questionTemplateCsv
 * @reuses -
 * @standards rule 7 (tiếng Việt hiển thị đúng trong Excel), UX-01 (giáo viên chỉ cần điền theo mẫu)
 * @change openspec/changes/content-import
 */

const ROWS: readonly (readonly string[])[] = [
  ["Câu hỏi", "Loại", "A", "B", "C", "D", "Đáp án", "Giải thích", "Môn", "Khối", "Độ khó"],
  ["2 + 3 = ?", "Trắc nghiệm", "4", "5", "6", "7", "B", "Hai cộng ba bằng năm.", "Toán", "3", "1"],
  ["Thủ đô của Việt Nam là gì?", "Điền", "", "", "", "", "Hà Nội|Ha Noi", "Hà Nội là thủ đô của nước Việt Nam.", "Lịch sử", "4", "2"],
  ["Nước sôi ở 100 °C khi ở áp suất thường.", "Đúng sai", "", "", "", "", "Đúng", "Ở áp suất 1 atm, nước sôi ở 100 °C.", "Vật lý", "6", "2"],
];

/** Một ô CSV (bọc ngoặc kép khi cần). */
const cell = (c: string): string => (/[",\n]/u.test(c) ? `"${c.replace(/"/gu, '""')}"` : c);

/** Nội dung file mẫu câu hỏi. */
export function questionTemplateCsv(): string {
  return `\uFEFF${ROWS.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}
