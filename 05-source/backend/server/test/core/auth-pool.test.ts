/**
 * @file 05-source/backend/server/test/core/auth-pool.test.ts
 * @purpose Pool đăng nhập không gửi tham số khởi động `options` qua pooler Neon ("-pooler") — pooler từ chối (lỗi 08P01, mọi /api/auth/* trả 500 trên production); kết nối thẳng vẫn gửi search_path=auth
 * @exports -
 * @reuses core/auth/auth-pool (createAuthPool, isPoolerUrl)
 * @standards CC-13, SEC-22
 * @change openspec/changes/server-auth
 */
import { afterEach, describe, expect, it } from "vitest";
import type pg from "pg";
import { createAuthPool, isPoolerUrl } from "../../src/core/auth/auth-pool";

const POOLED = "postgresql://classplay_auth:x@ep-demo-123-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";
const DIRECT = "postgresql://classplay_auth:x@127.0.0.1:5432/classplay";

let pool: pg.Pool | null = null;
afterEach(async () => { await pool?.end(); pool = null; });

describe("auth pool", () => {
  it("recognises a Neon pooler host", () => {
    expect(isPoolerUrl(POOLED)).toBe(true);
    expect(isPoolerUrl(DIRECT)).toBe(false);
    expect(isPoolerUrl("not a url")).toBe(false);
  });

  it("sends no startup options through the pooler, search_path=auth on a direct connection", () => {
    pool = createAuthPool(POOLED);
    expect(pool.options.options).toBeUndefined();
    void pool.end(); pool = createAuthPool(DIRECT);
    expect(pool.options.options).toBe("-c search_path=auth");
  });
});
