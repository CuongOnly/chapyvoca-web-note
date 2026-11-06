/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/export-messages.api.ts
 * @purpose Tải tệp .xlsx của `export-messages` (phản hồi nhị phân, không phải JSON) → Blob + tên tệp từ Content-Disposition
 * @exports exportMessages
 * @reuses http/request (buildUrl), http/result, @classplay/schemas (exportMessagesContract)
 * @standards CC-12, SEC-01 (cookie httpOnly)
 * @change openspec/changes/add-translation-manager
 */
import { exportMessagesContract } from "@classplay/schemas";
import { buildUrl, type RequestInput } from "../../http/request";
import { err, ok, type ApiResult } from "../../http/result";

const NAME = /filename="([a-z0-9-]+\.xlsx)"/;

/** Tải tệp xuất. */
export async function exportMessages(input: RequestInput = {}): Promise<ApiResult<{ readonly blob: Blob; readonly filename: string }>> {
  try {
    const res = await fetch(buildUrl(exportMessagesContract.path, input), { credentials: "include" });
    if (!res.ok) return err({ status: res.status, errorKey: "error.internal" });
    const filename = NAME.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "chapyvoca.xlsx";
    return ok({ blob: await res.blob(), filename });
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
