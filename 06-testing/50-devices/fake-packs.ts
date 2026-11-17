// @purpose Test helper: giả lập /api/learn/packs/:file (gói HSK 3+ chỉ máy chủ phục vụ — add-paywall) bằng tệp gói thật trong public/packs/zh, cùng luật cắt bản xem trước với máy chủ thật (@classplay/domain pack-gate); `unlocked` = đủ gói.
// @exports servePacks, readPack, PackRows
// @standards CC-13, ADR-0019
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Page } from "@playwright/test";
import { isLockedFile, previewIdsOf, previewRows, vocabIndexOf } from "../../05-source/shared/domain/src/zh/pack-gate";

const SRC = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/public/packs/zh");

/** Gói đã đọc (hình dạng tối thiểu). */
export interface PackRows { readonly kind: string; readonly part: number; readonly rows: readonly (readonly unknown[])[]; readonly raw: Readonly<Record<string, unknown>> }

/** Đọc tệp gói thật (kiểm hình dạng tối thiểu, không ép kiểu). */
export function readPack(file: string): PackRows {
  const data: unknown = JSON.parse(readFileSync(join(SRC, file), "utf8"));
  if (typeof data !== "object" || data === null || !("kind" in data) || typeof data.kind !== "string" || !("rows" in data) || !Array.isArray(data.rows)) throw new Error("bad pack " + file);
  const part = "part" in data && typeof data.part === "number" ? data.part : 0;
  return { kind: data.kind, part, rows: data.rows.filter((r): r is unknown[] => Array.isArray(r)), raw: Object.fromEntries(Object.entries(data)) };
}

/** Phục vụ gói khoá cho trang: đủ gói khi `unlocked`, bản xem trước khi không. */
export async function servePacks(page: Page, unlocked: boolean): Promise<void> {
  await page.route("**/api/learn/packs/*", (r) => {
    const file = decodeURIComponent(new URL(r.request().url()).pathname.split("/").at(-1) ?? "");
    if (!isLockedFile(file)) return r.fulfill({ status: 404, json: { errorKey: "error.notFound", correlationId: "c" } });
    const pack = readPack(file);
    if (unlocked) return r.fulfill({ json: { ...pack.raw, preview: false } });
    const index = vocabIndexOf(file);
    const ids = index ? previewIdsOf(readPack(index).rows) : new Set<unknown>();
    return r.fulfill({ json: { ...pack.raw, rows: previewRows(pack.kind, pack.rows, pack.part, ids), preview: true } });
  });
}
