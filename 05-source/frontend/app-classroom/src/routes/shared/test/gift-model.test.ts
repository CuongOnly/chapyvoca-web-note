/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/test/gift-model.test.ts
 * @purpose Lượt tặng lưu trong trình duyệt là DATA (add-launch-access): chỉ nhận đúng hình dạng (mã CG…, QR https, đủ thông tin tài khoản); hỏng / lạ / bị sửa tay → bỏ qua (tạo lượt mới)
 * @exports -
 * @reuses checkout/gift-model (readStored)
 * @standards SEC-24, CC-13
 * @change openspec/changes/add-launch-access
 */
import { describe, expect, it } from "vitest";
import { readStored } from "../../checkout/gift-model";

const OK = { code: "CG7Q2M9KXA", qrUrl: "https://vietqr.app/img?acc=1", bank: { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" } };

describe("stored gift", () => {
  it("accepts a well-formed pending gift", () => {
    expect(readStored(JSON.stringify(OK))).toEqual(OK);
  });
  it("ignores broken, foreign or tampered data", () => {
    expect(readStored(null)).toBeNull();
    expect(readStored("{not json")).toBeNull();
    expect(readStored(JSON.stringify({ ...OK, code: "CV12345678" }))).toBeNull();
    expect(readStored(JSON.stringify({ ...OK, qrUrl: "javascript:alert(1)" }))).toBeNull();
    expect(readStored(JSON.stringify({ ...OK, bank: { account: 1 } }))).toBeNull();
  });
});
