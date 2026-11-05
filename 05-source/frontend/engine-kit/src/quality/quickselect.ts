/**
 * @file 05-source/frontend/engine-kit/src/quality/quickselect.ts
 * @purpose Phần tử nhỏ thứ k trong n phần tử đầu của Float32Array, O(n) trung bình, tại chỗ trên mảng nháp (dùng cho p95)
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

/**
 * Phân hoạch ba nhánh (Dutch national flag) quanh pivot ở giữa: [< pivot | = pivot | > pivot].
 * Nhiều giá trị bằng nhau (khung 16,7 ms lặp lại ở 60 fps) vẫn O(n), không thoái hoá O(n²) như Lomuto.
 */
function partition3(a: Float32Array, lo: number, hi: number): readonly [number, number] {
  const pivot = a.at(lo + ((hi - lo) >> 1)) ?? 0;
  let lt = lo;
  let gt = hi;
  let i = lo;
  while (i <= gt) {
    const v = a.at(i) ?? 0;
    if (v < pivot) { swap(a, lt, i); lt += 1; i += 1; }
    else if (v > pivot) { swap(a, i, gt); gt -= 1; }
    else i += 1;
  }
  return [lt, gt];
}

/** Giá trị nhỏ thứ k (0-based) trong a[0..n); thay đổi thứ tự của a (truyền mảng nháp). */
export function quickselect(a: Float32Array, n: number, k: number): number {
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const [lt, gt] = partition3(a, lo, hi);
    if (k < lt) hi = lt - 1;
    else if (k > gt) lo = gt + 1;
    else break; // k nằm trong khối bằng pivot
  }
  return a.at(k) ?? 0;
}
