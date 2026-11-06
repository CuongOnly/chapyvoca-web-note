/**
 * @file 00-bootstrap/30-tools/i18n/extract.mjs
 * @purpose Write i18n-catalog.json: every code key with vi/en text, params and source file (input of the translation manager, ADR-0013)
 *   pnpm i18n:extract [root=05-source] [out=i18n-catalog.json]
 * @change openspec/changes/add-translation-manager
 */
import { writeFileSync } from "node:fs";
import { buildCatalog } from "./catalog.mjs";

const [root = "05-source", out = "i18n-catalog.json"] = process.argv.slice(2);
try {
  const rows = buildCatalog(root);
  writeFileSync(out, `${JSON.stringify(rows, null, 2)}\n`);
  console.log(`wrote ${out}: ${rows.length} keys, ${rows.filter((r) => !r.en).length} without English`);
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
}
