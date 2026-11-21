// @purpose Khai báo kiểu cho zh-careers-lib.mjs (test repo gọi bộ dựng Học theo nghề với dữ liệu giả).
export const PHRASES_MAX: number;
export const VOCAB_MAX: number;
/** Một mục từ của sổ ĐSDS. */
export interface DsdsWord { zh: string; pinyin: string; vi: string }
/** Một bài đã dựng. */
export interface BuiltLesson { id: string; scenario: string; vocab: [string, string, string, string][]; phrases: [string, string, string][]; dialogue: { speaker: "A" | "B"; zh: string; pinyin: string; meaning: string }[] }
/** Một gói nghề đã dựng. */
export interface BuiltPack { v: 1; kind: "career"; id: string; lessons: BuiltLesson[] }
/** Mục bài trong chỉ mục. */
export interface LessonMeta { id: string; title: string; titleZh: string; summary: string }
/** Chỉ mục nghề (giữ nguyên các trường khác của từng nghề). */
export interface CareerIndexLike { v: 1; kind: "career-index"; items: ({ id: string; lessons: LessonMeta[] } & Record<string, unknown>)[] }
/** Một bài trong bảng chủ đề. */
export interface TopicLesson { id: string; keep?: boolean; title?: string; titleZh?: string; summary?: string; scenario?: string; words?: string[]; vi?: string[] }
/** Bảng chủ đề. */
export interface Topics { glossary?: Record<string, string>; careers: { id: string; lessons: TopicLesson[] }[] }
export function dsdsEntries(rows: readonly (readonly unknown[])[]): { words: DsdsWord[]; sentences: { zh: string; vi: string }[] };
export function buildCareers(
  topics: Topics, index: CareerIndexLike, oldPacks: ReadonlyMap<string, BuiltPack>, dsdsWords: readonly DsdsWord[],
  dict: ReadonlyMap<string, { pinyin: string; meaning: string; type?: string }>, sentences: readonly { zh: string; pinyin: string; vi: string }[],
  readings: (ch: string) => readonly string[], autoPinyin?: (zh: string) => string,
): { index: CareerIndexLike; packs: BuiltPack[]; report: { missing: string[]; empty: string[]; matched: number[] } };
/** Gắn hội thoại A/B biên soạn tay vào gói vừa dựng; trả số bài được gắn. */
export function attachDialogues(packs: BuiltPack[], dialogues: Readonly<Record<string, Readonly<Record<string, BuiltLesson["dialogue"]>>>>): number;
