/**
 * @file 05-source/backend/server/src/main.ts
 * @purpose Khởi động server từ môi trường: cấu hình + bí mật → pool (vai trò classplay_app) → buildApp → listen; tắt êm khi SIGINT/SIGTERM
 * @exports -
 * @reuses core/config/*, core/db/pool, core/app/build-app, core/auth/auth-plugin (denyAll tới khi server-auth cắm Better Auth)
 * @standards CC-04, CC-08, SEC-11 (bí mật chỉ từ env), SEC-22 (không superuser lúc chạy), SEC-23
 * @change openspec/changes/server-core
 */
import { buildApp } from "./core/app/build-app";
import { denyAll } from "./core/auth/auth-plugin";
import { loadConfig } from "./core/config/load-config";
import { loadSecrets } from "./core/config/secrets";
import { createPool, ping } from "./core/db/pool";

const config = loadConfig(process.env);
const secrets = loadSecrets(process.env);
const pool = createPool({ connectionString: secrets.databaseUrl });
const app = await buildApp(config, { pool, auth: denyAll, ping: () => ping(pool) });

/** Đóng app rồi pool (một lần). */
async function shutdown(): Promise<void> {
  await app.close();
  await pool.end();
}
process.once("SIGINT", () => { void shutdown(); });
process.once("SIGTERM", () => { void shutdown(); });
await app.listen({ port: config.port, host: config.host });
