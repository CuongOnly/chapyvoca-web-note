/**
 * @file 05-source/backend/server/src/modules/billing/sepay-webhook/service.ts
 * @purpose Chạy `sepay-webhook` (khoá + IP đã kiểm ở core/billing/webhook-key): đối chiếu với API SePay và GHI THEO DỮ LIỆU SEPAY (không hợp lệ → 403; chưa thấy/lỗi → 503 để SePay gửi lại) → ghi bằng pool vai trò classplay_billing → {success: true} (cả khi gửi lại); không log nội dung/tên người chuyển
 * @exports run
 * @reuses core/billing/sepay-verify, core/db/with-request (withBillingService), sepay-webhook/db
 * @standards ADR-0019 §3–4, SEC-04 (vai trò CSDL riêng), SEC-10
 * @change openspec/changes/harden-billing
 */
import type { sepayWebhookContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { verifySepay } from "../../../core/billing/sepay-verify";
import { withBillingService } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const FORBIDDEN = 403;
const UNAVAILABLE = 503;

/** Chạy `sepay-webhook`. */
export async function run(input: RouteInput<typeof sepayWebhookContract>, deps: AppDeps) {
  const billing = deps.billing;
  if (!billing) throw new HttpError(UNAVAILABLE, "error.unavailable");
  let trusted = input.body; // chỉ khi tắt đối chiếu rõ ràng (SEPAY_VERIFY=off, dev/test)
  if (billing.apiToken !== null) {
    const verdict = await verifySepay(input.body, billing.apiToken, billing.fetcher);
    if (verdict.status === "mismatch") throw new HttpError(FORBIDDEN, "error.forbidden");
    if (verdict.status === "unavailable") throw new HttpError(UNAVAILABLE, "error.unavailable");
    trusted = verdict.tx; // ghi theo dữ liệu SePay, không theo thân webhook (chống tráo mã đơn/số tiền)
  }
  await withBillingService(billing.pool, (tx) => query(tx, trusted));
  return { success: true as const };
}
