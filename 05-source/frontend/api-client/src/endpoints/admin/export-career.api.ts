/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/export-career.api.ts
 * @purpose Tải tệp Excel của một nghề (id null = tệp mẫu nghề mới) — phản hồi là tệp, không phải JSON
 * @exports exportCareer
 * @reuses http/request (buildUrl), http/result
 * @standards ADR-0006, SEC-25
 * @change openspec/changes/add-career-content
 */
import { exportCareerContract } from "@classplay/schemas";
import { buildUrl } from "../../http/request";
import { err, ok, type ApiResult } from "../../http/result";

const NAME = /filename="([a-z0-9-]+\.xlsx)"/;

/** POST /api/admin/careers/export. */
export async function exportCareer(id: string | null): Promise<ApiResult<{ readonly blob: Blob; readonly filename: string }>> {
  try {
    const res = await fetch(buildUrl(exportCareerContract.path, {}), { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    if (!res.ok) return err({ status: res.status, errorKey: "error.internal" });
    const filename = NAME.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "chapyvoca-nghe.xlsx";
    return ok({ blob: await res.blob(), filename });
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
