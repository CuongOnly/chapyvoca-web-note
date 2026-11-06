// @purpose Cài đặt quản trị ở lớp học: bản sao hỏng → mặc định, mặc định giao diện chỉ dùng khi giáo viên chưa chọn, tắt tiếng Anh → tiếng Việt, tắt trò chơi; làm mới chỉ tải khi phiên bản đổi.
// @standards CC-13, ADR-0013 §6, spec admin-console "Classroom keeps working offline", "Unchanged settings cost one tiny request"
import { createMemoryPreferenceStore } from "@classplay/storage";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadShellState } from "../src/app/shell-state";
import { gameEnabled, I18N_DEFAULTS, readCachedI18n, readCachedSettings, siteDefaults, SITE_DEFAULTS, writeCachedSettings } from "../src/app/site-settings";
import { refreshSiteSettings } from "../src/app/site-settings-refresh";

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
afterEach(() => { vi.unstubAllGlobals(); });

describe("site settings in the classroom", () => {
  it("falls back to defaults when the cache is missing or broken", async () => {
    const prefs = createMemoryPreferenceStore();
    expect(await readCachedSettings(prefs)).toEqual(SITE_DEFAULTS);
    await prefs.set("siteSettings", "{oops");
    expect(await readCachedSettings(prefs)).toEqual(SITE_DEFAULTS);
  });

  it("admin defaults apply only when the teacher has not chosen; English off forces Vietnamese", async () => {
    const site = siteDefaults({ "look.defaultLocale": "en", "look.defaultTheme": "g6-9", "look.quietByDefault": true });
    const fresh = await loadShellState(createMemoryPreferenceStore(), site);
    expect(fresh).toMatchObject({ locale: "en", gradeBand: "g6-9", quiet: true });
    const chosen = createMemoryPreferenceStore();
    await chosen.set("locale", "en");
    const noEnglish = siteDefaults({ "look.englishEnabled": false, "look.defaultLocale": "en" });
    expect((await loadShellState(chosen, noEnglish)).locale).toBe("vi");
  });

  it("games can be switched off by the admin", () => {
    expect(gameEnabled({ "games.magicWheel.enabled": false }, "magic-wheel")).toBe(false);
    expect(gameEnabled({}, "radar-spotlight")).toBe(true);
  });

  it("an unchanged version costs one request; a new version downloads and caches", async () => {
    const prefs = createMemoryPreferenceStore();
    await writeCachedSettings(prefs, { version: 7, values: {} });
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn((url: string) => { calls.push(url); return Promise.resolve(json(url.endsWith("/version") ? { settings: 7, i18n: -1 } : { values: {} })); }));
    expect(await refreshSiteSettings(prefs, await readCachedSettings(prefs), I18N_DEFAULTS)).toEqual({ settings: null, i18n: null });
    expect(calls).toEqual(["/api/public/version"]);
    vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(json(url.endsWith("/version") ? { settings: 9, i18n: 3 } : url.endsWith("/i18n") ? { en: { "classroom.next": "Next!" } } : { values: { "look.defaultLocale": "en" } }))));
    const next = await refreshSiteSettings(prefs, await readCachedSettings(prefs), I18N_DEFAULTS);
    expect(next.settings?.version).toBe(9);
    expect((await readCachedI18n(prefs)).en).toEqual({ "classroom.next": "Next!" });
    expect((await readCachedSettings(prefs)).values["look.defaultLocale"]).toBe("en");
  });
});
