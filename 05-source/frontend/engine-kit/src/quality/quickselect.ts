/**
 * @file 05-source/frontend/engine-kit/src/quality/quickselect.ts
 * @purpose Phần tử nhỏ thứ k trong n phần tử đầu của Float32Array, O(n) trung bình, sắp xếp tại chỗ trên mảng nháp (dùng cho p95)
 * @exports quickselect
 * @reuses -
 * @standards ALG-13 (quickselect thay cho sort), ALG-12 (không cấp phát)
 * @change openspec/changes/engine-core
 */

/** Đổi chỗ hai ô (fill một ô: không cấp phát mảng tạm). */
function swap(a: Float32Array, i: number, j: number): void {
  const x = a.at(i) ?? 0;
  const y = a.at(j) ?? 0;
  a.fill(y, i, i + 1);
  a.fill(x, j, j + 1);
}

/** Phân hoạch Lomuto quanh phần tử giữa; trả về vị trí cuối của pivot. */
function partition(a: Float32Array, lo: number, hi: number): number {
  const mid = lo + ((hi - lo) >> 1);
  swap(a, mid, hi);
  const pivot = a.at(hi) ?? 0;
  let store = lo;
  for (let i = lo; i < hi; i += 1) {
    if ((a.at(i) ?? 0) < pivot) { swap(a, i, store); store += 1; }
  }
  swap(a, store, hi);
  return store;
}

/** Giá trị nhỏ thứ k (0-based) trong a[0..n); thay đổi thứ tự của a (truyền mảng nháp). */
export function quickselect(a: Float32Array, n: number, k: number): number {
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const p = partition(a, lo, hi);
    if (p === k) break;
    if (p < k) lo = p + 1;
    else hi = p - 1;
  }
  return a.at(k) ?? 0;
}
