/**
 * @file 06-testing/60-repo-gates/render-deploy.test.ts
 * @purpose Kiểm tra hợp đồng cấu hình Render cho server và dữ liệu Neon
 * @exports -
 * @reuses vitest, node:fs
 * @standards CC-01, CC-13, SEC-10, SEC-11, SEC-22
 * @change openspec/changes/connect-neon-render
 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROOT } from "./run-tool";

function readRepoFile(path: string): string {
  const fullPath = `${ROOT}/${path}`;
  if (!existsSync(fullPath)) return "";
  return readFileSync(fullPath, "utf8");
}

function renderEnvEntry(source: string, key: string): string {
  const lines = source.split(/\r?\n/u);
  const start = lines.findIndex((line) => line.trim() === `- key: ${key}`);
  if (start < 0) return "";
  const end = lines.findIndex((line, index) => index > start && /^\s*-\s*key:/u.test(line));
  return lines.slice(start, end < 0 ? lines.length : end).join("\n");
}

describe("Render deployment contract", () => {
  it("Render configuration points to the existing service runtime", () => {
    const blueprint = readRepoFile("render.yaml");
    const rootPackage = readRepoFile("package.json");

    expect(blueprint).toContain("runtime: node");
    expect(blueprint).toContain("buildCommand: corepack enable && pnpm install --frozen-lockfile && pnpm --filter @classplay/server build");
    expect(blueprint).toContain("startCommand: pnpm --filter @classplay/server start");
    expect(blueprint).toContain("healthCheckPath: /api/health");
    expect(blueprint).not.toMatch(/^\s+region:/mu);
    expect(blueprint).not.toMatch(/postgres(?:ql)?:\/\/|-----BEGIN [A-Z ]*PRIVATE KEY-----/iu);
    expect(renderEnvEntry(blueprint, "NODE_VERSION")).toContain("value: 24.22.1");
    expect(rootPackage).toContain('"packageManager": "pnpm@10.18.0"');
  });

  it("Runtime configuration does not grant migration privileges", () => {
    const blueprint = readRepoFile("render.yaml");
    for (const key of ["DATABASE_URL", "AUTH_DATABASE_URL", "BETTER_AUTH_SECRET"]) {
      const entry = renderEnvEntry(blueprint, key);
      expect(entry).toContain(`key: ${key}`);
      expect(entry).toMatch(/sync:\s*false/u);
      expect(entry).not.toMatch(/value:/u);
    }
    expect(blueprint).not.toMatch(/preDeployCommand|db:apply|--roles|--seed|MIGRATION_DATABASE_URL|SUPERUSER/iu);
  });

  it("Health check confirms database readiness", () => {
    const blueprint = readRepoFile("render.yaml");
    const runbook = readRepoFile("07-deployment/20-render/RENDER.md");

    expect(blueprint).toContain("healthCheckPath: /api/health");
    expect(runbook).toContain("https://chapyvoca.onrender.com/api/health");
    expect(runbook).toMatch(/status["']?\s*:\s*["']ok/u);
    expect(runbook).toMatch(/không.*(?:host|kết nối|connection)|without.*(?:host|connection|credentials)/iu);
    expect(runbook).toContain("https://chapyvoca.io.vn");
  });
});
