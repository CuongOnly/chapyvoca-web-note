/**
 * @file 05-source/backend/server/test/core/http-and-config.int.test.ts
 * @purpose Lõi HTTP/cấu hình: SQLSTATE → mã ổn định (ERROR-CODES.md), che S1 trong log, origin chính xác, bí mật không bao giờ in ra
 * @exports -
 * @reuses core/http/error-map, core/observability/redact, core/config/*
 * @standards CC-13, SEC-01, SEC-11, SEC-13, SEC-23, SQL-08
 * @change openspec/changes/server-core
 */
import { inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/core/config/load-config";
import { loadSecrets } from "../../src/core/config/secrets";
import { mapDbError } from "../../src/core/http/error-map";
import { CENSOR, redact } from "../../src/core/observability/redact";

describe("mapDbError (ERROR-CODES.md)", () => {
  it.each([
    [{ code: "42501", message: "forbidden" }, 404, "error.notFound"],
    [{ code: "P0001", message: "positive_only" }, 422, "error.points.positiveOnly"],
    [{ code: "P0001", message: "events are append-only (UPDATE blocked)" }, 409, "error.events.appendOnly"],
    [{ code: "23514", message: "check" }, 422, "error.validation"],
    [{ code: "22023", message: "roster must be…" }, 400, "error.input.tooLarge"],
    [{ code: "XX000", message: "boom" }, 500, "error.internal"],
    [new Error("no code"), 500, "error.internal"],
  ])("%o → %i %s", (e, status, key) => {
    expect(mapDbError(e)).toEqual({ status, errorKey: key });
  });
});

describe("redact", () => {
  it("masks S1 keys at any depth and keeps the rest", () => {
    const out = redact({ user: { email: "a@b.c", name: "Cô Lan" }, headers: { cookie: "s=1", Authorization: "Bearer x" }, password: "p" });
    expect(out).toEqual({ user: { email: CENSOR, name: "Cô Lan" }, headers: { cookie: CENSOR, Authorization: CENSOR }, password: CENSOR });
  });
});

describe("config and secrets", () => {
  it("accepts exact origins only", () => {
    expect(loadConfig({ ALLOWED_ORIGINS: "https://chapyvoca.vn, http://localhost:5173" }).allowedOrigins).toEqual(["https://chapyvoca.vn", "http://localhost:5173"]);
    expect(() => loadConfig({ ALLOWED_ORIGINS: "https://chapyvoca.vn/path" })).toThrow(/exact origins/);
  });
  it("never prints the database URL", () => {
    const s = loadSecrets({ DATABASE_URL: "postgres://app:not-a-real-secret@db:5432/x" });
    expect(JSON.stringify({ s })).not.toContain("not-a-real-secret");
    expect(inspect(s)).not.toContain("not-a-real-secret");
    expect(() => loadSecrets({})).toThrow(/DATABASE_URL missing/);
  });
  it("reads SePay keys, refuses short ones and never prints them (ADR-0019)", () => {
    const DB = "postgres://app:x@db:5432/x";
    const key = "k".repeat(40); // khoá giả
    const token = "t".repeat(24);
    expect(loadSecrets({ DATABASE_URL: DB }).billing).toBeNull();
    const BILL = "postgres://billing:x@db:5432/x";
    const s = loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, SEPAY_API_TOKEN: token, BILLING_DATABASE_URL: BILL, SEPAY_ALLOWED_IPS: "172.236.138.20, 2400:8905::2000:8cff:fe98:45cd" });
    expect(s.billing).toEqual({ webhookKey: key, apiToken: token, databaseUrl: BILL, allowedIps: ["172.236.138.20", "2400:8905::2000:8cff:fe98:45cd"] });
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, SEPAY_API_TOKEN: token })).toThrow(/BILLING_DATABASE_URL/);
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, BILLING_DATABASE_URL: BILL })).toThrow(/SEPAY_API_TOKEN is required/);
    expect(loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, BILLING_DATABASE_URL: BILL, SEPAY_VERIFY: "off" }).billing?.apiToken).toBeNull();
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, BILLING_DATABASE_URL: BILL, SEPAY_VERIFY: "off", NODE_ENV: "production", BETTER_AUTH_SECRET: "s".repeat(40), AUTH_DATABASE_URL: BILL })).toThrow(/not allowed in production/);
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: key, SEPAY_API_TOKEN: token, BILLING_DATABASE_URL: BILL, SEPAY_ALLOWED_IPS: "not-an-ip" })).toThrow(/SEPAY_ALLOWED_IPS/);
    expect(JSON.stringify({ s }) + inspect(s)).not.toContain(key);
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_WEBHOOK_KEY: "short", SEPAY_API_TOKEN: token })).toThrow(/SEPAY_WEBHOOK_KEY/);
    expect(() => loadSecrets({ DATABASE_URL: DB, SEPAY_API_TOKEN: token })).toThrow(/SEPAY_WEBHOOK_KEY/);
  });
});
