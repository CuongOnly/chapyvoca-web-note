/**
 * @file 05-source/backend/server/src/modules/billing/create-billing-order/service.ts
 * @purpose Chạy `create-billing-order`: chưa cấu hình tài khoản nhận tiền → 503; tạo/dùng lại đơn trong giao dịch học viên; dựng ảnh VietQR (số tài khoản, ngân hàng, số tiền, nội dung = mã đơn) — tham số qua URLSearchParams, không ghép chuỗi tay
 * @exports run, qrUrl
 * @reuses core/db/with-request, create-billing-order/db
 * @standards ADR-0019 §2, §8, SEC-04
 * @change openspec/changes/add-paywall
 */
import type { createBillingOrderContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { saleOpenNow } from "../../../core/billing/sale-state";
import { withLearnerRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const UNAVAILABLE = 503;
const FORBIDDEN = 403;
const QR_BASE = "https://vietqr.app/img";

/** Ảnh VietQR cho một lần chuyển khoản (tiền tố SEVQR bắt buộc cho VietinBank trên SePay). */
export function qrUrl(bank: { readonly account: string; readonly bankCode: string }, amount: number, code: string): string {
  const q = new URLSearchParams({ acc: bank.account, bank: bank.bankCode, amount: String(amount), des: `SEVQR ${code}`, template: "compact" });
  return QR_BASE + "?" + q.toString();
}

/** Chạy `create-billing-order`. */
export async function run(input: RouteInput<typeof createBillingOrderContract>, deps: AppDeps, user: AuthUser) {
  const bank = deps.bank;
  if (!bank) throw new HttpError(UNAVAILABLE, "error.unavailable");
  if (!(await saleOpenNow(deps.pool))) throw new HttpError(FORBIDDEN, "error.forbidden"); // chưa mở bán (add-launch-access): không tạo đơn, dù gọi thẳng API
  const o = await withLearnerRequest(deps.pool, user.id, (tx) => query(tx, input.body.plan));
  return { ...o, bank: { account: bank.account, bankCode: bank.bankCode, accountName: bank.accountName }, qrUrl: qrUrl(bank, o.amountVnd, o.code) };
}
