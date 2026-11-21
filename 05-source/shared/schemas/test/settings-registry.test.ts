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
  it("registers progressGateEnabled and requireLevelOnSignup with safe defaults", () => {
    expect(settingDef("learning.progressGateEnabled")?.defaultValue).toBe(true);
    expect(settingDef("learning.requireLevelOnSignup")?.defaultValue).toBe(true);
    expect(settingDef("learning.unlockPercent")?.defaultValue).toBe(70);
    const resolved = resolveSettings({});
    expect(resolved["learning.progressGateEnabled"]).toBe(true);
    expect(resolved["learning.requireLevelOnSignup"]).toBe(true);
    expect(resolved["learning.unlockPercent"]).toBe(70);
  });

  it("validates boolean toggles and rejects non-boolean values", () => {
    expect(parseSettingValue("learning.progressGateEnabled", false)).toEqual({ ok: true, value: false });
    expect(parseSettingValue("learning.requireLevelOnSignup", false)).toEqual({ ok: true, value: false });
    expect(parseSettingValue("learning.progressGateEnabled", "yes").ok).toBe(false);
    expect(parseSettingValue("learning.requireLevelOnSignup", 1).ok).toBe(false);
  });
});
