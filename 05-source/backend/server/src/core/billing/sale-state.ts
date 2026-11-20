/**
 * @file 05-source/backend/server/src/core/billing/sale-state.ts
 * @purpose Máy chủ biết gói đang được bán chưa (add-launch-access): đọc cài đặt công khai (report.site_settings) → luật isSaleOpen dùng chung với app; đệm 30 s, xoá đệm khi quản trị đổi/đặt lại cài đặt. Chưa bán → mọi người được đủ gói HSK 3+, không tạo đơn mua.
 * @exports siteSettingsNow, saleOpenNow, invalidateSaleState
 * @reuses @classplay/domain (isSaleOpen), @classplay/schemas (resolveSettings), core/db (readView, withPublicRequest)
 * @standards SEC-04 (máy chủ quyết định quyền), PERFORMANCE §3 (đệm)
 * @change openspec/changes/add-launch-access
 */
import { isSaleOpen } from "@classplay/domain";
import { resolveSettings, type SiteSettings } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../db/read-view";
import type { PoolLike } from "../db/pool";
import { withPublicRequest } from "../db/with-request";

const TTL_MS = 30_000;
const row = z.object({ key: z.string(), value: z.unknown() });
let cached: { readonly at: number; readonly value: SiteSettings } | null = null;

/** Cài đặt công khai đã áp dụng (đệm 30 s). */
export async function siteSettingsNow(pool: PoolLike, now = Date.now()): Promise<SiteSettings> {
  if (cached && now - cached.at < TTL_MS) return cached.value;
  const rows = await withPublicRequest(pool, (tx) => readView(tx, "select key, value from report.site_settings limit 500", [], row));
  const value = resolveSettings(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  cached = { at: now, value };
  return value;
}

/** Gói đang được bán chưa. */
export async function saleOpenNow(pool: PoolLike, now = new Date()): Promise<boolean> {
  return isSaleOpen(await siteSettingsNow(pool, now.getTime()), now);
}

/** Xoá đệm (sau khi quản trị đổi cài đặt). */
export function invalidateSaleState(): void {
  cached = null;
}
