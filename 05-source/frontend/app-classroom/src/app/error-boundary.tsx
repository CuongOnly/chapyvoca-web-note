/**
 * @file 05-source/frontend/app-classroom/src/app/error-boundary.tsx
 * @purpose Any render crash → calm fallback with "Bỏ qua / Về menu"; the class is never stuck on a blank screen
 * @exports ErrorBoundary
 * @reuses shell-context (useT), router (navigate)
 * @standards CC-12, UX-01, rule 6 (no shaming copy)
 * @change openspec/changes/host-shell
 */
import { Component, type ReactNode } from "react";
import { navigate } from "./router";
import { useT } from "./shell-context";

function Fallback(props: { readonly onSkip: () => void }): ReactNode {
  const t = useT();
  const toMenu = (): void => {
    props.onSkip();
    navigate("/");
  };
  return (
    <main className="cp-page cp-center" role="alert">
      <div className="cp-card cp-stack">
        <h1>{t("error.title")}</h1>
        <div className="cp-toolbar">
          <button className="cp-button cp-button--primary" type="button" onClick={props.onSkip}>{t("error.skip")}</button>
          <button className="cp-button" type="button" onClick={toMenu}>{t("error.menu")}</button>
        </div>
      </div>
    </main>
  );
}

/** Catches render errors below it; reports only the error name (no data, SEC-23). */
export class ErrorBoundary extends Component<{ readonly children: ReactNode }, { readonly failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: Error): void {
    reportError(new Error(`shell render failed: ${error.name}`));
  }

  override render(): ReactNode {
    const reset = (): void => {
      this.setState({ failed: false });
    };
    return this.state.failed ? <Fallback onSkip={reset} /> : this.props.children;
  }
}
