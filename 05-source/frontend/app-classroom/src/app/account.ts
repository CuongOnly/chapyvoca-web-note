/**
 * @file 05-source/frontend/app-classroom/src/app/account.ts
 * @purpose Tài khoản học viên phía trình duyệt: đọc phiên + hồ sơ (GET /api/learner/profile, một lần mỗi lần mở trang, chỉ trên trang công khai), lưu hồ sơ, đăng nhập Google (chuyển hướng), đăng xuất; cấp HSK đã chọn lưu bản sao (preferences "hskLevel") để bảng học ưu tiên ngay cả khi offline — không giữ email
 * @exports useAccount, AccountState, loadAccount, retryAccount, saveProfile, startGoogleSignIn, signOutAccount, switchGoogleAccount, usePreferredLevel, preferredLevelOf
 * @reuses app/account-snapshot (nhận lại học viên ngay khi mở lại trang), @classplay/api-client (nạp lười: getLearnerProfile, saveLearnerProfile, signInWithGoogle, signOut), app/presence (nạp lười), @classplay/storage (preferences)
 * @standards SEC-01 (không S1 trong bộ nhớ/lưu trữ), rule 5 (không gọi mạng ở chế độ lớp học — chỉ trang công khai gọi), CC-05, ADR-0017
 * @change openspec/changes/add-google-sign-in, openspec/changes/fix-slow-sign-in
 */
import type { LearnerProfile, ZhLevel } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
import { useEffect, useSyncExternalStore } from "react";
import { clearSnap, readSnap, writeSnap } from "./account-snapshot";

/** Trạng thái tài khoản. `guest.offline` = không tới được máy chủ (đang khởi động / mất mạng) — khác với "chưa đăng nhập". */
export type AccountState =
  | { readonly kind: "loading" }
  | { readonly kind: "guest"; readonly offline?: boolean }
  | { readonly kind: "learner"; readonly googleName: string; readonly googleImage: string | null; readonly googleLinked: boolean; readonly profile: LearnerProfile | null };

/** Gợi ý phiên lần trước (preferences "signedIn" = "0"/"1", không có dữ liệu cá nhân): khách quay lại thấy lời mời ngay, không phải chờ máy chủ. */
const writeHint = (v: "0" | "1"): void => { void createDexiePreferenceStore().set("signedIn", v).catch(() => undefined); };
/** Đọc gợi ý khi máy chủ chưa trả lời (kết quả thật luôn ghi đè): lần trước là học viên + có bản tóm tắt → nhận lại tài khoản NGAY (máy chủ ngủ dậy chậm không làm treo trang); lần trước là khách → hiện khách ngay. */
async function applyHint(): Promise<void> {
  try {
    const hint = await createDexiePreferenceStore().get("signedIn");
    const snap = hint === "1" ? await readSnap() : null;
    if (state.kind !== "loading") return;
    if (snap) { set({ kind: "learner", ...snap }); rememberLevel(preferredLevelOf(snap.profile)); } else if (hint === "0") set({ kind: "guest" });
  } catch {
    // không có IndexedDB
  }
}

/** Chờ hồ sơ tối đa 8 s (máy chủ ngủ dậy chậm thì thử lại nền, không treo trang). */
const PROFILE_TIMEOUT_MS = 8000;
/** Thử lại khi không tới được máy chủ: 4 s, 8 s, 16 s, rồi 30 s (tối đa 8 lần). */
const RETRY_BASE_MS = 4000;
const RETRY_CAP_MS = 30_000;
const RETRY_MAX = 8;
const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;

let state: AccountState = { kind: "loading" };
let started = false;
let level: ZhLevel | null = null;
let retries = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

/** Cấp gói nội dung (giữ ở đây — không kéo @classplay/schemas vào chunk chính). */
const LEVELS: readonly ZhLevel[] = ["1", "2", "3", "4", "5", "6", "7-9"];

/** api-client nạp lười: trang đầu không phải tải Zod + hợp đồng chỉ để vẽ thẻ học viên. */
const api = () => import("./api-lazy");

/** Bật đồng bộ XP (module nạp lười — không vào chunk chính). */
const startSync = (): void => {
  void import("./xp-sync").then((m) => { m.startXpSync(); }).catch(() => undefined);
  void import("./progress-sync").then((m) => { m.startProgressSync(); }).catch(() => undefined); // "đã học" theo tài khoản (add-progress-sync)
};

/** Bật nhịp báo trực tuyến (module nạp lười). */
const startPresence = (): void => { void import("./presence").then((m) => { m.startPresence(); }).catch(() => undefined); };

const emit = (): void => { for (const l of listeners) l(); };
const set = (s: AccountState): void => { state = s; emit(); };

/** Cấp HSK của hồ sơ → cấp gói nội dung ("0" chưa học → HSK 1). */
export function preferredLevelOf(p: LearnerProfile | null): ZhLevel | null {
  if (!p) return null;
  return p.hskLevel === "0" ? "1" : (LEVELS.find((l) => l === p.hskLevel) ?? null);
}

/** Ghi bản sao cấp HSK (lỗi lưu trữ bỏ qua). */
function rememberLevel(l: ZhLevel | null): void {
  level = l;
  emit();
  if (l) void createDexiePreferenceStore().set("hskLevel", l).catch(() => undefined);
}

/** Đọc bản sao cấp HSK (khách / offline). */
async function cachedLevel(): Promise<void> {
  try {
    const raw = await createDexiePreferenceStore().get("hskLevel");
    const l = LEVELS.find((x) => x === raw) ?? null;
    if (l && level === null) { level = l; emit(); }
  } catch {
    // không có IndexedDB
  }
}

/** Máy chủ trả lời "chưa đăng nhập" (khác với không tới được máy chủ). */
const isSignedOut = (status: number): boolean => status === HTTP_UNAUTHORIZED || status === HTTP_FORBIDDEN;

