/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/get-gift.api.ts
 * @purpose Gọi `get-gift` (GET /api/public/gifts/:code) — tặng Chapy bó cỏ
 * @exports getGift
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { getGiftContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/public/gifts/:code. */
export function getGift(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getGiftContract, input, options);
}
