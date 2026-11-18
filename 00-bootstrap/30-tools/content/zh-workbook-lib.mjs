// @purpose Gộp câu ví dụ từ sổ Excel của chủ dự án (cột: Chữ Hán | Pinyin | Nghĩa | – | Ví dụ "✍️ 中文\n pinyin\n nghĩa" lặp lại) vào phần ví dụ của gói chi tiết (thuần — cùng đầu vào → cùng kết quả). Pinyin trong sổ viết liền ("Wǒàiwǒdejiārén.") → căn theo từng chữ (alignPinyin, giữ dấu thanh + chữ hoa như người soạn) rồi ghép thành TỪ theo từ điển dự án (khớp dài nhất) để Luyện dịch tách ô ghép đúng; không căn được thì bỏ câu (không đoán). Từ trùng chữ Hán khác cách đọc (还 hái/huán) chỉ nhận ví dụ khi pinyin khớp; bỏ câu đã có; bộ động từ ly hợp (ví dụ Ghép/Tách) giữ nguyên.
// @exports workbookExamples, spacedPinyin, segmentWords, mergeWorkbook, MAX_WORD
// @standards ADR-0015, SEC-24 (dữ liệu là DATA, giới hạn độ dài), rule 7 (không đoán nội dung), có test ở 06-testing/60-repo-gates/zh-workbook.test.ts
import { alignPinyin } from "../../../05-source/frontend/content/src/zh/align-pinyin.ts";
import { parseExamples } from "../../../05-source/frontend/content/src/zh/text.ts";

/** Từ dài nhất khi tách câu theo từ điển. */
export const MAX_WORD = 6;
const MAX_FIELD = 600; // khớp `mid` của zhVocabExamplesSchema
const MAX_DETAIL = 4000; // khớp `long` của zhVocabDetailSchema
const SKIP_DECKS = new Set(["dong_tu_ly_hop"]);
const HAN = /[㐀-鿿豈-﫿]/u;
const SOUNDED = /[㐀-鿿豈-﫿0-9A-Za-z]/u;
const PUNCT = new Map([["，", ","], ["。", "."], ["？", "?"], ["！", "!"], ["、", ","], ["：", ":"], ["；", ";"], ["“", "\""], ["”", "\""], ["（", "("], ["）", ")"], ["…", "…"], ["—", "—"]]);

/** Bỏ ký tự vùng riêng (biểu tượng hỏng trong sổ, vd. U+F4A1), gộp mọi khoảng trắng (kể cả ký tự rộng 0, NBSP) thành một dấu cách, bỏ hai đầu. */
const tidy = (s) => String(s).normalize("NFC").replace(/\p{Co}/gu, "").replace(/[\s​-‍⁠﻿]+/gu, " ").trim();

/** Khối viết trên một dòng "中文 pinyin nghĩa": chữ Hán = cụm đầu; pinyin = số cụm NGẮN nhất căn khớp trọn câu (alignPinyin) — phần sau là nghĩa. */
function splitLine(text, readings) {
  const [zh = "", ...tokens] = text.split(/\s+/u).filter(Boolean);
  for (let k = 1; k < tokens.length; k += 1) {
    const pinyin = tokens.slice(0, k).join(" ");
    if (alignPinyin(zh, pinyin, readings)) return { zh, pinyin, vi: tokens.slice(k).join(" ") };
  }
  return null;
}

/** Ô "Ví dụ" của sổ → [{ zh, pinyin, vi }]: mỗi khối "✍️" ba dòng (chữ Hán / pinyin / nghĩa) hoặc một dòng (tách nhờ căn pinyin); khối không tách được bị bỏ. */
export function workbookExamples(cell, readings) {
  const out = [];
  for (const block of String(cell ?? "").split("✍️")) {
    const lines = block.split(/\r?\n/u).map((l) => l.trim()).filter(Boolean);
    const [zh = "", pinyin = "", ...rest] = lines;
    const ex = lines.length >= 3 ? { zh, pinyin, vi: rest.join(" ") } : splitLine(lines.join(" "), readings);
    if (ex && HAN.test(ex.zh) && tidy(ex.pinyin) && tidy(ex.vi)) out.push({ zh: tidy(ex.zh), pinyin: tidy(ex.pinyin), vi: tidy(ex.vi) });
  }
  return out;
}

/** Tách một đoạn chữ Hán liền thành từ: khớp dài nhất theo từ điển, không có thì một chữ. */
export function segmentWords(run, words) {
  const chars = Array.from(run);
  const out = [];
  for (let i = 0; i < chars.length;) {
    let len = Math.min(MAX_WORD, chars.length - i);
    while (len > 1 && !words.has(chars.slice(i, i + len).join(""))) len -= 1;
    out.push([i, len]);
    i += len;
  }
  return out;
}

