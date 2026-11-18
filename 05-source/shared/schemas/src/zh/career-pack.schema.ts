/**
 * @file 05-source/shared/schemas/src/zh/career-pack.schema.ts
 * @purpose Gói "Học theo nghề nghiệp" (tĩnh, /packs/zh/careers/): chỉ mục các nghề (mã, tên Việt + Trung, biểu tượng, màu, tóm tắt, cấp gợi ý, danh sách bài) và gói từng nghề (mỗi bài: tình huống, từ vựng, mẫu câu, hội thoại A/B) — chủ dự án điền dữ liệu sau theo đúng hình dạng này
 * @exports CAREER_SLUG, careerIndexSchema, CareerIndex, CareerSummary, careerPackSchema, CareerPack, CareerLesson, CAREER_COLORS, CAREER_MAX_PHRASES, careerEntrySchema, careerDocSchema, CareerDoc
 * @reuses zh/zh-pack.schema (ZH_LEVELS)
 * @standards SEC-24 (gói là DATA, Zod ở ranh giới), SEC-07 (mã nghề/bài là slug — không ghép đường dẫn lạ), TS-02
 * @change openspec/changes/add-careers
 */
import { z } from "zod";
import { ZH_LEVELS } from "./zh-pack.schema";

/** Mã nghề / mã bài: slug chữ thường (dùng trong URL + tên tệp). */
export const CAREER_SLUG = /^[a-z0-9-]{1,40}$/;
/** Màu thẻ (token của giao diện nắng). */
export const CAREER_COLORS = ["sky", "coral", "orange", "grass"] as const;

const SHORT = 120;
const MID = 600;
const MAX_CAREERS = 60;
const MAX_LESSONS = 60;
const MAX_ROWS = 200;
/** Mẫu câu mỗi bài: đầy đủ mọi câu ví dụ khớp chủ đề (owner 2026-11-18) — giao diện hiện theo trang. */
export const CAREER_MAX_PHRASES = 1500;
const MAX_PHRASES = CAREER_MAX_PHRASES;
const MAX_LINES = 80;

const slug = z.string().regex(CAREER_SLUG);
const short = z.string().trim().min(1).max(SHORT);
const mid = z.string().max(MID);

/** Một bài trong chỉ mục. */
const lessonEntry = z.object({ id: slug, title: short, titleZh: z.string().max(SHORT), summary: mid }).strict();

/** Một nghề trong chỉ mục. */
export const careerEntrySchema = z.object({
  id: slug, title: short, titleZh: z.string().max(SHORT), icon: z.string().max(8), color: z.enum(CAREER_COLORS),
  summary: mid, level: z.enum(ZH_LEVELS), lessons: z.array(lessonEntry).max(MAX_LESSONS),
}).strict();

/** careers/index.json. */
export const careerIndexSchema = z.object({ v: z.literal(1), kind: z.literal("career-index"), items: z.array(careerEntrySchema).max(MAX_CAREERS) }).strict();

/** Một bài đầy đủ: từ vựng [chữ Hán, pinyin, nghĩa, loại từ], mẫu câu [chữ Hán, pinyin, nghĩa], hội thoại A/B. */
const lesson = z.object({
  id: slug,
  scenario: mid,
  vocab: z.array(z.tuple([short, short, short, z.string().max(SHORT)])).max(MAX_ROWS),
  phrases: z.array(z.tuple([short, short, short])).max(MAX_PHRASES),
  dialogue: z.array(z.object({ speaker: z.enum(["A", "B"]), zh: short, pinyin: short, meaning: short }).strict()).max(MAX_LINES),
}).strict();

/** careers/<mã nghề>.json. */
export const careerPackSchema = z.object({ v: z.literal(1), kind: z.literal("career"), id: slug, lessons: z.array(lesson).max(MAX_LESSONS) }).strict();

/** Chỉ mục đã kiểm. */
export type CareerIndex = z.output<typeof careerIndexSchema>;
/** Một nghề (trong chỉ mục). */
export type CareerSummary = CareerIndex["items"][number];
/** Gói một nghề. */
export type CareerPack = z.output<typeof careerPackSchema>;
/** Một bài đầy đủ. */
export type CareerLesson = CareerPack["lessons"][number];

/** Một nghề trọn vẹn (mục chỉ mục + gói) — đơn vị quản trị sửa/nhập (add-career-content): mã khớp nhau, mỗi bài trong chỉ mục có nội dung và ngược lại, mã bài không trùng. */
export const careerDocSchema = z.object({ meta: careerEntrySchema, pack: careerPackSchema }).strict().superRefine((d, ctx) => {
  if (d.meta.id !== d.pack.id) ctx.addIssue({ code: "custom", path: ["pack", "id"], message: "career id mismatch" });
  const metaIds = d.meta.lessons.map((l) => l.id);
  const packIds = d.pack.lessons.map((l) => l.id);
  if (new Set(metaIds).size !== metaIds.length) ctx.addIssue({ code: "custom", path: ["meta", "lessons"], message: "duplicate lesson id" });
  if (metaIds.join() !== packIds.join()) ctx.addIssue({ code: "custom", path: ["pack", "lessons"], message: "lesson list mismatch" });
});
/** Một nghề trọn vẹn. */
export type CareerDoc = z.output<typeof careerDocSchema>;
