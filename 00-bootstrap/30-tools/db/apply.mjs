#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/db/apply.mjs
 * @purpose pnpm db:apply [--roles] [--seed]: áp 05-source/database theo apply-order.json vào MIGRATOR_DATABASE_URL (hoặc DATABASE_URL);
 *   nếu .env chỉ có classplay_app thì hỏi mật khẩu superuser postgres một lần để cấp MIGRATOR_DATABASE_URL. Không bao giờ in mật khẩu.
 * @exports -
 * @reuses lib/apply-plan, lib/executor, prompt-hidden
 * @standards SQL-01, SEC-01, SEC-10
 * @change openspec/changes/db-data-layer
 */
import { randomBytes } from "node:crypto";
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { applyAll, applyRoles, readOrder } from "./lib/apply-plan.mjs";
import { describeUrl, pgExecutor } from "./lib/executor.mjs";
import { askHidden } from "./prompt-hidden.mjs";

const ENV_FILE = join(import.meta.dirname, "..", "..", "..", ".env");

/** Cấp mật khẩu cho classplay_migrator bằng tài khoản postgres và ghi MIGRATOR_DATABASE_URL vào .env. */
async function ensureMigratorUrl(baseUrl) {
  const w = describeUrl(baseUrl);
  if (w.user !== "classplay_app") return baseUrl;
  console.log("db:apply — .env chưa có MIGRATOR_DATABASE_URL (classplay_app không có quyền chạy migration).");
  const suPass = await askHidden("Mật khẩu superuser postgres (một lần để cấp MIGRATOR_DATABASE_URL): ");
  const pass = randomBytes(24).toString("base64url");
  const su = new pg.Client({ host: w.host, port: Number(w.port), database: w.database, user: "postgres", password: suPass, connectionTimeoutMillis: 8000 });
  try {
    await su.connect();
    await su.query("begin; set local log_statement = 'none'");
    const lit = await su.query("select format('alter role classplay_migrator with login inherit password %L', $1::text) as sql", [pass]);
    await su.query(lit.rows[0].sql);
    await su.query("grant classplay_owner to classplay_migrator");
    await su.query("commit");
  } finally {
    await su.end().catch(() => undefined);
  }
  const migUrl = `postgres://classplay_migrator:${encodeURIComponent(pass)}@${w.host}:${w.port}/${encodeURIComponent(w.database)}`;
  appendFileSync(ENV_FILE, `\nMIGRATOR_DATABASE_URL=${migUrl}\n`, "utf8");
  console.log("db:apply — đã lưu MIGRATOR_DATABASE_URL vào .env.");
  return migUrl;
}

const rawUrl = process.env.MIGRATOR_DATABASE_URL || process.env.DATABASE_URL;
if (!rawUrl) {
  console.error("db:apply — thiếu DATABASE_URL trong .env (xem pnpm db:ping).");
  process.exit(1);
}
const args = new Set(process.argv.slice(2));
const url = await ensureMigratorUrl(rawUrl);
const where = describeUrl(url);
const db = await pgExecutor(url);
try {
  const order = readOrder();
  if (args.has("--roles")) { await applyRoles(db, order); console.log("roles: ok"); }
  const out = await applyAll(db, order, { seed: args.has("--seed") });
  for (const r of out) console.log(`${r.action.padEnd(8)} ${r.file}`);
  console.log(`db:apply OK — ${where.host}:${where.port}/${where.database} (user ${where.user})`);
} catch (e) {
  console.error(`db:apply FAIL — ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
} finally {
  await db.close();
}
