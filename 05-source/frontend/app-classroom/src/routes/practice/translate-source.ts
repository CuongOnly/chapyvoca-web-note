/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-source.ts
 * @purpose Lấy câu cho Luyện dịch: "Mẫu câu giao tiếp" (gói sentences theo cấp) hoặc "Câu ví dụ theo từ vựng" (gói ví dụ tách sẵn -eN của bộ từ chính, một khúc chọn ngẫu nhiên — tra theo id, không phân tích chữ); bỏ câu thiếu chữ Hán/nghĩa/pinyin hoặc quá dài; chọn 10 câu bằng Rng
 * @exports SESSION_SIZE, PracticeSource, loadTranslateItems, sentenceLevels
 * @reuses shared/zh-store (zhPacks), features/zh-arcade/arcade-logic (shuffle), translate-model (TranslateItem)
 * @standards CC-05 (Result), ALG (Fisher–Yates qua Rng), ADR-0015
 * @change openspec/changes/add-practice-translate
 */
import type { ZhLoadError } from "@classplay/content/zh";
import type { Rng } from "@classplay/contracts";
import { ok, ZH_DETAIL_CHUNK, ZH_LEVELS, type Result, type ZhLevel } from "@classplay/schemas";
import { shuffle } from "../../features/zh-arcade/arcade-logic";
import { zhPacks } from "../shared/zh-store";
import type { TranslateItem } from "./translate-model";

/** Số câu mỗi phiên. */
export const SESSION_SIZE = 10;
/** Nguồn câu. */
export type PracticeSource = "sentences" | "examples";

const MAX_CHARS = 40;
const ID_STRIDE = 100;
const DECK = "tu_vung_mau";

/** Cấp có gói mẫu câu (mẫu câu chỉ có HSK 1–6); hàm — không đọc hằng của chunk khác lúc nạp module. */
export function sentenceLevels(): readonly ZhLevel[] {
  return ZH_LEVELS.filter((l) => l !== "7-9");
}

const usable = (x: TranslateItem): boolean => x.zh.length > 0 && x.zh.length <= MAX_CHARS && x.vi.length > 0 && x.pinyin.length > 0;

/** Câu ví dụ của một khúc từ vựng chọn ngẫu nhiên trong cấp. */
async function exampleItems(level: ZhLevel, rng: Rng): Promise<Result<TranslateItem[], ZhLoadError>> {
  const words = await zhPacks().vocab(DECK, level);
  if (!words.ok) return words;
  const parts = Math.max(1, Math.ceil(words.value.length / ZH_DETAIL_CHUNK));
  const part = await zhPacks().examplesPart(DECK, level, rng.int(parts));
  if (!part.ok) return part;
  const items: TranslateItem[] = [];
  for (const [wordId, list] of part.value) list.forEach((e, i) => { items.push({ id: wordId * ID_STRIDE + i, vi: e.vi, zh: e.zh, pinyin: e.pinyin }); });
  return ok(items);
}

/** 10 câu ngẫu nhiên của nguồn + cấp. */
export async function loadTranslateItems(source: PracticeSource, level: ZhLevel, rng: Rng): Promise<Result<TranslateItem[], ZhLoadError>> {
  const all = source === "examples"
    ? await exampleItems(level, rng)
    : await zhPacks().sentences(level).then((r) => (r.ok ? ok(r.value.map((s): TranslateItem => ({ id: s.id, vi: s.meaning, zh: s.zh, pinyin: s.pinyin }))) : r));
  if (!all.ok) return all;
  return ok(shuffle(all.value.filter(usable), rng).slice(0, SESSION_SIZE));
}
