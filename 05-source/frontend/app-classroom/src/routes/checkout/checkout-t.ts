/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/checkout-t.ts
 * @purpose Bộ chữ riêng của trang Mua gói (khoá "checkout.*", vi/en đi cùng chunk zone-checkout — không vào JS của shell); khoá khác rơi về `t` của shell
 * @exports useCheckoutT
 * @reuses shared/zone-t (useZoneT)
 * @standards rule 7, ADR-0013 §3, PERFORMANCE §3
 * @change openspec/changes/add-paywall
 */
import type { Localizer } from "@classplay/contracts";
import { useZoneT } from "../shared/zone-t";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

/** `t` của trang Mua gói. */
export function useCheckoutT(): Localizer["t"] {
  return useZoneT(CATALOG);
}
