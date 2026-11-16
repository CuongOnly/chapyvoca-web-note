/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-source.ts
 * @purpose Lấy câu cho Luyện dịch từ gói luyện tập theo cấp (đã làm sạch + sắp DỄ → KHÓ lúc build): "Từ dễ đến khó" = N câu kế tiếp từ vị trí đã lưu, dừng khi gặp câu dài hơn giới hạn (gói sắp theo độ dài nên mọi câu sau cũng dài hơn → hết cấp); "Ngẫu nhiên" = N câu xáo bằng Rng từ một khúc; số câu/thứ tự/giới hạn chữ do quản trị đặt (cài đặt site)
 * @exports PracticeSource, PracticePlan, Batch, BatchRequest, practicePlan, loadBatch, sentenceLevels, hanCount
 * @reuses shared/zh-store (zhPacks), features/zh-arcade/arcade-logic (shuffle), translate-model (TranslateItem)
 * @standards CC-05 (Result), ALG (Fisher–Yates qua Rng; con trỏ tuyến tính, chỉ nạp khúc chứa câu cần; tổng số từ manifest), PERFORMANCE §8, ADR-0015
 * @change openspec/changes/add-practice-progression
 */
import type { PracticeKind, ZhLoadError } from "@classplay/content/zh";
import type { Rng } from "@classplay/contracts";
import { ok, ZH_LEVELS, ZH_PRACTICE_CHUNK, type Result, type SiteSettings, type ZhLevel, type ZhPracticePack } from "@classplay/schemas";
import { shuffle } from "../../features/zh-arcade/arcade-logic";
import { zhPacks } from "../shared/zh-store";
import type { TranslateItem } from "./translate-model";

/** Nguồn câu. */
export type PracticeSource = PracticeKind;
/** Cách chọn câu (quản trị đặt). */
export interface PracticePlan { readonly order: "progressive" | "random"; readonly size: number; readonly maxChars: number }
/** Một phiên: câu, vị trí bắt đầu/kế tiếp trong cấp, tổng số câu, đã tới cuối cấp chưa. */
export interface Batch { readonly items: readonly TranslateItem[]; readonly start: number; readonly next: number; readonly total: number; readonly finished: boolean }

const DEFAULT_PLAN: PracticePlan = { order: "progressive", size: 10, maxChars: 60 };
const HAN = /[\u3400-\u9fff]/gu;

/** Số chữ Hán của câu. */
export function hanCount(zh: string): number {
  return zh.match(HAN)?.length ?? 0;
}

/** Cấp có gói mẫu câu (mẫu câu chỉ có HSK 1–6); hàm — không đọc hằng của chunk khác lúc nạp module. */
export function sentenceLevels(): readonly ZhLevel[] {
  return ZH_LEVELS.filter((l) => l !== "7-9");
}

/** Cài đặt site → kế hoạch (giá trị lạ → mặc định). */
export function practicePlan(s: SiteSettings): PracticePlan {
  const size = s["content.practiceSessionSize"];
  const maxChars = s["content.practiceMaxChars"];
  return {
    order: s["content.practiceOrder"] === "random" ? "random" : "progressive",
    size: typeof size === "number" ? size : DEFAULT_PLAN.size,
    maxChars: typeof maxChars === "number" ? maxChars : DEFAULT_PLAN.maxChars,
  };
}

const toItem = (r: ZhPracticePack["rows"][number]): TranslateItem => ({ id: r[0], zh: r[1], pinyin: r[2], vi: r[3] });

/** Yêu cầu một phiên: nguồn, cấp, kế hoạch, vị trí đã lưu. */
export interface BatchRequest { readonly source: PracticeSource; readonly level: ZhLevel; readonly plan: PracticePlan; readonly cursor: number }

/** Đọc câu thứ i của cấp (nạp khúc khi cần, giữ khúc đã nạp trong `parts`). */
async function rowAt(req: BatchRequest, parts: Map<number, ZhPracticePack>, i: number): Promise<Result<ZhPracticePack["rows"][number] | undefined, ZhLoadError>> {
  const part = Math.floor(i / ZH_PRACTICE_CHUNK);
  let pack = parts.get(part);
  if (!pack) {
    const r = await zhPacks().practice(req.source, req.level, part);
    if (!r.ok) return r;
    pack = r.value;
    parts.set(part, pack);
  }
  return ok(pack.rows.at(i - part * ZH_PRACTICE_CHUNK));
}

/** N câu kế tiếp từ vị trí đã lưu (hết cấp → bắt đầu lại từ đầu); dừng ở câu dài hơn giới hạn (mọi câu sau còn dài hơn). */
async function progressive(req: BatchRequest, total: number): Promise<Result<Batch, ZhLoadError>> {
  const start = req.cursor >= 0 && req.cursor < total ? req.cursor : 0;
  const items: TranslateItem[] = [];
  const parts = new Map<number, ZhPracticePack>();
  let i = start;
  let tooLong = false;
  while (i < total && items.length < req.plan.size) {
    const row = await rowAt(req, parts, i);
    if (!row.ok) return row;
    if (!row.value) break;
    tooLong = hanCount(row.value[1]) > req.plan.maxChars;
    if (tooLong) break;
    items.push(toItem(row.value));
    i += 1;
  }
  return ok({ items, start, next: i, total, finished: tooLong || i >= total });
}

/** Một phiên câu của nguồn + cấp theo kế hoạch quản trị. */
export async function loadBatch(req: BatchRequest, rng: Rng): Promise<Result<Batch, ZhLoadError>> {
  const manifest = await zhPacks().manifest(); // tổng số câu lấy từ manifest — không tải khúc chỉ để đếm
  if (!manifest.ok) return manifest;
  const kind = `practice-${req.source}`;
  const total = manifest.value.packs.filter((p) => p.kind === kind && p.level === req.level).reduce((n, p) => n + p.count, 0);
  if (req.plan.order === "progressive") return progressive(req, total);
  const pack = await zhPacks().practice(req.source, req.level, rng.int(Math.max(1, Math.ceil(total / ZH_PRACTICE_CHUNK))));
  if (!pack.ok) return pack;
  const pool = pack.value.rows.filter((r) => hanCount(r[1]) <= req.plan.maxChars).map(toItem);
  return ok({ items: shuffle(pool, rng).slice(0, req.plan.size), start: req.cursor, next: req.cursor, total, finished: false });
}
