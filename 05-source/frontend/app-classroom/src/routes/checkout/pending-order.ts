/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/pending-order.ts
 * @purpose Đơn mua gói đang chờ chuyển khoản sống qua tải lại trang / đóng tab: lưu đơn vừa tạo (kho tuỳ chọn, chỉ tiện lợi), mở lại /mua-goi → hỏi máy chủ: còn chờ & chưa hết hạn → hiện lại khung QR; đã trả → báo xong; hết hạn / không còn / không phải đơn của tài khoản này → bỏ
 * @exports savePendingOrder, clearPendingOrder, restorePendingOrder, readStoredOrder, Restored
 * @reuses app/api-zone (getBillingOrder — nạp lười), checkout-model (msLeft), @classplay/schemas (createBillingOrderContract — kiểm dữ liệu lưu), @classplay/storage
 * @standards SEC-24 (dữ liệu lưu là DATA — kiểm hình dạng), ADR-0019 (máy chủ là nguồn sự thật), UX (không mất QR khi lỡ tải lại)
 * @change openspec/changes/add-paywall
 */
import { createBillingOrderContract, type BillingOrder } from "@classplay/schemas";
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";
import { msLeft } from "./checkout-model";

const KEY = "pendingOrder";
const api = () => import("../../app/api-zone");

let prefs: PreferenceStore | null = null;
const box = (): PreferenceStore => { prefs ??= createDexiePreferenceStore(); return prefs; };

/** Đơn đã lưu (hỏng / sửa tay / QR không phải https → null). */
export function readStoredOrder(raw: unknown): BillingOrder | null {
  if (typeof raw !== "string" || raw === "") return null;
  try {
    const parsed = createBillingOrderContract.response.safeParse(JSON.parse(raw));
    return parsed.success && parsed.data.qrUrl.startsWith("https://") ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Lưu đơn vừa tạo (lỗi lưu trữ bỏ qua). */
export function savePendingOrder(o: BillingOrder): void { void box().set(KEY, JSON.stringify(o)).catch(() => undefined); }

/** Bỏ đơn đã lưu. */
export function clearPendingOrder(): void { void box().set(KEY, "").catch(() => undefined); }

/** Kết quả khôi phục. */
export type Restored = { readonly kind: "none" } | { readonly kind: "pay"; readonly order: BillingOrder } | { readonly kind: "paid" };

/** Mở lại trang: đơn còn chờ → khung QR; đã trả → báo xong; còn lại → bỏ. */
export async function restorePendingOrder(now = Date.now()): Promise<Restored> {
  const order = readStoredOrder(await box().get(KEY).catch(() => null));
  if (!order) return { kind: "none" };
  const r = await api().then((m) => m.getBillingOrder({ params: { code: order.code } })).catch(() => null);
  if (!r?.ok) { if (r && r.error.status !== 0 && r.error.status < 500) clearPendingOrder(); return { kind: "none" }; } // 404/403: không phải đơn của tài khoản này
  if (r.value.status === "paid") { clearPendingOrder(); return { kind: "paid" }; }
  if (msLeft(order.payBy, now) === 0) { clearPendingOrder(); return { kind: "none" }; }
  return { kind: "pay", order };
}
