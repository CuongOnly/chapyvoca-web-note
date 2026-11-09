/**
 * @file 05-source/backend/server/test/core/db.int.test.ts
 * @purpose core/db: withRequest từ chối thiếu ngữ cảnh, ROLLBACK khi lỗi; trên PGlite (lược đồ thật, vai trò classplay_app) gọi api.* / đọc report.* đúng trường
 * @exports -
 * @reuses 00-bootstrap/30-tools/db/lib/apply-plan.mjs, @electric-sql/pglite
 * @standards CC-13, TS-03 (synthetic data only), SEC-22
 * @change openspec/changes/db-data-layer
 */
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { callFunction } from "../../src/core/db/call-function";
import type { PoolLike } from "../../src/core/db/pool";
import { readView } from "../../src/core/db/read-view";
import { withRequest } from "../../src/core/db/with-request";
import { applyAll, applyRoles, readOrder } from "../../../../../00-bootstrap/30-tools/db/lib/apply-plan.mjs";

/** Pool giả ghi lại câu lệnh. */
function spyPool(fail?: string): { pool: PoolLike; log: string[]; released: boolean[] } {
  const log: string[] = [];
  const released: boolean[] = [];
  const pool: PoolLike = {
    connect: () => Promise.resolve({
      query: (text: string) => { log.push(text); return text === fail ? Promise.reject(new Error("boom")) : Promise.resolve({ rows: [] }); },
      release: (d?: boolean) => { released.push(d ?? false); },
    }),
    end: () => Promise.resolve(),
  };
  return { pool, log, released };
}

describe("withRequest", () => {
  it("refuses to run without school and user", async () => {
    const s = spyPool();
    await expect(withRequest(s.pool, { schoolId: "", userId: "t" }, () => Promise.resolve(1))).rejects.toThrow(/missing/);
    await expect(withRequest(s.pool, { schoolId: "6f1c7a3e-0000-4000-8000-000000000001", userId: "" }, () => Promise.resolve(1))).rejects.toThrow(/missing/);
    expect(s.log).toEqual([]);
  });

  it("calls begin_request first and rolls back on error", async () => {
    const s = spyPool();
    await expect(withRequest(s.pool, { schoolId: "6f1c7a3e-0000-4000-8000-000000000001", userId: "t" }, () => Promise.reject(new Error("x")))).rejects.toThrow("x");
    expect(s.log[0]).toBe("begin");
    expect(s.log[1]).toMatch(/^select api\.begin_request\(\$1::uuid, \$2::text\)$/);
    expect(s.log.at(-1)).toBe("rollback");
    expect(s.released).toEqual([false]);
  });

  it("rejects function and view names that are not api.* / report.*", async () => {
    const s = spyPool();
    const ctx = { schoolId: "6f1c7a3e-0000-4000-8000-000000000001", userId: "t" };
    await expect(withRequest(s.pool, ctx, (tx) => callFunction(tx, "select api.x(); drop table y", [], z.unknown()))).rejects.toThrow(/bad call/);
    await expect(withRequest(s.pool, ctx, (tx) => readView(tx, "select * from report.t; delete from x limit 1", [], z.unknown()))).rejects.toThrow(/bad query/);
    await expect(withRequest(s.pool, ctx, (tx) => readView(tx, "select * from report.t where a = $1 order by a desc, (select 1) limit 5", [1], z.unknown()))).rejects.toThrow(/bad query/); // order by chỉ nhận tên cột
    await expect(withRequest(s.pool, ctx, (tx) => readView(tx, "select count(*) as n, x from report.t limit 1", [], z.unknown()))).rejects.toThrow(/bad query/);
  });
});

describe("core/db on the real schema (PGlite, role classplay_app)", () => {
  const db = new PGlite();
  const exec = { exec: async (q: string) => { await db.exec(q); }, query: (q: string, p?: unknown[]) => db.query(q, p) };
  const pool: PoolLike = { connect: () => Promise.resolve({ query: (q, v) => db.query(q, v ? [...v] : undefined), release: () => undefined }), end: () => Promise.resolve() };
  let schoolA = "";
  let schoolB = "";

  beforeAll(async () => {
    const order = readOrder();
    await applyRoles(exec, order);
    await applyAll(exec, order);
    const a = await db.query<{ id: string }>("select maint.create_school('Trường A') as id");
    const b = await db.query<{ id: string }>("select maint.create_school('Trường B') as id");
    schoolA = a.rows[0]?.id ?? "";
    schoolB = b.rows[0]?.id ?? "";
    await db.exec("set role classplay_app");
  }, 60_000);
  afterAll(async () => { await db.close(); });

  it("creates a class through api.* and reads it back only in its own school", async () => {
    const id = await withRequest(pool, { schoolId: schoolA, userId: "teacher-a" }, (tx) => callFunction(tx, "select api.create_class($1, $2) as v", ["2A", "g1-2"], z.uuid()));
    const row = z.object({ class_id: z.string(), name: z.string(), grade_band: z.string(), student_count: z.number() });
    const mine = await withRequest(pool, { schoolId: schoolA, userId: "teacher-a" }, (tx) => readView(tx, "select * from report.classes where class_id = $1 limit 1", [id], row));
    expect(mine.map((r) => r.name)).toEqual(["2A"]);
    const other = await withRequest(pool, { schoolId: schoolB, userId: "teacher-b" }, (tx) => readView(tx, "select * from report.classes limit 100", [], row));
    expect(other).toEqual([]);
  });

  it("app role cannot read tables directly", async () => {
    await expect(db.query("select * from app.classes")).rejects.toThrow(/permission denied/);
  });
});
