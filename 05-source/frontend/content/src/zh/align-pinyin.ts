/**
 * @file 05-source/frontend/content/src/zh/align-pinyin.ts
 * @purpose Căn pinyin ĐÃ SOẠN của một câu vào từng chữ Hán (thuần): bỏ dấu câu/khoảng trắng, so khớp không dấu thanh với các cách đọc có thể của mỗi chữ (truyền vào — pinyin-pro), có quay lui; trả âm tiết gốc (giữ dấu thanh như người soạn) cho từng chữ, hoặc null khi không khớp trọn vẹn (gọi bên dùng pinyin tự động + ghi rõ)
 * @exports alignPinyin, PinyinAlignment, isHan
 * @reuses -
 * @standards ALG (căn chỉnh có quay lui, không đoán), CC-01, rule 7 (chính xác nội dung)
 * @change openspec/changes/add-selection-gloss
 */

/** Âm tiết đã soạn cho từng ký tự của câu (null = dấu câu/khoảng trắng — không có âm). */
export type PinyinAlignment = readonly (string | null)[];

const HAN = /^[㐀-䶿一-鿿豈-﫿]$/u;
const LATIN = /^[a-z0-9]$/u;
const MAX_STEPS = 20_000;
/** Cách đọc chữ số khi câu viết số bằng chữ số (2026 → èr líng èr liù; 110 → yāo yāo líng). */
const DIGIT_READINGS: ReadonlyMap<string, readonly string[]> = new Map([
  ["0", ["ling"]], ["1", ["yi", "yao"]], ["2", ["er", "liang"]], ["3", ["san"]], ["4", ["si"]],
  ["5", ["wu"]], ["6", ["liu"]], ["7", ["qi"]], ["8", ["ba"]], ["9", ["jiu"]],
]);

/** Ký tự là chữ Hán. */
export function isHan(ch: string): boolean {
  return HAN.test(ch);
}

/** Chữ cái gốc (bỏ dấu thanh/dấu phụ, chữ thường). */
const base = (ch: string): string => ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Pinyin đã soạn → [chuỗi không dấu chỉ gồm chữ/số, ký tự gốc tương ứng từng vị trí]. */
function letters(authored: string): { readonly flat: string; readonly orig: readonly string[] } {
  const orig: string[] = [];
  let flat = "";
  for (const ch of authored.normalize("NFC")) {
    const b = base(ch);
    if (b.length === 1 && LATIN.test(b)) { flat += b; orig.push(ch); }
  }
  return { flat, orig };
}

interface Ctx { readonly chars: readonly string[]; readonly flat: string; readonly readings: (ch: string) => readonly string[] }

/** Ký tự không phải chữ Hán: chữ số khớp chính nó hoặc cách đọc tiếng Trung; chữ la tinh khớp chính nó; dấu câu không chiếm âm tiết. */
function latinOptions(c: Ctx, ch: string, p: number): number[] {
  const b = base(ch);
  if (!LATIN.test(b)) return [0];
  const out = c.flat.charAt(p) === b ? [1] : [];
  for (const r of DIGIT_READINGS.get(b) ?? []) if (c.flat.startsWith(r, p)) out.unshift(r.length);
  return out;
}

/** Các độ dài có thể khớp cho ký tự thứ i tại vị trí p (dài trước). */
function options(c: Ctx, i: number, p: number): number[] {
  const ch = c.chars.at(i) ?? "";
  if (!isHan(ch)) return latinOptions(c, ch, p);
  const cands = new Set(c.readings(ch).map(base).filter(Boolean));
  if (ch === "儿") cands.add("r"); // âm cuốn lưỡi viết chữ: 一点儿 → yìdiǎnr
  for (const r of [...cands]) cands.add(`${r}r`); // âm cuốn lưỡi không viết chữ: 点 → diǎnr
  return [...cands].filter((r) => c.flat.startsWith(r, p)).map((r) => r.length).sort((a, b) => b - a);
}

/** Quay lui có giới hạn bước: độ dài âm tiết cho từng ký tự (null = không khớp). */
function solveAll(c: Ctx): number[] | null {
  let steps = 0;
  const solve = (i: number, p: number): number[] | null => {
    steps += 1;
    if (steps > MAX_STEPS) return null;
    if (i === c.chars.length) return p === c.flat.length ? [] : null;
    for (const len of options(c, i, p)) {
      const rest = solve(i + 1, p + len);
      if (rest) return [len, ...rest];
    }
    return null;
  };
  return solve(0, 0);
}

/** Căn pinyin đã soạn vào câu; null khi không khớp trọn vẹn từng chữ. `keepCase` giữ chữ hoa như người soạn (tên riêng: Běijīng). */
export function alignPinyin(zh: string, authored: string, readings: (ch: string) => readonly string[], keepCase = false): PinyinAlignment | null {
  const chars = Array.from(zh.normalize("NFC"));
  const { flat, orig } = letters(authored);
  const lens = solveAll({ chars, flat, readings });
  if (!lens) return null;
  let p = 0;
  return chars.map((ch, i) => {
    const len = lens.at(i) ?? 0;
    const syl = orig.slice(p, p + len).join("");
    p += len;
    if (len === 0) return null;
    return keepCase ? syl : syl.toLowerCase(); // chữ Hán, chữ số đọc thành tiếng (2 → èr), chữ la tinh (HSK) đều có âm
  });
}
