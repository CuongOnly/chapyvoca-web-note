/**
 * @file 05-source/shared/schemas/src/api/public/get-zh-pack.contract.ts
 * @purpose Hợp đồng tải gói tiếng Trung của cấp bị khoá (HSK 3+): ai cũng gọi được — tài khoản đã mở khoá (gói còn hạn / miễn phí / quản trị) nhận đủ gói, còn lại nhận bản xem trước 5 bài/chủ đề đầu; phản hồi được trình duyệt kiểm lại bằng schema gói đầy đủ
 * @exports getZhPackContract
 * @reuses api/contract
 * @standards SEC-04 (máy chủ quyết định quyền), CC-05, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/learn/packs/:file — tệp gói theo cấp (tên an toàn, không đường dẫn). */
export const getZhPackContract = defineContract({
  action: "get-zh-pack", method: "GET", path: "/api/learn/packs/:file", auth: "public", status: 200,
  params: z.object({ file: z.string().regex(/^[a-z0-9_-]{1,80}\.json$/u) }).strict(), query: none, body: none,
  response: z.looseObject({ v: z.literal(1), kind: z.string().max(40), preview: z.boolean() }),
});
