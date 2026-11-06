/**
 * @file 05-source/frontend/api-client/src/http/retry.ts
 * @purpose Thử lại lời gọi idempotent (sync-events, get-*) bằng backoff lũy thừa FULL JITTER (trần 30 s): chỉ khi lỗi mạng / 5xx / 429; lỗi khác trả ngay
 * @exports RetryPolicy, DEFAULT_RETRY, isRetryable, withRetry
 * @reuses http/result
 * @standards ALG-11, CC-05
 * @change openspec/changes/sync-v1
 */
import type { ApiError, ApiResult } from "./result";

/** Chính sách thử lại (rng/sleep tiêm được cho test). */
export interface RetryPolicy {
  readonly attempts: number;
  readonly baseMs: number;
  readonly capMs: number;
  readonly random: () => number;
  readonly sleep: (ms: number) => Promise<void>;
}

/** Mặc định: 5 lần, 500 ms gốc, trần 30 s. */
export const DEFAULT_RETRY: RetryPolicy = {
  attempts: 5, baseMs: 500, capMs: 30_000,
  random: Math.random,
  sleep: (ms) => new Promise((r) => { setTimeout(r, ms); }),
};

const TOO_MANY = 429;
const SERVER = 500;

/** Lỗi đáng thử lại: mạng (0), quá tải (429), lỗi máy chủ (5xx). */
export function isRetryable(e: ApiError): boolean {
  return e.status === 0 || e.status === TOO_MANY || e.status >= SERVER;
}

/** Chạy fn; lỗi tạm thời → chờ random(0, min(cap, base·2^i)) rồi thử lại. */
export async function withRetry<T>(fn: () => Promise<ApiResult<T>>, policy: RetryPolicy = DEFAULT_RETRY): Promise<ApiResult<T>> {
  let last = await fn();
  for (let i = 0; i < policy.attempts - 1 && !last.ok && isRetryable(last.error); i += 1) {
    await policy.sleep(Math.floor(policy.random() * Math.min(policy.capMs, policy.baseMs * 2 ** i)));
    last = await fn();
  }
  return last;
}
