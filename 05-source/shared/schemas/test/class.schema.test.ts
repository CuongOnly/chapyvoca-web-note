// @purpose classRecordSchema: lớp hợp lệ đi qua, cột S1/thừa, id xấu, tổ không tồn tại, quá giới hạn thì bị từ chối.
// @standards CC-13, TS-03, SEC-24
import { describe, expect, it } from "vitest";
import { classRecordSchema, parseWith } from "../src/index";

const cls = {
  id: "lop-3a", name: " Lớp 3A ", gradeBand: "g3-5", updatedAt: 1,
  teams: [{ id: "t1", name: "Tổ Cam", colorToken: "team-1" }],
  students: [{ id: "s1", code: "HS001", fullName: "Nguyễn Văn An", displayName: "An", avatarId: "capy-1", teamId: "t1" }],
};

describe("classRecordSchema", () => {
  it("accepts a valid class and trims text", () => {
    const r = parseWith(classRecordSchema, cls);
    expect(r.ok && r.value.name).toBe("Lớp 3A");
  });
  it.each([
    ["S1 column", { ...cls, pin: "1234" }],
    ["bad id", { ...cls, id: "../x" }],
    ["unknown team", { ...cls, students: [{ ...cls.students[0], teamId: "t9" }] }],
    ["duplicate student id", { ...cls, students: [cls.students[0], cls.students[0]] }],
    ["13 teams", { ...cls, teams: Array.from({ length: 13 }, (_, i) => ({ id: `t${String(i)}`, name: "T", colorToken: "x" })) }],
    ["negative updatedAt", { ...cls, updatedAt: -1 }],
  ])("rejects %s", (_n, input) => {
    expect(parseWith(classRecordSchema, input).ok).toBe(false);
  });
});
