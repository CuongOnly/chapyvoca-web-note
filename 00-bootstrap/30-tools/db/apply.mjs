#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/db/apply.mjs
 * @purpose pnpm db:apply [--roles] [--seed]: áp 05-source/database theo apply-order.json vào DATABASE_URL (từ .env);
 *   --roles tạo vai trò (cần superuser), --seed thêm dữ liệu dev giả. Không bao giờ in mật khẩu.
 * @exports -
 * @reuses lib/apply-plan, lib/executor
 * @standards SQL-01, SEC-01, SEC-10
 * @change openspec/changes/db-data-layer
 */
import { applyAll, applyRoles, readOrder } from "./lib/apply-plan.mjs";
import { describeUrl, pgExecutor } from "./lib/executor.mjs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("db:apply — thiếu DATABASE_URL trong .env (xem pnpm db:ping).");
  process.exit(1);
}
const args = new Set(process.argv.slice(2));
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
