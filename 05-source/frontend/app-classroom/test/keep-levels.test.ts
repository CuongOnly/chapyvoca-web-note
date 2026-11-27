/**
 * @file 05-source/frontend/app-classroom/test/keep-levels.test.ts
 * @purpose add-kept-levels: chỉ báo giữ cấp trả phí (HSK 3+) đạt 100%, chưa được giữ, và không thử lại trong 2 phút, tối đa 5 lần mỗi phiên
 * @exports -
 * @reuses vitest, routes/shared/keep-levels (levelsToKeep)
 * @standards CC-13, ALG (thử lại có giãn cách)
 * @change openspec/changes/add-kept-levels
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("../src/app/progress-sync", () => ({ syncProgressNow: () => Promise.resolve() }));
vi.mock("../src/routes/shared/level-gate", () => ({ useLevelGate: () => null }));
vi.mock("../src/routes/shared/pack-unlock", () => ({ refreshUnlock: () => Promise.resolve(), useHasPaidPlan: () => false, useKeptLevels: () => [] }));

import { levelsToKeep } from "../src/routes/shared/keep-levels";

describe("levelsToKeep", () => {
  const pct = new Map([["2", 100], ["3", 100], ["4", 100], ["5", 99]]);
  const percent = (l: string): number => pct.get(l) ?? 0;

  it("keeps only paid levels at 100% that are not kept yet", () => {
    expect(levelsToKeep(percent, ["4"], { now: 1_000_000, tried: new Map() })).toEqual(["3"]);
  });

  it("stops after five tries per level in a session", () => {
    expect(levelsToKeep(percent, [], { now: 1_000_000, tried: new Map(), count: new Map([["3", 5], ["4", 4]]) })).toEqual(["4"]);
  });

  it("waits two minutes before trying the same level again", () => {
    const now = 1_000_000;
    expect(levelsToKeep(percent, [], { now, tried: new Map([["3", now - 60_000]]) })).toEqual(["4"]);
    expect(levelsToKeep(percent, [], { now, tried: new Map([["3", now - 120_000]]) })).toEqual(["3", "4"]);
  });
});
