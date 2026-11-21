/**
 * @file 05-source/backend/server/src/core/auth/auth-pool.ts
 * @purpose pg Pool riêng cho Better Auth: vai trò classplay_auth, search_path = auth (không chạm schema app). search_path đặt ở vai trò (00-roles/roles.sql); kết nối thẳng còn gửi kèm tham số khởi động cho chắc — pooler (Neon "-pooler" / PgBouncer) từ chối tham số đó nên bỏ
 * @exports createAuthPool, isPoolerUrl
 * @reuses pg
 * @standards SEC-22 (quyền tối thiểu, tách vai trò), SEC-11
 * @change openspec/changes/server-auth
 */
import pg from "pg";

const MAX = 5;
const STATEMENT_TIMEOUT_MS = 5000;

/** Chuỗi kết nối qua pooler (Neon đặt "-pooler" trong host) — pooler không nhận `options` lúc khởi động. */
export function isPoolerUrl(connectionString: string): boolean {
  try {
    return new URL(connectionString).hostname.includes("-pooler");
  } catch {
    return false;
  }
}

/** Pool cho schema auth. */
export function createAuthPool(connectionString: string): pg.Pool {
  const base = { connectionString, max: MAX, statement_timeout: STATEMENT_TIMEOUT_MS, application_name: "chapyvoca-auth" };
  return new pg.Pool(isPoolerUrl(connectionString) ? base : { ...base, options: "-c search_path=auth" });
}
