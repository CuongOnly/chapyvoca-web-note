/**
 * @file 05-source/frontend/content/src/readers/csv.reader.ts
 * @purpose Đọc CSV theo RFC 4180: bỏ BOM, tự nhận dấu phân cách (, ; tab — Excel tiếng Việt hay xuất ";"), ngoặc kép, xuống dòng trong ô, CRLF; kiểm tra giới hạn
 * @exports parseCsv
 * @reuses pipeline/limits
 * @standards SEC-24 (giới hạn), rule 5 (không thực thi gì từ file)
 * @change openspec/changes/content-import
 */
import { err, type Result } from "@classplay/schemas";
import { checkTable, LIMITS, type ReadError, type Table } from "../pipeline/limits";

const SEPARATORS = [",", ";", "\t"] as const;

/** Dấu phân cách xuất hiện nhiều nhất ở dòng đầu (ngoài ngoặc kép). */
function detectSeparator(text: string): string {
  const first = text.split("\n", 1).at(0)?.replace(/"[^"]*"/gu, "") ?? "";
  let best: string = ",";
  let count = 0;
  for (const s of SEPARATORS) {
    const n = first.split(s).length - 1;
    if (n > count) { best = s; count = n; }
  }
  return best;
}

/** Máy trạng thái đọc CSV (một lần dùng). */
class Scanner {
  readonly rows: string[][] = [];
  private row: string[] = [];
  private cell = "";
  quoted = false;
  constructor(private readonly sep: string) {}

  /** Ký tự trong ngoặc kép; trả số ký tự đã dùng (2 khi gặp "" thoát). */
  inQuotes(ch: string, next: string): number {
    if (ch !== '"') { this.cell += ch; return 1; }
    if (next === '"') { this.cell += '"'; return 2; }
    this.quoted = false;
    return 1;
  }

  /** Ký tự ngoài ngoặc kép; trả số ký tự đã dùng (2 khi gặp CRLF). */
  outside(ch: string, next: string): number {
    if (ch === '"' && this.cell === "") { this.quoted = true; return 1; }
    if (ch === this.sep) { this.row.push(this.cell); this.cell = ""; return 1; }
    if (ch !== "\n" && ch !== "\r") { this.cell += ch; return 1; }
    this.endRow();
    return ch === "\r" && next === "\n" ? 2 : 1;
  }

  /** Kết thúc dòng hiện tại. */
  endRow(): void { this.row.push(this.cell); this.rows.push(this.row); this.row = []; this.cell = ""; }

  /** Còn dở dòng cuối (file không kết thúc bằng xuống dòng). */
  pending(): boolean { return this.cell !== "" || this.row.length > 0; }
}

/** Đọc toàn bộ; null nếu ngoặc kép không đóng. */
function scan(text: string, sep: string): string[][] | null {
  const s = new Scanner(sep);
  for (let i = 0; i < text.length;) i += s.quoted ? s.inQuotes(text.charAt(i), text.charAt(i + 1)) : s.outside(text.charAt(i), text.charAt(i + 1));
  if (s.quoted) return null;
  if (s.pending()) s.endRow();
  return s.rows;
}

/** Văn bản CSV → bảng ô (đã kiểm tra giới hạn). */
export function parseCsv(input: string): Result<Table, ReadError> {
  if (input.length > LIMITS.maxBytes) return err("too_large");
  const text = input.startsWith("\uFEFF") ? input.slice(1) : input;
  const rows = scan(text, detectSeparator(text));
  if (!rows) return err("bad_csv");
  return checkTable(rows.filter((r) => r.some((c) => c.trim() !== "")));
}
