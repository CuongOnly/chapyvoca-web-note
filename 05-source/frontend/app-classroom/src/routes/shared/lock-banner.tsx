/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/lock-banner.tsx
 * @purpose Dải "đang xem trước" của cấp HSK bị khoá (HSK 3+ khi chưa mở khoá): nói rõ đang xem 5 bài đầu, HSK 1–2 miễn phí, nút "Mở khoá" → /mua-goi (khách được mời đăng nhập ở đó); đã mở khoá / cấp mở → không hiện gì
 * @exports LockBanner, useLockT
 * @reuses @classplay/domain (isLockedLevel, PREVIEW_GROUPS), pack-unlock (useUnlocked), app/router, shared/zone-t (bộ chữ lock-i18n đi cùng chunk zone-learn)
 * @standards UX-01 (một hành động), rule 6 (không trách móc), WCAG (role=note, biểu tượng + chữ), MOB (nút ≥ 48 px)
 * @change openspec/changes/add-paywall
 */
import { isLockedLevel, PREVIEW_GROUPS } from "@classplay/domain";
import type { Localizer } from "@classplay/contracts";
import type { ReactNode } from "react";
import { navigate } from "../../app/router";
import en from "./lock-i18n/en.json";
import vi from "./lock-i18n/vi.json";
import { useLevelGate } from "./level-gate";
import { useUnlocked } from "./pack-unlock";
import { useZoneT } from "./zone-t";
import "../learn/learn.css";

const CATALOG = { vi, en };

/** `t` có khoá "lock.*" (chữ đi cùng chunk, không vào shell). */
export function useLockT(): Localizer["t"] {
  return useZoneT(CATALOG);
}

/** Dải khoá cho cấp `level` (null khi đã mở, cấp miễn phí, hoặc đang bị khóa tiến độ %). */
export function LockBanner({ level }: { readonly level: string }): ReactNode {
  const t = useLockT();
  const unlocked = useUnlocked();
  const gate = useLevelGate();
  if (unlocked || !isLockedLevel(level) || !gate.reachable(level)) return null;
  return (
    <div className="ln-lock" role="note" data-testid="lock-banner">
      <span className="ln-lock__icon" aria-hidden="true">🔒</span>
      <p className="ln-lock__text"><strong>{t("lock.preview", { n: PREVIEW_GROUPS, level })}</strong><span>{t("lock.note")}</span></p>
      <button type="button" className="hm-play ln-lock__go" onClick={() => { navigate("/mua-goi"); }} data-testid="lock-unlock">{t("lock.cta")}</button>
    </div>
  );
}
