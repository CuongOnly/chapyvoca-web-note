/**
 * @file 05-source/backend/server/test/helpers/test-app.ts
 * @purpose Dựng app thật trên CSDL test: resolver đăng nhập GIẢ đọc header x-test-user (chỉ trong test) → giáo viên của một trường
 * @exports ORIGIN, TestApp, startTestApp, as
 * @reuses core/app/build-app, shared/testing (withTestDb)
 * @standards CC-13, TS-03 (synthetic data only)
 * @change openspec/changes/server-core
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

/** Origin được phép trong test. */
export const ORIGIN = "http://localhost:5173";

/** App + CSDL + hai trường giả. */
export interface TestApp { readonly app: FastifyInstance; readonly db: TestDb; readonly schoolA: string; readonly schoolB: string }

/** Header đăng nhập giả: "<userId>@<schoolId>". */
export function as(userId: string, schoolId: string): Record<string, string> {
  return { "x-test-user": userId + "@" + schoolId, origin: ORIGIN };
}

/** Khởi động app test. */
export async function startTestApp(): Promise<TestApp> {
  const db = await withTestDb();
  const schoolA = await db.newSchool("Trường A");
  const schoolB = await db.newSchool("Trường B");
  const auth = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const h = req.headers["x-test-user"];
    if (typeof h !== "string") return Promise.resolve(null);
    const [id = "", schoolId = ""] = h.split("@");
    const role = req.headers["x-test-role"] === "platform_admin" ? "platform_admin" : "teacher";
    return Promise.resolve({ id, schoolId, role });
  };
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN });
  const app = await buildApp(config, { pool: db.pool, auth, ping: () => ping(db.pool) }, { logger: false });
  return { app, db, schoolA, schoolB };
}
