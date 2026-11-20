/**
 * @file 05-source/frontend/api-client/src/endpoints/billing/create-gift.api.ts
 * @purpose Gọi `create-gift` (POST /api/public/gifts) — tặng Chapy bó cỏ
 * @exports createGift
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { createGiftContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/public/gifts. */
export function createGift(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(createGiftContract, input, options);
}
