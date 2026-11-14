/**
 * @file 00-bootstrap/30-tools/db/lib/apply-plan.mjs
 * @purpose Lõi áp SQL dùng chung cho db:apply và test:db: đọc apply-order.json, kiểm tra mọi file .sql đều có tên,
 *   áp theo thứ tự (một-lần có sổ sha256 / lặp lại / seed), mỗi file một giao dịch. Bộ thực thi trừu tượng (pg hoặc PGlite).
 * @exports DB_ROOT, readOrder, listMissing, applyRoles, applyAll
 * @reuses -
 * @standards SQL-01 (migration viết tay, có thứ tự), SEC-01 (không in chuỗi kết nối)
 * @change openspec/changes/db-data-layer
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

/** Thư mục gốc của SQL. */
export const DB_ROOT = join(import.meta.dirname, "..", "..", "..", "..", "05-source", "database");

/** Đọc thứ tự áp dụng. */
export function readOrder() {
  return JSON.parse(readFileSync(join(DB_ROOT, "apply-order.json"), "utf8"));
}

/** Các file .sql có trong cây nhưng KHÔNG có trong apply-order.json (quên khai báo). */
export function listMissing(order) {
  const named = new Set([...order.roles, ...order.apply, ...order.seeds, ...order.tests, "90-tests/_harness.sql"]);
  const all = [];
  const walk = (dir) => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walk(p); else if (n.endsWith(".sql")) all.push(relative(DB_ROOT, p).split(sep).join("/")); } };
  walk(DB_ROOT);
  return all.filter((f) => !named.has(f));
}

const REPEATABLE = /^(40|50|60)-/;
const read = (file) => readFileSync(join(DB_ROOT, file), "utf8");
const sha = (text) => createHash("sha256").update(text).digest("hex");

/** Áp file vai trò (cần quyền superuser/CREATEROLE). */
export async function applyRoles(db, order) {
  for (const f of order.roles) await db.exec(read(f));
}

/** Đọc sổ đã áp (rỗng khi CSDL mới). */
async function ledger(db) {
  await db.exec("set role classplay_owner;");
  const r = await db.query("select to_regclass('app.schema_migrations') is not null as ok");
  if (!r.rows[0]?.ok) return new Map();
  const rows = await db.query("select file, sha256 from app.schema_migrations");
  return new Map(rows.rows.map((x) => [x.file, x.sha256]));
}

/** Áp một file trong một giao dịch, với vai trò owner; ghi sổ các file một-lần (kể cả file chờ trước khi sổ tồn tại) trong cùng giao dịch. */
async function applyFile(db, file, text, pending) {
  await db.exec("begin; set local role classplay_owner;");
  try {
    await db.exec(text);
    const has = await db.query("select to_regclass('app.schema_migrations') is not null as ok");
    if (has.rows[0]?.ok) {
      for (const [f, h] of pending) await db.query("insert into app.schema_migrations (file, sha256) values ($1, $2)", [f, h]);
      pending.length = 0;
    }
    await db.exec("commit;");
  } catch (e) {
    await db.exec("rollback;");
    throw new Error(`${file}: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** Áp toàn bộ (và seed nếu yêu cầu). Trả danh sách { file, action } để in. */
export async function applyAll(db, order, { seed = false } = {}) {
  const missing = listMissing(order);
  if (missing.length > 0) throw new Error(`file .sql chưa khai báo trong apply-order.json: ${missing.join(", ")}`);
  const files = seed ? [...order.apply, ...order.seeds] : order.apply;
  const done = await ledger(db);
  const out = [];
  const pending = [];
  for (const file of files) {
    const text = read(file);
    const once = !REPEATABLE.test(file);
    if (once && done.has(file)) {
      if (done.get(file) !== sha(text)) throw new Error(`${file} đã áp nhưng nội dung đã đổi — viết migration mới trong 70-migrations thay vì sửa file cũ`);
      out.push({ file, action: "skip" });
      continue;
    }
    if (once) pending.push([file, sha(text)]);
    await applyFile(db, file, text, pending);
    out.push({ file, action: once ? "applied" : "replaced" });
  }
  return out;
}
