/**
 * @file 00-bootstrap/30-tools/repo-map.mjs
 * @purpose Print a token-cheap map: for each src file, its @purpose line and exported signatures (no bodies).
 *   pnpm repo:map [path]   e.g. pnpm repo:map 05-source/shared/domain
 *   Agents run this INSTEAD of reading whole directories.
 * @change openspec/changes/scaffold-monorepo
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const SKIP_DIRS = new Set(["node_modules", "dist", ".turbo", "coverage", "secrets"]);
const SECRET_PATH = /(^|[\\/])(\.env[^\\/]*|secrets)([\\/]|$)/;
const CODE = /\.(ts|tsx|mjs|js|cjs|sql)$/;
const MAX_SIG = 160;

/** All code files under `root`, sorted, skipping build output. */
function listFiles(root) {
  if (SECRET_PATH.test(root)) return []; // agent rule: never read .env* or secrets/
  if (statSync(root).isFile()) return [root];
  const out = [];
  for (const name of readdirSync(root).sort()) {
    const p = join(root, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) out.push(...listFiles(p));
    } else if (CODE.test(name) && !SECRET_PATH.test(p)) out.push(p);
  }
  return out;
}

/** First `@purpose` line (TS block comments or SQL `--` headers). */
function purposeOf(text) {
  const m = /@purpose\s+(.+)/.exec(text);
  return m ? m[1].trim() : "(no @purpose header)";
}

/** One-line signature of a declaration, without its body. */
function signature(node, sf) {
  const start = node.getStart(sf);
  let end = node.end;
  if (ts.isFunctionDeclaration(node) && node.body) end = node.body.getStart(sf);
  else if (ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) end = node.members.pos - 1;
  const head = sf.text.slice(start, end).replace(/\s+/g, " ").trim();
  return head.length > MAX_SIG ? `${head.slice(0, MAX_SIG)}…` : head;
}

/** True when a statement carries the `export` modifier. */
function isExported(node) {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
}

/** Exported declarations and re-exports of a TS/JS file. */
function exportsOf(file, text) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false);
  const out = [];
  for (const st of sf.statements) {
    if (ts.isExportDeclaration(st) || ts.isExportAssignment(st)) out.push(signature(st, sf));
    else if (isExported(st)) out.push(signature(st, sf));
  }
  return out.filter((s) => s !== "export {};");
}

/** Print the map for one path. */
function printMap(root) {
  for (const file of listFiles(root)) {
    const text = readFileSync(file, "utf8");
    const rel = relative(".", file).replaceAll("\\", "/");
    const skeleton = /^\s*(\*|--)\s*STATUS: skeleton/m.test(text) ? "  [skeleton]" : "";
    console.log(`${rel}${skeleton}\n  ${purposeOf(text)}`);
    if (!file.endsWith(".sql")) for (const sig of exportsOf(file, text)) console.log(`    ${sig}`);
  }
}

printMap(process.argv[2] ?? "05-source");
