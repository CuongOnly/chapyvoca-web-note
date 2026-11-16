// @purpose Khai báo kiểu cho zh-packs-lib.mjs (test repo gọi buildPacks với dữ liệu giả).
/** Một tệp gói đã dựng. */
export interface BuiltFile { readonly file: string; readonly json: string; readonly entry: { readonly file: string; readonly kind: string; readonly count: number; readonly sha256: string } }
/** Bản xuất SyncLearn (mỗi bảng một mảng bản ghi). */
export interface ZhExport { readonly vocabulary: readonly Record<string, unknown>[]; readonly sentences: readonly Record<string, unknown>[]; readonly grammar: readonly Record<string, unknown>[]; readonly readings: readonly Record<string, unknown>[] }
export const DETAIL_CHUNK: number;
export function levelOf(raw: string | null | undefined): string | null;
export function buildPacks(data: ZhExport): { files: BuiltFile[]; manifest: { v: 1; totals: { vocab: number; sentences: number; grammar: number; readings: number }; packs: BuiltFile["entry"][] } };
export function examplesPack(deck: string, level: string, part: number, rows: readonly unknown[]): BuiltFile;
export function pack(file: string, entry: Record<string, unknown>, body: Record<string, unknown>): BuiltFile;
