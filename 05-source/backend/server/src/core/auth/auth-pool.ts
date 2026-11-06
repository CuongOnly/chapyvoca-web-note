/**
 * @file 05-source/backend/server/src/core/auth/auth-pool.ts
 * @purpose pg Pool riêng cho Better Auth: vai trò classplay_auth, search_path = auth (không chạm schema app)
 * @exports createAuthPool
 * @reuses pg
 * @standards SEC-22 (quyền tối thiểu, tách vai trò), SEC-11
 * @change openspec/changes/server-auth
 */
import pg from "pg";

const MAX = 5;
const STATEMENT_TIMEOUT_MS = 5000;

/** Pool cho schema auth. */
export function createAuthPool(connectionString: string): pg.Pool {
  return new pg.Pool({ connectionString, max: MAX, statement_timeout: STATEMENT_TIMEOUT_MS, options: "-c search_path=auth", application_name: "chapyvoca-auth" });
}
