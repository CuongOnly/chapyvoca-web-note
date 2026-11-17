/**
 * @file 05-source/frontend/app-classroom/src/features/delight/level-done.ts
 * @purpose "Học xong một cấp HSK": mọi từ của bộ Từ vựng HSK ở cấp đó đã được học ít nhất một lần (tiến độ SRS có lượt ôn) qua thẻ ghi nhớ hoặc trò chơi → bắn pháo hai bên + dòng chúc mừng, MỖI CẤP MỘT LẦN (lưu danh sách cấp đã chúc mừng trong preferences, đọc lại qua kiểm tra); đếm bằng dải id trong manifest (không nạp gói từ)
 * @exports levelLearned, celebrateIfLevelDone, afterGame
 * @reuses routes/shared/zh-store (zhPacks), app/learner, delight/celebrate, delight/prefs, schemas (ZH_LEVELS, ZhManifest)
 * @standards SEC-24 (dữ liệu lưu là DATA), rule 6 (chỉ khen), ADR-0015
 * @change openspec/changes/add-delight-effects
 */
import type { Localizer } from "@classplay/contracts";
import { isLearned, type SrsProgress } from "@classplay/domain";
import { ZH_LEVELS, type ZhLevel, type ZhManifest } from "@classplay/schemas";
import { createLocalizer } from "@classplay/engine-kit";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import { learner } from "../../app/learner";
import { zhPacks } from "../../routes/shared/zh-store";
import { celebrate } from "./celebrate";
import { delightPrefs } from "./prefs";

const KEY = "celebratedLevels";
const DECK = "tu_vung_mau";
const AFTER_GAME_MS = 1600;

/** Cấp đã học hết chưa (thuần, để test): số từ có lượt ôn trong dải id của chỉ mục cấp ≥ số từ của cấp. */
export function levelLearned(m: ZhManifest, level: ZhLevel, progress: ReadonlyMap<number, SrsProgress>): boolean {
  const entry = m.packs.find((p) => p.kind === "vocab-index" && p.deck === DECK && p.level === level);
  if (!entry || entry.minId === undefined || entry.maxId === undefined || entry.count === 0) return false;
  const { minId, maxId } = entry;
  let learned = 0;
  for (const [id, p] of progress) if (id >= minId && id <= maxId && isLearned(p)) learned += 1;
  return learned >= entry.count;
}

/** Danh sách cấp đã chúc mừng (hỏng → rỗng). */
async function celebrated(): Promise<string[]> {
  const raw = await delightPrefs().get(KEY).catch(() => null);
  try {
    const list: unknown = typeof raw === "string" ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string" && ZH_LEVELS.some((l) => l === x)) : [];
  } catch {
    return [];
  }
}

/** Học xong cấp và chưa chúc mừng → bắn pháo một lần; trả true nếu vừa chúc mừng. */
export async function celebrateIfLevelDone(level: ZhLevel, t: Localizer["t"]): Promise<boolean> {
  const [m, progress, done] = await Promise.all([zhPacks().manifest(), learner().progressOf("vocab").catch(() => new Map<number, SrsProgress>()), celebrated()]);
  if (!m.ok || done.includes(level) || !levelLearned(m.value, level, progress)) return false;
  await delightPrefs().set(KEY, JSON.stringify([...done, level])).catch(() => undefined);
  celebrate("level", t("delight.level.done", { level }));
  return true;
}

/** Xong một ván trò chơi: pháo nhỏ, rồi kiểm học xong cấp (chữ chúc mừng theo ngôn ngữ đang dùng). */
export function afterGame(level: ZhLevel, locale: "vi" | "en"): void {
  celebrate("game");
  const loc = createLocalizer(locale, { catalog: { vi, en } });
  const t: Localizer["t"] = (key, params) => loc.t(key, params);
  setTimeout(() => { void celebrateIfLevelDone(level, t); }, AFTER_GAME_MS);
}
