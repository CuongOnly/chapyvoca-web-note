/**
 * @file 05-source/backend/server/src/modules/admin/import-career-preview/service.ts
 * @purpose Chạy `import-career-preview`: đọc tệp Excel một nghề (chưa ghi gì) → bản đọc được, lỗi theo trang/dòng, số đếm trước/sau và bài thêm/bớt/đổi so với bản hiện hành
 * @exports run, diffLessons
 * @reuses core/excel/read-careers-workbook, core/zh/careers-store
 * @standards SEC-25 (tệp là dữ liệu), UX (xem trước rồi mới ghi)
 * @change openspec/changes/add-career-content
 */
import type { CareerDoc, importCareerPreviewContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { readCareerWorkbook } from "../../../core/excel/read-careers-workbook";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { countsOf, currentCareers } from "../../../core/zh/careers-store";

const BAD_REQUEST = 400;

/** Bài thêm / bớt / đổi (theo mã; "đổi" = tên hoặc nội dung khác) — trả tên bài để quản trị đọc. */
export function diffLessons(before: CareerDoc | null, after: CareerDoc): { added: string[]; removed: string[]; changed: string[] } {
  const old = new Map((before?.pack.lessons ?? []).map((l, i) => [l.id, { l, m: before?.meta.lessons.at(i) }]));
  const next = new Set(after.pack.lessons.map((l) => l.id));
  const added: string[] = [];
  const changed: string[] = [];
  after.pack.lessons.forEach((l, i) => {
    const m = after.meta.lessons.at(i);
    const o = old.get(l.id);
    if (!o) added.push(m?.title ?? l.id);
    else if (JSON.stringify([o.l, o.m]) !== JSON.stringify([l, m])) changed.push(m?.title ?? l.id);
  });
  const removed = [...old.values()].filter((o) => !next.has(o.l.id)).map((o) => o.m?.title ?? o.l.id);
  return { added, removed, changed };
}

/** Chạy `import-career-preview`. */
export async function run(input: RouteInput<typeof importCareerPreviewContract>, deps: AppDeps) {
  const read = await readCareerWorkbook(Buffer.from(input.body.file, "base64"));
  if (!read.ok) throw new HttpError(BAD_REQUEST, "error.file.invalid");
  const { doc, problems } = read.value;
  const none = { added: [], removed: [], changed: [] };
  if (!doc) return { doc: null, problems: [...problems], isNew: false, before: null, after: null, lessons: none };
  const all = await currentCareers(deps.pool, deps.zhPacksDir ?? deps.assistant?.packsDir, true);
  const current = all.find((s) => s.doc.meta.id === doc.meta.id)?.doc ?? null;
  return { doc, problems: [...problems], isNew: current === null, before: current ? countsOf(current) : null, after: countsOf(doc), lessons: diffLessons(current, doc) };
}
