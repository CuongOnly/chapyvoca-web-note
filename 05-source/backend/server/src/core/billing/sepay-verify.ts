/**
 * @file 05-source/backend/server/src/core/billing/sepay-verify.ts
 * @purpose Lớp bảo mật thứ hai của webhook (ADR-0019): chỉ lấy `id` từ webhook, hỏi API SePay `GET /userapi/transactions/details/{id}` (Bearer token) và DỰNG giao dịch để ghi từ phản hồi của SePay (chiều, số tiền, nội dung, mã đơn) — webhook giả/tráo mã không có tác dụng; đúng một chiều có tiền > 0, tiền chuỗi "89000.00" → số nguyên chính xác; chưa thấy (404) / lỗi / hết giờ → "unavailable" (webhook 503, SePay gửi lại)
 * @exports verifySepay, parseVnd, SepayFetch, VerifyResult
 * @reuses @classplay/schemas (SepayTransaction)
 * @standards SEC-10 (token chỉ ở header, không log), SEC-24 (dữ liệu tin cậy lấy từ nguồn), ADR-0019 §3
 * @change openspec/changes/harden-billing
 */
import { sepayTransactionSchema, type SepayTransaction } from "@classplay/schemas";
import { z } from "zod";

/** fetch tiêm được (test thay bằng bản giả). */
export type SepayFetch = (url: string, init: RequestInit) => Promise<Response>;
/** Kết quả đối chiếu: ok kèm giao dịch dựng từ SePay. */
export type VerifyResult = { readonly status: "ok"; readonly tx: SepayTransaction } | { readonly status: "mismatch" } | { readonly status: "unavailable" };

const BASE = "https://my.sepay.vn/userapi/transactions/details/";
const TIMEOUT_MS = 10_000;
const MAX_DIGITS = 12;
const CUT = { gateway: 60, date: 40, account: 40, content: 500, ref: 60 } as const; // khớp giới hạn của hợp đồng
const DIGITS = /^\d+$/u;
const money = z.union([z.string(), z.number()]);
const text = z.string().nullish().transform((v) => v ?? "");

const detailSchema = z.object({
  transaction: z.object({
    id: z.union([z.string(), z.number()]), bank_brand_name: text, transaction_date: text, account_number: text,
    amount_in: money, amount_out: money, transaction_content: text, reference_number: text, code: z.string().nullish(),
  }),
});
type Detail = z.output<typeof detailSchema>["transaction"];

/** Chuỗi tiền SePay ("89000.00") → số nguyên VND; phần lẻ khác 0 hoặc sai dạng → null. */
export function parseVnd(v: string | number): number | null {
  const [whole = "", frac = "", ...rest] = String(v).split(".");
  const fracOk = frac === "" ? !String(v).endsWith(".") : DIGITS.test(frac) && Number(frac) === 0;
  if (rest.length > 0 || !DIGITS.test(whole) || whole.length > MAX_DIGITS || !fracOk) return null;
  return Number(whole);
}

/** Giao dịch để ghi, dựng từ phản hồi SePay (null = không hợp lệ: không đúng một chiều có tiền). */
function fromDetail(webhook: SepayTransaction, d: Detail): SepayTransaction | null {
  const amountIn = parseVnd(d.amount_in);
  const amountOut = parseVnd(d.amount_out);
  if (String(d.id) !== String(webhook.id) || amountIn === null || amountOut === null || (amountIn > 0) === (amountOut > 0)) return null;
  const built = sepayTransactionSchema.safeParse({
    id: webhook.id, gateway: d.bank_brand_name.slice(0, CUT.gateway), transactionDate: d.transaction_date.slice(0, CUT.date), accountNumber: d.account_number.slice(0, CUT.account),
    code: d.code ?? null, content: d.transaction_content.slice(0, CUT.content), transferType: amountIn > 0 ? "in" : "out", transferAmount: amountIn > 0 ? amountIn : amountOut,
    referenceCode: d.reference_number.slice(0, CUT.ref), description: webhook.description, // mô tả chỉ để hiển thị, không dùng để khớp
  });
  return built.success ? built.data : null; // kiểm lại theo hợp đồng (trần số tiền…)
}

/** Đối chiếu một giao dịch webhook với API SePay và trả giao dịch tin cậy. */
export async function verifySepay(webhook: SepayTransaction, token: string, fetcher: SepayFetch = fetch): Promise<VerifyResult> {
  try {
    const res = await fetcher(BASE + String(webhook.id), { headers: { authorization: "Bearer " + token, "content-type": "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return { status: "unavailable" }; // 404 có thể là SePay chưa kịp ghi → để SePay gửi lại
    const body = detailSchema.safeParse(await res.json());
    const tx = body.success ? fromDetail(webhook, body.data.transaction) : null;
    return tx ? { status: "ok", tx } : { status: "mismatch" };
  } catch {
    return { status: "unavailable" };
  }
}
