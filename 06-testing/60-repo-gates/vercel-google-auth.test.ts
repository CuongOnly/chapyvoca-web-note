// @purpose Kiểm tra Vercel xuất đúng thư mục build classroom, proxy API cùng origin tới Render và kiểm tra cấu hình Google OAuth.
// @standards SEC-10, SEC-11, SEC-12, SEC-13
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "./run-tool";

interface VercelConfig {
  readonly outputDirectory: string | undefined;
  readonly rewrites: readonly VercelRewrite[] | undefined;
  readonly redirects: readonly VercelRedirect[] | undefined;
}

interface VercelRewrite {
  readonly source: string;
  readonly destination: string;
}

interface VercelRedirect extends VercelRewrite {
  readonly permanent: boolean;
  readonly has: readonly { readonly type: "host"; readonly value: string }[];
}

const configPath = resolve(ROOT, "vercel.json");

function isVercelRewrite(value: unknown): value is VercelRewrite {
  if (typeof value !== "object" || value === null) return false;
  return "source" in value && typeof value.source === "string" && "destination" in value && typeof value.destination === "string";
}

function isVercelHostMatch(value: unknown): value is { readonly type: "host"; readonly value: string } {
  if (typeof value !== "object" || value === null) return false;
  return "type" in value && value.type === "host" && "value" in value && typeof value.value === "string";
}

function isVercelRedirect(value: unknown): value is VercelRedirect {
  if (!isVercelRewrite(value) || !("permanent" in value) || typeof value.permanent !== "boolean" || !("has" in value) || !Array.isArray(value.has)) return false;
  return value.has.every(isVercelHostMatch);
}

function readVercelConfig(): VercelConfig | null {
  if (!existsSync(configPath)) return null;
  const parsed: unknown = JSON.parse(readFileSync(configPath, "utf8"));
  if (typeof parsed !== "object" || parsed === null) return null;
  const outputDirectory = "outputDirectory" in parsed && typeof parsed.outputDirectory === "string" ? parsed.outputDirectory : undefined;
  const rewrites = "rewrites" in parsed && Array.isArray(parsed.rewrites) ? parsed.rewrites.filter(isVercelRewrite) : undefined;
  const redirects = "redirects" in parsed && Array.isArray(parsed.redirects) ? parsed.redirects.filter(isVercelRedirect) : undefined;
  return { outputDirectory, rewrites, redirects };
}

describe("Vercel classroom deployment", () => {
  it("publishes the classroom build output instead of root dist", () => {
    expect(readVercelConfig()?.outputDirectory).toBe("05-source/frontend/app-classroom/dist");
  });

  it("forwards same-origin API and OAuth callback requests to Render before the SPA fallback", () => {
    expect(readVercelConfig()?.rewrites?.[0]).toEqual({
      source: "/api/:path*",
      destination: "https://chapyvoca.onrender.com/api/:path*",
    });
  });

  it("keeps client-side routes on the classroom app", () => {
    expect(readVercelConfig()?.rewrites?.[1]).toEqual({
      source: "/(.*)",
      destination: "/index.html",
    });
  });

  it("redirects www requests to the canonical apex host before OAuth starts", () => {
    expect(readVercelConfig()?.redirects?.[0]).toEqual({
      source: "/:path*",
      destination: "https://chapyvoca.io.vn/:path*",
      permanent: true,
      has: [{ type: "host", value: "www.chapyvoca.io.vn" }],
    });
  });

  it("Check configuration without leaking secrets", () => {
    const script = resolve(ROOT, "00-bootstrap/30-tools/db/check-auth-env.mjs");
    const secret = "s".repeat(32);
    const googleSecret = "fake-secret-value-1234567890";
    const okRun = spawnSync(process.execPath, [script], {
      cwd: ROOT,
      encoding: "utf8",
      env: {
        PUBLIC_URL: "https://chapyvoca.io.vn",
        ALLOWED_ORIGINS: "https://chapyvoca.io.vn",
        BETTER_AUTH_SECRET: secret,
        AUTH_DATABASE_URL: "postgres://u:p@db:5432/x",
        GOOGLE_CLIENT_ID: "123456-abcdef.apps.googleusercontent.com",
        GOOGLE_CLIENT_SECRET: googleSecret,
      },
    });
    expect(okRun.status).toBe(0);
    expect(okRun.stdout).toContain("https://chapyvoca.io.vn/api/auth/callback/google");
    expect(okRun.stdout).not.toContain(googleSecret);
    expect(okRun.stdout).not.toContain(secret);

    const missingRun = spawnSync(process.execPath, [script], {
      cwd: ROOT,
      encoding: "utf8",
      env: {
        PUBLIC_URL: "https://chapyvoca.io.vn",
        ALLOWED_ORIGINS: "https://chapyvoca.io.vn",
        BETTER_AUTH_SECRET: secret,
        AUTH_DATABASE_URL: "postgres://u:p@db:5432/x",
      },
    });
    expect(missingRun.status).toBe(1);
    expect(missingRun.stdout).toContain("GOOGLE_CLIENT_ID: missing");
  });
});
