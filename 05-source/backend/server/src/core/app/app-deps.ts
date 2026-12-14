/**
 * @file 05-source/backend/server/src/core/app/app-deps.ts
 * @purpose Phụ thuộc dùng chung mà service nhận (pool CSDL, resolver đăng nhập) — tiêm vào buildApp, test thay bằng bản giả/PGlite
 * @exports AppDeps, BillingDeps
 * @reuses core/db/pool, core/auth/auth-plugin
 * @standards CC-04 (tiêm phụ thuộc), CC-08
 * @change openspec/changes/server-core
 */
import type { AuthResolver } from "../auth/auth-plugin";
import type { ChapyAuth } from "../auth/better-auth";
import type { PoolLike } from "../db/pool";
import type { RoomStore } from "../remote/room-store";
import type { SepayFetch } from "../billing/sepay-verify";

/** Phụ thuộc thanh toán (ADR-0019). */
export interface BillingDeps {
  readonly webhookKey: string;
  readonly pool: PoolLike;
  readonly apiToken: string | null;
  readonly allowedIps: readonly string[];
  readonly fetcher?: SepayFetch;
}

/** Phụ thuộc của ứng dụng. */
export interface AppDeps {
  readonly pool: PoolLike;
  readonly auth: AuthResolver;
  /** Kiểm CSDL còn sống (health). */
  readonly ping: () => Promise<boolean>;
  /** Better Auth gắn ở /api/auth/* (không có = chưa bật đăng nhập). */
  readonly authApi?: { readonly auth: ChapyAuth; readonly baseURL: string };
  /** Xoá bản ghi auth."user" (chỉ role = 'learner') khi học viên tự xoá tài khoản (Luật BVDLCN 91/2025/QH15). */
  readonly deleteLearnerAuth?: (userId: string) => Promise<void>;
  /** Phòng ghép điện thoại ↔ máy chiếu (buildApp tạo nếu thiếu). */
  readonly remote?: RoomStore;
  /** Trợ lý Chapy: khoá Gemini (null = tắt) + thư mục gói làm kho tri thức + fetch (test thay). */
  /** Thanh toán SePay (ADR-0019): khoá webhook, pool vai trò classplay_billing, mã API để đối chiếu (null = không đối chiếu, chỉ dev/test), IP cho phép, fetch (test thay); thiếu = webhook trả 503. */
  readonly billing?: BillingDeps | null;
  /** Tài khoản nhận tiền cho VietQR (từ cấu hình; null = chưa cấu hình → Mua gói 503). */
  readonly bank?: { readonly account: string; readonly bankCode: string; readonly accountName: string } | null;
  /** Thư mục gói tiếng Trung (…/packs/zh) để phục vụ gói HSK 3+ có kiểm quyền (get-zh-pack); thiếu → dùng thư mục của trợ lý. */
  readonly zhPacksDir?: string;
  readonly assistant?: { readonly apiKey: string | null; readonly packsDir: string; readonly fetcher?: (url: string, init: RequestInit) => Promise<Response> };
}
