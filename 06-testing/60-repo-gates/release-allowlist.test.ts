/**
 * @file 06-testing/60-repo-gates/release-allowlist.test.ts
 * @purpose add-release-repo: bản chạy web chỉ lấy file cần để build + chạy (gốc: cấu hình build/triển khai; 05-source trừ test; script build web), bỏ test, tài liệu, kế hoạch, cấu hình AI, dữ liệu thử, file rác ở gốc; mọi gói workspace vẫn có package.json (cài --frozen-lockfile được)
 * @exports -
 * @reuses 00-bootstrap/30-tools/release/make-release.mjs (inRelease)
 * @standards CC-13, SEC-10
 * @change openspec/changes/add-release-repo
 */
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- script .mjs của công cụ, không có khai báo kiểu
import { inRelease } from "../../00-bootstrap/30-tools/release/make-release.mjs";

const keep = (p: string): boolean => Boolean(inRelease(p));

describe("release allowlist", () => {
  it("keeps what Vercel and Render need to install, build and run", () => {
    for (const p of ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "turbo.json", "vercel.json", "render.yaml", "tsconfig.base.json",
      "05-source/frontend/app-classroom/src/main.tsx", "05-source/frontend/app-classroom/public/packs/zh/manifest.json", "05-source/backend/server/src/main.ts",
      "05-source/database/70-migrations/V0013__m1-discount.sql", "00-bootstrap/30-tools/web/prerender.mjs"]) expect(keep(p), p).toBe(true);
  });

  it("drops tests, docs, plans, AI configs and stray root files", () => {
    for (const p of ["05-source/frontend/app-classroom/test/account-snapshot.dom.test.ts", "05-source/backend/server/test/core/auth.int.test.ts",
      "05-source/database/90-tests/api/billing.test.sql", "05-source/frontend/app-classroom/AGENTS.md", "05-source/shared/schemas/CLAUDE.md",
      "openspec/changes/fix-app-update/proposal.md", "01-design/10-architecture/ARCHITECTURE.md", "09-docs/INDEX.md", "06-testing/20-e2e/checkout.e2e.devices.test.ts",
      ".claude/settings.json", ".agents/skills/x/SKILL.md", ".rulesync/rules.md", "CLAUDE.md", "AGENTS.md", "begin.md", "mic-on.png", "style add", "git",
      "Workbook2_HSK2-4_updated.xlsx", "00-bootstrap/STATE.md", "00-bootstrap/30-tools/db/apply.mjs", "lefthook.yml"]) expect(keep(p), p).toBe(false);
  });

  it("keeps a package.json for every workspace package so the frozen lockfile still installs", () => {
    const files = execFileSync("git", ["ls-files", "05-source"]).toString("utf8").split("\n").filter((f) => /^05-source\/(shared|frontend|backend)\/[^/]+\/package\.json$|^05-source\/frontend\/games\/[^/]+\/package\.json$/u.test(f));
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) expect(keep(f), f).toBe(true);
  });
});
