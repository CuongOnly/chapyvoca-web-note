#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/i18n/publish.mjs
 * @purpose pnpm i18n:publish — lúc deploy: đăng mọi khoá code (vi/en/params) vào danh mục bản dịch bằng maint.publish_code_messages (vai trò classplay_maint, MAINT_DATABASE_URL)
 * @exports -
 * @reuses catalog.mjs, pg
 * @standards ADR-0013 §2, SEC-22 (vai trò bảo trì riêng), SEC-01 (không in chuỗi kết nối)
 * @change openspec/changes/add-translation-manager
 */
import pg from "pg";
import { buildCatalog } from "./catalog.mjs";

const url = process.env.MAINT_DATABASE_URL;
if (!url) {
  console.error("i18n:publish — thiếu MAINT_DATABASE_URL trong .env (pnpm db:setup-env tạo nó).");
  process.exit(1);
}
const rows = buildCatalog("05-source").map(({ key, vi, en, params }) => ({ key, vi, en, params }));
const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 8000 });
try {
  await client.connect();
  await client.query("begin");
  const r = await client.query("select maint.publish_code_messages($1::jsonb) as n", [JSON.stringify(rows)]);
  await client.query("commit");
  console.log(`i18n:publish OK — ${rows.length} code keys (${String(r.rows[0]?.n ?? 0)} written), ${rows.filter((x) => !x.en).length} without English`);
} catch (e) {
  await client.query("rollback").catch(() => undefined);
  console.error(`i18n:publish FAIL — ${e && typeof e === "object" && "code" in e ? String(e.code) : ""} ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
