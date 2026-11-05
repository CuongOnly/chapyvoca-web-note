/**
 * @file 05-source/frontend/content/src/pipeline/result.ts
 * @purpose Kết quả một lần nhập: các mục hợp lệ + lỗi theo dòng/cột (mã lỗi để dịch qua i18n) + tổng số dòng dữ liệu
 * @exports RowError, ImportResult
 * @reuses -
 * @standards CC-05 (lỗi dự kiến là dữ liệu), rule 7 (mã lỗi, không câu chữ cứng)
 * @change openspec/changes/content-import
 */

/** Lỗi một dòng (dòng 1 = tiêu đề, như Excel hiển thị). */
export interface RowError { readonly row: number; readonly column?: string; readonly code: string }

/** Kết quả nhập. */
export interface ImportResult<T> { readonly items: readonly T[]; readonly errors: readonly RowError[]; readonly rows: number }
