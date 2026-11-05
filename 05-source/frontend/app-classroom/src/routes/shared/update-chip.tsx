/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/update-chip.tsx
 * @purpose Chip trên thanh lớp học: "Dùng được khi mất mạng ✓" khi đã precache; "Có bản mới — Cập nhật" khi bản mới chờ (giáo viên tự bấm, không tự tải lại)
 * @exports UpdateChip
 * @reuses app/pwa (pwaStore), shell-context
 * @standards UX-01, rule 8 (biểu tượng + chữ, không chỉ màu), MOB-01 (nút ≥ 48 px)
 * @change openspec/changes/pwa-offline
 */
import { useSyncExternalStore, type ReactNode } from "react";
import { pwaStore } from "../../app/pwa";
import { useT } from "../../app/shell-context";

/** Chip trạng thái ngoại tuyến / cập nhật. */
export function UpdateChip(): ReactNode {
  const t = useT();
  const s = useSyncExternalStore(pwaStore.subscribe, pwaStore.getSnapshot, pwaStore.getSnapshot);
  if (s.needRefresh) {
    return (
      <button type="button" className="cp-button cp-button--accent cr-update" data-testid="update-ready" onClick={() => { pwaStore.update(); }}>
        {t("pwa.update")}
      </button>
    );
  }
  if (!s.offlineReady) return null;
  return <span className="cr-offline" data-testid="offline-ready" title={t("pwa.offlineHint")}>✓ {t("pwa.offline")}</span>;
}
