/**
 * @file 05-source/frontend/app-classroom/src/app/account.ts
 * @purpose Tài khoản học viên phía trình duyệt: đọc phiên + hồ sơ (GET /api/learner/profile, một lần mỗi lần mở trang, chỉ trên trang công khai), lưu hồ sơ, đăng nhập Google (chuyển hướng), đăng xuất; cấp HSK đã chọn lưu bản sao (preferences "hskLevel") để bảng học ưu tiên ngay cả khi offline — không giữ email
 * @exports useAccount, AccountState, loadAccount, saveProfile, startGoogleSignIn, signOutAccount, usePreferredLevel, preferredLevelOf
 * @reuses @classplay/api-client (nạp lười: getLearnerProfile, saveLearnerProfile, signInWithGoogle, signOut), app/presence (nạp lười), @classplay/storage (preferences)
 * @standards SEC-01 (không S1 trong bộ nhớ/lưu trữ), rule 5 (không gọi mạng ở chế độ lớp học — chỉ trang công khai gọi), CC-05, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { LearnerProfile, ZhLevel } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
import { useEffect, useSyncExternalStore } from "react";

/** Trạng thái tài khoản. */
export type AccountState =
  | { readonly kind: "loading" }
  | { readonly kind: "guest" }
  | { readonly kind: "learner"; readonly googleName: string; readonly googleImage: string | null; readonly googleLinked: boolean; readonly profile: LearnerProfile | null };

let state: AccountState = { kind: "loading" };
let started = false;
let level: ZhLevel | null = null;
const listeners = new Set<() => void>();

/** Cấp gói nội dung (giữ ở đây — không kéo @classplay/schemas vào chunk chính). */
const LEVELS: readonly ZhLevel[] = ["1", "2", "3", "4", "5", "6", "7-9"];

/** api-client nạp lười: trang đầu không phải tải Zod + hợp đồng chỉ để vẽ thẻ học viên. */
const api = () => import("@classplay/api-client");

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

/** Nạp phiên + hồ sơ (một lần; gọi lại sau khi lưu/đăng xuất). */
export async function loadAccount(force = false): Promise<void> {
  if (started && !force) return;
  started = true;
  void cachedLevel();
  const r = await api().then((m) => m.getLearnerProfile()).catch(() => null);
  if (!r?.ok) { set({ kind: "guest" }); return; }
  set({ kind: "learner", googleName: r.value.googleName, googleImage: r.value.googleImage ?? null, googleLinked: r.value.googleLinked ?? true, profile: r.value.profile });
  rememberLevel(preferredLevelOf(r.value.profile));
  startPresence();
  if (r.value.profile) startSync(); // XP trên máy → tài khoản (cần hồ sơ để lên bảng thi đua)
}

/** Lưu hồ sơ; true khi thành công. */
export async function saveProfile(p: LearnerProfile): Promise<boolean> {
  const r = await api().then((m) => m.saveLearnerProfile({ body: p })).catch(() => null);
  if (!r?.ok) return false;
  if (state.kind === "learner") set({ ...state, profile: p });
  rememberLevel(preferredLevelOf(p));
  startSync();
  return true;
}

/** Bắt đầu đăng nhập Google (chuyển trang); false khi server chưa bật Google / lỗi mạng. */
export async function startGoogleSignIn(back = "/ca-nhan"): Promise<boolean> {
  const r = await api().then((m) => m.signInWithGoogle(back, "/ca-nhan?loi=google")).catch(() => null);
  if (!r?.ok) return false;
  location.assign(r.value);
  return true;
}

/** Đăng xuất học viên. */
export async function signOutAccount(): Promise<void> {
  await api().then((m) => m.signOut()).catch(() => null);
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
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** Cấp HSK học viên chọn (null = chưa chọn) — các góc học, bảng học tương tác mở cấp này trước. */
export function usePreferredLevel(): ZhLevel | null {
  useEffect(() => { void loadAccount(); }, []);
  return useSyncExternalStore(subscribe, () => level, () => null);
}
