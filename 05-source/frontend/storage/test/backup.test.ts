// @purpose Sao lưu lớp: xuất rồi nhập lại y hệt; file độc hại bị từ chối và không đổi gì trong kho.
// @standards CC-13, TS-03, SEC-24, rule 5 (file là DỮ LIỆU)
import { describe, expect, it } from "vitest";
import { createMemoryRepos, exportClass, importClass } from "../src/index";
import { sampleClass } from "./fixtures";

describe("Classes round-trip through a backup file", () => {
  it("export then import into an empty store reproduces the class", async () => {
    const src = createMemoryRepos();
    await src.classes.save(sampleClass("a"));
    const file = await exportClass(src.classes, "a");
    if (!file.ok) throw new Error("export");
    expect(JSON.parse(file.value)).toMatchObject({ format: "chapyvoca.class", version: 1 });
    const dst = createMemoryRepos();
    const r = await importClass(dst.classes, file.value);
    expect(r.ok).toBe(true);
    expect(await dst.classes.get("a")).toEqual(sampleClass("a"));
  });

  it("importing over an existing class needs overwrite", async () => {
    const repos = createMemoryRepos();
    await repos.classes.save(sampleClass("a", 1));
    const file = JSON.stringify({ format: "chapyvoca.class", version: 1, class: { ...sampleClass("a", 2), name: "Lớp lạ" } });
    expect(await importClass(repos.classes, file)).toEqual({ ok: false, error: "conflict" });
    expect((await repos.classes.get("a"))?.name).toBe("Lớp 3A");
    expect((await importClass(repos.classes, file, { overwrite: true })).ok).toBe(true);
    expect((await repos.classes.get("a"))?.name).toBe("Lớp lạ");
  });

  it("exporting an unknown class is not_found", async () => {
    expect(await exportClass(createMemoryRepos().classes, "x")).toEqual({ ok: false, error: "not_found" });
  });
});

describe("Hostile import file", () => {
  const wrap = (cls: unknown, extra: Record<string, unknown> = {}) => JSON.stringify({ format: "chapyvoca.class", version: 1, class: cls, ...extra });
  const cases: readonly [string, string][] = [
    ["not JSON", "{oops"],
    ["wrong format tag", JSON.stringify({ format: "other", version: 1, class: sampleClass() })],
    ["future version", JSON.stringify({ format: "chapyvoca.class", version: 2, class: sampleClass() })],
    ["S1 column", wrap({ ...sampleClass(), password: "123456" })],
    ["poison key", `{"format":"chapyvoca.class","version":1,"class":${JSON.stringify(sampleClass())},"__proto__":{"x":1}}`],
    ["too many students", wrap({ ...sampleClass(), students: Array.from({ length: 101 }, (_, i) => ({ id: `s${String(i)}`, code: `C${String(i)}`, fullName: "A B", displayName: "B", avatarId: "x" })) })],
    ["extra top-level key", wrap(sampleClass(), { script: "alert(1)" })],
  ];
  it.each(cases)("%s → error, store unchanged", async (_n, json) => {
    const repos = createMemoryRepos();
    const r = await importClass(repos.classes, json);
    expect(r.ok).toBe(false);
    expect(await repos.classes.list()).toEqual([]);
  });
});
