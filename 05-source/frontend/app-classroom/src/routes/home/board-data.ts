/**
 * @file 05-source/frontend/app-classroom/src/routes/home/board-data.ts
 * @purpose Dữ liệu cho "Bảng học tiếng Trung tương tác" ở trang chủ: 4 thẻ (Ngữ pháp, Động từ ly hợp, Lượng từ, Từ vựng thương mại) → vài dòng đầu của cấp thấp nhất, kèm MỘT ví dụ ngẫu nhiên đã tách (mỗi lần mở trang gặp câu khác)
 * @exports BoardTab, BOARD_TABS, BoardRow, loadBoardRows, BOARD_ROWS
 * @reuses @classplay/content/zh (ZhPacks, parseExamples, ZhExample)
 * @standards CC-05 (Result), ADR-0015
 * @change openspec/changes/ui-sunny-shell
 */
import { parseExamples, type ZhExample, type ZhLoadError, type ZhPacks, type ZhVocab } from "@classplay/content/zh";
import { ok, type Result, type ZhDeck, type ZhLevel } from "@classplay/schemas";
import { pickOne } from "../shared/example-pick";

/** Một thẻ của bảng. */
export interface BoardTab { readonly id: "grammar" | "separable" | "measure" | "business"; readonly color: "sky" | "coral" | "orange" | "grass"; readonly deck: ZhDeck | null; readonly level: ZhLevel; readonly href: string }

/** Bốn thẻ theo thứ tự của bản thiết kế. */
export const BOARD_TABS: readonly BoardTab[] = [
  { id: "grammar", color: "sky", deck: null, level: "1", href: "/hoc/ngu-phap" },
  { id: "separable", color: "coral", deck: "dong_tu_ly_hop", level: "1", href: "/hoc/ly-hop" },
  { id: "measure", color: "orange", deck: "luong_tu", level: "1", href: "/hoc/luong-tu" },
  { id: "business", color: "grass", deck: "tu_thuong_mai", level: "6", href: "/hoc/thuong-mai" },
];

/** Số dòng hiện trên trang chủ. */
export const BOARD_ROWS = 3; // 3 dòng: bảng cao vừa bằng hàng "Bản đồ học tập · Đấu trường trò chơi" phía trên

/** Một dòng của bảng. */
export interface BoardRow { readonly id: number; readonly head: string; readonly sub: string; readonly meaning: string; readonly note: string; readonly example: ZhExample | null }

/** Dòng đầu tiên của đoạn giải thích (bỏ dấu đầu dòng). */
const firstLine = (s: string): string => (s.split(/\r?\n/).map((l) => l.replace(/^\s*[•·-]\s*/u, "").trim()).find(Boolean) ?? "");

/** Từ + một ví dụ ngẫu nhiên (gói ví dụ tách sẵn — mỗi lần mở trang gặp câu khác) → dòng. */
async function vocabRow(packs: ZhPacks, v: ZhVocab): Promise<BoardRow> {
  const ex = await packs.examples(v);
  return { id: v.id, head: v.zh, sub: v.pinyin, meaning: v.meaning, note: v.hanViet, example: ex.ok ? pickOne(ex.value) : null };
}

/** Các dòng của một thẻ ở cấp người học chọn (nếu bộ có cấp đó), không thì cấp mặc định của thẻ. */
export async function loadBoardRows(packs: ZhPacks, tab: BoardTab, preferred: ZhLevel | null = null): Promise<Result<BoardRow[], ZhLoadError>> {
  if (preferred && preferred !== tab.level) {
    const first = await rowsAt(packs, tab, preferred);
    if (first.ok && first.value.length > 0) return first;
  }
  return rowsAt(packs, tab, tab.level);
}

/** Các dòng của một thẻ ở một cấp. */
async function rowsAt(packs: ZhPacks, tab: BoardTab, level: ZhLevel): Promise<Result<BoardRow[], ZhLoadError>> {
  if (!tab.deck) {
    const g = await packs.grammar(level);
    if (!g.ok) return g;
    return ok(g.value.slice(0, BOARD_ROWS).map((p) => ({ id: p.id, head: p.title, sub: "", meaning: firstLine(p.explanation), note: "", example: parseExamples(p.examples)[0] ?? null })));
  }
  const words = await packs.vocab(tab.deck, level);
  if (!words.ok) return words;
  return ok(await Promise.all(words.value.slice(0, BOARD_ROWS).map((v) => vocabRow(packs, v))));
}
