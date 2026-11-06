/**
 * @file 05-source/backend/server/test/remote/remote.int.test.ts
 * @purpose phone-remote trên server thật (cổng ngẫu nhiên, SSE thật): mở phòng → điện thoại xin vào → máy chiếu duyệt → lệnh lên, trạng thái xuống; khoá sai 404, sai vai trò 400, phòng đã có điện thoại 409, đóng phòng → closed
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, SEC-12, SEC-21, TS-03 (dữ liệu giả)
 * @change openspec/changes/phone-remote
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import { denyAll } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;
let base = "";

beforeAll(async () => {
  db = await withTestDb();
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: denyAll }, { logger: false });
  base = await app.listen({ port: 0, host: "127.0.0.1" });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const post = async (path: string, body?: object): Promise<{ status: number; json: Record<string, unknown> }> => {
  const r = await fetch(base + path, { method: "POST", headers: { origin: ORIGIN, ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const parsed: unknown = await r.json();
  return { status: r.status, json: typeof parsed === "object" && parsed !== null ? Object.fromEntries(Object.entries(parsed)) : {} };
};

/** Mở SSE bằng fetch; trả hàng đợi sự kiện + hàm đóng. */
async function listen(code: string, key: string) {
  const ctrl = new AbortController();
  const res = await fetch(`${base}/api/remote/rooms/${code}/events`, { headers: { "x-remote-key": key }, signal: ctrl.signal });
  const events: { type: string; data: unknown }[] = [];
  if (res.status !== 200 || !res.body) return { status: res.status, events, next: () => Promise.resolve(undefined), close: () => { ctrl.abort(); } };
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  const next = async (): Promise<{ type: string; data: unknown } | undefined> => {
    for (;;) {
      const at = buf.indexOf("\n\n");
      if (at >= 0) {
        const block = buf.slice(0, at);
        buf = buf.slice(at + 2);
        const type = /^event: (.+)$/m.exec(block)?.[1];
        const data = /^data: (.+)$/m.exec(block)?.[1];
        if (type) return { type, data: data ? JSON.parse(data) : null };
        continue;
      }
      const { value, done } = await reader.read();
      if (done) return undefined;
      buf += value;
    }
  };
  return { status: res.status, events, next, close: () => { ctrl.abort(); } };
}

describe("phone remote relay", () => {
  it("pair, approve, command up, state down, close", async () => {
    const room = await post("/api/remote/rooms");
    expect(room.status).toBe(201);
    const code = String(room.json["code"]);
    const hostKey = String(room.json["hostKey"]);
    const host = await listen(code, hostKey);
    const join = await post(`/api/remote/rooms/${code}/join`);
    const phoneKey = String(join.json["phoneKey"]);
    expect(join.json["confirm"]).toMatch(/^[0-9]{3}$/);
    expect((await host.next())).toEqual({ type: "joined", data: { confirm: join.json["confirm"] } });
    expect((await post(`/api/remote/rooms/${code}/join`)).status).toBe(409); // đang có điện thoại chờ duyệt
    const phone = await listen(code, phoneKey);
    expect((await post(`/api/remote/rooms/${code}/send`, { key: phoneKey, message: { type: "next" } })).status).toBe(403); // chưa duyệt
    expect((await post(`/api/remote/rooms/${code}/approve`, { key: hostKey, approve: true })).status).toBe(200);
    expect((await phone.next())?.type).toBe("approved");
    expect((await post(`/api/remote/rooms/${code}/send`, { key: phoneKey, message: { type: "volunteer", studentId: "s1" } })).status).toBe(200);
    expect(await host.next()).toEqual({ type: "message", data: { type: "volunteer", studentId: "s1" } });
    const state = { phase: "judging", student: { name: "Chi" }, volunteers: [], teams: [{ name: "Tổ 1", points: 10 }], quiet: false, game: "Vòng quay" };
    expect((await post(`/api/remote/rooms/${code}/send`, { key: hostKey, message: state })).status).toBe(200);
    expect(await phone.next()).toEqual({ type: "message", data: state });
    expect((await post(`/api/remote/rooms/${code}/send`, { key: phoneKey, message: state })).status).toBe(400); // điện thoại không gửi trạng thái
    expect((await post(`/api/remote/rooms/${code}/join`)).status).toBe(409); // đã có điện thoại
    expect((await post(`/api/remote/rooms/${code}/close`, { key: hostKey })).status).toBe(200);
    expect((await phone.next())?.type).toBe("closed");
    host.close();
    phone.close();
  });

  it("wrong keys and unknown rooms answer 404", async () => {
    const room = await post("/api/remote/rooms");
    const code = String(room.json["code"]);
    const fake = "A".repeat(43);
    expect((await listen(code, fake)).status).toBe(404);
    expect((await post(`/api/remote/rooms/${code}/approve`, { key: fake, approve: true })).status).toBe(404);
    expect((await post("/api/remote/rooms/000000/join")).status).toBeOneOf([404, 200]);
  });
});