/** Chữ hoa đầu câu như người soạn. */
const capitalFirst = (s, authored) => (/^\p{Lu}/u.test(authored.trim()) ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Âm tiết từng ký tự → chuỗi pinyin cách theo từ, dấu câu kiểu la tinh. */
function joinWords(chars, syl, words) {
  const parts = [];
  let i = 0;
  while (i < chars.length) {
    if (syl[i] === null) { parts.push({ p: PUNCT.get(chars[i]) ?? (chars[i].trim() ? chars[i] : "") }); i += 1; continue; }
    let j = i;
    while (j < chars.length && syl[j] !== null) j += 1;
    for (const [s, len] of segmentWords(chars.slice(i, j).join(""), words)) parts.push({ w: syl.slice(i + s, i + s + len).join("") });
    i = j;
  }
  let out = "";
  for (const x of parts) {
    if (x.w !== undefined) out += (out && !/[\s("]$/u.test(out) ? " " : "") + x.w;
    else out += x.p === "(" || x.p === "\"" ? (out ? " " : "") + x.p : x.p;
  }
  return out.replace(/\s+/gu, " ").trim();
}

/** Pinyin của người soạn → pinyin cách theo từ: đã có dấu cách (người soạn tự tách từ) thì giữ nguyên; viết liền thì cách theo từ điển (giữ dấu thanh, chữ hoa). null khi không căn được trọn câu. */
export function spacedPinyin(zh, authored, readings, words) {
  const chars = Array.from(zh.normalize("NFC"));
  const syl = alignPinyin(zh, authored, readings, true);
  if (!syl || !chars.some((c) => SOUNDED.test(c))) return null;
  const clean = authored.normalize("NFC").replace(/\s+/gu, " ").trim();
  return /\p{L} \p{L}/u.test(clean) ? clean : capitalFirst(joinWords(chars, syl, words), authored);
}

/** Khoá so trùng câu: chỉ giữ chữ Hán/chữ/số. */
const key = (zh) => Array.from(zh).filter((c) => SOUNDED.test(c)).join("");
/** Khoá so pinyin của từ: bỏ khoảng trắng/dấu, chữ thường, GIỮ dấu thanh. */
const pyKey = (p) => String(p ?? "").normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, "");

/** Chọn id từ nhận ví dụ trong một bộ: một từ trùng chữ → nhận; nhiều cách đọc → chỉ từ có pinyin khớp. */
function targets(entries, pinyin) {
  if (entries.length <= 1) return entries.map((e) => e.id);
  return entries.filter((e) => pyKey(e.pinyin) === pyKey(pinyin)).map((e) => e.id);
}

/** Bảng chữ Hán → bộ → [{ id, pinyin }] từ các hàng chỉ mục [id, chữ Hán, pinyin, …]. */
function lookupOf(indexes) {
  const byZh = new Map();
  for (const { deck, rows } of indexes) {
    if (SKIP_DECKS.has(deck)) continue;
    for (const r of rows) {
      const decks = byZh.get(r[1]) ?? new Map();
      byZh.set(r[1], decks);
      decks.set(deck, [...(decks.get(deck) ?? []), { id: r[0], pinyin: r[2] }]);
    }
  }
  return byZh;
}

/** Câu ví dụ (đã cách pinyin) theo id từ, bỏ câu đã có hoặc quá dài. */
function additions(sheetRows, byZh, readings, words, stats) {
  const add = new Map();
  for (const row of sheetRows) {
    const decks = byZh.get(String(row[0] ?? "").trim());
    if (!decks) { stats.unknownWords += 1; continue; }
    const found = workbookExamples(row[4], readings);
    stats.unaligned += (String(row[4] ?? "").match(/✍️/gu) ?? []).length - found.length; // pinyin trong sổ không khớp chữ Hán (thiếu/sai âm) → bỏ, không đoán
    for (const ex of found) {
      const pinyin = spacedPinyin(ex.zh, ex.pinyin, readings, words);
      if (!pinyin) { stats.unaligned += 1; continue; }
      if (ex.zh.length > MAX_FIELD || pinyin.length > MAX_FIELD || ex.vi.length > MAX_FIELD) { stats.tooLong += 1; continue; }
      for (const entries of decks.values()) for (const id of targets(entries, row[1])) add.set(id, [...(add.get(id) ?? []), { ...ex, pinyin }]);
    }
  }
  return add;
}

/** Nối ví dụ mới vào khối ví dụ gốc (cùng dạng "• chữ Hán / • pinyin / • nghĩa"), bỏ câu trùng; vượt trần độ dài thì dừng. */
function appendTo(text, extra, stats) {
  const seen = new Set(parseExamples(text).map((e) => key(e.zh)));
  let out = text;
  for (const e of extra) {
    if (seen.has(key(e.zh))) { stats.duplicate += 1; continue; }
    const next = `${out ? `${out}\n` : ""}• ${e.zh}\n• ${e.pinyin}\n• ${e.vi}`;
    if (next.length > MAX_DETAIL) { stats.tooLong += 1; continue; }
    seen.add(key(e.zh));
    out = next;
    stats.added += 1;
  }
  return out;
}

/**
 * Gộp sổ vào các gói chi tiết.
 * @param {unknown[][]} sheetRows hàng dữ liệu của sổ (bỏ hàng tiêu đề)
 * @param {{ deck: string; rows: unknown[][] }[]} indexes hàng chỉ mục từng bộ+cấp
 * @param {{ file: string; deck: string; rows: unknown[][] }[]} details gói chi tiết [id, ví dụ, cách dùng]
 * @param {(ch: string) => readonly string[]} readings cách đọc không dấu của một chữ (pinyin-pro)
 * @param {ReadonlySet<string>} words từ điển dùng tách từ
 */
export function mergeWorkbook(sheetRows, indexes, details, readings, words) {
  const stats = { added: 0, duplicate: 0, unaligned: 0, tooLong: 0, unknownWords: 0 };
  const add = additions(sheetRows, lookupOf(indexes), readings, words, stats);
  const changed = [];
  for (const d of details) {
    if (SKIP_DECKS.has(d.deck)) continue;
    let touched = false;
    const rows = d.rows.map((r) => {
      const extra = add.get(r[0]);
      if (!extra) return r;
      const text = appendTo(String(r[1] ?? ""), extra, stats);
      if (text === r[1]) return r;
      touched = true;
      return [r[0], text, r[2]];
    });
    if (touched) changed.push({ file: d.file, rows });
  }
  return { changed, stats };
}
