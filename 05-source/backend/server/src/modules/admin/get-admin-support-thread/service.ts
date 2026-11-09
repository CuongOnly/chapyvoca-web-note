/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-support-thread/service.ts
 * @purpose Quản trị mở một cuộc + tin nhắn (đánh dấu đã đọc phía quản trị); không thấy → 404
 * @exports run
 * @reuses core/db/with-request, core/assistant/support-rows, core/http/http-error, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getAdminSupportThreadContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { readMessages, readThread } from "../../../core/assistant/support-rows";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { markRead } from "./db";

const NOT_FOUND = 404;

/** Mở cuộc (quản trị). */
export async function run(input: RouteInput<typeof getAdminSupportThreadContract>, deps: AppDeps, user: AuthUser) {
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    const thread = await readThread(tx, "admin", input.params.id);
    if (!thread) throw new HttpError(NOT_FOUND, "error.notFound");
    await markRead(tx, input.params.id);
    return { thread: { ...thread, unread: false }, messages: await readMessages(tx, input.params.id) };
  });
}
