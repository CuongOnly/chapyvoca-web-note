/**
 * @file 05-source/shared/schemas/src/question.schema.ts
 * @purpose Zod for the 6 QuestionKind variants (discriminated on kind) with cross-field rules; output = contracts.Question
 * @exports richTextSchema, questionSchema
 * @reuses ids.ts, contracts (Question)
 * @standards TS-03, SEC-24 (text is data; rendered via textContent / KaTeX trust:false), GAME-DESIGN-RULES (explanation required)
 * @change openspec/changes/schemas-v1
 */
import type { Question } from "@classplay/contracts";
import { z } from "zod";
import { idTextSchema, questionIdSchema } from "./ids";

/** No control characters except newline and tab. */
const isCleanText = (s: string): boolean => !/\p{Cc}/u.test(s.replace(/[\n\t]/g, ""));

/** Rich text: 1–2000 clean chars, plain or tex (KaTeX segments). */
export const richTextSchema = z.strictObject({
  text: z.string().min(1).max(2000).refine(isCleanText, "control characters"),
  format: z.enum(["plain", "tex"]),
}).readonly();

const mediaSchema = z.strictObject({
  kind: z.enum(["image", "audio"]),
  assetId: idTextSchema,
  alt: z.string().min(1).max(300).refine(isCleanText),
}).readonly();

const base = {
  id: questionIdSchema,
  subject: z.enum(["math", "literature", "english", "history", "physics", "chemistry"]),
  topic: z.string().min(1).max(60).exactOptional(),
  gradeBand: z.enum(["preschool", "g1-2", "g3-5", "g6-9", "g10-11"]),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  bloom: z.enum(["remember", "understand", "apply", "analyze", "evaluate", "create"]),
  prompt: richTextSchema,
  media: z.array(mediaSchema).max(4).readonly().exactOptional(),
  explanation: richTextSchema,
  expectedSeconds: z.number().int().min(3).max(600).exactOptional(),
  /** `ai-draft` is deliberately absent: drafts never parse as playable questions. */
  source: z.enum(["teacher", "ai-approved", "sample"]),
};

const unique = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;
const option = z.strictObject({ id: idTextSchema, text: richTextSchema }).readonly();
const item = z.strictObject({ id: idTextSchema, content: richTextSchema }).readonly();

const mcq = z.strictObject({
  ...base, kind: z.literal("mcq"),
  options: z.array(option).min(2).max(8).readonly(),
  correctOptionIds: z.array(idTextSchema).min(1).readonly(),
}).readonly().superRefine((q, ctx) => {
  const ids = q.options.map((o) => o.id);
  if (!unique(ids)) ctx.addIssue({ code: "custom", path: ["options"], message: "duplicate option id" });
  if (!q.correctOptionIds.every((id) => ids.includes(id))) ctx.addIssue({ code: "custom", path: ["correctOptionIds"], message: "not an option" });
});

const short = z.strictObject({
  ...base, kind: z.literal("short"),
  accepted: z.array(z.string().min(1).max(200).refine(isCleanText)).min(1).max(20).readonly(),
  normalize: z.enum(["numeric", "text", "chem"]),
}).readonly();

const truefalse = z.strictObject({ ...base, kind: z.literal("truefalse"), answer: z.boolean() }).readonly();

const pairs = z.strictObject({
  ...base, kind: z.literal("pairs"),
  pairs: z.array(z.strictObject({ left: richTextSchema, right: richTextSchema }).readonly()).min(2).max(12).readonly(),
}).readonly();

const sorting = z.strictObject({
  ...base, kind: z.literal("sorting"),
  categories: z.array(z.strictObject({ id: idTextSchema, label: richTextSchema }).readonly()).min(2).max(6).readonly(),
  items: z.array(z.strictObject({ id: idTextSchema, content: richTextSchema, categoryId: idTextSchema }).readonly()).min(2).max(30).readonly(),
}).readonly().superRefine((q, ctx) => {
  const cats = q.categories.map((c) => c.id);
  if (!q.items.every((i) => cats.includes(i.categoryId))) ctx.addIssue({ code: "custom", path: ["items"], message: "unknown category" });
  if (!unique(q.items.map((i) => i.id))) ctx.addIssue({ code: "custom", path: ["items"], message: "duplicate item id" });
});

const ordering = z.strictObject({
  ...base, kind: z.literal("ordering"),
  items: z.array(item).min(2).max(12).readonly(),
  correctOrder: z.array(idTextSchema).readonly(),
}).readonly().superRefine((q, ctx) => {
  const ids = q.items.map((i) => i.id);
  const isPermutation = q.correctOrder.length === ids.length && unique([...q.correctOrder]) && q.correctOrder.every((id) => ids.includes(id));
  if (!isPermutation) ctx.addIssue({ code: "custom", path: ["correctOrder"], message: "must be a permutation of item ids" });
});

/** Any playable question; output type is exactly contracts.Question. */
export const questionSchema: z.ZodType<Question> = z.discriminatedUnion("kind", [mcq, short, truefalse, pairs, sorting, ordering]);
