/**
 * @file 05-source/shared/schemas/src/zh/zh-starter.schema.ts
 * @purpose Hình dạng gói Mở đầu trước HSK 1 (/packs/zh/starter.json): thanh mẫu, vận mẫu, thanh điệu, biến điệu, 50 bộ thủ cơ bản, 8 nét viết và 7 quy tắc thuận bút — kiểm Zod chặt
 * @exports zhStarterPackSchema, ZhStarterPack, ZhStarterPhoneme, ZhStarterRadical, ZhStarterStroke
 * @reuses zod
 * @standards SEC-24 (dữ liệu là DATA, giới hạn kích thước), TS-02, CC-01
 * @change openspec/changes/add-zh-starter-module
 */
import { z } from "zod";

const s = (max: number) => z.string().trim().min(1).max(max);
const opt = (max: number) => z.string().trim().max(max);

const phoneme = z.object({
  symbol: s(20),
  group: s(40),
  tip: s(240),
  exampleZh: s(12),
  examplePy: s(40),
  exampleVi: s(80),
}).strict();

const tone = z.object({
  num: z.number().int().min(1).max(5),
  name: s(60),
  mark: opt(12),
  pitch: s(32),
  tip: s(240),
  exampleZh: s(12),
  examplePy: s(24),
  exampleVi: s(80),
}).strict();

const sandhi = z.object({
  title: s(120),
  rule: s(320),
  exampleZh: s(40),
  examplePy: s(80),
  exampleVi: s(120),
}).strict();

const radical = z.object({
  char: s(12),
  variant: opt(16),
  hanViet: s(40),
  meaning: s(120),
  strokes: z.number().int().min(1).max(20),
  examples: s(80),
}).strict();

const stroke = z.object({
  symbol: s(12),
  nameZh: s(24),
  pinyin: s(32),
  nameVi: s(60),
  tip: s(200),
  exampleZh: s(12),
}).strict();

const orderRule = z.object({
  step: z.number().int().min(1).max(20),
  title: s(120),
  detail: s(240),
  exampleZh: s(24),
}).strict();

/** Gói Mở đầu trước HSK 1. */
export const zhStarterPackSchema = z.object({
  v: z.literal(1),
  kind: z.literal("starter"),
  initials: z.array(phoneme).min(1).max(30),
  finals: z.array(phoneme).min(1).max(50),
  tones: z.array(tone).min(1).max(6),
  sandhi: z.array(sandhi).min(1).max(12),
  radicals: z.array(radical).min(1).max(220),
  strokes: z.array(stroke).min(1).max(20),
  rules: z.array(orderRule).min(1).max(20),
}).strict();

/** Kiểu TypeScript suy ra từ schema. */
export type ZhStarterPack = z.output<typeof zhStarterPackSchema>;
export type ZhStarterPhoneme = z.output<typeof phoneme>;
export type ZhStarterRadical = z.output<typeof radical>;
export type ZhStarterStroke = z.output<typeof stroke>;
