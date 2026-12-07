/**
 * @file 05-source/backend/server/src/core/config/secrets.ts
 * @purpose Đọc bí mật từ môi trường lúc chạy (DATABASE_URL, BETTER_AUTH_SECRET, khoá Google/Gemini, SePay + BILLING_DATABASE_URL — ADR-0019); kiểm hình dạng; không bao giờ log hay tuần tự hoá
 * @exports Secrets, BillingSecrets, loadSecrets
 * @reuses -
 * @standards SEC-10, SEC-11 (bí mật chỉ qua env/trình quản lý bí mật; toJSON che giá trị)
 * @change openspec/changes/server-core
 */
import { isIP } from "node:net";

/** Bí mật thanh toán SePay (ADR-0019). */
export interface BillingSecrets {
  readonly webhookKey: string;
  readonly apiToken: string | null;
  readonly databaseUrl: string;
  readonly allowedIps: readonly string[];
}

/** Bí mật của server — toJSON/inspect chỉ in "[secrets]". */
export interface Secrets {
  readonly databaseUrl: string;
  readonly authSecret: string | null;
  /** Kết nối vai trò classplay_auth (schema auth); bắt buộc khi có BETTER_AUTH_SECRET. */
  readonly authDatabaseUrl: string | null;
  /** Đăng nhập Google (ADR-0017): cả hai cùng có hoặc cùng trống (trống = tắt Google). */
  readonly google: { readonly clientId: string; readonly clientSecret: string } | null;
  /** Khoá Gemini cho trợ lý Chapy (trống = trợ lý tắt; không bao giờ log/gửi trình duyệt). */
  readonly geminiApiKey: string | null;
  /** SePay (ADR-0019): khoá webhook + kết nối vai trò classplay_billing bắt buộc; mã API để đối chiếu từng giao dịch (bắt buộc ở production); IP nguồn cho phép (trống = mọi IP). null = thanh toán tắt. */
  readonly billing: BillingSecrets | null;
}

const MIN_AUTH_SECRET = 32;
const POSTGRES_URL = /^postgres(ql)?:\/\//;

