#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/db/db-ping.mjs
 * @purpose Kiểm tra kết nối PostgreSQL bằng DATABASE_URL lấy từ môi trường (pnpm db:ping chạy `node --env-file=.env`):
 *   in ra máy chủ / CSDL / phiên bản / người dùng — KHÔNG BAO GIỜ in mật khẩu hay chuỗi kết nối (SEC-01)
 * @exports -
 * @reuses pg
 * @standards SEC-01 (không S1 trong log), SEC-10 (bí mật chỉ qua môi trường)
 * @change openspec/changes/db-data-layer
 */
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("db:ping — thiếu DATABASE_URL. Tạo file .env ở thư mục gốc: DATABASE_URL=postgres://<user>:<mật khẩu>@192.168.24.2:5432/ChapySync");
  process.exit(1);
}
let where = "(không đọc được địa chỉ)";
try { const u = new URL(url); where = `${u.hostname}:${u.port || "5432"}/${decodeURIComponent(u.pathname.slice(1))} (user ${decodeURIComponent(u.username)})`; } catch { /* in lỗi chung bên dưới */ }
const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 5000, statement_timeout: 5000 });
try {
  await client.connect();
  const r = await client.query("select version() as v, current_database() as db, current_user as usr");
  const row = r.rows[0] ?? {};
  console.log(`db:ping OK — ${where}\n  ${String(row.v).split(",")[0]}\n  database=${String(row.db)} user=${String(row.usr)}`);
} catch (e) {
  const code = e && typeof e === "object" && "code" in e ? String(e.code) : "unknown";
  const hint = code === "28P01" ? "sai mật khẩu" : code === "3D000" ? "CSDL không tồn tại" : code === "ECONNREFUSED" ? "cổng đóng" : code === "28000" ? "pg_hba.conf chưa cho máy này" : "xem mã lỗi";
  console.error(`db:ping FAIL — ${where}: ${code} (${hint})`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
