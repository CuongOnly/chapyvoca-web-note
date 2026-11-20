// @purpose Kiểm thử luồng ĐANG BÁN gói trên bản build thật: giả lập cài đặt công khai billing.saleMode = "open" (add-launch-access — mặc định app chưa bán gói, mọi người học miễn phí)
// @standards CC-13 (dữ liệu giả)
import type { Page } from "@playwright/test";

/** Trang này coi như quản trị đã bật "Mở bán ngay". */
export async function openSales(page: Page): Promise<void> {
  await page.route("**/api/public/version", (r) => r.fulfill({ json: { settings: 7, i18n: 0 } }));
  await page.route("**/api/public/settings", (r) => r.fulfill({ json: { values: { "billing.saleMode": "open" } } }));
}
