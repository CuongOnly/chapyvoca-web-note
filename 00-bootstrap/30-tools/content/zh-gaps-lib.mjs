// @purpose Dựng danh sách "Từ còn thiếu" cho quản trị (thuần, cùng đầu vào → cùng kết quả): mỗi câu tách theo pinyin người soạn (phraseTokens trên âm tiết đã căn) — không căn được thì xét từng chữ; mục chưa có trong từ điển tra từ (cụm + từng chữ của cụm) hoặc đã có nhưng thiếu pinyin/nghĩa/Hán Việt/loại từ; pinyin theo câu, Hán Việt ghép từ bảng chữ → âm suy từ Hán Việt của các từ đã có; tần suất + câu ví dụ đầu tiên (câu lưu MỘT lần trong `examples`, hàng chỉ giữ chỉ số); Hán Việt viết hoa chữ đầu mỗi âm; sắp tần suất giảm, từ dài trước
// @exports buildGaps, hanVietTable
// @standards ADR-0015, SEC-24 (dữ liệu là DATA), ALG (một lượt mỗi câu, đếm bằng Map), có test ở 06-testing/60-repo-gates/zh-gaps.test.ts
import { phraseTokens } from "../../../05-source/frontend/content/src/zh/phrase-tokens.ts";

const HAN = /\p{Script=Han}/u;
const MAX_WORD = 12;
/** "hữu" / "HỮU" → "Hữu" (cùng kiểu với dữ liệu gốc "Học Tập"). */
const title = (s) => s.toLocaleLowerCase("vi").replace(/^\p{L}/u, (c) => c.toLocaleUpperCase("vi"));

/** Bảng chữ → âm Hán Việt hay gặp nhất (chỉ từ có số âm = số chữ). */
export function hanVietTable(vocab) {
  const votes = new Map();
  for (const { zh, hanViet } of vocab) {
    const chars = Array.from(zh);
    const syl = String(hanViet ?? "").trim().split(/\s+/).filter(Boolean);
    if (!syl.length || syl.length !== chars.length || !chars.every((c) => HAN.test(c))) continue;
    chars.forEach((c, i) => { const m = votes.get(c) ?? new Map(); m.set(syl[i], (m.get(syl[i]) ?? 0) + 1); votes.set(c, m); });
  }
  const out = new Map();
  for (const [c, m] of votes) out.set(c, title([...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]));
  return out;
}

/** Cặp [cụm, pinyin, [chữ, âm][]] của một câu; không căn được → từng chữ Hán với âm đọc rời. */
function pieces(s, align, readingOf) {
  const syl = align(s.zh, s.pinyin);
  const tokens = syl ? phraseTokens(s.zh, s.pinyin, syl) : null;
  const chars = Array.from(s.zh.normalize("NFC"));
  if (!syl || !tokens) return chars.filter((c) => HAN.test(c)).map((c) => [c, readingOf(c), [[c, readingOf(c)]]]);
  const han = chars.map((c, i) => [c, syl[i]]).filter(([c, y]) => HAN.test(c) && y);
  let k = 0;
  return tokens.map((tok) => {
    const part = han.slice(k, k + Array.from(tok).length);
    k += part.length;
    return [tok, part.map(([, y]) => y).join(""), part];
  });
}

/** Ghi một lần gặp (lần đầu giữ chỉ số câu ví dụ). */
function seen(acc, zh, make, ex) {
  const hit = acc.get(zh);
  if (hit) { hit[5] += 1; return; }
  acc.set(zh, [...make(), 1, ex()]);
}

/** Danh sách mục còn thiếu, sắp theo tần suất. */
export function buildGaps({ lexicon, vocab, sentences, align, readingOf }) {
  const lex = new Map(lexicon.map((r) => [r[0], r]));
  const hv = hanVietTable(vocab);
  const hvOf = (w) => { const p = Array.from(w).map((c) => hv.get(c)); return p.every(Boolean) ? p.join(" ") : ""; };
  const acc = new Map();
  const examples = [];
  const exIndex = new Map();
  const exOf = (s) => () => { let i = exIndex.get(s); if (i === undefined) { i = examples.length; examples.push([s.zh, s.vi]); exIndex.set(s, i); } return i; };
  const consider = (zh, py, s) => {
    if (!zh || Array.from(zh).length > MAX_WORD) return;
    const known = lex.get(zh);
    if (!known) { seen(acc, zh, () => [zh, py, hvOf(zh), "", ""], exOf(s)); return; }
    const [, kp, meaning, type, khv] = known;
    if (!kp || !meaning || !type || !khv) seen(acc, zh, () => [zh, kp || py, khv || hvOf(zh), type, meaning], exOf(s));
  };
  for (const s of sentences) {
    for (const [tok, py, chars] of pieces(s, align, readingOf)) {
      consider(tok, py, s);
      if (Array.from(tok).length > 1 && !lex.has(tok)) for (const [c, y] of chars) if (!lex.has(c)) consider(c, y, s);
    }
  }
  const byZh = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const rows = [...acc.values()].sort((a, b) => b[5] - a[5] || Array.from(b[0]).length - Array.from(a[0]).length || byZh(a, b));
  return { rows, examples };
}
