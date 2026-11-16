/**
 * @file 05-source/backend/server/src/modules/billing/sepay-webhook/service.ts
 * @purpose Chạy `sepay-webhook`: (khoá đã kiểm ở core/billing/webhook-key) ghi giao dịch trong giao dịch của dịch vụ thanh toán (không log nội dung/tên người chuyển); trả {success: true} khi đã ghi hoặc đã có
 * @exports run
 * @reuses core/db/with-request (withBillingService), sepay-webhook/db
 * @standards ADR-0019 §3–4, SEC-10 (log không dữ liệu cá nhân)
 * @change openspec/changes/add-paywall
 */
import type { sepayWebhookContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withBillingService } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Chạy `sepay-webhook`. */
export async function run(input: RouteInput<typeof sepayWebhookContract>, deps: AppDeps) {
  await withBillingService(deps.pool, (tx) => query(tx, input.body));
  return { success: true as const };
}
