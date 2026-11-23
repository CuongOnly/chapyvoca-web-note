/**
 * @file 05-source/shared/schemas/src/zh/zh-pack.schema.ts
 * @purpose Hình dạng gói nội dung tiếng Trung (tĩnh, cùng nguồn, kiểm Zod khi nạp): manifest, chỉ mục từ vựng + chi tiết theo khúc 500 từ, mẫu câu, ngữ pháp, bài đọc — dạng hàng mảng gọn; giới hạn độ dài để gói hỏng/độc không làm treo trang
 * @exports zhLexiconSchema, ZhLexiconPack, zhPracticePackSchema, ZhPracticePack, ZH_PRACTICE_CHUNK, ZH_DECKS, ZH_LEVELS, ZH_DETAIL_CHUNK, ZhDeck, ZhLevel, zhManifestSchema, ZhManifest, ZhPackEntry, zhVocabIndexSchema, zhVocabDetailSchema, zhVocabExamplesSchema, ZhVocabExamplesPack, zhSentencePackSchema, zhGrammarPackSchema, zhReadingPackSchema, ZhVocabIndexPack, ZhVocabDetailPack, ZhSentencePack, ZhGrammarPack, ZhReadingPack, zhLevelOf
 * @reuses zod
 * @standards SEC-24 (dữ liệu là DATA: giới hạn kích thước, strict), TS-02, ADR-0015
 * @change openspec/changes/zh-content
 */
import { z } from "zod";

/** Các bộ từ (giữ tên gốc SyncLearn để đối chiếu). */
export const ZH_DECKS = ["tu_vung_mau", "luong_tu", "dong_tu_ly_hop", "tu_thuong_mai"] as const;
/** Cấp HSK đã chuẩn hoá (7, 8, 9, "7–9" → "7-9"). */
export const ZH_LEVELS = ["1", "2", "3", "4", "5", "6", "7-9"] as const;
/** Số từ mỗi khúc chi tiết. */
export const ZH_DETAIL_CHUNK = 500;
/** Khúc chi tiết "ảo" của từ quản trị thêm tay (CMS Nội dung HSK): ví dụ + cách dùng lấy từ bản sửa, không có tệp tĩnh. */
export const ZH_ADDED_PART = 9999;

/** Một bộ từ. */
export type ZhDeck = (typeof ZH_DECKS)[number];
/** Một cấp HSK. */
export type ZhLevel = (typeof ZH_LEVELS)[number];

const MAX_ROWS = 6000;
const SHORT = 120;
const MID = 600;
const LONG = 4000;
const PASSAGE = 20_000;
const MAX_FILES = 400;

const id = z.number().int().nonnegative();
const short = z.string().max(SHORT);
const mid = z.string().max(MID);
const long = z.string().max(LONG);
const deck = z.enum(ZH_DECKS);
const level = z.enum(ZH_LEVELS);
const file = z.string().regex(/^[a-z0-9_-]{1,80}\.json$/);

/** Một dòng manifest. */
const packEntry = z.object({
  file, kind: z.enum(["vocab-index", "vocab-detail", "vocab-examples", "sentences", "grammar", "readings", "lexicon", "practice-sentences", "practice-examples"]),
  deck: deck.optional(), level: level.optional(), part: z.number().int().nonnegative().optional(),
  count: z.number().int().nonnegative(), sha256: z.string().regex(/^[0-9a-f]{64}$/),
  /** Dải id trong gói (tiến độ theo góc không cần nạp gói). */
  minId: id.optional(), maxId: id.optional(),
}).strict();

/** manifest.json: danh sách gói + tổng số. */
export const zhManifestSchema = z.object({
  v: z.literal(1),
  totals: z.object({ vocab: z.number().int(), sentences: z.number().int(), grammar: z.number().int(), readings: z.number().int() }).strict(),
  packs: z.array(packEntry).max(MAX_FILES),
}).strict();

/** Chỉ mục từ vựng: [id, chữ Hán, pinyin, Hán Việt, nghĩa, loại từ, bài]. */
export const zhVocabIndexSchema = z.object({
  v: z.literal(1), kind: z.literal("vocab-index"), deck, level,
  // cột 8 (tuỳ chọn) = khúc chi tiết GỐC của dòng — có khi đã áp bản sửa của quản trị (xoá / thêm không làm lệch ví dụ của từ khác)
  rows: z.array(z.union([z.tuple([id, short, short, short, mid, short, short]), z.tuple([id, short, short, short, mid, short, short, z.number().int().nonnegative().max(ZH_ADDED_PART)])])).max(MAX_ROWS),
}).strict();

