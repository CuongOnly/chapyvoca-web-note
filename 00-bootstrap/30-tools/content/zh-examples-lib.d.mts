// @purpose Khai báo kiểu cho zh-examples-lib.mjs (test repo đối chiếu gói ví dụ với bộ tách).
/** Một hàng ví dụ: [id từ, chữ Hán, pinyin, nghĩa, vị trí từ hoặc −1, nhãn]. */
export type ExampleRow = [number, string, string, string, number, string];
export const MAX_FIELD: number;
export function examplesRows(detailRows: readonly (readonly unknown[])[], indexRows: readonly (readonly unknown[])[]): ExampleRow[];
