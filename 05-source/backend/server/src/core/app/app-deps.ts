/**
 * @file 05-source/backend/server/src/core/app/app-deps.ts
 * @purpose Phụ thuộc dùng chung mà service nhận (pool CSDL, resolver đăng nhập) — tiêm vào buildApp, test thay bằng bản giả/PGlite
 * @exports AppDeps
 * @reuses core/db/pool, core/auth/auth-plugin
 * @standards CC-04 (tiêm phụ thuộc), CC-08
 * @change openspec/changes/server-core
 */
import type { AuthResolver } from "../auth/auth-plugin";
import type { ChapyAuth } from "../auth/better-auth";
import type { PoolLike } from "../db/pool";
import type { RoomStore } from "../remote/room-store";

/** Phụ thuộc của ứng dụng. */
export interface AppDeps {
  readonly pool: PoolLike;
  readonly auth: AuthResolver;
  /** Kiểm CSDL còn sống (health). */
  readonly ping: () => Promise<boolean>;
  /** Better Auth gắn ở /api/auth/* (không có = chưa bật đăng nhập). */
  readonly authApi?: { readonly auth: ChapyAuth; readonly baseURL: string };
  /** Phòng ghép điện thoại ↔ máy chiếu (buildApp tạo nếu thiếu). */
  readonly remote?: RoomStore;
  /** Trợ lý Chapy: khoá Gemini (null = tắt) + thư mục gói làm kho tri thức + fetch (test thay). */
  /** Thanh toán SePay (ADR-0019): khoá webhook để kiểm API Key; thiếu = webhook trả 503. */
  readonly billing?: { readonly webhookKey: string } | null;
  readonly assistant?: { readonly apiKey: string | null; readonly packsDir: string; readonly fetcher?: (url: string, init: RequestInit) => Promise<Response> };
}