/** Chi tiết theo khúc: [id, ví dụ, cách dùng] — cùng thứ tự với chỉ mục. */
export const zhVocabDetailSchema = z.object({
  v: z.literal(1), kind: z.literal("vocab-detail"), deck, level, part: z.number().int().nonnegative(),
  rows: z.array(z.tuple([id, long, long])).max(ZH_DETAIL_CHUNK),
}).strict();

/** Ví dụ tách sẵn theo khúc: [id từ, chữ Hán, pinyin, nghĩa, vị trí từ trong câu hoặc −1, nhãn Ghép/Tách hoặc ""] — cùng khúc với gói chi tiết (add-practice-examples). */
export const zhVocabExamplesSchema = z.object({
  v: z.literal(1), kind: z.literal("vocab-examples"), deck, level, part: z.number().int().nonnegative(),
  rows: z.array(z.tuple([id, mid, mid, mid, z.number().int().min(-1).max(MID), short])).max(MAX_ROWS),
}).strict();

/** Mẫu câu: [id, chữ Hán, pinyin, nghĩa, chủ đề]. */
export const zhSentencePackSchema = z.object({
  v: z.literal(1), kind: z.literal("sentences"), level,
  rows: z.array(z.tuple([id, mid, mid, mid, short])).max(MAX_ROWS),
}).strict();

/** Số câu mỗi khúc gói luyện tập (khớp 00-bootstrap/30-tools/content/zh-practice-lib). */
export const ZH_PRACTICE_CHUNK = 1000;

/** Gói luyện tập theo cấp (add-practice-progression): câu đã làm sạch, sắp DỄ → KHÓ, chia khúc; total = tổng số câu của nguồn + cấp. Dòng: [id, chữ Hán, pinyin, nghĩa]. */
export const zhPracticePackSchema = z.object({
  v: z.literal(1), kind: z.enum(["practice-sentences", "practice-examples"]), level, part: z.number().int().nonnegative(),
  total: z.number().int().nonnegative().max(MAX_ROWS * 10),
  rows: z.array(z.tuple([id, mid, mid, mid])).max(ZH_PRACTICE_CHUNK),
}).strict();
/** Gói luyện tập. */
export type ZhPracticePack = z.output<typeof zhPracticePackSchema>;

/** Ngữ pháp: [id, tiêu đề, giải thích, ví dụ]. */
export const zhGrammarPackSchema = z.object({
  v: z.literal(1), kind: z.literal("grammar"), level,
  rows: z.array(z.tuple([id, mid, long, long])).max(MAX_ROWS),
}).strict();

const glossary = z.array(z.object({ word: short, pinyin: short, meaning: mid }).strict()).max(200);

/** Bài đọc mỗi ngày. */
export const zhReadingPackSchema = z.object({
  v: z.literal(1), kind: z.literal("readings"),
  items: z.array(z.object({
    id, title: short, level: level.nullable(), zh: z.string().max(PASSAGE), pinyin: z.string().max(PASSAGE), vi: z.string().max(PASSAGE), glossary,
  }).strict()).max(MAX_ROWS),
}).strict();

/** Từ điển tra từ: [chữ Hán, pinyin, nghĩa, loại từ, Hán Việt]. */
export const zhLexiconSchema = z.object({
  v: z.literal(1), kind: z.literal("lexicon"),
  rows: z.array(z.tuple([short, short, mid, short, short])).max(30_000),
}).strict();
/** Gói từ điển. */
export type ZhLexiconPack = z.output<typeof zhLexiconSchema>;

/** Kiểu đã kiểm. */
export type ZhManifest = z.output<typeof zhManifestSchema>;
/** Một dòng manifest. */
export type ZhPackEntry = z.output<typeof packEntry>;
/** Gói chỉ mục từ vựng. */
export type ZhVocabIndexPack = z.output<typeof zhVocabIndexSchema>;
/** Gói chi tiết từ vựng. */
export type ZhVocabDetailPack = z.output<typeof zhVocabDetailSchema>;
/** Gói ví dụ tách sẵn. */
export type ZhVocabExamplesPack = z.output<typeof zhVocabExamplesSchema>;
/** Gói mẫu câu. */
export type ZhSentencePack = z.output<typeof zhSentencePackSchema>;
/** Gói ngữ pháp. */
export type ZhGrammarPack = z.output<typeof zhGrammarPackSchema>;
/** Gói bài đọc. */
export type ZhReadingPack = z.output<typeof zhReadingPackSchema>;

/** Chuẩn hoá nhãn cấp HSK của dữ liệu gốc ("HSK 3", "HSK 7–9", "HSK 8") → ZhLevel; không nhận ra → null. */
export function zhLevelOf(raw: string | null | undefined): ZhLevel | null {
  const m = /([1-9])/.exec(raw ?? "");
  const n = m?.[1];
  if (!n) return null;
  const found = ZH_LEVELS.find((l) => l === n);
  return found ?? "7-9";
}
