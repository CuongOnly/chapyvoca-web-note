/**
 * @file 05-source/frontend/content/src/zh/phrase-tokens.ts
 * @purpose Tách câu thành cụm từ theo cách người soạn cách chữ trong pinyin ("Wǒ měitiān liànxí" → 我 / 每天 / 练习) từ âm tiết đã căn từng chữ (alignPinyin); thuần — dùng cho thẻ ghép Luyện dịch và công cụ tìm từ điển còn thiếu
 * @exports phraseTokens
 * @reuses -
 * @standards ALG (một lượt, O(n)), CC (hàm thuần), ADR-0016
 * @change openspec/changes/add-admin-zh-content
 */
const HAN = /\p{Script=Han}/u;
const WORD_SPLIT = /[^\p{L}\p{M}]+/u;
const fold = (s: string): string => s.normalize("NFC").toLowerCase().replace(/['’-]/g, "");

/** Cụm từ theo cách người soạn cách chữ trong pinyin ("Wǒ měitiān liànxí" → 我 / 每天 / 练习): gom các chữ có âm tiết (đã căn từng chữ) cho tới khi khớp trọn một từ pinyin; lệch → null (dùng cách tách khác). */
export function phraseTokens(zh: string, pinyin: string, syllables: readonly (string | null)[]): string[] | null {
  const words = pinyin.split(WORD_SPLIT).map(fold).filter(Boolean);
  const chars = Array.from(zh.normalize("NFC"));
  const out: string[] = [];
  let cur = "";
  let sound = "";
  for (const [i, ch] of chars.entries()) {
    const syl = syllables.at(i);
    if (!HAN.test(ch)) continue;
    if (!syl) return null; // chữ Hán không căn được âm → không tin cách tách này
    cur += ch;
    sound += fold(syl);
    const want = words.at(out.length) ?? "";
    if (sound === want) { out.push(cur); cur = ""; sound = ""; } else if (!want.startsWith(sound)) return null;
  }
  return cur === "" && out.length === words.length ? out : null;
}

