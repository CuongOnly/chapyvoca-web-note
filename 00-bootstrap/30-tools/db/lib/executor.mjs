/**
 * @file 00-bootstrap/30-tools/db/lib/executor.mjs
 * @purpose Bộ thực thi SQL chung { exec, query, close } cho node-postgres (CSDL thật) và PGlite (Postgres nhúng, chỉ cho test:db cục bộ)
 * @exports pgExecutor, pgliteExecutor, describeUrl
 * @reuses pg, @electric-sql/pglite (dev)
 * @standards SEC-01 (không in mật khẩu / chuỗi kết nối), SEC-10 (bí mật chỉ qua môi trường)
 * @change openspec/changes/db-data-layer
 */
import pg from "pg";

/** Mô tả an toàn của URL kết nối (máy/cổng/CSDL/người dùng — không mật khẩu). */
export function describeUrl(url) {
  try {
    const u = new URL(url);
    return { host: u.hostname, port: u.port || "5432", database: decodeURIComponent(u.pathname.slice(1)), user: decodeURIComponent(u.username) };
  } catch { return { host: "?", port: "?", database: "?", user: "?" }; }
}

/** Kết nối PostgreSQL thật. */
export async function pgExecutor(url) {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 8000 });
  await client.connect();
  return {
    exec: async (sql) => { await client.query(sql); },
    query: (sql, params) => client.query(sql, params),
    close: () => client.end(),
  };
}

/** PostgreSQL nhúng trong bộ nhớ (WASM) — chỉ để chạy test SQL khi không có máy chủ. */
export async function pgliteExecutor() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  return {
    exec: async (sql) => { await db.exec(sql); },
    query: (sql, params) => db.query(sql, params),
    close: () => db.close(),
  };
}
