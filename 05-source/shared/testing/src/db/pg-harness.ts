/**
 * @file 05-source/shared/testing/src/db/pg-harness.ts
 * @purpose CSDL mới cho mỗi file test (PGlite = PostgreSQL 18 trong bộ nhớ): vai trò + áp toàn bộ 05-source/database; pool app (classplay_app) và pool auth (classplay_auth, search_path auth); tạo trường giả
 * @exports TestDb, withTestDb
 * @reuses @electric-sql/pglite, 00-bootstrap/30-tools/db/lib/apply-plan.mjs
 * @standards CC-13, TS-03 (synthetic data only), SEC-22 (test chạy đúng vai trò)
 * @change openspec/changes/server-auth
 */
import { PGlite } from "@electric-sql/pglite";
import { applyAll, applyRoles, readOrder } from "../../../../../00-bootstrap/30-tools/db/lib/apply-plan.mjs";

/** Kết quả kiểu pg (rows + rowCount + command cho Kysely của Better Auth). */
interface TestResult { readonly rows: Record<string, unknown>[]; readonly rowCount: number; readonly command: string }

/** Kết nối giả kiểu pg. */
interface TestClient {
  query(text: string, values?: readonly unknown[]): Promise<TestResult>;
  release(destroy?: boolean): void;
}

/** Pool giả kiểu pg. */
interface TestPool { connect(): Promise<TestClient>; end(): Promise<void> }

/** CSDL test. */
export interface TestDb {
  /** Pool vai trò classplay_app. */
  readonly pool: TestPool;
  /** Pool vai trò classplay_auth (schema auth) cho Better Auth. */
  readonly authPool: TestPool;
  /** Pool vai trò classplay_billing (chỉ ghi giao dịch ngân hàng — ADR-0019). */
  readonly billingPool: TestPool;
  /** Tạo một trường (bằng quyền bảo trì) và trả id. */
  newSchool(name: string): Promise<string>;
  /** Chạy SQL bằng superuser của test (dựng dữ liệu giả, vd. tài khoản quản trị). */
  asSuperuser(sql: string, params?: readonly unknown[]): Promise<void>;
  /** Đóng CSDL. */
  close(): Promise<void>;
}

type Role = "classplay_app" | "classplay_auth" | "classplay_billing";

/** Dựng CSDL test đã áp lược đồ. Một kết nối PGlite: vai trò đổi theo pool trước mỗi câu lệnh. */
export async function withTestDb(): Promise<TestDb> {
  const db = new PGlite();
  const exec = { exec: async (q: string) => { await db.exec(q); }, query: (q: string, p?: unknown[]) => db.query(q, p) };
  const order = readOrder();
  await applyRoles(exec, order);
  await applyAll(exec, order);
  let current: Role | "superuser" = "superuser";
  const use = async (role: Role): Promise<void> => {
    if (current === role) return;
    await db.exec(role === "classplay_auth" ? "set role classplay_auth; set search_path = auth" : `set role ${role}; set search_path = "$user", public`);
    current = role;
  };
  const poolFor = (role: Role): TestPool => {
    const client: TestClient = {
      async query(text, values) {
        await use(role);
        const r = await db.query<Record<string, unknown>>(text, values ? [...values] : undefined);
        return { rows: r.rows, rowCount: r.affectedRows ?? r.rows.length, command: text.trim().split(/\s/, 1)[0]?.toUpperCase() ?? "" };
      },
      release: () => undefined,
    };
    return { connect: () => Promise.resolve(client), end: () => Promise.resolve() };
  };
  return {
    pool: poolFor("classplay_app"),
    authPool: poolFor("classplay_auth"), billingPool: poolFor("classplay_billing"),
    async newSchool(name) {
      await db.exec("reset role; reset search_path");
      current = "superuser";
      const r = await db.query<{ id: string }>("select maint.create_school($1) as id", [name]);
      return r.rows[0]?.id ?? "";
    },
    async asSuperuser(sql, params) {
      await db.exec("reset role; reset search_path");
      current = "superuser";
      await db.query(sql, params ? [...params] : undefined);
    },
    close: () => db.close(),
  };
}
