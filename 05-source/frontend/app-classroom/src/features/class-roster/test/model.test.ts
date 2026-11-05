// @purpose Model class-roster: dán danh sách → học sinh, chia tổ đều, tên hiển thị không trùng, roster chỉ StudentPublic (tên giả).
// @standards CC-13, TS-03, SEC-03
import { describe, expect, it } from "vitest";
import { buildClass, parseNames, toRoster } from "../model";

const deps = () => { let i = 0; return { newId: () => `id${String(i++)}`, now: 1000, teamName: (n: number) => `Tổ ${String(n)}` }; };
const names = (text: string) => { const r = parseNames(text); if (!r.ok) throw new Error(r.error); return r.value; };

describe("parseNames", () => {
  it("trims, skips blank lines and list bullets, takes the given name", () => {
    expect(names("  1. Nguyễn Văn An \n\n- Trần Thị Bình\r\n• Lê  Cường")).toEqual([
      { fullName: "Nguyễn Văn An", displayName: "An" },
      { fullName: "Trần Thị Bình", displayName: "Bình" },
      { fullName: "Lê Cường", displayName: "Cường" },
    ]);
  });
  it("duplicate given names get distinct display names", () => {
    const list = names("Nguyễn Văn An\nTrần Minh An\nPhạm An");
    expect(new Set(list.map((n) => n.displayName)).size).toBe(3);
  });
  it.each([["", "empty"], [" \n \n", "empty"], [Array.from({ length: 101 }, (_, i) => `Học Sinh ${String(i)}`).join("\n"), "too_many"], ["A".repeat(101), "too_long"]])(
    "rejects bad lists", (text, error) => { expect(parseNames(text)).toEqual({ ok: false, error }); });
});

describe("Create a class from a pasted list", () => {
  it("six names into three teams → two per team", () => {
    const r = buildClass({ name: "Lớp 3A", gradeBand: "g3-5", teamCount: 3, names: names("An A\nBình B\nCường C\nDung D\nEm E\nGiang G") }, deps());
    if (!r.ok) throw new Error("build");
    expect(r.value.students).toHaveLength(6);
    expect(r.value.teams.map((t) => t.name)).toEqual(["Tổ 1", "Tổ 2", "Tổ 3"]);
    for (const t of r.value.teams) expect(r.value.students.filter((s) => s.teamId === t.id)).toHaveLength(2);
    expect(r.value.updatedAt).toBe(1000);
  });
  it("no teams → students without teamId", () => {
    const r = buildClass({ name: "Lớp 1", gradeBand: "g1-2", teamCount: 0, names: names("An A\nBình B") }, deps());
    expect(r.ok && r.value.students.every((s) => s.teamId === undefined)).toBe(true);
  });
  it("empty class name is invalid", () => {
    expect(buildClass({ name: "  ", gradeBand: "g1-2", teamCount: 0, names: names("An A") }, deps()).ok).toBe(false);
  });
});

describe("The chosen class reaches the game", () => {
  it("toRoster gives StudentPublic fields only", () => {
    const r = buildClass({ name: "Lớp 3A", gradeBand: "g3-5", teamCount: 2, names: names("Nguyễn Văn An\nTrần Thị Bình") }, deps());
    if (!r.ok) throw new Error("build");
    const roster = toRoster(r.value);
    expect(Object.keys(roster.students.at(0) ?? {}).sort()).toEqual(["avatarId", "displayName", "id", "teamId"]);
    expect(JSON.stringify(roster)).not.toContain("Nguyễn");
    expect(roster.teams).toHaveLength(2);
    expect(toRoster(null)).toEqual({ students: [], teams: [] });
  });
});
