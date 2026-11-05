// @purpose Spec host-shell "Stage and Console stay separated": only StudentPublic crosses; invalid messages are dropped.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { createStageChannel, toStudentPublic, type BroadcastChannelLike } from "../../src/bridge/stage-channel";

/** In-memory BroadcastChannel pair: messages posted on one end reach the others (structured-clone like JSON copy). */
function fakeBus(): (name: string) => BroadcastChannelLike {
  const ends = new Set<BroadcastChannelLike & { deliver(data: unknown): void }>();
  return () => {
    let handler: ((e: { data: unknown }) => void) | null = null;
    const end = {
      postMessage(data: unknown) { for (const other of ends) if (other !== end) other.deliver(JSON.parse(JSON.stringify(data))); },
      addEventListener(_t: "message", h: (e: { data: unknown }) => void) { handler = h; },
      removeEventListener() { handler = null; },
      close() { ends.delete(end); },
      deliver(data: unknown) { handler?.({ data }); },
    };
    ends.add(end);
    return end;
  };
}

describe("Stage and Console stay separated", () => {
  it("Roster update to Stage", () => {
    const bus = fakeBus();
    const consoleEnd = bus("console"); // raw end: a buggy or hostile sender with extra fields
    const stageEnd = createStageChannel(bus);
    const got: unknown[] = [];
    stageEnd.subscribe((m) => got.push(m));
    const leaky = { id: "s1", displayName: "An", avatarId: "a3", teamId: "t1", fullName: "Nguyễn Văn An", pin: "1234", birthday: "2015-01-01" };
    consoleEnd.postMessage({ v: 1, type: "roster.set", students: [leaky] });
    expect(got).toEqual([{ v: 1, type: "roster.set", students: [{ id: "s1", displayName: "An", avatarId: "a3", teamId: "t1" }] }]);
  });

  it("drops unknown or malformed messages", () => {
    const bus = fakeBus();
    const a = createStageChannel(bus);
    const raw = bus("x");
    const got: unknown[] = [];
    a.subscribe((m) => got.push(m));
    raw.postMessage({ v: 1, type: "shell.state", state: { locale: "fr", gradeBand: "g1-2", scheme: "light", quiet: false } });
    raw.postMessage({ v: 2, type: "stage.hello" });
    raw.postMessage("hello");
    raw.postMessage({ v: 1, type: "stage.hello" });
    expect(got).toEqual([{ v: 1, type: "stage.hello" }]);
  });

  it("toStudentPublic rejects entries without id, displayName or avatarId (contract fields)", () => {
    expect(toStudentPublic({ displayName: "An", avatarId: "a1" })).toBeUndefined();
    expect(toStudentPublic({ id: "s1", avatarId: "a1" })).toBeUndefined();
    expect(toStudentPublic({ id: "s1", displayName: "An" })).toBeUndefined();
    expect(toStudentPublic({ id: "s1", displayName: "An", avatarId: "a1", teamId: 7 })).toEqual({ id: "s1", displayName: "An", avatarId: "a1" });
  });
});
