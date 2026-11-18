/**
 * @file 05-source/backend/server/src/core/excel/careers-workbook.ts
 * @purpose Tệp Excel MỘT nghề để quản trị sửa rồi nhập lại (add-career-content): trang "Hướng dẫn" (cách sửa, bằng tiếng Việt) + "Nghề" (trường | giá trị) + "Bài" + "Từ vựng" + "Mẫu câu" + "Hội thoại" — tiêu đề cột tiếng Việt, cố định dòng tiêu đề, độ rộng cột dễ đọc; ô bắt đầu như công thức được thêm ' (chống chèn công thức). Không có nghề (id null) → tệp mẫu có sẵn một bài ví dụ.
 * @exports CAREER_SHEETS, CAREER_FIELDS, CAREER_SHEET_DEFS, SheetDef, SheetKey, buildCareerWorkbook, SAMPLE_CAREER
 * @reuses exceljs
 * @standards SEC-25 (chống chèn công thức khi xuất), UX (tệp tự giải thích)
 * @change openspec/changes/add-career-content
 */
import type { CareerDoc } from "@classplay/schemas";
import ExcelJS from "exceljs";

/** Tên các trang (đọc lại theo tên, không theo thứ tự). */
export const CAREER_SHEETS = { guide: "Hướng dẫn", career: "Nghề", lessons: "Bài", vocab: "Từ vựng", phrases: "Mẫu câu", dialogue: "Hội thoại" } as const;

/** Nhãn các trường ở trang "Nghề" (cột A), theo thứ tự. */
export const CAREER_FIELDS = { id: "Mã nghề", title: "Tên nghề", titleZh: "Tên tiếng Trung", icon: "Biểu tượng", color: "Màu", level: "Cấp HSK gợi ý", summary: "Tóm tắt" } as const;

/** Khoá các trang dữ liệu. */
export type SheetKey = "career" | "lessons" | "vocab" | "phrases" | "dialogue";
/** Một cột: tiêu đề (viết thường khi so — nhập lại phải giữ đúng) + độ rộng khi xuất. */
interface Col { readonly name: string; readonly width: number }
/** Một trang dữ liệu: khoá, tên trang, các cột theo thứ tự. */
export interface SheetDef { readonly key: SheetKey; readonly name: string; readonly columns: readonly Col[] }

const LESSON_ID: Col = { name: "mã bài", width: 22 };
const ZH: Col = { name: "chữ hán", width: 40 };
const PINYIN: Col = { name: "pinyin", width: 50 };
const MEANING: Col = { name: "nghĩa", width: 60 };

/** Bố cục các trang dữ liệu (thứ tự xuất). */
export const CAREER_SHEET_DEFS: readonly SheetDef[] = [
  { key: "career", name: CAREER_SHEETS.career, columns: [{ name: "trường", width: 20 }, { name: "giá trị", width: 70 }] },
  { key: "lessons", name: CAREER_SHEETS.lessons, columns: [LESSON_ID, { name: "tên bài", width: 34 }, { name: "tên tiếng trung", width: 20 }, { name: "tóm tắt", width: 50 }, { name: "tình huống", width: 60 }] },
  { key: "vocab", name: CAREER_SHEETS.vocab, columns: [LESSON_ID, { name: "chữ hán", width: 16 }, { name: "pinyin", width: 24 }, { name: "nghĩa", width: 40 }, { name: "loại từ", width: 16 }] },
  { key: "phrases", name: CAREER_SHEETS.phrases, columns: [LESSON_ID, ZH, PINYIN, MEANING] },
  { key: "dialogue", name: CAREER_SHEETS.dialogue, columns: [LESSON_ID, { name: "người nói", width: 10 }, ZH, PINYIN, MEANING] },
];

/** Nghề mẫu cho tệp trống. */
export const SAMPLE_CAREER: CareerDoc = {
  meta: { id: "nghe-moi", title: "Tên nghề mới", titleZh: "新职业", icon: "💼", color: "sky", summary: "Một câu giới thiệu nghề.", level: "3", lessons: [{ id: "bai-1", title: "Bài 1", titleZh: "第一课", summary: "Nội dung chính của bài." }] },
  pack: { v: 1, kind: "career", id: "nghe-moi", lessons: [{ id: "bai-1", scenario: "Bạn là … gặp tình huống …", vocab: [["客户", "kèhù", "khách hàng", "Danh từ"]], phrases: [["请问您需要什么？", "Qǐngwèn nín xūyào shénme?", "Xin hỏi anh/chị cần gì ạ?"]], dialogue: [{ speaker: "A", zh: "您好！", pinyin: "Nín hǎo!", meaning: "Xin chào!" }, { speaker: "B", zh: "你好！", pinyin: "Nǐ hǎo!", meaning: "Chào bạn!" }] }] },
};

