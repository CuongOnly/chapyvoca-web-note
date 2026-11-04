/**
 * @file 00-bootstrap/30-tools/impact.mjs
 * @purpose Before editing shared code: list every file and feature that depends on a path (dependency-cruiser reaches + 08-features lookup).
 *   pnpm impact 05-source/shared/domain/src/selection/weighted-pick.ts
 *   Output: dependents grouped by package, affected features (Fxx), and the test command to run for all of them.
 * @change openspec/changes/scaffold-monorepo
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const DEPCRUISE = "node_modules/dependency-cruiser/bin/dependency-cruiser.mjs";
const FEATURES = "08-features/README.md";

/** Module graph of 05-source as dependency-cruiser JSON (violations ignored). */
function cruise() {
  const args = [DEPCRUISE, "--config", ".dependency-cruiser.cjs", "--output-type", "json", "--no-progress", "05-source"];
  let out;
  try {
    out = execFileSync(process.execPath, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch (err) {
    out = err.stdout; // exits non-zero on violations; the graph is still complete
  }
  return JSON.parse(out).modules;
}

/** Reverse edges: file → files that import it. */
function reverseGraph(modules) {
  const rev = new Map();
  for (const m of modules) {
    for (const d of m.dependencies) {
      if (!rev.has(d.resolved)) rev.set(d.resolved, new Set());
      rev.get(d.resolved).add(m.source);
    }
  }
  return rev;
}

/** Every file that reaches one of `targets`, transitively (targets excluded). */
function dependents(rev, targets) {
  const seen = new Set(targets);
  const queue = [...targets];
  while (queue.length) {
    for (const from of rev.get(queue.shift()) ?? []) {
      if (!seen.has(from)) {
        seen.add(from);
        queue.push(from);
      }
    }
  }
  for (const t of targets) seen.delete(t);
  return [...seen].sort();
}

/** Nearest folder holding a package.json (the workspace package of a file). */
function packageOf(file) {
  let dir = dirname(file);
  while (dir !== "." && !existsSync(join(dir, "package.json"))) dir = dirname(dir);
  return dir;
}

/** Feature ids whose map row names a path fragment contained in one of `files`. */
function featuresFor(files) {
  const hits = new Set();
  for (const line of readFileSync(FEATURES, "utf8").split("\n")) {
    const id = /^\| \[(F\d+)\]/.exec(line)?.[1];
    if (!id) continue;
    const tokens = line.split("|").slice(3).join(" ").match(/[a-z-]+\/[a-z0-9/-]+/g) ?? [];
    if (tokens.some((t) => files.some((f) => f.includes(t.replace(/\/\*?$/, ""))))) hits.add(id);
  }
  return [...hits].sort();
}

function main(target) {
  if (!target) {
    console.error("usage: pnpm impact <file-or-folder under 05-source>");
    process.exit(1);
  }
  const norm = target.replaceAll("\\", "/").replace(/\/$/, "");
  const modules = cruise();
  const targets = modules.map((m) => m.source).filter((s) => s === norm || s.startsWith(`${norm}/`));
  if (!targets.length) console.log(`(no module under ${norm} is in the graph)`);
  const deps = dependents(reverseGraph(modules), targets);
  const byPkg = Map.groupBy(deps, packageOf);
  console.log(`${String(deps.length)} dependent file(s) of ${norm}`);
  for (const [pkg, files] of byPkg) console.log(`${pkg}\n  ${files.join("\n  ")}`);
  const features = featuresFor([...targets, ...deps]);
  console.log(`features: ${features.join(", ") || "-"}`);
  const dirs = [...new Set([packageOf(targets[0] ?? norm), ...byPkg.keys()])];
  console.log(norm.startsWith("05-source/shared/") ? "test: pnpm test   (shared code → run everything)" : `test: pnpm exec vitest run ${dirs.join(" ")}`);
}

main(process.argv[2]);
