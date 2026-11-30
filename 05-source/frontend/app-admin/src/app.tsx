/**
 * @file 05-source/frontend/app-admin/src/app.tsx
 * @purpose Vỏ console quản trị: kiểm phiên (gọi một API quản trị: 401 → đăng nhập, 403 → không có quyền), các thẻ quản trị (hỗ trợ, hoạt động, cài đặt, nội dung, nhật ký… — không còn thẻ trường & giáo viên: lớp học đã đóng), đăng xuất
 * @exports App
 * @reuses api-client (getAdminSettings, signOut), sign-in, settings, people, audit, activity (người dùng & phiên)
 * @standards SEC-04 (server quyết định quyền; UI chỉ phản ánh), rule 7, MOB, UX
 * @change openspec/changes/add-admin-console, openspec/changes/retire-classroom
 */
import { getAdminSettings, signOut } from "@classplay/api-client";
import { useEffect, useState, type ReactNode } from "react";
import { ActivityPage } from "./activity/activity-page";
import { AuditPage } from "./audit/audit-page";
import { t } from "./i18n/t";
import { SettingsPage } from "./settings/settings-page";
import { SignIn } from "./sign-in/sign-in";
import { TranslationsPage } from "./translations/translations-page";
import { WordsPage } from "./words/words-page";
import { ContentPage } from "./content/content-page";
import { CareersPage } from "./careers/careers-page";
import { FeedbackPage } from "./feedback/feedback-page";
import { AssistantPage } from "./support/assistant-page";
import { HelpPage } from "./support/help-page";
import { InboxPage } from "./support/inbox-page";

type Gate = "checking" | "signedOut" | "notAdmin" | "admin";
type Tab = "support" | "activity" | "help" | "assistant" | "settings" | "translations" | "words" | "content" | "careers" | "feedback" | "audit";
const TABS: readonly Tab[] = ["support", "activity", "help", "assistant", "settings", "translations", "words", "content", "careers", "feedback", "audit"];

/** Trang của từng thẻ (bảng tra: thêm thẻ không làm hàm Page phức tạp thêm). */
const PAGES: ReadonlyMap<Tab, () => ReactNode> = new Map<Tab, () => ReactNode>([
  ["support", () => <InboxPage />], ["activity", () => <ActivityPage />], ["help", () => <HelpPage />], ["assistant", () => <AssistantPage />],
  ["settings", () => <SettingsPage />], ["translations", () => <TranslationsPage />], ["words", () => <WordsPage />],
  ["content", () => <ContentPage />], ["careers", () => <CareersPage />], ["feedback", () => <FeedbackPage />], ["audit", () => <AuditPage />],
]);

/** Trang của một thẻ. */
function Page({ tab }: { readonly tab: Tab }): ReactNode {
  return PAGES.get(tab)?.() ?? null;
}
const FORBIDDEN = 403;

/** Ứng dụng quản trị. */
export function App() {
  const [gate, setGate] = useState<Gate>("checking");
  const [tab, setTab] = useState<Tab>("support");
  const check = (): void => {
    void getAdminSettings().then((r) => { setGate(r.ok ? "admin" : r.error.status === FORBIDDEN ? "notAdmin" : "signedOut"); });
  };
  useEffect(check, []);
  const leave = (): void => { void signOut().then(() => { setGate("signedOut"); }); };
  if (gate === "checking") return <p className="ad-center" role="status">{t("admin.loading")}</p>;
  if (gate === "signedOut") return <SignIn onDone={check} />;
  return (
    <div className="ad-shell">
      <header className="ad-top">
        <strong>{t("admin.title")}</strong>
        <button type="button" className="cp-button ad-ghost" onClick={leave}>{t("admin.signOut")}</button>
      </header>
      {gate === "notAdmin" ? <p className="ad-center">{t("admin.notAdmin")}</p> : (
        <>
          <nav className="ad-tabs" aria-label={t("admin.title")}>
            {TABS.map((x) => <button key={x} type="button" className="cp-button" aria-current={tab === x ? "page" : undefined} onClick={() => { setTab(x); }}>{t("admin.tab." + x)}</button>)}
          </nav>
          <main className="ad-main"><Page tab={tab} /></main>
        </>
      )}
    </div>
  );
}
