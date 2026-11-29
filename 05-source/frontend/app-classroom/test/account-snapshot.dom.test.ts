/**
 * @file 05-source/frontend/app-classroom/test/account-snapshot.dom.test.ts
 * @purpose fix-slow-sign-in: mở lại trang khi máy chủ đang ngủ (không trả lời) vẫn nhận lại học viên ngay từ bản tóm tắt và KHÔNG bị đá ra thành khách; máy chủ báo chưa đăng nhập (401) → khách + xoá bản tóm tắt; bản tóm tắt hỏng / ảnh không https bị bỏ; bản tóm tắt không chứa email; đăng nhập Google tự thử lại khi máy chủ đang thức dậy (503/504/mất mạng), lỗi khác báo ngay
 * @exports -
 * @reuses vitest, app/account, app/account-snapshot, @classplay/storage (memory)
 * @standards CC-13, SEC-01/SEC-12 (không S1), SEC-24
 * @change openspec/changes/fix-slow-sign-in
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PreferenceStore } from "@classplay/storage";

let prefs: PreferenceStore;
let profileReply: () => Promise<unknown> = () => new Promise(() => undefined); // mặc định: máy chủ ngủ, không trả lời

vi.mock("@classplay/storage", async () => {
  const real = await vi.importActual<typeof import("@classplay/storage")>("@classplay/storage");
  return { ...real, createDexiePreferenceStore: () => prefs };
});
let googleReplies: { readonly ok: boolean; readonly status?: number }[] = [];
const googleCalls = vi.fn();
vi.mock("../src/app/api-lazy", () => ({
  getLearnerProfile: () => profileReply(),
  signOut: () => Promise.resolve({ ok: true }),
  signInWithGoogle: () => { googleCalls(); const g = googleReplies.shift() ?? { ok: false, status: 503 }; return Promise.resolve(g.ok ? { ok: true, value: "https://accounts.google.com/o" } : { ok: false, error: { status: g.status ?? 0 } }); },
}));
vi.mock("../src/app/presence", () => ({ startPresence: () => undefined }));
vi.mock("../src/app/xp-sync", () => ({ startXpSync: () => undefined }));
vi.mock("../src/app/progress-sync", () => ({ startProgressSync: () => undefined }));

const PROFILE = { displayName: "Minh Anh", hskLevel: "3", persona: "student", goal: "exam", dailyMinutes: 15, hideName: false };
const SNAP = { googleName: "Minh Anh", googleImage: "https://lh3.googleusercontent.com/a/x", googleLinked: true, profile: PROFILE };
const tick = async (): Promise<void> => { for (let i = 0; i < 5; i += 1) await new Promise((r) => setTimeout(r, 0)); };

/** Nạp lại module tài khoản (trạng thái mô-đun sạch) và bắt đầu kiểm phiên. */
async function freshAccount() {
  vi.resetModules();
  const m = await import("../src/app/account");
  void m.loadAccount();
  await tick();
  return { m };
}

beforeEach(async () => {
  const { createMemoryPreferenceStore } = await vi.importActual<typeof import("@classplay/storage")>("@classplay/storage");
  prefs = createMemoryPreferenceStore();
});
afterEach(() => { profileReply = () => new Promise(() => undefined); googleReplies = []; googleCalls.mockClear(); vi.useRealTimers(); });

/** Đọc trạng thái hiện tại qua hook thuần (không cần vẽ). */
async function stateOf(m: typeof import("../src/app/account")): Promise<unknown> {
  let out: unknown = null;
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { act } = await import("react");
  const host = document.createElement("div");
  function Probe() { out = m.useAccount(); return null; }
  await act(async () => { createRoot(host).render(createElement(Probe)); await Promise.resolve(); });
  return out;
}

describe("account snapshot", () => {
  it("recognises the returning learner at once while the server is still asleep, and keeps them signed in", async () => {
    await prefs.set("signedIn", "1");
    await prefs.set("learnerSnap", JSON.stringify(SNAP));
    const { m } = await freshAccount();
    expect(await stateOf(m)).toMatchObject({ kind: "learner", googleName: "Minh Anh", profile: { hskLevel: "3" } });
  });

  it("a 401 from the server signs the learner out and forgets the snapshot", async () => {
    await prefs.set("signedIn", "1");
    await prefs.set("learnerSnap", JSON.stringify(SNAP));
    profileReply = () => Promise.resolve({ ok: false, error: { status: 401 } });
    const { m } = await freshAccount();
    expect(await stateOf(m)).toMatchObject({ kind: "guest" });
    expect(await prefs.get("learnerSnap")).toBe("");
  });

  it("ignores a broken snapshot or a non-https avatar", async () => {
    const { readSnap } = await import("../src/app/account-snapshot");
    await prefs.set("learnerSnap", JSON.stringify({ ...SNAP, googleImage: "javascript:alert(1)" }));
    expect(await readSnap()).toBeNull();
    await prefs.set("learnerSnap", JSON.stringify({ ...SNAP, googleName: "a@b.vn" }));
    expect(await readSnap()).toBeNull(); // tên dạng email bị bỏ
    await prefs.set("learnerSnap", "{ not json");
    expect(await readSnap()).toBeNull();
    await prefs.set("learnerSnap", JSON.stringify({ ...SNAP, profile: { ...PROFILE, hskLevel: "99" } }));
    expect(await readSnap()).toBeNull();
  });

  it("saves a snapshot without any email after the server confirms the learner", async () => {
    profileReply = () => Promise.resolve({ ok: true, value: SNAP });
    await freshAccount();
    const saved = String(await prefs.get("learnerSnap"));
    expect(JSON.parse(saved)).toEqual(SNAP);
    expect(saved).not.toMatch(/@/u);
  });

  it("retries Google sign-in while the server is waking up, but stops at once on other errors", async () => {
    const { m } = await freshAccount();
    const assign = vi.fn();
    vi.stubGlobal("location", { origin: "https://chapyvoca.io.vn", pathname: "/hoc", search: "", assign });
    vi.useFakeTimers();
    googleReplies = [{ ok: false, status: 503 }, { ok: false, status: 0 }, { ok: true }];
    const done = m.startGoogleSignIn("/hoc");
    await vi.advanceTimersByTimeAsync(7000);
    expect(await done).toBe(true);
    expect(googleCalls).toHaveBeenCalledTimes(3);
    expect(assign).toHaveBeenCalledWith("https://accounts.google.com/o");
    googleCalls.mockClear();
    googleReplies = [{ ok: false, status: 400 }];
    expect(await m.startGoogleSignIn("/hoc")).toBe(false);
    expect(googleCalls).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
