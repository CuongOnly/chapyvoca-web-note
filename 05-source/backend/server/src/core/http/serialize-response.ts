/**
 * @file 05-source/backend/server/src/core/http/serialize-response.ts
 * @purpose Kiểm thân phản hồi bằng schema .strict() của hợp đồng — trường lạ (vd. S1) làm phản hồi thất bại 500 thay vì lọt ra trình duyệt
 * @exports serializeResponse
 * @reuses shared/schemas (ApiContract)
 * @standards SEC-01, SEC-02
 * @change openspec/changes/server-core
 */
import type { ApiContract } from "@classplay/schemas";

/** Phản hồi đã kiểm (ném khi sai hình dạng → bộ xử lý lỗi trả error.internal). */
export function serializeResponse(contract: ApiContract, data: unknown): unknown {
  return contract.response.parse(data);
}
