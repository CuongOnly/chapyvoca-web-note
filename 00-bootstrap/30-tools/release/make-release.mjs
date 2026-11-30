#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/release/make-release.mjs
 * @purpose Dựng "bản chạy web" (chủ dự án 2026-11-30: GitHub bản phát hành chỉ chứa file cần để build + chạy web; repo phát triển giữ đủ test, tài liệu, kế hoạch): chép từ các file ĐÃ COMMIT (git ls-files — file rác chưa theo dõi và bí mật không bao giờ lọt) theo danh sách cho phép sang thư mục đích (giữ .git của đích), bỏ test / tài liệu / kế hoạch / cấu hình AI / dữ liệu thử; package.json bỏ "prepare" (git hook chỉ dành cho repo phát triển). Tuỳ chọn --commit: commit + push trong thư mục đích
 * @exports - (CLI: node 00-bootstrap/30-tools/release/make-release.mjs <thư mục đích> [--commit "<thông điệp>"])
 * @reuses git (ls-files), node:fs
 * @standards SEC-10 (không bí mật), CC-01
 * @change openspec/changes/add-release-repo
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/** File gốc cần để cài + build + triển khai. */
const ROOT_FILES = new Set(["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "turbo.json", "tsconfig.base.json", "tsconfig.json", "vercel.json", "render.yaml", ".npmrc", ".nvmrc", ".gitignore"]);
/** Thư mục được lấy (theo tiền tố). */
const DIRS = ["05-source/", "00-bootstrap/30-tools/web/"];
/** Bỏ trong các thư mục trên: test, tài liệu cho người/AI, dữ liệu thử, nguồn media thô. */
const SKIP = [/\/test\//u, /\/tests?\.[^/]*$/u, /\.test\.[cm]?[jt]sx?$/u, /\.spec\.[cm]?[jt]sx?$/u, /(^|\/)(AGENTS|CLAUDE|README)\.md$/u, /^05-source\/database\/90-tests\//u, /^05-source\/frontend\/media-src\//u, /\/__fixtures__\//u];

/** File đã commit có thuộc bản chạy web không (thuần, để test). */
export function inRelease(path) {
  if (!path.includes("/")) return ROOT_FILES.has(path);
  return DIRS.some((d) => path.startsWith(d)) && !SKIP.some((r) => r.test(path));
}

/** package.json của bản chạy web: bỏ "prepare" (lefthook). */
function releasePackageJson(text) {
  const pkg = JSON.parse(text);
  if (pkg.scripts) delete pkg.scripts.prepare;
  return JSON.stringify(pkg, null, 2) + "\n";
}

/** Xoá nội dung thư mục đích trừ .git. */
function clean(dir) {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) if (name !== ".git") rmSync(join(dir, name), { recursive: true, force: true });
}

const README = `# ChapyVoca — bản chạy web\n\nRepo này chỉ chứa mã cần để build và chạy chapyvoca.io.vn (Vercel: web, Render: API).\nĐược tạo tự động từ repo phát triển bằng \`00-bootstrap/30-tools/release/make-release.mjs\` — đừng sửa trực tiếp ở đây.\n\n- Web: \`pnpm install --frozen-lockfile && pnpm build && pnpm build:site\` → \`dist-site\`\n- API: \`pnpm --filter @classplay/server build\` → \`pnpm --filter @classplay/server start\`\n`;

/** Dựng bản chạy web vào `target`; trả số file. */
export function makeRelease(source, target) {
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: source }).toString("utf8").split("\0").filter(Boolean).filter(inRelease);
  clean(target);
  for (const f of files) {
    const to = join(target, f);
    mkdirSync(dirname(to), { recursive: true });
    if (f === "package.json") writeFileSync(to, releasePackageJson(readFileSync(join(source, f), "utf8")));
    else cpSync(join(source, f), to);
  }
  writeFileSync(join(target, "README.md"), README);
  return files.length;
}

/** Commit + push trong thư mục đích (đích phải là repo git có remote). */
function commitAndPush(target, message) {
  const git = (...a) => execFileSync("git", a, { cwd: target, stdio: "inherit" });
  git("add", "-A");
  try { git("commit", "-m", message); } catch { console.log("không có gì thay đổi để commit"); return; }
  git("push");
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/u, "$1"));
if (isMain) {
  const target = process.argv[2];
  if (!target) { console.error("cách dùng: node 00-bootstrap/30-tools/release/make-release.mjs <thư mục đích> [--commit \"thông điệp\"]"); process.exit(1); }
  const source = execFileSync("git", ["rev-parse", "--show-toplevel"]).toString("utf8").trim();
  const dest = resolve(target);
  if (dest === resolve(source) || !existsSync(dirname(dest))) { console.error("thư mục đích không hợp lệ"); process.exit(1); }
  console.log(`bản chạy web: ${makeRelease(source, dest)} file → ${dest}`);
  const i = process.argv.indexOf("--commit");
  if (i > 0) commitAndPush(dest, process.argv[i + 1] ?? "chore(release): sync from development repo");
}
