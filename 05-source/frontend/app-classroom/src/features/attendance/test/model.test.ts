/**
 * @file 05-source/frontend/app-classroom/src/features/attendance/test/model.test.ts
 * @purpose Điểm danh: bật/tắt vắng không sửa tập cũ, danh sách có mặt bỏ bạn vắng và giữ tổ, không ai vắng → giữ nguyên đối tượng (game không gắn lại)
 * @exports -
 * @reuses attendance/model, testing (fakeStudents, fakeTeams)
 * @standards CC-13, TS-03 (dữ liệu giả)
 * @change openspec/changes/attendance
 */
import { describe, expect, it } from "vitest";
import { fakeStudents, fakeTeams } from "../../../../../../shared/testing/src/index";
import { presentCount, presentRoster, toggleAbsent } from "../model";

const roster = { students: fakeStudents(4), teams: fakeTeams(2) };

describe("attendance", () => {
  it("toggles absent without mutating the old set", () => {
    const a = new Set<string>();
    const b = toggleAbsent(a, "s1");
    expect(a.size).toBe(0);
    expect([...b]).toEqual(["s1"]);
    expect([...toggleAbsent(b, "s1")]).toEqual([]);
  });

  it("present roster drops absent students and keeps teams; nobody absent keeps the same object", () => {
    const p = presentRoster(roster, new Set(["s1", "s3"]));
    expect(p.students.map((s) => s.id)).toEqual(["s0", "s2"]);
    expect(p.teams).toBe(roster.teams);
    expect(presentRoster(roster, new Set())).toBe(roster);
    expect(presentCount(roster, new Set(["s0"]))).toBe(3);
  });
});
