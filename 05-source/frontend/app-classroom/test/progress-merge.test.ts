// @purpose add-progress-sync: gộp tiến độ máy ↔ tài khoản — máy chưa có → lấy bản tài khoản; bản mới hơn quyết định trạng thái; số lần đúng / ôn lấy lớn nhất (đã học ở máy khác không mất); máy đã đủ mới → không ghi; chuyển dòng hai chiều giữ nguyên
// @standards ALG, rule 6, CC-13
import type { SrsProgress } from "@classplay/domain";
import type { ProgressSyncRow } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { fromWire, mergeRemote, toWire } from "../src/app/progress-merge";

const local: SrsProgress = { status: "learning", reviews: 3, intervalDays: 2, lastAt: 1000, dueAt: 2000, flagged: false, correct: 2 };
const wire = (o: Partial<ProgressSyncRow>): ProgressSyncRow => ({ kind: "vocab", id: 1, status: "needs_review", reviews: 1, correct: 0, intervalDays: 0, lastAt: 500, dueAt: 500, flagged: true, ...o });

describe("progress merge", () => {
  it("takes the account copy when this device has none", () => {
    expect(mergeRemote(undefined, wire({}))).toEqual(fromWire(wire({})));
  });
  it("a newer answer elsewhere decides the state but never lowers the counts", () => {
    expect(mergeRemote(local, wire({ lastAt: 9000, reviews: 1, correct: 0 }))).toMatchObject({ status: "needs_review", lastAt: 9000, flagged: true, reviews: 3, correct: 2 });
  });
  it("an older copy only raises the counts", () => {
    expect(mergeRemote(local, wire({ reviews: 7, correct: 5 }))).toMatchObject({ status: "learning", lastAt: 1000, reviews: 7, correct: 5 });
  });
  it("skips writing when this device is already up to date", () => {
    expect(mergeRemote(local, wire({}))).toBeNull();
  });
  it("old rows without a correct count still count as learned on the wire", () => {
    const old: SrsProgress = { status: "learning", reviews: 3, intervalDays: 2, lastAt: 1000, dueAt: 2000, flagged: false };
    expect(toWire("vocab", 1, old).correct).toBe(1);
    expect(fromWire(toWire("grammar", 4, local))).toEqual(local);
  });
});
