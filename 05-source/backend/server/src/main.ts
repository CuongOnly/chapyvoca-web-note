/**
 * @file 05-source/backend/server/src/main.ts
 * @purpose Khởi động server từ môi trường: cấu hình + bí mật → pool app (classplay_app) [+ pool auth (classplay_auth) + Better Auth khi có BETTER_AUTH_SECRET] → buildApp → listen; tắt êm
 * @exports -
 * @reuses core/config/*, core/db/pool, core/auth/*, core/app/build-app
 * @standards CC-04, CC-08, SEC-11 (bí mật chỉ từ env), SEC-22 (không superuser lúc chạy), SEC-23
 * @change openspec/changes/server-auth
 */
import { buildApp } from "./core/app/build-app";
import { denyAll } from "./core/auth/auth-plugin";
import { createAuthPool } from "./core/auth/auth-pool";
import { createAuth } from "./core/auth/better-auth";
import { sessionLogger } from "./core/auth/session-log";
import { sessionResolver } from "./core/auth/session-resolver";
import { loadConfig } from "./core/config/load-config";
import { loadSecrets } from "./core/config/secrets";
import { createPool, ping } from "./core/db/pool";
import { knowledgeFor } from "./core/assistant/knowledge-cache";

const config = loadConfig(process.env);
const secrets = loadSecrets(process.env);
const pool = createPool({ connectionString: secrets.databaseUrl });
const authPool = secrets.authSecret && secrets.authDatabaseUrl ? createAuthPool(secrets.authDatabaseUrl) : null;
const auth = authPool && secrets.authSecret
  ? createAuth({ pool: authPool, secret: secrets.authSecret, baseURL: config.publicUrl, origins: config.allowedOrigins, production: config.env === "production", google: secrets.google, sessionLog: sessionLogger(pool) })
  : null;
const billingPool = secrets.billing ? createPool({ connectionString: secrets.billing.databaseUrl, max: 3 }) : null; // vai trò classplay_billing (ADR-0019)
const app = await buildApp(config, {
  pool, ping: () => ping(pool),
  auth: auth ? sessionResolver(auth) : denyAll, // chưa cấu hình đăng nhập = không ai đăng nhập (đóng mặc định)
  ...(auth && authPool ? { authApi: { auth, baseURL: config.publicUrl }, deleteLearnerAuth: async (userId: string) => { await authPool.query('delete from auth."user" where id = $1 and role = $2', [userId, "learner"]); } } : {}),
  assistant: { apiKey: secrets.geminiApiKey, packsDir: config.zhPacksDir },
  zhPacksDir: config.zhPacksDir,
  bank: config.bank,
  billing: secrets.billing && billingPool
    ? { webhookKey: secrets.billing.webhookKey, apiToken: secrets.billing.apiToken, allowedIps: secrets.billing.allowedIps, pool: billingPool }
    : null,
});

/** Đóng app rồi các pool (một lần). */
async function shutdown(): Promise<void> {
  await app.close();
  await pool.end();
  await authPool?.end();
  await billingPool?.end();
}
process.once("SIGINT", () => { void shutdown(); });
process.once("SIGTERM", () => { void shutdown(); });
await app.listen({ port: config.port, host: config.host });
if (secrets.geminiApiKey) void knowledgeFor(config.zhPacksDir).catch(() => undefined); // dựng sẵn kho tri thức của Chapy (câu hỏi đầu không phải chờ)
