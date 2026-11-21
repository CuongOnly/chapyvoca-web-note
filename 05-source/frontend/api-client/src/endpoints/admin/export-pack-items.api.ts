/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/export-pack-items.api.ts
 * @purpose Tải tệp .xlsx dữ liệu hiện hành của 1 gói HSK/Ngữ pháp
 * @exports exportPackItems
 * @reuses @classplay/schemas (exportPackItemsContract), http/request, http/result
 * @standards ADR-0006, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { exportPackItemsContract } from "@classplay/schemas";
import { buildUrl } from "../../http/request";
import { err, ok, type ApiResult } from "../../http/result";

const NAME = /filename="([a-z0-9_-]+\.xlsx)"/;

/** POST /api/admin/zh-packs/export. */
export async function exportPackItems(packKey: string): Promise<ApiResult<{ readonly blob: Blob; readonly filename: string }>> {
  try {
    const res = await fetch(buildUrl(exportPackItemsContract.path, {}), { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify({ packKey }) });
    if (!res.ok) return err({ status: res.status, errorKey: "error.internal" });
    const filename = NAME.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? `${packKey.replaceAll(":", "-")}.xlsx`;
    return ok({ blob: await res.blob(), filename });
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
