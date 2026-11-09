/**
 * @file 05-source/backend/server/src/core/config/load-config.ts
 * @purpose Biến môi trường (KHÔNG bí mật) → cấu hình có kiểu (Zod); thiếu/sai thì dừng ngay khi khởi động
 * @exports ServerConfig, loadConfig
 * @reuses zod
 * @standards SEC-11 (bí mật tách riêng ở secrets.ts), SEC-13 (danh sách origin chính xác)
 * @change openspec/changes/server-core
 */
import { fileURLToPath } from "node:url";
import { z } from "zod";

const DEFAULT_PORT = 8787;
const MAX_PORT = 65_535;
const MAX_HOPS = 5;
const MAX_PATH = 400;
const DEFAULT_PACKS = fileURLToPath(new URL("../../../../../frontend/app-classroom/public/packs/zh", import.meta.url));

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(MAX_PORT).default(DEFAULT_PORT),
  HOST: z.string().min(1).default("127.0.0.1"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  ALLOWED_ORIGINS: z.string().default("http://localhost:5173"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug"]).default("info"),
  PUBLIC_URL: z.url().default("http://localhost:8787"),
  TRUST_PROXY: z.coerce.number().int().min(0).max(MAX_HOPS).default(0),
  ZH_PACKS_DIR: z.string().max(MAX_PATH).optional(),
});

/** Cấu hình server (không chứa bí mật). */
export interface ServerConfig {
  readonly port: number;
  readonly host: string;
  readonly env: "development" | "test" | "production";
  readonly allowedOrigins: readonly string[];
  readonly logLevel: "fatal" | "error" | "warn" | "info" | "debug";
  /** Số tầng proxy tin cậy trước server (0 = không tin X-Forwarded-For). */
  readonly trustProxy: number;
  /** URL công khai của server (Better Auth baseURL). */
  readonly publicUrl: string;
  /** Thư mục gói tiếng Trung (…/packs/zh) cho kho tri thức của trợ lý Chapy; trống = thư mục public của app-classroom trong repo. */
  readonly zhPacksDir: string;
}

/** Đọc cấu hình từ env; origin phải là http(s)://host[:port] chính xác, không '*'. */
export function loadConfig(env: Readonly<Record<string, string | undefined>>): ServerConfig {
  const e = schema.parse(env);
  if (e.NODE_ENV === "production" && !e.PUBLIC_URL.startsWith("https://")) throw new Error("PUBLIC_URL must be https:// in production");
  const origins = e.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean);
  for (const o of origins) {
    const u = new URL(o);
    if (u.origin !== o) throw new Error("ALLOWED_ORIGINS: exact origins only (" + o + ")");
  }
  return { port: e.PORT, host: e.HOST, env: e.NODE_ENV, allowedOrigins: origins, logLevel: e.LOG_LEVEL, trustProxy: e.TRUST_PROXY, publicUrl: e.PUBLIC_URL, zhPacksDir: e.ZH_PACKS_DIR ?? DEFAULT_PACKS };
}
