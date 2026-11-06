/**
 * @file 05-source/shared/testing/src/db/pg-harness.ts
 * @purpose CSDL mới cho mỗi file test (PGlite = PostgreSQL 18 trong bộ nhớ): vai trò + áp toàn bộ 05-source/database; pool chạy bằng classplay_app; tạo trường giả
 * @exports TestDb, withTestDb
 * @reuses @electric-sql/pglite, 00-bootstrap/30-tools/db/lib/apply-plan.mjs
 * @standards CC-13, TS-03 (synthetic data only), SEC-22 (test chạy đúng vai trò app)
 * @change openspec/changes/server-core
 */
import { PGlite } from "@electric-sql/pglite";
import { applyAll, applyRoles, readOrder } from "../../../../../00-bootstrap/30-tools/db/lib/apply-plan.mjs";

/** Kết nối giả kiểu pg (query + release). */
interface TestClient {
  query(text: string, values?: readonly unknown[]): Promise<{ readonly rows: readonly Record<string, unknown>[] }>;
  release(destroy?: boolean): void;
}

/** CSDL test. */
export interface TestDb {
  /** Pool kiểu pg, mọi câu lệnh chạy bằng vai trò classplay_app. */
  readonly pool: { connect(): Promise<TestClient>; end(): Promise<void> };
  /** Tạo một trường (bằng quyền bảo trì) và trả id. */
  newSchool(name: string): Promise<string>;
  /** Đóng CSDL. */
  close(): Promise<void>;
}

/** Dựng CSDL test đã áp lược đồ. */
export async function withTestDb(): Promise<TestDb> {
  const db = new PGlite();
  const exec = { exec: async (q: string) => { await db.exec(q); }, query: (q: string, p?: unknown[]) => db.query(q, p) };
  const order = readOrder();
  await applyRoles(exec, order);
  await applyAll(exec, order);
  await db.exec("set role classplay_app");
  const client: TestClient = {
    query: async (text, values) => db.query<Record<string, unknown>>(text, values ? [...values] : undefined),
    release: () => undefined,
  };
  return {
    pool: { connect: () => Promise.resolve(client), end: () => Promise.resolve() },
    async newSchool(name) {
      await db.exec("reset role");
      const r = await db.query<{ id: string }>("select maint.create_school($1) as id", [name]);
      await db.exec("set role classplay_app");
      return r.rows[0]?.id ?? "";
    },
    close: () => db.close(),
  };
}
