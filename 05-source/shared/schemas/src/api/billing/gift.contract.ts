/**
 * @file 05-source/shared/schemas/src/api/billing/gift.contract.ts
 * @purpose Hợp đồng "Tặng Chapy bó cỏ tươi" (add-launch-access): `create-gift` — ai cũng tạo được một lượt tặng (mã CG…, VietQR KHÔNG kèm số tiền, người tặng tự chọn); `get-gift` — trạng thái theo mã (chờ / đã nhận + số tiền) để trang tự chuyển sang lời cảm ơn khi tiền về
 * @exports createGiftContract, getGiftContract, Gift, GIFT_CODE
 * @reuses api/contract
 * @standards SEC-01, SEC-21 (giới hạn tần suất), ADR-0019
 * @change openspec/changes/add-launch-access
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** Mã một lượt tặng. */
export const GIFT_CODE = /^CG[0-9A-HJKMNP-TV-Z]{8}$/;

const giftSchema = z.object({
  code: z.string().regex(GIFT_CODE),
  bank: z.object({ account: z.string().max(40), bankCode: z.string().max(30), accountName: z.string().max(80) }).strict(),
  qrUrl: z.url().max(600),
}).strict();
/** Một lượt tặng vừa tạo. */
export type Gift = z.output<typeof giftSchema>;

/** POST /api/public/gifts. */
export const createGiftContract = defineContract({
  action: "create-gift", method: "POST", path: "/api/public/gifts", auth: "public", status: 200, rate: "board", // 30/phút/IP: mỗi trình duyệt dùng lại mã còn chờ nên ít khi gọi; nhóm "reset" (5/phút) làm mất QR
  params: none, query: none, body: none,
  response: giftSchema,
});

/** GET /api/public/gifts/:code. */
export const getGiftContract = defineContract({
  action: "get-gift", method: "GET", path: "/api/public/gifts/:code", auth: "public", status: 200,
  params: z.object({ code: z.string().regex(GIFT_CODE) }).strict(), query: none, body: none,
  response: z.object({ status: z.enum(["pending", "paid"]), amountVnd: z.number().int().min(0).nullable() }).strict(),
});
