/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-recap/test/model.test.ts
 * @purpose Tổng kết sau tiết: nhãn chỉ tích cực (xung phong, đúng, lần đầu), ai chưa được gọi, điểm tổ đưa thẳng vào
 * @exports -
 * @reuses lesson-recap/model
 * @standards CC-13, UX-06, TS-03 (synthetic data only)
 * @change openspec/changes/volunteer-answers
 */
import type { StudentId, TeamId } from "@classplay/contracts";
import { describe, expect, it } from "vitest";
import { buildRecap } from "../model";

const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const students = [{ id: sid("a"), displayName: "An", avatarId: "capy-1" }, { id: sid("b"), displayName: "Bình", avatarId: "capy-2" }, { id: sid("c"), displayName: "Chi", avatarId: "capy-3" }];

describe("lesson recap", () => {
  it("tags are positive only and the not-called list helps next time", () => {
    const counts = new Map([["a", { called: 2, volunteered: 1, correct: 1 }], ["b", { called: 1, volunteered: 0, correct: 0 }]]);
    const r = buildRecap(students, [{ team: { id: tid("t1"), name: "Tổ 1", colorToken: "team-1" }, points: 12 }], counts);
    expect(r.rows.map((x) => [x.student.displayName, x.called, x.tags])).toEqual([["An", 2, ["volunteer", "correct"]], ["Bình", 1, ["first-time"]]]);
    expect(r.notCalled.map((s) => s.displayName)).toEqual(["Chi"]);
    expect(r.teams[0]?.points).toBe(12);
  });
});
