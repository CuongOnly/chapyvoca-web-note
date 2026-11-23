/**
 * @file 05-source/backend/server/src/core/zh/careers-store.ts
 * @purpose Nội dung Học theo nghề nghiệp hiện hành = gói tĩnh (…/packs/zh/careers, đọc một lần mỗi tiến trình) + bản sửa của quản trị trong DB (report.zh_careers) đè lên cùng mã, nghề mới xếp sau; đệm bản gộp 60 s cho đường công khai, xoá đệm ngay khi quản trị lưu/khôi phục
 * @exports CareerState, readStaticCareers, mergeCareers, currentCareers, invalidateCareers, countsOf, toIndex, keepDrills
 * @reuses @classplay/schemas (careerIndexSchema, careerPackSchema, careerDocSchema), core/db (readView, withPublicRequest)
 * @standards SEC-24 (gói + dòng DB là DATA, Zod trước khi dùng), PERFORMANCE §3 (đệm), ADR-0015
 * @change openspec/changes/add-career-content
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { CAREER_SLUG, careerDocSchema, careerIndexSchema, careerPackSchema, type CareerDoc, type CareerIndex } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../db/read-view";
import { withPublicRequest, type Tx } from "../db/with-request";
import type { PoolLike } from "../db/pool";

/** Một nghề hiện hành + nguồn. */
export interface CareerState { readonly doc: CareerDoc; readonly edited: boolean; readonly updatedAt: string | null; readonly updatedBy: string | null }

const TTL_MS = 60_000;
const staticCache = new Map<string, Promise<readonly CareerDoc[]>>();
let merged: { readonly at: number; readonly value: readonly CareerState[] } | null = null;

/** Đọc + kiểm một tệp JSON trong thư mục careers (null = không có / hỏng). */
async function readJson(dir: string, name: string): Promise<unknown> {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- thư mục gói do cấu hình máy chủ; tên tệp là mã nghề đã kiểm CAREER_SLUG
    return JSON.parse(await readFile(join(dir, "careers", name), "utf8"));
  } catch {
    return null;
  }
}

/** Gói tĩnh: chỉ mục + từng nghề (nghề hỏng/thiếu gói → gói rỗng, vẫn hiện "Đang soạn"). */
async function loadStatic(dir: string): Promise<readonly CareerDoc[]> {
  const index = careerIndexSchema.safeParse(await readJson(dir, "index.json"));
  if (!index.success) return [];
  const docs: CareerDoc[] = [];
  for (const meta of index.data.items) {
    const pack = CAREER_SLUG.test(meta.id) ? careerPackSchema.safeParse(await readJson(dir, `${meta.id}.json`)) : null;
    const doc = careerDocSchema.safeParse({ meta, pack: pack?.success ? pack.data : { v: 1, kind: "career", id: meta.id, lessons: [] } });
    if (doc.success) docs.push(doc.data);
    else docs.push({ meta: { ...meta, lessons: [] }, pack: { v: 1, kind: "career", id: meta.id, lessons: [] } });
  }
  return docs;
}

/** Gói tĩnh (đọc một lần mỗi tiến trình — dựng lại gói thì khởi động lại máy chủ). */
export function readStaticCareers(dir: string): Promise<readonly CareerDoc[]> {
  const hit = staticCache.get(dir);
  if (hit) return hit;
  const next = loadStatic(dir);
  staticCache.set(dir, next);
  return next;
}

const row = z.object({ id: z.string(), meta: z.unknown(), pack: z.unknown(), updated_by: z.string(), updated_at: z.union([z.string(), z.date()]) });

/** Bản sửa trong DB (dòng không qua Zod bị bỏ — không làm hỏng cả trang). */
export async function readEditedCareers(tx: Tx): Promise<CareerState[]> {
  const rows = await readView(tx, "select id, meta, pack, updated_by, updated_at from report.zh_careers limit 100", [], row);
  const out: CareerState[] = [];
  for (const r of rows) {
    const doc = careerDocSchema.safeParse({ meta: r.meta, pack: r.pack });
    if (doc.success && doc.data.meta.id === r.id) out.push({ doc: doc.data, edited: true, updatedAt: new Date(r.updated_at).toISOString(), updatedBy: r.updated_by });
  }
  return out;
}

/** Gộp: bản sửa đè gói tĩnh cùng mã, giữ thứ tự gói tĩnh; nghề chỉ có trong DB xếp sau. */
export function mergeCareers(base: readonly CareerDoc[], edited: readonly CareerState[]): CareerState[] {
  const byId = new Map(edited.map((e) => [e.doc.meta.id, e]));
  const out: CareerState[] = base.map((doc) => byId.get(doc.meta.id) ?? { doc, edited: false, updatedAt: null, updatedBy: null });
  const known = new Set(base.map((d) => d.meta.id));
  return [...out, ...edited.filter((e) => !known.has(e.doc.meta.id))];
}

/** Nội dung hiện hành (đệm 60 s; `fresh` bỏ qua đệm — trang quản trị luôn thấy bản mới nhất). */
export async function currentCareers(pool: PoolLike, dir: string | undefined, fresh = false, now = Date.now()): Promise<readonly CareerState[]> {
  if (!fresh && merged && now - merged.at < TTL_MS) return merged.value;
  const base = dir ? await readStaticCareers(dir) : [];
  const edited = await withPublicRequest(pool, (tx) => readEditedCareers(tx));
  const value = mergeCareers(base, edited);
  merged = { at: now, value };
  return value;
}

/** Xoá đệm (sau khi quản trị lưu / khôi phục). */
export function invalidateCareers(): void {
  merged = null;
}

/** Số đếm nội dung một nghề. */
export function countsOf(doc: CareerDoc): { lessons: number; vocab: number; phrases: number; dialogue: number } {
  const sum = (f: (l: CareerDoc["pack"]["lessons"][number]) => number): number => doc.pack.lessons.reduce((n, l) => n + f(l), 0);
  return { lessons: doc.pack.lessons.length, vocab: sum((l) => l.vocab.length), phrases: sum((l) => l.phrases.length), dialogue: sum((l) => l.dialogue.length) };
}

/** Chỉ mục từ nội dung hiện hành. */
export function toIndex(states: readonly CareerState[]): CareerIndex {
  return { v: 1, kind: "career-index", items: states.map((s) => s.doc.meta) };
}

/** Nhập Excel một nghề (trang Excel không có bài tập tình huống): giữ bài tập hiện có của bài cùng mã — admin sửa từ vựng / mẫu câu / hội thoại không làm mất bài tập. */
export function keepDrills(doc: CareerDoc, prev: CareerDoc | undefined): CareerDoc {
  if (!prev) return doc;
  const old = new Map(prev.pack.lessons.map((l) => [l.id, l.drills]));
  const lessons = doc.pack.lessons.map((l) => {
    const drills = old.get(l.id);
    return l.drills || !drills ? l : { ...l, drills };
  });
  return { ...doc, pack: { ...doc.pack, lessons } };
}
