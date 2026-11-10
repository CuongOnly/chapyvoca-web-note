/**
 * @file 07-deployment/60-google-cloud/build-site.mjs
 * @purpose Build hai giao diện production và ghép console quản trị vào /admin/ cho Firebase Hosting.
 * @exports -
 * @reuses pnpm workspace, Vite builds
 * @standards CC-04, SEC-10 (không đưa bí mật vào frontend)
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const classroomDist = resolve(repoRoot, "05-source/frontend/app-classroom/dist");
const adminDist = resolve(repoRoot, "05-source/frontend/app-admin/dist");
const adminTarget = resolve(classroomDist, "admin");

function build(filter) {
  const args = ["--filter", filter, "build"];
  const windows = process.platform === "win32";
  const command = windows ? "cmd.exe" : "pnpm";
  const commandArgs = windows ? ["/d", "/s", "/c", `pnpm.cmd ${args.join(" ")}`] : args;
  const result = spawnSync(command, commandArgs, {
    cwd: repoRoot,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Build failed for ${filter}`);
}

build("@classplay/classroom");
build("@classplay/admin");

const targetPath = relative(classroomDist, adminTarget);
if (!targetPath || targetPath === ".." || targetPath.startsWith(`..${sep}`) || !existsSync(join(adminDist, "index.html"))) {
  throw new Error("Admin build output is missing or outside the Hosting directory");
}
rmSync(adminTarget, { recursive: true, force: true });
cpSync(adminDist, adminTarget, { recursive: true });
console.log("Firebase Hosting site staged with the admin console at /admin/");
