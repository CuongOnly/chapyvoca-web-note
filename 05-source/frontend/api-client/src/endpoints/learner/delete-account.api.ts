/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/delete-account.api.ts
 * @purpose Gọi DELETE /api/learner/account qua request() chung
 * @exports deleteAccount
 * @reuses http/request, schemas (deleteAccountContract)
 * @standards CC-05
 * @change openspec/changes/add-learner-privacy-rights
 */
import { deleteAccountContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** DELETE /api/learner/account. */
export function deleteAccount(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(deleteAccountContract, input, options);
}
