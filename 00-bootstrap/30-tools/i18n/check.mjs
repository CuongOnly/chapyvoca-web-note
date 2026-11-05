/**
 * @file 00-bootstrap/30-tools/i18n/check.mjs
 * @purpose Gate: every vi.json key exists in en.json with the same {params}, no empty English, no extra keys, plural pairs complete
 *   pnpm i18n:check [root=05-source]   → prints `file:key reason`, exits 1 on any problem
 * @change openspec/changes/add-i18n-vi-en
 */
import { findPairs, loadJson, paramsOf } from "./dictionaries.mjs";

/** English needs both plural forms when either dictionary uses `<key>.one|other`. */
function pluralProblems(vi, en, file) {
  const bases = new Set([...Object.keys(vi), ...Object.keys(en)].filter((k) => /\.(one|other)$/.test(k)).map((k) => k.replace(/\.(one|other)$/, "")));
  return [...bases].flatMap((b) => ["one", "other"].filter((f) => !Object.hasOwn(en, `${b}.${f}`)).map((f) => `${file}:${b}.${f} missing (plural)`));
}

/** Problems for one vi/en pair. */
function problemsOf(pair) {
  if (!pair.hasEn) return [`${pair.en} missing file`];
  const vi = loadJson(pair.vi);
  const en = loadJson(pair.en);
  const out = [];
  for (const [key, text] of Object.entries(vi)) {
    if (/\.(one|other)$/.test(key)) continue; // handled by pluralProblems
    if (!Object.hasOwn(en, key)) out.push(`${pair.en}:${key} missing`);
    else if (en[key].trim() === "") out.push(`${pair.en}:${key} empty`);
    else if (paramsOf(text).join() !== paramsOf(en[key]).join()) out.push(`${pair.en}:${key} params {${paramsOf(text).join(",")}} ≠ {${paramsOf(en[key]).join(",")}}`);
  }
  for (const key of Object.keys(en)) if (!Object.hasOwn(vi, key) && !/\.(one|other)$/.test(key)) out.push(`${pair.en}:${key} extra (not in vi.json)`);
  return [...out, ...pluralProblems(vi, en, pair.en)];
}

const problems = findPairs(process.argv[2] ?? "05-source").flatMap(problemsOf);
for (const p of problems) console.error(p);
if (problems.length) {
  console.error(`i18n:check — ${problems.length} problem(s)`);
  process.exit(1);
}
