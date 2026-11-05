// @purpose Spec domain-core "Events have one order on every device" + HLC rules + log stamping.
// @standards ALG-09, ALG-10, CC-13
import { describe, expect, it } from "vitest";
import { compareEvents, createEventLog, createFixedClock, foldEvents, mergeHlc, tickHlc, type Fold } from "../src/index";
import { sid } from "./harness";

const log = () => createEventLog({ deviceId: "dev-a", sessionId: "sess-1", clock: createFixedClock(1000, 0) });

describe("HLC", () => {
  it("tick advances counter when wall time does not move, resets when it does", () => {
    expect(tickHlc({ wallMs: 1000, counter: 4 }, 1000)).toEqual({ wallMs: 1000, counter: 5 });
    expect(tickHlc({ wallMs: 1000, counter: 4 }, 2000)).toEqual({ wallMs: 2000, counter: 0 });
    expect(tickHlc({ wallMs: 3000, counter: 0 }, 2000)).toEqual({ wallMs: 3000, counter: 1 }); // clock went backwards
  });

  it("merge never goes behind the remote stamp", () => {
    const m = mergeHlc({ wallMs: 1000, counter: 0 }, { wallMs: 5000, counter: 7 }, 1200);
    expect(m.wallMs).toBe(5000);
    expect(m.counter).toBe(8);
  });
});

describe("Events have one order on every device", () => {
  it("log stamps deviceId, increasing seq, sessionId and HLC", () => {
    const l = log();
    const e1 = l.append("hand.raised", { studentId: sid("s1") });
    const e2 = l.append("hand.raised", { studentId: sid("s2") });
    expect([e1.seq, e2.seq]).toEqual([0, 1]);
    expect(e1.deviceId).toBe("dev-a");
    expect(compareEvents(e1, e2)).toBeLessThan(0);
  });

  it("Same event received twice", () => {
    const source = log();
    const e = source.append("hand.raised", { studentId: sid("s1") });
    const target = createEventLog({ deviceId: "dev-b", sessionId: "sess-1", clock: createFixedClock(0, 0) });
    expect(target.ingest(e)).toBe(true);
    expect(target.ingest(e)).toBe(false);
    expect(target.all()).toHaveLength(1);
  });

  it("ties on HLC are broken by deviceId then seq", () => {
    const base = { hlc: { wallMs: 1, counter: 0 }, sessionId: "s", type: "hand.raised" as const, payload: { studentId: sid("s1") } };
    expect(compareEvents({ ...base, deviceId: "a", seq: 9 }, { ...base, deviceId: "b", seq: 0 })).toBeLessThan(0);
    expect(compareEvents({ ...base, deviceId: "a", seq: 1 }, { ...base, deviceId: "a", seq: 2 })).toBeLessThan(0);
  });

  it("ingest rejects invalid remote events (negative points, bad HLC)", () => {
    const target = log();
    const bad = { deviceId: "dev-x", seq: 0, hlc: { wallMs: 1, counter: 0 }, sessionId: "sess-1", type: "points.awarded",
      payload: { questionId: "q1", teamId: "t1", points: -50, role: "primary", verdict: "correct" } };
    const badHlc = { deviceId: "dev-x", seq: 1, hlc: { wallMs: 1, counter: 70_000 }, sessionId: "sess-1", type: "hand.raised", payload: { studentId: "s1" } };
    expect(target.ingest(bad)).toBe(false);
    expect(target.ingest(badHlc)).toBe(false);
    expect(target.all()).toHaveLength(0);
  });

  it("HLC counter never exceeds the schema limit even when the clock stalls", () => {
    expect(tickHlc({ wallMs: 1000, counter: 65_535 }, 1000)).toEqual({ wallMs: 1001, counter: 0 });
    const l = log();
    for (let i = 0; i < 70_000; i += 1) l.append("hand.raised", { studentId: sid("s1") });
    expect(l.all()).toHaveLength(70_000);
  });

  it("undoing an undo restores the original event; self-targeting overrides are ignored", () => {
    const l = log();
    const hand = l.append("hand.raised", { studentId: sid("s1") });
    const undo = l.append("override.applied", { target: { deviceId: hand.deviceId, seq: hand.seq }, reason: "undo" });
    l.append("override.applied", { target: { deviceId: undo.deviceId, seq: undo.seq }, reason: "redo" });
    l.append("override.applied", { target: { deviceId: "dev-a", seq: 3 }, reason: "self" }); // this event is seq 3 itself
    const countHands: Fold<number> = { initial: 0, step: (n, e) => (e.type === "hand.raised" ? n + 1 : n) };
    expect(foldEvents(l.all(), countHands)).toBe(1);
  });

  it("fold skips events cancelled by override.applied", () => {
    const l = log();
    l.append("hand.raised", { studentId: sid("s1") });
    const second = l.append("hand.raised", { studentId: sid("s2") });
    l.append("override.applied", { target: { deviceId: second.deviceId, seq: second.seq }, reason: "undo" });
    const countHands: Fold<number> = { initial: 0, step: (n, e) => (e.type === "hand.raised" ? n + 1 : n) };
    expect(foldEvents(l.all(), countHands)).toBe(1);
  });
});
