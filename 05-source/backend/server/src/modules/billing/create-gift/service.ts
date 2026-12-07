/**
 * @file 05-source/backend/server/src/modules/billing/create-gift/service.ts
 * @purpose Chạy `create-gift`: tạo một lượt tặng Chapy bó cỏ (học viên → gắn tài khoản, khách → ẩn danh), trả mã CG… + tài khoản nhận + ảnh VietQR thuần (mẫu qronly, không logo/chữ) KHÔNG kèm số tiền (người tặng tự nhập); chưa cấu hình tài khoản nhận → 503
 * @exports run, giftQrUrl
 * @reuses core/db (callFunction, withLearnerRequest, withPublicRequest)
 * @standards ADR-0019, SEC-04
 * @change openspec/changes/add-launch-access
 */
import type { createGiftContract } from "@classplay/schemas";
import { z } from "zod";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { callFunction } from "../../../core/db/call-function";
import { withLearnerRequest, withPublicRequest, type Tx } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";

const UNAVAILABLE = 503;
const QR_BASE = "https://vietqr.app/img";

/** Ảnh VietQR không kèm số tiền (nội dung = SEVQR + mã tặng để VietinBank/SePay đẩy webhook). */
export function giftQrUrl(bank: { readonly account: string; readonly bankCode: string }, code: string): string {
  const q = new URLSearchParams({ acc: bank.account, bank: bank.bankCode, des: `SEVQR ${code}`, template: "qronly" }); // QR thuần (không logo/chữ thương hiệu) — to, rõ, mọi app ngân hàng quét được
  return QR_BASE + "?" + q.toString();
}

const create = (tx: Tx): Promise<string> => callFunction(tx, "select api.create_gift() as v", [], z.string());

/** Chạy `create-gift`. */
export async function run(_input: RouteInput<typeof createGiftContract>, deps: AppDeps, user: AuthUser | null) {
  const bank = deps.bank;
  if (!bank) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const code = user?.role === "learner" ? await withLearnerRequest(deps.pool, user.id, create) : await withPublicRequest(deps.pool, create);
  return { code, bank: { account: bank.account, bankCode: bank.bankCode, accountName: bank.accountName }, qrUrl: giftQrUrl(bank, code) };
}
