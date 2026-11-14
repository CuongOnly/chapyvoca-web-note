/**
 * @file 05-source/frontend/app-admin/src/activity/format.ts
 * @purpose Định dạng cho thẻ hoạt động: thời điểm (ngày giờ địa phương, ngắn) và thời lượng phiên (giây → "1 giờ 5 phút" / "42 giây")
 * @exports when, duration
 * @reuses i18n/t
 * @standards rule 7 (chữ qua khoá), CC-05
 * @change openspec/changes/add-admin-activity
 */
import { t } from "../i18n/t";

const MIN = 60;
const HOUR = 3600;
const STYLE: Intl.DateTimeFormatOptions = { dateStyle: "short", timeStyle: "short" };

/** Thời điểm ISO → chuỗi ngày giờ ngắn. */
export function when(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString(undefined, STYLE);
}

/** Số giây → thời lượng dễ đọc. */
export function duration(seconds: number): string {
  if (seconds < MIN) return t("admin.activity.dur.s", { n: Math.max(0, seconds) });
  const h = Math.floor(seconds / HOUR);
  const m = Math.floor((seconds % HOUR) / MIN);
  return h > 0 ? t("admin.activity.dur.hm", { h, m }) : t("admin.activity.dur.m", { n: m });
}