const GUIDE = [
  "CÁCH CẬP NHẬT NỘI DUNG MỘT NGHỀ",
  "1. Sửa trực tiếp các trang: Nghề, Bài, Từ vựng, Mẫu câu, Hội thoại. Không đổi tên trang và KHÔNG đổi dòng tiêu đề (dòng 1).",
  "2. Trang \"Nghề\": chỉ sửa cột \"Giá trị\". Mã nghề: chữ thường không dấu, nối bằng gạch ngang (vd: ke-toan). Đổi mã = tạo nghề mới.",
  "3. Màu: sky (xanh trời), coral (san hô), orange (cam), grass (xanh lá). Cấp HSK gợi ý: 1, 2, 3, 4, 5, 6 hoặc 7-9.",
  "4. Trang \"Bài\": mỗi dòng một bài, theo đúng thứ tự hiển thị. Mã bài để trống → tự tạo từ tên bài.",
  "5. Từ vựng / Mẫu câu / Hội thoại: cột \"Mã bài\" cho biết dòng thuộc bài nào (phải có trong trang Bài). Pinyin bắt buộc, có dấu thanh.",
  "6. Hội thoại: \"Người nói\" là A hoặc B. Bài không có hội thoại thì để trống — học viên sẽ không thấy thẻ Hội thoại.",
  "7. Không dùng công thức (=…). Lưu tệp .xlsx rồi vào trang quản trị → Nghề nghiệp → Nhập Excel → xem trước → Áp dụng.",
  "8. Muốn bỏ mọi chỉnh sửa: bấm \"Khôi phục bản gốc\" ở trang quản trị.",
];

/** Chữ an toàn cho ô: tiền tố ' nếu bắt đầu như công thức. */
const safe = (s: string): string => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s);

/** Thêm một trang dữ liệu có tiêu đề in đậm trên nền cam, cố định dòng đầu. */
function addSheet(wb: ExcelJS.Workbook, def: SheetDef, rows: readonly (readonly string[])[]): void {
  const ws = wb.addWorksheet(def.name, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = def.columns.map((c) => ({ header: c.name.charAt(0).toUpperCase() + c.name.slice(1), width: c.width }));
  for (const r of rows) ws.addRow(r.map(safe));
  const head = ws.getRow(1);
  head.font = { bold: true, color: { argb: "FFFFFFFF" } };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8742A" } };
}

/** Các dòng của từng trang dữ liệu. */
function sheetRowsOf(doc: CareerDoc): ReadonlyMap<SheetKey, string[][]> {
  const m = doc.meta;
  const byId = new Map(doc.pack.lessons.map((l) => [l.id, l]));
  return new Map<SheetKey, string[][]>([
    ["career", [[CAREER_FIELDS.id, m.id], [CAREER_FIELDS.title, m.title], [CAREER_FIELDS.titleZh, m.titleZh], [CAREER_FIELDS.icon, m.icon], [CAREER_FIELDS.color, m.color], [CAREER_FIELDS.level, m.level], [CAREER_FIELDS.summary, m.summary]]],
    ["lessons", m.lessons.map((l) => [l.id, l.title, l.titleZh, l.summary, byId.get(l.id)?.scenario ?? ""])],
    ["vocab", doc.pack.lessons.flatMap((l) => l.vocab.map((v) => [l.id, ...v]))],
    ["phrases", doc.pack.lessons.flatMap((l) => l.phrases.map((p) => [l.id, ...p]))],
    ["dialogue", doc.pack.lessons.flatMap((l) => l.dialogue.map((d) => [l.id, d.speaker, d.zh, d.pinyin, d.meaning]))],
  ]);
}

/** Tạo tệp .xlsx của một nghề. */
export async function buildCareerWorkbook(doc: CareerDoc): Promise<Uint8Array<ArrayBuffer>> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ChapyVoca";
  const guide = wb.addWorksheet(CAREER_SHEETS.guide);
  guide.getColumn(1).width = 120;
  for (const line of GUIDE) guide.addRow([line]);
  guide.getRow(1).font = { bold: true, size: 14 };
  const rows = sheetRowsOf(doc);
  for (const def of CAREER_SHEET_DEFS) addSheet(wb, def, rows.get(def.key) ?? []);
  return Uint8Array.from(new Uint8Array(await wb.xlsx.writeBuffer()));
}
