/**
 * @file 05-source/backend/server/src/cli/bootstrap-admin.ts
 * @purpose pnpm admin:bootstrap — tạo tài khoản platform_admin đầu tiên từ terminal (đọc .env), in MÃ GHI DANH một lần để bật TOTP ở /admin/
 * @exports -
 * @reuses core/config/*, core/auth/{auth-pool,better-auth,create-platform-admin}, cli/prompt
 * @standards SEC-01 (mật khẩu không hiện, không log), SEC-11, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { createAuthPool } from "../core/auth/auth-pool";
import { createAuth } from "../core/auth/better-auth";
import { createPlatformAdmin } from "../core/auth/create-platform-admin";
import { loadConfig } from "../core/config/load-config";
import { loadSecrets } from "../core/config/secrets";
import { ask, askHidden } from "./prompt";

const NL = `
`;

/** In ra terminal của người vận hành (công cụ dòng lệnh, không phải log của server). */
const say = (line: string): void => { process.stdout.write(line + NL); };

const config = loadConfig(process.env);
const secrets = loadSecrets(process.env);
if (!secrets.authSecret || !secrets.authDatabaseUrl) throw new Error("BETTER_AUTH_SECRET / AUTH_DATABASE_URL missing in .env — run pnpm db:setup-env first");
const pool = createAuthPool(secrets.authDatabaseUrl);
try {
  const auth = createAuth({ pool, secret: secrets.authSecret, baseURL: config.publicUrl, origins: config.allowedOrigins, production: config.env === "production" });
  const name = await ask("Họ tên quản trị: ");
  const email = await ask("Email đăng nhập: ");
  const password = await askHidden("Mật khẩu (ít nhất 12 ký tự, không hiện): ");
  const lock = await pool.connect(); // khoá tư vấn: hai lần chạy cùng lúc không thể cùng tạo quản trị đầu tiên
  let created;
  try {
    await lock.query("select pg_advisory_lock(hashtext('chapyvoca.bootstrap-admin'))");
    created = await createPlatformAdmin(auth, { name, email, password }, Date.now());
  } finally {
    await lock.query("select pg_advisory_unlock(hashtext('chapyvoca.bootstrap-admin'))").catch(() => undefined);
    lock.release();
  }
  say(NL + "Đã tạo tài khoản quản trị.");
  say("MÃ GHI DANH (dùng một lần, hết hạn sau 24 giờ): " + created.enrollmentCode);
  say("Mở /admin/, đăng nhập bằng email + mật khẩu, nhập mã này rồi thêm khoá vào ứng dụng xác thực.");
} catch (e) {
  process.stderr.write("admin:bootstrap FAIL — " + (e instanceof Error ? e.message : String(e)) + NL);
  process.exitCode = 1;
} finally {
  await pool.end();
}
