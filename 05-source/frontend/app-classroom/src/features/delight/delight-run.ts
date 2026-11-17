/**
 * @file 05-source/frontend/app-classroom/src/features/delight/delight-run.ts
 * @purpose Khởi chạy hiệu ứng trang công khai (chunk lười zone-delight, nạp sau khi trang rảnh): MỘT bản cho cả phiên (đếm số khung trang đang mở — chuyển trang không dựng lại Chapy); con trỏ sinh động chỉ khi có chuột + không giảm chuyển động + máy không yếu; Chapy luôn có (máy yếu / giảm chuyển động → nằm yên ở tổ) trừ khi người xem đã ẩn (24 giờ, preferences "mascot")
 * @exports startDelight
 * @reuses delight/{chapy,cursor}, engine-kit (createScope, createLocalizer), domain (createSeededRng, expandSeed), delight/prefs (một kho preferences)
 * @standards PERFORMANCE §8 (ngoài khung chính, nạp sau), rule 8, rule 4 (dispose = gỡ sạch)
 * @change openspec/changes/add-delight-effects
 */
import type { Localizer } from "@classplay/contracts";
import { createSeededRng, expandSeed } from "@classplay/domain";
import { createLocalizer, createScope, type Scope } from "@classplay/engine-kit";
import { mountChapy } from "./chapy";
import { mountCursor } from "./cursor";
import { delightPrefs } from "./prefs";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";
import "./delight.css";

const HIDE_MS = 86_400_000;
const RELEASE_MS = 400;
let refs = 0;
let live: Scope | null = null;
let liveLocale: "vi" | "en" | null = null;

/** Trạng thái máy + người xem. */
function env(): { readonly reduced: boolean; readonly low: boolean; readonly mouse: boolean } {
  const html = document.documentElement;
  return {
    reduced: html.dataset["motion"] === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches,
    low: html.dataset["tier"] === "low",
    mouse: matchMedia("(hover: hover) and (pointer: fine)").matches,
  };
}

/** Người xem đã ẩn Chapy và chưa hết hạn ẩn. */
async function hiddenByViewer(): Promise<boolean> {
  const until = await delightPrefs().get("mascot").catch(() => null);
  const ms = typeof until === "string" ? Number(until) : 0;
  return Number.isFinite(ms) && ms > Date.now();
}

/** Gắn mọi hiệu ứng vào một scope gốc. */
function mountAll(locale: "vi" | "en"): Scope {
  const scope = createScope();
  const e = env();
  if (e.mouse && !e.reduced && !e.low) mountCursor(scope.child());
  const loc = createLocalizer(locale, { catalog: { vi, en } });
  const t: Localizer["t"] = (key, params) => loc.t(key, params);
  const chapy = scope.child();
  const seed = crypto.getRandomValues(new Uint32Array(1)).at(0) ?? 1;
  void hiddenByViewer().then((hidden) => {
    if (hidden || chapy.disposed) return;
    mountChapy(chapy, {
      t, rng: createSeededRng(expandSeed(seed)), reduced: e.reduced || e.low, now: () => Date.now(),
      onHide: () => { chapy.dispose(); void delightPrefs().set("mascot", String(Date.now() + HIDE_MS)).catch(() => undefined); },
    });
  });
  return scope;
}

/** Bắt đầu (một khung trang công khai vừa mở); trả hàm dừng. */
export function startDelight(locale: "vi" | "en"): () => void {
  refs += 1;
  if (live && liveLocale !== locale) { live.dispose(); live = null; } // đổi ngôn ngữ → dựng lại để Chapy nói đúng tiếng
  live ??= mountAll(locale);
  liveLocale = locale;
  return () => {
    refs -= 1;
    setTimeout(() => { if (refs === 0 && live) { live.dispose(); live = null; } }, RELEASE_MS); // chuyển trang: khung mới mở lại kịp → giữ nguyên
  };
}
