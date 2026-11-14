#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/db/setup-env.mjs
 * @purpose pnpm db:setup-env — người vận hành chạy MỘT lần: hỏi tài khoản superuser (không hiện mật khẩu), sinh mật khẩu ngẫu nhiên cho classplay_app/classplay_auth/classplay_maint,
 *   ALTER ROLE … PASSWORD, rồi tạo .env (DATABASE_URL = app, AUTH_DATABASE_URL = auth, BETTER_AUTH_SECRET, PUBLIC_URL, ALLOWED_ORIGINS).
 *   Không in bất kỳ bí mật nào; không ghi đè .env đã có; mật khẩu superuser không lưu ở đâu.
 * @exports -
 * @reuses pg, node:crypto, prompt-hidden
 * @standards SEC-10, SEC-11 (bí mật chỉ trong .env, ngoài git), SEC-22 (server chạy bằng vai trò tối thiểu, không superuser)
 * @change openspec/changes/add-admin-console
 */
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { ask, askHidden } from "./prompt-hidden.mjs";

const ENV = join(import.meta.dirname, "..", "..", "..", ".env");
const secret = (bytes) => randomBytes(bytes).toString("base64url");
const url = (user, pass, host, port, db) => `postgres://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${encodeURIComponent(db)}`;

if (existsSync(ENV)) {
  console.error("db:setup-env — .env đã tồn tại; không ghi đè. Xoá hoặc đổi tên nó nếu muốn tạo lại.");
  process.exit(1);
}
const host = (await ask("Máy chủ PostgreSQL [127.0.0.1]: ")) || "127.0.0.1";
const port = (await ask("Cổng [5432]: ")) || "5432";
const db = (await ask("Tên CSDL [ChapySync]: ")) || "ChapySync";
const su = (await ask("Tài khoản superuser [postgres]: ")) || "postgres";
const suPass = await askHidden("Mật khẩu superuser (không hiện): ");
const client = new pg.Client({ host, port: Number(port), database: db, user: su, password: suPass, connectionTimeoutMillis: 8000 });
try {
  await client.connect();
  await client.query("begin");
  await client.query("set local log_statement = 'none'"); // mật khẩu không bao giờ vào log máy chủ
  const passwords = { classplay_app: secret(24), classplay_auth: secret(24), classplay_maint: secret(24), classplay_migrator: secret(24) };
  for (const [role, pass] of Object.entries(passwords)) {
    const exists = await client.query("select 1 from pg_roles where rolname = $1", [role]);
    if (exists.rowCount === 0) throw new Error(`vai trò ${role} chưa có — chạy pnpm db:apply --roles trước`);
    const lit = await client.query("select format('alter role %I with login password %L', $1::text, $2::text) as sql", [role, pass]);
    await client.query(lit.rows[0].sql);
  }
  await client.query("commit");
  writeFileSync(ENV, [
    "# Tạo bởi pnpm db:setup-env — KHÔNG commit, KHÔNG gửi file này cho ai.",
    `DATABASE_URL=${url("classplay_app", passwords.classplay_app, host, port, db)}`,
    `AUTH_DATABASE_URL=${url("classplay_auth", passwords.classplay_auth, host, port, db)}`,
    `MAINT_DATABASE_URL=${url("classplay_maint", passwords.classplay_maint, host, port, db)}`,
    `MIGRATOR_DATABASE_URL=${url("classplay_migrator", passwords.classplay_migrator, host, port, db)}`,
    `BETTER_AUTH_SECRET=${secret(48)}`,
    "PUBLIC_URL=http://localhost:5173",
    "ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174",
    "",
  ].join("\n"), { encoding: "utf8", mode: 0o600 });
  console.log(`db:setup-env OK — đã đặt mật khẩu cho classplay_app, classplay_auth, classplay_maint và tạo .env (${host}:${port}/${db}). Không có bí mật nào được in ra.`);
} catch (e) {
  const code = e && typeof e === "object" && "code" in e ? String(e.code) : "";
  console.error(`db:setup-env FAIL — ${code} ${e instanceof Error ? e.message.replaceAll(suPass, "***") : String(e)}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
