/**
 * @file 05-source/frontend/app-classroom/src/main.tsx
 * @purpose Boot: styles, preferences (IndexedDB), initial shell state, React root
 * @exports -
 * @reuses storage (createDexiePreferenceStore), app/shell-state, app/app
 * @standards CC-12, SEC-10, SEC-12, MOB-*
 * @change openspec/changes/host-shell
 */
import "@classplay/ui/tokens.css";
import "@classplay/ui/base.css";
import "./app/fonts.css";
import "./app/app.css";
import { createDexiePreferenceStore } from "@classplay/storage";
import { createRoot } from "react-dom/client";
import { App } from "./app/app";
import { DEFAULT_SHELL_STATE, loadShellState } from "./app/shell-state";

async function boot(): Promise<void> {
  const prefs = createDexiePreferenceStore();
  const initial = await loadShellState(prefs).catch(() => DEFAULT_SHELL_STATE); // private mode / blocked IndexedDB → defaults
  const root = document.getElementById("root");
  if (!root) throw new Error("missing #root");
  createRoot(root).render(<App prefs={prefs} initial={initial} />);
}

void boot();
