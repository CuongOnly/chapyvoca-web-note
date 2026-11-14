/**
 * @file 00-bootstrap/30-tools/db/check-auth-env.mjs
 * @purpose Kiểm tra bộ biến môi trường Google OAuth + Better Auth và in đúng Origin + Redirect URI cần khai báo trên Google Cloud Console (không bao giờ in giá trị bí mật)
 * @exports inspectAuthEnv
 * @standards SEC-10, SEC-11, CC-01
 * @change openspec/changes/add-google-account-linking
 */
import { pathToFileURL } from "node:url";

const GOOGLE_ID = /^[0-9]+-[0-9a-z]+\.apps\.googleusercontent\.com$/;
const POSTGRES_URL = /^postgres(ql)?:\/\//;
const MIN_AUTH_SECRET = 32;
const MIN_GOOGLE_SECRET = 20;

/** Kiểm tra một biến: ok / missing / invalid (không chứa giá trị bí mật). */
function checkSecret(value, minLen, pattern, noteOk, noteInvalid) {
  const v = (value ?? "").trim();
  if (!v) return { status: "missing", note: "Chưa đặt" };
  if (v.length < minLen || (pattern && !pattern.test(v))) return { status: "invalid", note: noteInvalid };
  return { status: "ok", note: noteOk };
}

/** Kiểm tra toàn bộ biến môi trường cho đăng nhập Google. */
export function inspectAuthEnv(env = process.env) {
  const publicUrl = (env["PUBLIC_URL"]?.trim() || "http://localhost:8787").replace(/\/$/, "");
  const origins = (env["ALLOWED_ORIGINS"] ?? "http://localhost:5173").split(",").map((s) => s.trim()).filter(Boolean);
  const checks = [
    { key: "BETTER_AUTH_SECRET", ...checkSecret(env["BETTER_AUTH_SECRET"], MIN_AUTH_SECRET, null, "Hợp lệ (≥ 32 ký tự)", "Cần ít nhất 32 ký tự") },
    { key: "AUTH_DATABASE_URL", ...checkSecret(env["AUTH_DATABASE_URL"], 12, POSTGRES_URL, "URL PostgreSQL hợp lệ", "Phải bắt đầu bằng postgres:// hoặc postgresql://") },
    { key: "GOOGLE_CLIENT_ID", ...checkSecret(env["GOOGLE_CLIENT_ID"], 10, GOOGLE_ID, "Đúng định dạng *.apps.googleusercontent.com", "Phải có dạng <số>-<chuỗi>.apps.googleusercontent.com") },
    { key: "GOOGLE_CLIENT_SECRET", ...checkSecret(env["GOOGLE_CLIENT_SECRET"], MIN_GOOGLE_SECRET, null, "Hợp lệ (≥ 20 ký tự)", "Cần ít nhất 20 ký tự") },
  ];
  const ok = checks.every((c) => c.status === "ok");
  return Object.freeze({ ok, publicUrl, callbackUrl: `${publicUrl}/api/auth/callback/google`, origins, checks });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = inspectAuthEnv(process.env);
  for (const c of r.checks) console.log(`${c.status === "ok" ? "✓" : "✗"} ${c.key}: ${c.status} — ${c.note}`);
  console.log(`Authorized JavaScript origins: ${r.origins.join(", ")}`);
  console.log(`Authorized redirect URI:       ${r.callbackUrl}`);
  if (!r.ok) process.exitCode = 1;
}

