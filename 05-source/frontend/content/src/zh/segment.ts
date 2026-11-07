/**
 * @file 05-source/frontend/content/src/zh/segment.ts
 * @purpose Tách câu tiếng Trung thành từ (thuần): khớp dài nhất từ trái sang (FMM) theo từ điển của dự án (+ từ quản trị thêm), chữ không có trong từ điển đứng riêng; dấu câu/chữ Latin giữ nguyên làm token không tra
 * @exports ZhToken, segmentZh, MAX_WORD
 * @reuses -
 * @standards CC-01 (thuần, có test), ALG (FMM giới hạn độ dài từ), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */

/** Một token: `word` = có thể tra (chữ Hán). */
export interface ZhToken { readonly text: string; readonly word: boolean }

/** Độ dài từ tối đa khi khớp. */
export const MAX_WORD = 6;
const HAN = /\p{Script=Han}/u;

/** Từ dài nhất bắt đầu tại `i` có trong từ điển (tối thiểu 1 chữ). */
function longestAt(chars: readonly string[], i: number, has: (w: string) => boolean): number {
  let run = 0;
  while (run < MAX_WORD && i + run < chars.length && HAN.test(chars.at(i + run) ?? "")) run += 1; // ứng viên dừng ở ký tự không phải chữ Hán
  for (let n = run; n > 1; n -= 1) {
    if (has(chars.slice(i, i + n).join(""))) return n;
  }
  return 1;
}

/** Tách câu thành token. */
export function segmentZh(text: string, has: (w: string) => boolean): ZhToken[] {
  const chars = Array.from(text);
  const out: ZhToken[] = [];
  let i = 0;
  while (i < chars.length) {
    const c = chars.at(i) ?? "";
    if (!HAN.test(c)) {
      let j = i;
      while (j < chars.length && !HAN.test(chars.at(j) ?? "")) j += 1;
      out.push({ text: chars.slice(i, j).join(""), word: false });
      i = j;
      continue;
    }
    const n = longestAt(chars, i, has);
    out.push({ text: chars.slice(i, i + n).join(""), word: true });
    i += n;
  }
  return out;
}
