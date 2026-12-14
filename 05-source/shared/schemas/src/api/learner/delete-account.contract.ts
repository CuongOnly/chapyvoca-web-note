/**
 * @file 05-source/shared/schemas/src/api/learner/delete-account.contract.ts
 * @purpose Hợp đồng `delete-account`: học viên tự xoá vĩnh viễn tài khoản và toàn bộ dữ liệu cá nhân ngay lập tức (0 giây chờ — Luật BVDLCN 91/2025/QH15)
 * @exports deleteAccountContract
 * @reuses api/contract
 * @standards SEC-04, SEC-07 (.strict())
 * @change openspec/changes/add-learner-privacy-rights
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/learner/account/delete. */
export const deleteAccountContract = defineContract({
  action: "delete-account", method: "POST", path: "/api/learner/account/delete", auth: "learner", status: 200,
  params: none, query: none, body: none,
  response: z.object({ deleted: z.literal(true) }).strict(),
});
