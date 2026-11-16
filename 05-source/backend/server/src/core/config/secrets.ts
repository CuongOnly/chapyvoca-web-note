/**
 * @file 05-source/backend/server/src/core/config/secrets.ts
 * @purpose Đọc bí mật từ môi trường lúc chạy (DATABASE_URL, BETTER_AUTH_SECRET, khoá Google/Gemini, khoá SePay — ADR-0019); kiểm hình dạng; không bao giờ log hay tuần tự hoá
 * @exports Secrets, loadSecrets
 * @reuses -
 * @standards SEC-10, SEC-11 (bí mật chỉ qua env/trình quản lý bí mật; toJSON che giá trị)
 * @change openspec/changes/server-core
 */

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
  /** SePay (ADR-0019): khoá webhook (API Key) bắt buộc để bật thanh toán; mã API dùng để đối soát (có thể trống). null = thanh toán tắt. */
  readonly billing: { readonly webhookKey: string; readonly apiToken: string | null } | null;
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

/** Khoá SePay: SEPAY_WEBHOOK_KEY (≥ 32 ký tự, không khoảng trắng) + SEPAY_API_TOKEN (tuỳ chọn); có mã API mà thiếu khoá webhook → dừng khởi động. */
function billingSecrets(env: Readonly<Record<string, string | undefined>>): Secrets["billing"] {
  return checkBilling(env["SEPAY_WEBHOOK_KEY"]?.trim() ?? "", env["SEPAY_API_TOKEN"]?.trim() ?? "");
}

/** Kiểm cặp khoá SePay đã đọc (cả hai trống → thanh toán tắt). */
function checkBilling(webhookKey: string, apiToken: string): Secrets["billing"] {
  if (webhookKey === "" && apiToken === "") return null;
  if (!isToken(webhookKey, MIN_WEBHOOK_KEY)) throw new Error("SEPAY_WEBHOOK_KEY missing or shorter than 32 characters");
  if (apiToken !== "" && !isToken(apiToken, MIN_SEPAY_TOKEN)) throw new Error("SEPAY_API_TOKEN malformed");
  return Object.freeze({ webhookKey, apiToken: apiToken === "" ? null : apiToken });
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
