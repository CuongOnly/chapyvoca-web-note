// @purpose Khai báo kiểu cho zh-practice-lib.mjs (test repo gọi practicePacks với dữ liệu giả).
import type { BuiltFile } from "./zh-packs-lib.mjs";
/** Số câu mỗi khúc gói luyện tập. */
export const PRACTICE_CHUNK: number;
/** Độ khó [số chữ Hán, số chữ chưa học]. */
export function difficulty(zh: string, known: ReadonlySet<string>): [number, number];
/** Gói luyện tập của mọi cấp. */
export function practicePacks(byLevel: Readonly<Record<string, { sentences: unknown[][]; examples: unknown[][]; words: string[] }>>): BuiltFile[];
