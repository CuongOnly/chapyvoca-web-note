/**
 * @file 05-source/backend/server/src/modules/learner/get-support-thread/service.ts
 * @purpose Một cuộc của học viên + tin nhắn; mở = đánh dấu đã đọc; không thấy → 404
 * @exports run
 * @reuses core/db/with-request, core/assistant/support-rows, core/http/http-error, ./db
 * @standards SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { getSupportThreadContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { readMessages, readThread } from "../../../core/assistant/support-rows";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { markRead } from "./db";

const NOT_FOUND = 404;

/** Mở cuộc. */
export async function run(input: RouteInput<typeof getSupportThreadContract>, deps: AppDeps, user: AuthUser) {
  return withLearnerRequest(deps.pool, user.id, async (tx) => {
    const thread = await readThread(tx, "user", input.params.id);
    if (!thread) throw new HttpError(NOT_FOUND, "error.notFound");
    await markRead(tx, input.params.id);
    return { thread: { ...thread, unread: false }, messages: await readMessages(tx, input.params.id) };
  });
}
