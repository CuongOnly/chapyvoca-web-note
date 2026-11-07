/**
 * @file 05-source/backend/server/src/modules/public/get-zh-words/service.ts
 * @purpose Chạy `get-zh-words`: đọc từ admin thêm trong một giao dịch công khai
 * @exports run
 * @reuses core/db/with-request, get-zh-words/db
 * @standards ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import type { getZhWordsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { cachedZhWords } from "../../../core/cache/zh-words-cache";
import { query } from "./db";

/** Chạy `get-zh-words`. */
export async function run(_input: RouteInput<typeof getZhWordsContract>, deps: AppDeps) {
  const rows = await cachedZhWords(Date.now(), () => withPublicRequest(deps.pool, (tx) => query(tx)));
  return { words: [...rows].sort((a, b) => (a.zh < b.zh ? -1 : a.zh > b.zh ? 1 : 0)).map((r) => ({ zh: r.zh, pinyin: r.pinyin, meaning: r.meaning, wordType: r.word_type, hanViet: r.han_viet })) };
}
