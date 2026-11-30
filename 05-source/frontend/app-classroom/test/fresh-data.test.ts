/**
 * @file 05-source/frontend/app-classroom/test/fresh-data.test.ts
 * @purpose fix-app-update: bản build mới + nội dung bài học đổi → xoá gói đệm "zh-packs"; nội dung không đổi / mất mạng → giữ (dùng offline); KHÔNG xoá bản sao hay dữ liệu người học; cùng bản build → không làm gì; trang lớp học không tự tải lại
 * @exports -
 * @reuses vitest, app/fresh-data, @classplay/storage (memory)
 * @standards CC-13
 * @change openspec/changes/fix-app-update
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PreferenceStore } from "@classplay/storage";

let prefs: PreferenceStore;
vi.mock("@classplay/storage", async () => {
  const real = await vi.importActual<typeof import("@classplay/storage")>("@classplay/storage");
  return { ...real, createDexiePreferenceStore: () => prefs };
});
vi.mock("virtual:pwa-register", () => ({ registerSW: () => () => Promise.resolve() }));

import { freshenForBuild } from "../src/app/fresh-data";
import { isLessonPath } from "../src/app/pwa";

const deleted: string[] = [];
let cachedManifest: string | null = null;
let liveManifest: string | null = null;

beforeEach(async () => {
  const { createMemoryPreferenceStore } = await vi.importActual<typeof import("@classplay/storage")>("@classplay/storage");
  prefs = createMemoryPreferenceStore();
  deleted.length = 0;
  cachedManifest = null;
  liveManifest = null;
  vi.stubGlobal("caches", {
    open: () => Promise.resolve({ match: () => Promise.resolve(cachedManifest === null ? undefined : new Response(cachedManifest)) }),
    delete: (name: string) => { deleted.push(name); return Promise.resolve(true); },
  });
  vi.stubGlobal("fetch", () => Promise.resolve(liveManifest === null ? new Response("", { status: 503 }) : new Response(liveManifest)));
});

/** Ghi dữ liệu người học + bản sao để kiểm không bị xoá. */
async function seed(): Promise<void> {
  await prefs.set("appBuild", "old");
  await prefs.set("siteSettings", "{\"x\":1}");
  await prefs.set("hskLevel", "3");
  await prefs.set("signedIn", "1");
  await prefs.set("practiceProgress", "{\"sentences:3\":40}");
}

describe("freshenForBuild", () => {
  it("new build with changed lesson content: drops cached packs, keeps every learner and server copy", async () => {
    await seed();
    cachedManifest = "{\"v\":1,\"a\":1}";
    liveManifest = "{\"v\":1,\"a\":2}";
    expect(await freshenForBuild("new")).toBe(true);
    expect(deleted).toEqual(["zh-packs"]);
    expect(await prefs.get("siteSettings")).toBe("{\"x\":1}");
    expect(await prefs.get("hskLevel")).toBe("3");
    expect(await prefs.get("signedIn")).toBe("1");
    expect(await prefs.get("practiceProgress")).toBe("{\"sentences:3\":40}");
    expect(await prefs.get("appBuild")).toBe("new");
  });

  it("new build with the same lesson content, or offline: keeps cached packs for offline use", async () => {
    await seed();
    cachedManifest = "{\"v\":1}";
    liveManifest = "{\"v\":1}";
    expect(await freshenForBuild("new")).toBe(false);
    await prefs.set("appBuild", "old");
    liveManifest = null; // mất mạng
    expect(await freshenForBuild("newer")).toBe(false);
    expect(deleted).toEqual([]);
  });

  it("same build: does nothing", async () => {
    await prefs.set("appBuild", "same");
    cachedManifest = "a";
    liveManifest = "b";
    expect(await freshenForBuild("same")).toBe(false);
    expect(deleted).toEqual([]);
  });
});

describe("isLessonPath", () => {
  it("never auto-reloads the live classroom, remote or stage", () => {
    for (const p of ["/lop-hoc", "/lop-hoc/abc", "/remote", "/dieu-khien", "/stage", "/app", "/console"]) expect(isLessonPath(p)).toBe(true);
    for (const p of ["/", "/hoc/tu-vung", "/luyen-dich", "/lop-hoc-them", "/mua-goi"]) expect(isLessonPath(p)).toBe(false);
  });
});
