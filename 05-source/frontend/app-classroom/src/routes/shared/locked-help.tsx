/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/locked-help.tsx
 * @purpose Lời nhắc khi nội dung HSK bị khoá, có nút mở trang mua gói
 * @exports LockedHelp
 * @reuses lock-i18n, pack-unlock, app/router
 * @standards UX-01, MOB-04, SEC-04, WCAG
 * @change openspec/changes/fix-hsk6-paywall-entry
 */
import type { ReactNode } from "react";
import { navigate } from "../../app/router";
import { useLevelGate } from "./level-gate";
import { useLockT } from "./lock-banner";
import { useUnlocked } from "./pack-unlock";
import "./locked-help.css";

/** Hiện lời nhắc mở khoá khi học viên chưa có quyền (ẩn khi cấp đang bị khóa tiến độ %). */
export function LockedHelp({ level }: { readonly level: string }): ReactNode {
  const t = useLockT();
  const gate = useLevelGate();
  if (useUnlocked() || !gate.reachable(level)) return null;
  return (
    <p className="ln-lock__help" data-testid="lock-help">
      <strong>🔒 {t("lock.required", { level })}</strong> {t("lock.requiredHint")} {" "}
      <button type="button" className="hm-play ln-lock__go" onClick={() => { navigate("/mua-goi"); }} data-testid="lock-help-go">{t("lock.go")}</button>
    </p>
  );
}
