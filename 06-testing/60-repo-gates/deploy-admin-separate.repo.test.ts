/**
 * @file 06-testing/60-repo-gates/deploy-admin-separate.repo.test.ts
 * @purpose Kiểm tra cổng tách triển khai app-admin tại chapyvoca.io.vn/admin/: assembleSite, vercel.json và Workbox denylist
 * @exports -
 * @reuses node:child_process, node:fs, node:os, node:path, vitest
 * @standards SEC-14, ADR-0013 §5, CC-01, TS-01
 * @change openspec/changes/deploy-admin-separate
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..", "..");
const ASSEMBLE = join(ROOT, "00-bootstrap", "30-tools", "web", "assemble-site.mjs");

/** Kiểm tra đối tượng bản ghi thuần mà không dùng type assertion. */
function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/** Tạo cặp thư mục dist giả trong tmpdir cho kiểm thử assemble-site. */
function makeFixture(): { root: string; classroomDist: string; adminDist: string; outDir: string } {
  const root = mkdtempSync(join(tmpdir(), "chapy-site-"));
  const classroomDist = join(root, "classroom-dist");
  const adminDist = join(root, "admin-dist");
  const outDir = join(root, "dist-site");
  mkdirSync(join(classroomDist, "assets"), { recursive: true });
  mkdirSync(join(adminDist, "assets"), { recursive: true });
  writeFileSync(join(classroomDist, "index.html"), "<!doctype html><title>ChapyVoca</title>", "utf8");
  writeFileSync(join(classroomDist, "assets", "app.js"), "console.log('classroom');", "utf8");
  writeFileSync(join(adminDist, "index.html"), "<!doctype html><title>ChapyVoca Admin</title>", "utf8");
  writeFileSync(join(adminDist, "assets", "admin.js"), "console.log('admin');", "utf8");
  return { root, classroomDist, adminDist, outDir };
}

describe("deploy-admin-separate", () => {
  it("Site assembly isolates classroom and admin outputs", () => {
    const fx = makeFixture();
    try {
      const out = execFileSync(process.execPath, [ASSEMBLE, fx.classroomDist, fx.adminDist, fx.outDir], { encoding: "utf8" });
      expect(out).toContain("2 tệp classroom + 2 tệp admin");
      expect(readFileSync(join(fx.outDir, "index.html"), "utf8")).toContain("ChapyVoca</title>");
      expect(readFileSync(join(fx.outDir, "admin", "index.html"), "utf8")).toContain("ChapyVoca Admin");
      expect(existsSync(join(fx.outDir, "admin", "assets", "admin.js"))).toBe(true);
      expect(existsSync(join(fx.classroomDist, "admin"))).toBe(false);
    } finally {
      rmSync(fx.root, { recursive: true, force: true });
    }
  });

  it("Assembly refuses source maps", () => {
    const fx = makeFixture();
    writeFileSync(join(fx.adminDist, "assets", "admin.js.map"), "{}", "utf8");
    try {
      expect(() => execFileSync(process.execPath, [ASSEMBLE, fx.classroomDist, fx.adminDist, fx.outDir], { stdio: "pipe" })).toThrow();
    } finally {
      rmSync(fx.root, { recursive: true, force: true });
    }
  });

  it("Classroom service worker ignores /admin/ and vercel.json serves /admin/ separately", () => {
    const viteCfg = readFileSync(join(ROOT, "05-source", "frontend", "app-classroom", "vite.config.ts"), "utf8");
    expect(viteCfg).toMatch(/navigateFallbackDenylist:[^\]]*\/admin/u);

    const parsed: unknown = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
    if (!isRecord(parsed)) throw new Error("vercel.json invalid");
    expect(parsed["outputDirectory"]).toBe("dist-site");
    expect(parsed["buildCommand"]).toBe("pnpm build && pnpm build:site");

    const rewrites: unknown[] = Array.isArray(parsed["rewrites"]) ? parsed["rewrites"] : [];
    const hasRewrite = (src: string, dst: string): boolean =>
      rewrites.some((r) => isRecord(r) && r["source"] === src && r["destination"] === dst);
    expect(hasRewrite("/admin", "/admin/index.html")).toBe(true);
    expect(hasRewrite("/admin/:path*", "/admin/index.html")).toBe(true);

    const headers: unknown[] = Array.isArray(parsed["headers"]) ? parsed["headers"] : [];
    for (const src of ["/admin", "/admin/(.*)"]) {
      const rule: unknown = headers.find((h) => isRecord(h) && h["source"] === src);
      const list: unknown[] = isRecord(rule) && Array.isArray(rule["headers"]) ? rule["headers"] : [];
      const hasHdr = (k: string, v: string): boolean => list.some((h) => isRecord(h) && h["key"] === k && h["value"] === v);
      expect(hasHdr("X-Robots-Tag", "noindex, nofollow")).toBe(true);
      expect(hasHdr("Referrer-Policy", "no-referrer")).toBe(true);
      expect(hasHdr("Content-Security-Policy", "frame-ancestors 'none'")).toBe(true);
      expect(hasHdr("Strict-Transport-Security", "max-age=63072000; includeSubDomains")).toBe(true);
    }
  });
});
