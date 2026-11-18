/**
 * @file 05-source/frontend/content/src/zh/text.ts
 * @purpose Xử lý chữ tiếng Trung thuần (không DOM): bỏ dấu thanh pinyin để tìm kiếm, khoá tìm kiếm của một từ, tách khối ví dụ ("• chữ Hán / • pinyin / • nghĩa", "[Ghép] … (pinyin) - nghĩa") thành từng ví dụ
 * @exports toneless, matchesQuery, searchKey, foldQuery, keyMatches, ZhExample, parseExamples
 * @reuses -
 * @standards CC-01 (hàm thuần), ADR-0015
 * @change openspec/changes/zh-content
 */

/** Một ví dụ đã tách. `tag` = nhãn như "Ghép"/"Tách" nếu có. */
export interface ZhExample { readonly tag: string; readonly zh: string; readonly pinyin: string; readonly vi: string }

const HAN = /\p{Script=Han}/u;
const TAGGED = /^\[([^\]]{1,20})\]\s*(.+?)\s*\(([^)]*)\)\s*[-–]\s*(.+)$/u;
const MARKS = /\p{M}/gu;
/** Dòng dài hơn thế không thử mẫu [nhãn] (giữ regex trong giới hạn thời gian dù schema đổi). */
const MAX_TAGGED_LINE = 500;

/** Pinyin/chuỗi → chữ thường không dấu (ǎ → a, ü → u) để so khớp tìm kiếm. */
export function toneless(s: string): string {
  return s.normalize("NFD").replace(MARKS, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Từ có khớp truy vấn (chữ Hán, pinyin có/không dấu, nghĩa tiếng Việt có/không dấu)? */
export function matchesQuery(fields: readonly string[], query: string): boolean {
  const q = toneless(query);
  if (!q) return true;
  return fields.some((f) => toneless(f).includes(q) || toneless(f).replace(/ /g, "").includes(q.replace(/ /g, "")));
}

/** Gộp một dòng thường vào ví dụ cuối: điền pinyin rồi nghĩa; null = dòng mở ví dụ mới (có chữ Hán hoặc chưa có ví dụ). */
function merge(last: ZhExample | undefined, line: string): ZhExample | null {
  if (HAN.test(line) || !last) return null;
  if (!last.pinyin && last.zh) return { ...last, pinyin: line };
  return { ...last, vi: last.vi ? `${last.vi} ${line}` : line };
}

/** Ví dụ mới từ một dòng. */
const fresh = (line: string): ZhExample => (HAN.test(line) ? { tag: "", zh: line, pinyin: "", vi: "" } : { tag: "", zh: "", pinyin: "", vi: line });

/** Khối ví dụ gốc → danh sách ví dụ (thứ tự giữ nguyên). */
export function parseExamples(text: string): ZhExample[] {
  const out: ZhExample[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\*\*/gu, "").replace(/^\s*[•·\-*]\s*/u, "").trim(); // bỏ dấu nhấn kiểu Markdown (**chữ**) của dữ liệu gốc — app không vẽ Markdown, học viên sẽ thấy dấu sao
    if (!line) continue;
    const tagged = line.length <= MAX_TAGGED_LINE ? TAGGED.exec(line) : null;
    if (tagged) out.push({ tag: tagged[1] ?? "", zh: tagged[2] ?? "", pinyin: tagged[3] ?? "", vi: tagged[4] ?? "" });
    else {
      const merged = merge(out.at(-1), line);
      if (merged) out[out.length - 1] = merged;
      else out.push(fresh(line));
    }
  }
  return out;
}

const SEP = "\u0001";

/** Khoá tìm kiếm tính SẴN một lần cho mỗi mục (bỏ dấu, chữ thường; thêm bản bỏ khoảng trắng) — lọc theo từng phím chỉ còn `includes`. */
export function searchKey(fields: readonly string[]): string {
  const folded = fields.map(toneless);
  return [...folded, ...folded.map((f) => f.replace(/ /g, ""))].join(SEP);
}

/** Truy vấn đã chuẩn hoá (gọi một lần mỗi phím). */
export function foldQuery(query: string): string {
  return toneless(query);
}

/** Khoá có khớp truy vấn đã chuẩn hoá? (rỗng = khớp) */
export function keyMatches(key: string, folded: string): boolean {
  return !folded || key.includes(folded) || key.includes(folded.replace(/ /g, ""));
}
