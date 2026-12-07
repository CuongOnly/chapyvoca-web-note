/**
 * @file 05-source/backend/server/src/core/billing/sepay-sync.ts
 * @purpose Đối soát chủ động với API SePay (`GET /userapi/transactions/list?limit=20`): khi học viên đang chờ xác nhận đơn/tặng cỏ mà webhook chậm hoặc lỡ, tự lấy giao dịch tiền vào gần nhất có mã CV…/CG… và ghi qua api.record_bank_transaction (idempotent, vai trò classplay_billing); gộp yêu cầu song song và giãn cách tối thiểu 5 giây mỗi lần gọi để không quá tải SePay
 * @exports syncSepayRecent
 * @reuses @classplay/schemas (sepayTransactionSchema), core/billing/sepay-verify (parseVnd), core/db (callFunction, withBillingService)
 * @standards ADR-0019 §3–4, SEC-04 (vai trò classplay_billing), SEC-10 (token chỉ ở header, không log), CC-12
 * @change openspec/changes/add-sepay-api-sync
 */
import { sepayTransactionSchema, type SepayTransaction } from "@classplay/schemas";
import { z } from "zod";
import type { BillingDeps } from "../app/app-deps";
import { callFunction } from "../db/call-function";
import type { PoolLike } from "../db/pool";
import { withBillingService } from "../db/with-request";
import { parseVnd } from "./sepay-verify";

const LIST_URL = "https://my.sepay.vn/userapi/transactions/list?limit=20";
const TIMEOUT_MS = 8_000;
const SYNC_MIN_GAP_MS = 5_000;
const CUT = { gateway: 60, date: 40, account: 40, content: 500, ref: 60 } as const;
const ORDER_OR_GIFT = /C[VG][0-9A-HJKMNP-TV-Z]{8}/iu;
const DIGITS = /^\d+$/u;
const money = z.union([z.string(), z.number()]);
const text = z.string().nullish().transform((v) => v ?? "");

const listSchema = z.object({
  transactions: z.array(z.object({
    id: z.union([z.string(), z.number()]), bank_brand_name: text, transaction_date: text, account_number: text,
    amount_in: money, amount_out: money, transaction_content: text, reference_number: text, code: z.string().nullish(),
  })),
});
type RawTx = z.output<typeof listSchema>["transactions"][number];

interface SyncSlot { at: number; inflight: Promise<void> | null }
const slots = new WeakMap<PoolLike, SyncSlot>();

/** Chuyển id SePay sang số nguyên dương an toàn (sai dạng → null). */
function parseId(v: string | number): number | null {
  const s = String(v).trim();
  if (!DIGITS.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Giao dịch có chứa mã đơn CV… hoặc mã tặng CG… hay không. */
const hasMatchCode = (d: RawTx): boolean => ORDER_OR_GIFT.test(d.code ?? "") || ORDER_OR_GIFT.test(d.transaction_content);

/** Số tiền vào dương hợp lệ (tiền ra phải = 0; sai → null). */
function incomingAmount(d: RawTx): number | null {
  const amountIn = parseVnd(d.amount_in);
  const amountOut = parseVnd(d.amount_out);
  return amountIn !== null && amountOut === 0 && amountIn > 0 ? amountIn : null;
}

/** Lọc giao dịch tiền vào có chứa mã đơn CV… hoặc mã tặng CG… và dựng bản ghi theo hợp đồng. */
function toMatchingTx(d: RawTx): SepayTransaction | null {
  const id = parseId(d.id);
  const amount = incomingAmount(d);
  if (id === null || amount === null || !hasMatchCode(d)) return null;
  const built = sepayTransactionSchema.safeParse({
    id, gateway: d.bank_brand_name.slice(0, CUT.gateway), transactionDate: d.transaction_date.slice(0, CUT.date), accountNumber: d.account_number.slice(0, CUT.account),
    code: d.code ?? null, content: d.transaction_content.slice(0, CUT.content), transferType: "in", transferAmount: amount, referenceCode: d.reference_number.slice(0, CUT.ref), description: "",
  });
  return built.success ? built.data : null;
}

/** Gọi API SePay lấy tối đa 20 giao dịch gần nhất và ghi các giao dịch khớp mã vào CSDL. */
async function pullOnce(billing: BillingDeps, token: string): Promise<void> {
  const fetcher = billing.fetcher ?? fetch;
  const res = await fetcher(LIST_URL, { headers: { authorization: "Bearer " + token, "content-type": "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) return;
  const parsed = listSchema.safeParse(await res.json());
  if (!parsed.success) return;
  const txs = parsed.data.transactions.map(toMatchingTx).filter((t): t is SepayTransaction => t !== null);
  for (const t of txs) {
    await withBillingService(billing.pool, (tx) => callFunction(tx, "select api.record_bank_transaction($1, $2::jsonb) as v", ["sepay", JSON.stringify(t)], z.string()));
  }
}

/** Chủ động đối soát giao dịch SePay gần nhất (gộp gọi song song, tối đa 1 lần / 5 giây, không bao giờ ném lỗi làm hỏng route đọc đơn). */
export async function syncSepayRecent(billing: BillingDeps | null | undefined, nowMs: number = Date.now()): Promise<void> {
  const token = billing?.apiToken;
  if (!billing || !token) return;
  let slot = slots.get(billing.pool);
  if (!slot) { slot = { at: 0, inflight: null }; slots.set(billing.pool, slot); }
  if (slot.inflight) { await slot.inflight; return; }
  if (nowMs - slot.at < SYNC_MIN_GAP_MS) return;
  slot.at = nowMs;
  const run = pullOnce(billing, token).catch(() => undefined).finally(() => { slot.inflight = null; });
  slot.inflight = run;
  await run;
}
