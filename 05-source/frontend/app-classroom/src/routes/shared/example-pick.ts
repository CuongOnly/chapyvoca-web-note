/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/example-pick.ts
 * @purpose Ví dụ của từ thay nhau hiện ngẫu nhiên (owner 2026-11-18: thêm ví dụ từ sổ HSK, "ngẫu nhiên thay nhau hiển thị"): chỉ số ngẫu nhiên (crypto, như phần còn lại của app) + cửa sổ vòng N mục bắt đầu từ một vị trí
 * @exports randomIndex, windowOf, pickOne
 * @reuses -
 * @standards CC-01 (thuần, có test), ALG (O(N) cho cửa sổ, không xáo cả danh sách)
 * @change openspec/changes/add-workbook-examples
 */

/** Chỉ số ngẫu nhiên trong [0, n) (n ≤ 0 → 0). */
export function randomIndex(n: number, rnd: () => number = () => (crypto.getRandomValues(new Uint32Array(1)).at(0) ?? 0) / 2 ** 32): number {
  return n > 0 ? Math.min(n - 1, Math.floor(rnd() * n)) : 0;
}

/** `size` mục liên tiếp bắt đầu ở `start`, quay vòng về đầu (danh sách ngắn hơn `size` → cả danh sách). */
export function windowOf<T>(list: readonly T[], start: number, size: number): readonly T[] {
  if (list.length <= size) return list;
  const from = ((start % list.length) + list.length) % list.length;
  return [...list.slice(from), ...list.slice(0, from)].slice(0, size);
}

/** Một mục ngẫu nhiên (danh sách rỗng → null). */
export function pickOne<T>(list: readonly T[], rnd?: () => number): T | null {
  return list.length ? (list[randomIndex(list.length, rnd)] ?? null) : null;
}
