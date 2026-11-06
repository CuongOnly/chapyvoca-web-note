/**
 * @file 05-source/backend/server/src/core/observability/redact.ts
 * @purpose Đường dẫn cần che trong log (cookie, authorization, mật khẩu, token, email, thân yêu cầu auth) + redact() cho đối tượng tuỳ ý
 * @exports REDACT_PATHS, CENSOR, redact
 * @reuses -
 * @standards SEC-23 (không S1 trong log), SEC-01
 * @change openspec/changes/server-core
 */

/** Đường dẫn pino cần che (req/res của Fastify + lỗi). */
export const REDACT_PATHS: readonly string[] = [
  "req.headers.cookie", "req.headers.authorization", "req.headers[\"x-api-key\"]", "req.headers[\"x-remote-key\"]", "*.key", "*.hostKey", "*.phoneKey", "res.headers[\"set-cookie\"]",
  "*.password", "*.newPassword", "*.currentPassword", "*.token", "*.accessToken", "*.refreshToken", "*.secret",
  "*.totp", "*.email", "*.pin", "*.databaseUrl", "*.connectionString", "err.detail", "err.where", "err.internalQuery",
];

/** Giá trị thay thế. */
export const CENSOR = "[redacted]";

const KEYS = new Set(["password", "newpassword", "currentpassword", "token", "accesstoken", "refreshtoken", "secret", "totp",
  "email", "pin", "cookie", "authorization", "databaseurl", "connectionstring", "set-cookie", "key", "hostkey", "phonekey", "x-remote-key"]);
const MAX_DEPTH = 6;

/** Bản sao đã che của một giá trị bất kỳ (khoá nhạy cảm → [redacted]); dùng khi log ngoài pino. */
export function redact(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, KEYS.has(k.toLowerCase()) ? CENSOR : redact(v, depth + 1)]));
}
