/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/export-words.api.ts
 * @purpose Gọi hành động `export-words` (POST các dòng → tệp .xlsx): trả Blob + tên tệp từ Content-Disposition (chỉ nhận tên an toàn)
 * @exports exportWords
 * @reuses http/request (buildUrl), http/result, @classplay/schemas (exportWordsContract, WordRow)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-dictionary-excel
 */
import { exportWordsContract, type WordRow } from "@classplay/schemas";
import { buildUrl } from "../../http/request";
import { err, ok, type ApiResult } from "../../http/result";

const NAME = /filename="([a-z0-9-]+\.xlsx)"/;

/** Tải tệp xuất cho các dòng đã chọn. */
export async function exportWords(body: { readonly scope: "saved" | "gaps"; readonly rows: readonly WordRow[] }): Promise<ApiResult<{ readonly blob: Blob; readonly filename: string }>> {
  try {
    const res = await fetch(buildUrl(exportWordsContract.path, {}), { method: "POST", credentials: "include", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) return err({ status: res.status, errorKey: "error.internal" });
    const filename = NAME.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "chapyvoca-words.xlsx";
    return ok({ blob: await res.blob(), filename });
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
