/**
 * @file 05-source/frontend/app-classroom/src/app/learn-gate.tsx
 * @purpose Muốn học thì cần đăng nhập (owner 2026-11-20): trang học (góc học, ôn tập, lịch học, luyện dịch, học theo nghề, trò chơi học từ) chỉ mở cho học viên đã đăng nhập; khách thấy Chapy mời đăng nhập Google (lời thoại) rồi quay lại đúng trang đang mở; học viên mới chưa chọn trình độ → Chapy hỏi ngay tại chỗ (form hồ sơ, nạp lười); đang kiểm phiên → khung giữ chỗ (không nháy nội dung)
 * @exports LearnGate, GATED_ROUTES
 * @reuses app/account (useAccount, startGoogleSignIn), app/router (RouteId), shell-context, site/site-layout
 * @standards SEC-04 (máy chủ kiểm lại quyền gói), UX (một nút, quay lại đúng chỗ), WCAG (tiêu đề, role=status)
 * @change openspec/changes/add-launch-access
 */
import { lazy, Suspense, useState, type ReactNode } from "react";
import { retryAccount, startGoogleSignIn, useAccount } from "./account";
import type { RouteId } from "./router";
import { useT } from "./shell-context";
import { useSiteSettings } from "./site-settings-context";
import { SiteLayout } from "../routes/site/site-layout";
import { ConsentCheck } from "../routes/shared/consent-check";

/** Trang cần đăng nhập. */
export const GATED_ROUTES: ReadonlySet<RouteId> = new Set<RouteId>(["learn", "review", "schedule", "translate", "careers", "arcade"]);

/** Chapy mời đăng nhập. */
function SignInInvite(): ReactNode {
  const t = useT();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [agreed, setAgreed] = useState(false);
  const go = (): void => {
    if (!agreed) return;
    setState("busy");
    void startGoogleSignIn(location.pathname + location.search).then((ok) => { if (!ok) setState("error"); });
  };
  return (
    <SiteLayout testId="learn-gate">
      <section className="lg-gate" aria-labelledby="lg-gate-h">
        <img className="lg-gate__chapy" src="/mascot/chapy/pose-wave.svg" alt="" width={150} height={144} />
        <h1 id="lg-gate-h" className="lg-gate__say">{t("gate.title")}</h1>
        <p className="lg-gate__say lg-gate__say--soft">{t("gate.why")}</p>
        <ConsentCheck id="gate-consent" checked={agreed} onChange={setAgreed} />
        <button type="button" className="hm-play lg-gate__go" disabled={!agreed || state === "busy"} aria-busy={state === "busy"} onClick={go} data-testid="gate-google">{t(state === "busy" ? "gate.opening" : "account.google")}</button>
        {state === "error" && <p className="lg-gate__err" role="alert">{t("gate.error")}</p>}
      </section>
    </SiteLayout>
  );
}

const ProfileForm = lazy(() => import("../routes/account/profile-form").then((m) => ({ default: m.ProfileForm })));

/** Học viên mới chưa có hồ sơ: Chapy hỏi trình độ ngay tại trang đang mở (không chuyển trang) — lưu xong nội dung bài hiện luôn. */
function LevelOnboarding({ googleName }: { readonly googleName: string }): ReactNode {
  const t = useT();
  return (
    <SiteLayout testId="learn-onboard">
      <section className="lg-gate lg-gate--form" aria-labelledby="lg-onboard-h">
        <img className="lg-gate__chapy" src="/mascot/chapy/pose-wave.svg" alt="" width={120} height={115} />
        <h1 id="lg-onboard-h" className="lg-gate__say">{t("account.welcome", { name: googleName })}</h1>
        <Suspense fallback={<p className="ln-msg ln-msg--hold" role="status" aria-busy="true" />}>
          <ProfileForm initial={null} googleName={googleName} onDone={() => undefined} />
        </Suspense>
      </section>
    </SiteLayout>
  );
}

/** Đang kiểm phiên / máy chủ chưa trả lời: Chapy báo rõ đang làm gì (không để khung trống), có nút thử lại khi mất kết nối — máy chủ vẫn được thử lại nền. */
function GateWait({ offline }: { readonly offline: boolean }): ReactNode {
  const t = useT();
  return (
    <SiteLayout testId={offline ? "learn-gate-offline" : "learn-gate-wait"}>
      <section className="lg-gate lg-gate--wait" role="status" aria-busy={!offline}>
        <img className="lg-gate__chapy" src="/mascot/chapy/pose-wave.svg" alt="" width={120} height={115} />
        {!offline && <span className="lg-gate__spin" aria-hidden="true" />}
        <p className="lg-gate__say lg-gate__say--soft">{t(offline ? "gate.offline" : "gate.checking")}</p>
        {offline && <button type="button" className="hm-play lg-gate__go" onClick={retryAccount} data-testid="gate-retry">{t("gate.retry")}</button>}
      </section>
    </SiteLayout>
  );
}

/** Bọc trang học: học viên → nội dung (thiếu hồ sơ & admin bắt chọn trình độ → hỏi ngay tại chỗ); khách → lời mời đăng nhập; đang kiểm phiên / máy chủ chưa trả lời → Chapy báo + thử lại. */
export function LearnGate({ children }: { readonly children: ReactNode }): ReactNode {
  const a = useAccount();
  const requireLevel = useSiteSettings()["learning.requireLevelOnSignup"] !== false;
  if (a.kind === "learner") return requireLevel && !a.profile ? <LevelOnboarding googleName={a.googleName} /> : children;
  if (a.kind === "guest" && !a.offline) return <SignInInvite />;
  return <GateWait offline={a.kind === "guest"} />;
}
