/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack/service.ts
 * @purpose Phục vụ gói tiếng Trung của cấp bị khoá: chỉ tệp theo cấp HSK 3+ (cấp mở nằm trên hosting tĩnh → 404 ở đây); tài khoản mở khoá (gói còn hạn / miễn phí) hoặc quản trị nhận đủ, còn lại nhận bản xem trước (5 bài/chủ đề đầu) kèm preview=true
 * @exports run
 * @reuses @classplay/domain (isLockedFile, previewRows, previewIdsOf, vocabIndexOf), core/zh/pack-files, core/db/with-request, ./db
 * @standards SEC-04 (máy chủ quyết định quyền), ADR-0019
 * @change openspec/changes/add-paywall, openspec/changes/add-kept-levels
 */
import { isLockedFile, packLevelOf, previewIdsOf, previewRows, vocabIndexOf } from "@classplay/domain";
import type { getZhPackContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { saleOpenNow } from "../../../core/billing/sale-state";
import { withLearnerRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { readPackFile } from "../../../core/zh/pack-files";
import { query } from "./db";

const NOT_FOUND = 404;
const UNAVAILABLE = 503;

/** Người này được xem đủ gói của tệp không (cấp đã giữ vĩnh viễn cũng tính). */
async function unlocked(deps: AppDeps, user: AuthUser | null, file: string): Promise<boolean> {
  if (user?.role === "platform_admin") return true;
  if (user?.role !== "learner") return false; // khách chỉ xem trước — muốn học thì đăng nhập (add-launch-access)
  if (!(await saleOpenNow(deps.pool))) return true; // chưa bán gói → học viên đã đăng nhập học đủ HSK 3+
  return withLearnerRequest(deps.pool, user.id, (tx) => query(tx, packLevelOf(file)));
}

/** Id các từ được xem trước (cho tệp chi tiết / ví dụ từ vựng). */
async function previewIds(dir: string, file: string): Promise<ReadonlySet<unknown>> {
  const index = vocabIndexOf(file);
  const pack = index ? await readPackFile(dir, index) : null;
  return pack ? previewIdsOf(pack.rows) : new Set();
}

/** Chạy `get-zh-pack`. */
export async function run(input: RouteInput<typeof getZhPackContract>, deps: AppDeps, user: AuthUser | null) {
  const file = input.params.file;
  if (!isLockedFile(file)) throw new HttpError(NOT_FOUND, "error.notFound");
  const dir = deps.zhPacksDir ?? deps.assistant?.packsDir;
  if (!dir) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const pack = await readPackFile(dir, file);
  if (!pack) throw new HttpError(NOT_FOUND, "error.notFound");
  if (await unlocked(deps, user, file)) return { ...pack, preview: false };
  return { ...pack, rows: previewRows(pack.kind, pack.rows, pack.part ?? 0, await previewIds(dir, file)), preview: true };
}