/** Không tới được máy chủ: đang hiện học viên từ bản tóm tắt → giữ nguyên (không đá ra); còn lại → khách tạm thời; hẹn thử lại nền. */
function scheduleRetry(): void {
  if (state.kind !== "learner") set({ kind: "guest", offline: true });
  if (retries >= RETRY_MAX || retryTimer !== undefined) return;
  const wait = Math.min(RETRY_CAP_MS, RETRY_BASE_MS * 2 ** retries);
  retries += 1;
  retryTimer = setTimeout(() => { retryTimer = undefined; void loadAccount(true); }, wait);
}

/** Hồ sơ không đọc được: máy chủ nói chưa đăng nhập → khách; không tới được máy chủ → thử lại nền. */
function signedOutOrRetry(status: number): void {
  if (!isSignedOut(status)) { scheduleRetry(); return; }
  writeHint("0");
  void clearSnap(); // phiên đã hết / đã đăng xuất nơi khác
  set({ kind: "guest" });
}

/** Nạp phiên + hồ sơ (một lần; gọi lại sau khi lưu/đăng xuất). */
export async function loadAccount(force = false): Promise<void> {
  if (started && !force) return;
  if (!started) void applyHint();
  started = true;
  void cachedLevel();
  const r = await api().then((m) => m.getLearnerProfile({}, { timeoutMs: PROFILE_TIMEOUT_MS })).catch(() => null);
  if (r?.ok) signedIn(r.value);
  else signedOutOrRetry(r ? r.error.status : 0);
}

/** Máy chủ xác nhận học viên: lưu trạng thái, cấp HSK, bật nhịp trực tuyến + đồng bộ. */
function signedIn(v: { readonly googleName: string; readonly googleImage?: string | null | undefined; readonly googleLinked?: boolean | undefined; readonly profile: LearnerProfile | null }): void {
  retries = 0;
  writeHint("1");
  const snap = { googleName: v.googleName, googleImage: v.googleImage ?? null, googleLinked: v.googleLinked ?? true, profile: v.profile };
  writeSnap(snap);
  set({ kind: "learner", ...snap });
  rememberLevel(preferredLevelOf(v.profile));
  startPresence();
  if (v.profile) startSync(); // XP trên máy → tài khoản (cần hồ sơ để lên bảng thi đua)
}

/** Người dùng bấm "Thử lại" khi máy chủ chưa trả lời: thử ngay, đặt lại nhịp chờ. */
export function retryAccount(): void {
  if (retryTimer !== undefined) { clearTimeout(retryTimer); retryTimer = undefined; }
  retries = 0;
  if (state.kind !== "learner") set({ kind: "loading" });
  void loadAccount(true);
}

/** Lưu hồ sơ; true khi thành công. */
export async function saveProfile(p: LearnerProfile): Promise<boolean> {
  const r = await api().then((m) => m.saveLearnerProfile({ body: p })).catch(() => null);
  if (!r?.ok) return false;
  if (state.kind === "learner") { set({ ...state, profile: p }); writeSnap({ ...state, profile: p }); }
  rememberLevel(preferredLevelOf(p));
  startSync();
  return true;
}

/** Lỗi của máy chủ đang thức dậy / proxy chờ quá lâu / chớp mạng → thử lại (lỗi khác như Google chưa bật thì báo ngay). */
const WAKING: ReadonlySet<number> = new Set([0, 502, 503, 504]);
const SIGN_IN_TRIES = 3;
const SIGN_IN_GAP_MS = 3000;

/** Bắt đầu đăng nhập Google (chuyển trang); máy chủ đang ngủ dậy → tự thử lại tối đa 3 lần; false khi server chưa bật Google / vẫn không tới được. */
export async function startGoogleSignIn(back = "/ca-nhan"): Promise<boolean> {
  for (let i = 0; i < SIGN_IN_TRIES; i += 1) {
    const r = await api().then((m) => m.signInWithGoogle(back, "/ca-nhan?loi=google")).catch(() => null);
    if (r?.ok) {
      writeHint("1"); // quay về từ Google: chờ kiểm phiên, không nháy lời mời đăng nhập (đăng nhập hỏng → 401 ghi lại "0")
      location.assign(r.value);
      return true;
    }
    if (r && !WAKING.has(r.error.status)) return false;
    await new Promise((done) => { setTimeout(done, SIGN_IN_GAP_MS); });
  }
  return false;
}

/** Đăng xuất học viên. */
export async function signOutAccount(): Promise<void> {
  await api().then((m) => m.signOut()).catch(() => null);
  writeHint("0");
  await clearSnap(); // máy dùng chung: xoá xong mới coi là đã đăng xuất
  set({ kind: "guest" });
}

/** Đổi sang tài khoản Google khác: đăng xuất phiên hiện tại rồi mở bộ chọn tài khoản Google. */
export async function switchGoogleAccount(back = "/ca-nhan"): Promise<boolean> {
  await signOutAccount();
  return startGoogleSignIn(back);
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Tài khoản hiện tại (tự nạp lần đầu). */
export function useAccount(): AccountState {
  useEffect(() => { void loadAccount(); }, []);
  return useSyncExternalStore(subscribe, () => state, () => LOADING); // dựng sẵn/hydrate luôn "đang tải" — gợi ý khách chỉ áp dụng sau khi hydrate
}

const LOADING: AccountState = { kind: "loading" };

/** Cấp HSK học viên chọn (null = chưa chọn) — các góc học, bảng học tương tác mở cấp này trước. */
export function usePreferredLevel(): ZhLevel | null {
  useEffect(() => { void loadAccount(); }, []);
  return useSyncExternalStore(subscribe, () => level, () => null);
}
