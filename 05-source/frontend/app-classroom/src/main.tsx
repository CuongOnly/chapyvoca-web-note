/**
 * @file 05-source/frontend/app-classroom/src/main.tsx
 * @purpose Boot: styles, preferences (IndexedDB), then hydrate the prerendered landing or render the app
 * @exports -
 * @reuses storage (createDexiePreferenceStore), app/shell-state, app/app
 * @standards CC-12, SEC-10, SEC-12, MOB-*, PERFORMANCE (prerendered LCP, no flash)
 * @change openspec/changes/add-public-landing
 */
import "@classplay/ui/tokens.css";
import "@classplay/ui/base.css";
import "./app/fonts.css";
import "./app/app.css";
import "./routes/landing/landing.css"; // in the entry CSS: the prerendered landing paints styled (no CLS when the chunk loads)
import "./routes/site/site.css"; // khung trang + trang chủ sunny (ADR-0015) cũng trong CSS đầu vào: trang prerender vẽ đúng ngay
import "./routes/home/home.css";
import { createDexiePreferenceStore } from "@classplay/storage";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app/app";
import { DEFAULT_SHELL_STATE, loadShellState } from "./app/shell-state";
import { readCachedI18n, readCachedSettings, siteDefaults } from "./app/site-settings";

async function boot(): Promise<void> {
  const root = document.getElementById("root");
  if (!root) throw new Error("missing #root");
  const prefs = createDexiePreferenceStore();
  const [site, i18n] = await Promise.all([readCachedSettings(prefs), readCachedI18n(prefs)]); // bản sao cài đặt + bản dịch của quản trị (offline được)
  const load = () => loadShellState(prefs, siteDefaults(site.values)).catch(() => DEFAULT_SHELL_STATE); // private mode / blocked IndexedDB → defaults
  if (root.hasChildNodes() && location.pathname === "/") {
    // Prerendered landing: hydrate exactly what the build rendered (defaults), then apply saved preferences.
    hydrateRoot(root, <App prefs={prefs} initial={DEFAULT_SHELL_STATE} restore={load} site={site} i18n={i18n} />);
    return;
  }
  root.replaceChildren();
  createRoot(root).render(<App prefs={prefs} initial={await load()} site={site} i18n={i18n} />);
}

void boot().then(() => {
  // PWA chỉ ở bản build; nạp lười sau khi app đã hiển thị (không chặn LCP)
  if (import.meta.env.PROD) void import("./app/pwa").then((m) => { m.startPwa(); });
});
