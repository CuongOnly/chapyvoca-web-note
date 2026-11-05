/**
 * @file 00-bootstrap/30-tools/i18n/dictionaries.mjs
 * @purpose Find every `src/i18n/vi.json` under a root and load it with its sibling en.json (shared by check + extract)
 * @exports findPairs(root), loadJson(path), paramsOf(message)
 * @change openspec/changes/add-i18n-vi-en
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["node_modules", "dist", ".turbo"]);

/** Forward-slash path for stable output on every OS. */
const slash = (p) => p.replaceAll("\\", "/");

/** All `<pkg>/src/i18n/vi.json` files under root, sorted. */
function findVi(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP.has(name)) out.push(...findVi(p));
    } else if (name === "vi.json" && slash(dir).endsWith("/src/i18n")) out.push(p);
  }
  return out;
}

/** Parse a JSON dictionary; must be a flat object of strings. */
export function loadJson(path) {
  const data = JSON.parse(readFileSync(path, "utf8"));
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error(`${slash(path)}: not an object`);
  for (const [k, v] of Object.entries(data)) if (typeof v !== "string") throw new Error(`${slash(path)}:${k} not a string`);
  return data;
}

/** Each vi.json with its en.json path (which may not exist yet). */
export function findPairs(root) {
  return findVi(root).map((vi) => {
    const en = join(vi, "..", "en.json");
    return { vi: slash(vi), en: slash(en), hasEn: existsSync(en) };
  });
}

/** Unique `{param}` names in a message. */
export function paramsOf(message) {
  return [...new Set([...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
}
