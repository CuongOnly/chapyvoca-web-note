#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/db/run-sql-tests.mjs
 * @purpose pnpm test:db: CSDL mới → vai trò → áp toàn bộ → chạy từng file 90-tests (mỗi file tự tạo dữ liệu giả), in "ok: …".
 *   Có TEST_DATABASE_URL (tên CSDL phải chứa "test", superuser) thì chạy trên PostgreSQL thật; không thì PGlite trong bộ nhớ.
 * @exports -
 * @reuses lib/apply-plan, lib/executor
 * @standards CC-13, TS-03 (synthetic data only), SEC-01
 * @change openspec/changes/db-data-layer
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DB_ROOT, applyAll, applyRoles, readOrder } from "./lib/apply-plan.mjs";
import { describeUrl, pgExecutor, pgliteExecutor } from "./lib/executor.mjs";

const url = process.env.TEST_DATABASE_URL;
if (url && !/test/i.test(describeUrl(url).database)) {
  console.error("test:db — TEST_DATABASE_URL phải trỏ tới CSDL có chữ 'test' trong tên (test tạo và xoá dữ liệu).");
  process.exit(1);
}
const db = url ? await pgExecutor(url) : await pgliteExecutor();
console.log(`test:db on ${url ? `${describeUrl(url).host}/${describeUrl(url).database}` : "PGlite (in-memory)"}`);
const read = (f) => readFileSync(join(DB_ROOT, f), "utf8");

/** Chạy một file test; trả các nhãn ok hoặc ném lỗi có tên file. */
async function runTest(file) {
  await db.exec("reset role; select set_config('t.ok', '', false);");
  try {
    await db.exec(read(file));
  } catch (e) {
    await db.exec("rollback; reset role;").catch(() => undefined);
    throw new Error(`${file}: ${e instanceof Error ? e.message : String(e)}`);
  }
  await db.exec("reset role;");
  const r = await db.query("select current_setting('t.ok', true) as ok");
  return String(r.rows[0]?.ok ?? "").split("\n").filter(Boolean);
}

let passed = 0;
try {
  const order = readOrder();
  await applyRoles(db, order);
  await applyAll(db, order, { seed: true });
  const again = await applyAll(db, order, { seed: true }); // áp lại: file một-lần bỏ qua, hàm/view/quyền thay thế được
  if (again.some((r) => r.action === "applied")) throw new Error("áp lại lần hai vẫn chạy file một-lần");
  console.log("ok: re-apply is idempotent");
  await db.exec(read("90-tests/_harness.sql"));
  for (const file of order.tests) {
    const labels = await runTest(file);
    if (labels.length === 0) throw new Error(`${file}: không có kiểm tra nào chạy`);
    for (const l of labels) console.log(`ok: ${l}`);
    passed += labels.length;
  }
  console.log(`ALL DATA-LAYER TESTS PASSED (${passed} checks, ${order.tests.length} files)`);
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e));
  process.exitCode = 1;
} finally {
  await db.close();
}
