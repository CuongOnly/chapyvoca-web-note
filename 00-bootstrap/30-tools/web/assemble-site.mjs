#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/web/assemble-site.mjs
 * @purpose Ghép bản build tách biệt của app-classroom (/) và app-admin (/admin/) vào dist-site/ để triển khai chung domain chapyvoca.io.vn mà không thêm byte nào vào app-classroom; từ chối mọi tệp .map (SEC-14)
 * @exports assembleSite
 * @reuses node:fs, node:path, node:url
 * @standards SEC-14, ADR-0013 §5, CC-01
 * @change openspec/changes/deploy-admin-separate
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..", "..", "..");
const DEFAULTS = {
  classroomDist: join(ROOT, "05-source", "frontend", "app-classroom", "dist"),
  adminDist: join(ROOT, "05-source", "frontend", "app-admin", "dist"),
  outDir: join(ROOT, "dist-site"),
};

/** Đếm tệp và từ chối mọi source map (.map) trước khi phát hành (SEC-14). */
function verifyAndCount(dir, label) {
  if (!existsSync(join(dir, "index.html"))) throw new Error(`assemble-site: thiếu ${label}/index.html — hãy chạy pnpm build trước`);
  let count = 0;
  const walk = (p) => {
    for (const name of readdirSync(p)) {
      const full = join(p, name);
      if (statSync(full).isDirectory()) { walk(full); continue; }
      if (name.endsWith(".map")) throw new Error(`assemble-site: phát hiện tệp source map .map trong ${label}: ${name}`);
      count += 1;
    }
  };
  walk(dir);
  return count;
}

/** Ghép app-classroom/dist → outDir và app-admin/dist → outDir/admin. */
export function assembleSite(paths = {}) {
  const classroomDist = paths.classroomDist ?? DEFAULTS.classroomDist;
  const adminDist = paths.adminDist ?? DEFAULTS.adminDist;
  const outDir = paths.outDir ?? DEFAULTS.outDir;
  const classroomFiles = verifyAndCount(classroomDist, "app-classroom/dist");
  const adminFiles = verifyAndCount(adminDist, "app-admin/dist");
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(classroomDist, outDir, { recursive: true });
  cpSync(adminDist, join(outDir, "admin"), { recursive: true });
  return { classroomFiles, adminFiles, outDir };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [classroomDist, adminDist, outDir] = process.argv.slice(2);
  const r = assembleSite({ classroomDist, adminDist, outDir });
  console.log(`assemble-site OK — ${r.classroomFiles} tệp classroom + ${r.adminFiles} tệp admin → ${r.outDir}`);
}