/** Bí mật đăng nhập: BETTER_AUTH_SECRET (≥ 32 ký tự, bắt buộc ở production) + AUTH_DATABASE_URL đi kèm. */
function authSecrets(env: Readonly<Record<string, string | undefined>>): Pick<Secrets, "authSecret" | "authDatabaseUrl"> {
  const authSecret = env["BETTER_AUTH_SECRET"] ?? null;
  if (authSecret === null && env["NODE_ENV"] === "production") throw new Error("BETTER_AUTH_SECRET is required in production");
  if (authSecret === null) return { authSecret: null, authDatabaseUrl: null };
  if (authSecret.length < MIN_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET must be at least 32 characters");
  const authDatabaseUrl = env["AUTH_DATABASE_URL"] ?? "";
  if (!POSTGRES_URL.test(authDatabaseUrl)) throw new Error("AUTH_DATABASE_URL missing or not a postgres:// URL");
  return { authSecret, authDatabaseUrl };
}

const GOOGLE_ID = /^[0-9]+-[0-9a-z]+\.apps\.googleusercontent\.com$/;
const MIN_GOOGLE_SECRET = 20;

/** Khoá Google OAuth: GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET (thiếu một trong hai → dừng khởi động; thông báo không chứa giá trị). */
function googleSecrets(env: Readonly<Record<string, string | undefined>>): Secrets["google"] {
  const clientId = env["GOOGLE_CLIENT_ID"]?.trim() ?? "";
  const clientSecret = env["GOOGLE_CLIENT_SECRET"]?.trim() ?? "";
  if (!clientId && !clientSecret) return null;
  if (!GOOGLE_ID.test(clientId)) throw new Error("GOOGLE_CLIENT_ID missing or malformed");
  if (clientSecret.length < MIN_GOOGLE_SECRET) throw new Error("GOOGLE_CLIENT_SECRET missing or too short");
  return Object.freeze({ clientId, clientSecret });
}

const MIN_GEMINI_KEY = 20;

/** Khoá Gemini (GEMINI_API_KEY): trống → null; quá ngắn/có khoảng trắng → dừng khởi động (thông báo không chứa giá trị). */
function geminiKey(env: Readonly<Record<string, string | undefined>>): string | null {
  const key = env["GEMINI_API_KEY"]?.trim() ?? "";
  if (!key) return null;
  if (key.length < MIN_GEMINI_KEY || /\s/u.test(key)) throw new Error("GEMINI_API_KEY malformed");
  return key;
}

const MIN_WEBHOOK_KEY = 32;
const MIN_SEPAY_TOKEN = 20;

/** Chuỗi khoá hợp lệ: đủ dài, không khoảng trắng. */
const isToken = (v: string, min: number): boolean => v.length >= min && !/\s/u.test(v);

/** Biến môi trường đã bỏ khoảng trắng ("" khi thiếu). */
const trimmed = (v: string | undefined): string => v?.trim() ?? "";

/** Danh sách IP SePay (SEPAY_ALLOWED_IPS, phẩy ngăn cách); IP sai dạng → dừng khởi động. */
function allowedIps(raw: string): readonly string[] {
  const ips = raw.split(",").map((v) => v.trim()).filter(Boolean);
  if (ips.some((ip) => isIP(ip) === 0)) throw new Error("SEPAY_ALLOWED_IPS has an invalid IP");
  return Object.freeze(ips);
}

/** Khoá SePay: SEPAY_WEBHOOK_KEY (≥ 32 ký tự) + BILLING_DATABASE_URL bắt buộc; SEPAY_API_TOKEN (hoặc SEPAY_API_ACCESS) bắt buộc để đối chiếu/đồng bộ giao dịch trừ SEPAY_VERIFY=off; cả hai khoá trống → thanh toán tắt. */
function billingSecrets(env: Readonly<Record<string, string | undefined>>): Secrets["billing"] {
  const webhookKey = trimmed(env["SEPAY_WEBHOOK_KEY"]);
  const apiToken = trimmed(env["SEPAY_API_TOKEN"]) || trimmed(env["SEPAY_API_ACCESS"]);
  if (webhookKey === "" && apiToken === "") return null;
  if (env["SEPAY_VERIFY"] === "off" && env["NODE_ENV"] === "production") throw new Error("SEPAY_VERIFY=off is not allowed in production");
  checkSepayKeys(webhookKey, apiToken, env["SEPAY_VERIFY"] !== "off");
  const databaseUrl = trimmed(env["BILLING_DATABASE_URL"]);
  if (!POSTGRES_URL.test(databaseUrl)) throw new Error("BILLING_DATABASE_URL missing or not a postgres:// URL (role classplay_billing)");
  return Object.freeze({ webhookKey, apiToken: apiToken === "" ? null : apiToken, databaseUrl, allowedIps: allowedIps(trimmed(env["SEPAY_ALLOWED_IPS"])) });
}

/** Kiểm khoá webhook + mã API (bắt buộc có mã API để đối chiếu từng giao dịch, trừ khi tắt rõ ràng SEPAY_VERIFY=off — chỉ dev). */
function checkSepayKeys(webhookKey: string, apiToken: string, verify: boolean): void {
  if (!isToken(webhookKey, MIN_WEBHOOK_KEY)) throw new Error("SEPAY_WEBHOOK_KEY missing or shorter than 32 characters");
  if (apiToken !== "" && !isToken(apiToken, MIN_SEPAY_TOKEN)) throw new Error("SEPAY_API_TOKEN malformed");
  if (apiToken === "" && verify) throw new Error("SEPAY_API_TOKEN is required (payments are confirmed with the SePay API); set SEPAY_VERIFY=off only for local development");
}

/** Đọc và kiểm bí mật; thiếu DATABASE_URL → dừng khởi động (thông báo không chứa giá trị). */
export function loadSecrets(env: Readonly<Record<string, string | undefined>>): Secrets {
  const databaseUrl = env["DATABASE_URL"] ?? "";
  if (!/^postgres(ql)?:\/\//.test(databaseUrl)) throw new Error("DATABASE_URL missing or not a postgres:// URL");
  const { authSecret, authDatabaseUrl } = authSecrets(env);
  const s: Secrets = { databaseUrl, authSecret, authDatabaseUrl, google: googleSecrets(env), geminiApiKey: geminiKey(env), billing: billingSecrets(env) };
  Object.defineProperty(s, "toJSON", { value: () => "[secrets]", enumerable: false });
  Object.defineProperty(s, Symbol.for("nodejs.util.inspect.custom"), { value: () => "[secrets]", enumerable: false });
  return Object.freeze(s);
}
