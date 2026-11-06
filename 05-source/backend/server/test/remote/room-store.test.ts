/**
 * @file 05-source/backend/server/test/remote/room-store.test.ts
 * @purpose Kho phòng remote theo các phát hiện review: điện thoại bị thay/từ chối mất luồng, xin vào lúc đang chờ = taken, trần phòng mỗi IP, phòng chưa ghép hết hạn 10 phút, một luồng mỗi khoá, đóng phòng báo cả hai bên, dò mã sai bị chặn
 * @exports -
 * @reuses core/remote/room-store
 * @standards SEC-03, SEC-21, rule 4
 * @change openspec/changes/phone-remote
 */
import { describe, expect, it } from "vitest";
import { createRoomStore, PENDING_TTL_MS, type RemoteEvent, type RoomStore } from "../../src/core/remote/room-store";

const T0 = 1_000_000;
const TEN_MIN = 600_000;

/** Mở phòng + ghi sự kiện của một khoá. */
function open(store: RoomStore, owner = "1.1.1.1"): { code: string; hostKey: string } {
  const r = store.create(T0, owner);
  if (typeof r === "string") throw new Error(r);
  return r;
}
function tap(store: RoomStore, code: string, key: string, now = T0): RemoteEvent[] {
  const got: RemoteEvent[] = [];
  const un = store.listen(code, key, now, (e) => { got.push(e); });
  if (typeof un === "string") throw new Error(un);
  return got;
}
function joinOk(store: RoomStore, code: string, now = T0): { phoneKey: string; confirm: string } {
  const j = store.join(code, now, "9.9.9.9");
  if (typeof j === "string") throw new Error(j);
  return j;
}

describe("remote room store", () => {
  it("second join while one phone is waiting is taken; after the pending window the old phone loses its stream", () => {
    const s = createRoomStore();
    const { code, hostKey } = open(s);
    const host = tap(s, code, hostKey);
    const first = joinOk(s, code);
    expect(first.confirm).toMatch(/^[0-9]{3}$/);
    expect(host.at(-1)).toEqual({ type: "joined", data: { confirm: first.confirm } });
    const firstEvents = tap(s, code, first.phoneKey);
    expect(s.join(code, T0 + 1, "9.9.9.9")).toBe("taken");
    const second = joinOk(s, code, T0 + PENDING_TTL_MS + 1);
    expect(firstEvents.at(-1)?.type).toBe("closed");
    expect(s.approve(code, hostKey, true, T0 + PENDING_TTL_MS + 2)).toBe(true);
    expect(s.send(code, hostKey, { from: "host", message: { x: 1 } }, T0 + PENDING_TTL_MS + 3)).toBe(true);
    expect(firstEvents.filter((e) => e.type === "message")).toHaveLength(0); // điện thoại cũ không nghe lén
    expect(s.send(code, first.phoneKey, { from: "phone", message: { type: "next" } }, T0 + PENDING_TTL_MS + 3)).toBe("not_found");
    expect(second.phoneKey).not.toBe(first.phoneKey);
  });

  it("rejecting closes the phone stream; close notifies both sides", () => {
    const s = createRoomStore();
    const { code, hostKey } = open(s);
    const host = tap(s, code, hostKey);
    const p = joinOk(s, code);
    const phone = tap(s, code, p.phoneKey);
    expect(s.approve(code, hostKey, false, T0)).toBe(true);
    expect(phone.map((e) => e.type)).toEqual(["rejected", "closed"]);
    expect(s.close(code, hostKey, T0)).toBe(true);
    expect(host.at(-1)?.type).toBe("closed");
  });

  it("caps rooms per owner and expires unpaired rooms after 10 minutes", () => {
    const s = createRoomStore();
    const a = open(s, "2.2.2.2");
    open(s, "2.2.2.2");
    open(s, "2.2.2.2");
    expect(s.create(T0, "2.2.2.2")).toBe("busy");
    expect(typeof s.create(T0, "3.3.3.3")).toBe("object");
    expect(s.join(a.code, T0 + TEN_MIN + 1, "9.9.9.9")).toBe("not_found");
  });

  it("keeps one stream per key (the old one is closed)", () => {
    const s = createRoomStore();
    const { code, hostKey } = open(s);
    const old = tap(s, code, hostKey);
    tap(s, code, hostKey);
    expect(old.at(-1)?.type).toBe("closed");
  });

  it("blocks code guessing per client after many failed joins", () => {
    const s = createRoomStore();
    let last: unknown = null;
    for (let i = 0; i < 40; i += 1) last = s.join("999999", T0 + i, "6.6.6.6");
    expect(last).toBe("busy");
    expect(s.join("999999", T0 + 50, "7.7.7.7")).toBe("not_found"); // IP khác không bị vạ lây
  });
});
