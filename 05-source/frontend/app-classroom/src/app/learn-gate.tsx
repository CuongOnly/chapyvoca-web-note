/**
 * @file 05-source/frontend/app-classroom/src/app/learn-gate.tsx
 * @purpose Muốn học thì cần đăng nhập (owner 2026-11-20): trang học (góc học, ôn tập, lịch học, luyện dịch, học theo nghề, trò chơi học từ) chỉ mở cho học viên đã đăng nhập; khách thấy Chapy mời đăng nhập Google (lời thoại) rồi quay lại đúng trang đang mở; đang kiểm phiên → khung giữ chỗ (không nháy nội dung)
 * @exports LearnGate, GATED_ROUTES
 * @reuses app/account (useAccount, startGoogleSignIn), app/router (RouteId), shell-context, site/site-layout
 * @standards SEC-04 (máy chủ kiểm lại quyền gói), UX (một nút, quay lại đúng chỗ), WCAG (tiêu đề, role=status)
 * @change openspec/changes/add-launch-access
 */
import { useEffect, useState, type ReactNode } from "react";
import { startGoogleSignIn, useAccount } from "./account";
import { navigate, type RouteId } from "./router";
import { useT } from "./shell-context";
import { useSiteSettings } from "./site-settings-context";
import { SiteLayout } from "../routes/site/site-layout";

/** Trang cần đăng nhập. */
export const GATED_ROUTES: ReadonlySet<RouteId> = new Set<RouteId>(["learn", "review", "schedule", "translate", "careers", "arcade"]);

/** Chapy mời đăng nhập. */
function SignInInvite(): ReactNode {
  const t = useT();
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const go = (): void => {
    setState("busy");
    void startGoogleSignIn(location.pathname + location.search).then((ok) => { if (!ok) setState("error"); });
  };
  return (
    <SiteLayout testId="learn-gate">
      <section className="lg-gate" aria-labelledby="lg-gate-h">
        <img className="lg-gate__chapy" src="/mascot/chapy/pose-wave.svg" alt="" width={150} height={144} />
        <h1 id="lg-gate-h" className="lg-gate__say">{t("gate.title")}</h1>
        <p className="lg-gate__say lg-gate__say--soft">{t("gate.why")}</p>
        <button type="button" className="hm-play lg-gate__go" disabled={state === "busy"} onClick={go} data-testid="gate-google">{t("account.google")}</button>
        {state === "error" && <p className="lg-gate__err" role="alert">{t("gate.error")}</p>}
      </section>
    </SiteLayout>
  );
}

/** Bọc trang học: học viên → nội dung (thiếu hồ sơ & bật bắt buộc trình độ → chuyển /ca-nhan); khách → lời mời đăng nhập; đang kiểm phiên → giữ chỗ. */
export function LearnGate({ children }: { readonly children: ReactNode }): ReactNode {
  const a = useAccount();
  const requireLevel = useSiteSettings()["learning.requireLevelOnSignup"] !== false;
  const needProfile = a.kind === "learner" && requireLevel && !a.profile;
  useEffect(() => { if (needProfile) navigate("/ca-nhan"); }, [needProfile]);
  if (a.kind === "learner" && !needProfile) return children;
  if (a.kind === "guest") return <SignInInvite />;
  return <SiteLayout testId="learn-gate-wait"><p className="ln-msg ln-msg--hold" role="status" aria-busy="true" /></SiteLayout>;
}
