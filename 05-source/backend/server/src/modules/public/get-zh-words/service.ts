/**
 * @file 05-source/backend/server/src/modules/public/get-zh-words/service.ts
 * @purpose Chạy `get-zh-words`: đọc từ admin thêm trong một giao dịch công khai; đệm SẴN phản hồi đã sắp xếp (cùng một đối tượng trong 60 s → ETag tính một lần, không sắp xếp lại mỗi yêu cầu)
 * @exports run
 * @reuses core/db/with-request, core/cache/zh-words-cache, get-zh-words/db
 * @standards ADR-0006, PERFORMANCE §3
 * @change openspec/changes/fix-gates-word-sync
 */
import type { getZhWordsContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { withPublicRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { cachedZhWords } from "../../../core/cache/zh-words-cache";
import { query } from "./db";

type Row = Awaited<ReturnType<typeof query>>[number];

/** Dòng DB → phản hồi (sắp theo mã chữ, ổn định giữa các lần đọc). */
function toResponse(rows: readonly Row[]) {
  const sorted = [...rows].sort((a, b) => (a.zh < b.zh ? -1 : a.zh > b.zh ? 1 : 0));
  return { words: sorted.map((r) => ({ zh: r.zh, pinyin: r.pinyin, meaning: r.meaning, wordType: r.word_type, hanViet: r.han_viet })) };
}

/** Chạy `get-zh-words`. */
export async function run(_input: RouteInput<typeof getZhWordsContract>, deps: AppDeps) {
  return cachedZhWords(Date.now(), async () => toResponse(await withPublicRequest(deps.pool, (tx) => query(tx))));
}
