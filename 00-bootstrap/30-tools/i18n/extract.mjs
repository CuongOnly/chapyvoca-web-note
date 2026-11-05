/**
 * @file 00-bootstrap/30-tools/i18n/extract.mjs
 * @purpose Write i18n-catalog.json: every code key with vi/en text, params and source file (input of the translation manager, ADR-0013)
 *   pnpm i18n:extract [root=05-source] [out=i18n-catalog.json]
 * @change openspec/changes/add-i18n-vi-en
 */
import { writeFileSync } from "node:fs";
import { findPairs, loadJson, paramsOf } from "./dictionaries.mjs";

const [root = "05-source", out = "i18n-catalog.json"] = process.argv.slice(2);
const rows = findPairs(root).flatMap((pair) => {
  const vi = loadJson(pair.vi);
  const en = pair.hasEn ? loadJson(pair.en) : {};
  return Object.entries(vi).map(([key, text]) => ({ key, source: "code", vi: text, en: Object.hasOwn(en, key) ? en[key] : "", params: paramsOf(text), file: pair.vi }));
});
rows.sort((a, b) => a.key.localeCompare(b.key));
const dupes = rows.filter((r, i) => i > 0 && rows[i - 1].key === r.key).map((r) => r.key);
if (dupes.length) {
  console.error(`i18n:extract — duplicate keys across packages: ${[...new Set(dupes)].join(", ")}`);
  process.exit(1);
}
writeFileSync(out, `${JSON.stringify(rows, null, 2)}\n`);
console.log(`wrote ${out}: ${rows.length} keys, ${rows.filter((r) => !r.en).length} without English`);
