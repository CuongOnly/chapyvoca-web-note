/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/test/auth.test.ts
 * @purpose Kiểm tra khoá đường dẫn quay lại sau đăng nhập Google chỉ cho phép đường dẫn nội bộ (chống open-redirect)
 * @exports -
 * @reuses endpoints/auth/sign-in-google.api
 * @standards SEC-12, SEC-20, ADR-0017
 * @change openspec/changes/add-google-account-linking
 */
import { describe, expect, it } from "vitest";
import { safeInternalPath } from "../sign-in-google.api";

describe("Start Google sign-in from any public page", () => {
  it("keeps valid internal paths and falls back to /ca-nhan for external or empty URLs", () => {
    expect(safeInternalPath("/hoc/tu-vung")).toBe("/hoc/tu-vung");
    expect(safeInternalPath("/ca-nhan?loi=google")).toBe("/ca-nhan?loi=google");
    expect(safeInternalPath("https://evil.example/x")).toBe("/ca-nhan");
    expect(safeInternalPath("//evil.example")).toBe("/ca-nhan");
    expect(safeInternalPath("")).toBe("/ca-nhan");
  });
});

