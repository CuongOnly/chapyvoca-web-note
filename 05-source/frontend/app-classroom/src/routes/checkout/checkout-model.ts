/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/checkout-model.ts
 * @purpose Phần thuần của trang Mua gói (test được, không DOM): định dạng tiền VND, phần trăm giảm so với giá niêm yết, đếm ngược hạn chờ chuyển khoản, ngày YYYY-MM-DD → dd/mm/yyyy, nhịp hỏi trạng thái đơn
 * @exports formatVnd, discountPercent, msLeft, formatCountdown, formatDay, POLL_MS
 * @reuses -
 * @standards CC-01, TS-01, ADR-0019 (tiền nguyên VND, ngày theo giờ Việt Nam)
 * @change openspec/changes/add-paywall
 */

/** Nhịp hỏi trạng thái đơn khi đang chờ chuyển khoản. */
export const POLL_MS = 5000;

const SEC = 1000;
const PAD = 2;
const PERCENT = 100;
const MIN_PER_HOUR = 60;
const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const VND = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

/** 89000 → "89.000 ₫" (số nguyên, không làm tròn ngầm). */
export function formatVnd(n: number): string {
  return `${VND.format(Math.trunc(n))} ₫`;
}

/** % giảm so với giá niêm yết (0 khi không có giảm). */
export function discountPercent(price: number, listPrice: number): number {
  if (listPrice <= price || listPrice <= 0) return 0;
  return Math.round(((listPrice - price) / listPrice) * PERCENT);
}

/** Số ms còn lại tới hạn `payBy` (ISO); hỏng / đã qua → 0. */
export function msLeft(payBy: string, now: number): number {
  const end = Date.parse(payBy);
  return Number.isFinite(end) ? Math.max(0, end - now) : 0;
}

/** 86_399_000 → "23:59:59". */
export function formatCountdown(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / SEC);
  const h = Math.floor(total / (MIN_PER_HOUR * MIN_PER_HOUR));
  const m = Math.floor(total / MIN_PER_HOUR) % MIN_PER_HOUR;
  const s = total % MIN_PER_HOUR;
  return [h, m, s].map((x) => String(x).padStart(PAD, "0")).join(":");
}

/** "2026-12-17" → "17/12/2026" (chuỗi lạ giữ nguyên — không đoán múi giờ). */
export function formatDay(day: string): string {
  const m = DAY_RE.exec(day);
  return m ? `${m[3] ?? ""}/${m[2] ?? ""}/${m[1] ?? ""}` : day;
}
