/**
 * @file 05-source/shared/schemas/test/settings-registry.test.ts
 * @purpose Kiểm tra cài đặt cổng tiến độ HSK & bắt buộc chọn trình độ khi đăng ký trong bộ đăng ký cài đặt toàn trang
 * @exports -
 * @reuses settings/registry
 * @standards TS-03, CC-01
 * @change openspec/changes/configure-level-progression-gate
 */
import { describe, expect, it } from "vitest";
import { parseSettingValue, resolveSettings, settingDef } from "../src/settings/registry";

describe("learning progression & signup settings", () => {
  it("registers unlockMode and requireLevelOnSignup with safe defaults", () => {
    expect(settingDef("learning.unlockMode")?.defaultValue).toBe("progressive_or_paid");
    expect(settingDef("learning.requireLevelOnSignup")?.defaultValue).toBe(true);
    expect(settingDef("learning.unlockPercent")?.defaultValue).toBe(100);
    const resolved = resolveSettings({});
    expect(resolved["learning.unlockMode"]).toBe("progressive_or_paid");
    expect(resolved["learning.requireLevelOnSignup"]).toBe(true);
    expect(resolved["learning.unlockPercent"]).toBe(100);
  });

  it("validates boolean toggles and rejects non-boolean values", () => {
    expect(parseSettingValue("learning.requireLevelOnSignup", false)).toEqual({ ok: true, value: false });
    expect(settingDef("learning.progressGateEnabled")).toBeUndefined(); // 0% = tắt, không cần công tắc thứ hai
    expect(parseSettingValue("learning.requireLevelOnSignup", 1).ok).toBe(false);
  });
});
