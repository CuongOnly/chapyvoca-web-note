/**
 * @file 05-source/frontend/app-classroom/src/prerender.tsx
 * @purpose Build-time SSR entry: render the landing route (`/`, Vietnamese defaults) to HTML with react-dom/static (waits for lazy chunks)
 * @exports render
 * @reuses app/app, app/shell-state, storage (memory prefs)
 * @standards SEO (ADR-0014), PERFORMANCE (LCP from HTML)
 * @change openspec/changes/add-public-landing
 */
import { createMemoryPreferenceStore } from "@classplay/storage";
import { text } from "node:stream/consumers";
import { prerenderToNodeStream } from "react-dom/static";
import { App } from "./app/app";
import { DEFAULT_SHELL_STATE } from "./app/shell-state";

/** HTML of the landing as the browser will first hydrate it. */
export async function render(): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<App prefs={createMemoryPreferenceStore()} initial={DEFAULT_SHELL_STATE} />);
  return text(prelude);
}
