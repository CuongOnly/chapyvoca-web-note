/**
 * @file 05-source/frontend/app-classroom/src/app/sale-open.ts
 * @purpose Gói học đang được bán chưa (add-launch-access): cài đặt quản trị "billing.saleMode" + "billing.saleOpensAt" qua luật isSaleOpen dùng chung với máy chủ. Chưa bán → ẩn mọi lối "Mua gói", mọi người học HSK 3+ thoải mái, hiện nút tặng Chapy bó cỏ
 * @exports useSaleOpen
 * @reuses @classplay/domain (isSaleOpen), app/site-settings-context
 * @standards SEC-04 (máy chủ kiểm lại — đây chỉ là hiển thị), rule 13
 * @change openspec/changes/add-launch-access
 */
import { isSaleOpen } from "@classplay/domain";
import { useSiteSettings } from "./site-settings-context";

/** Gói đang được bán chưa (vẽ lại khi cài đặt đổi). */
export function useSaleOpen(): boolean {
  return isSaleOpen(useSiteSettings(), new Date());
}
