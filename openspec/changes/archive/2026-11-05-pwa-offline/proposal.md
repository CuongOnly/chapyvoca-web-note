## Why
School Wi-Fi is unreliable (ARCHITECTURE decision 1: PWA offline-first). After one online visit the classroom must open and play with no network, and updates must never reload the page in the middle of a lesson.

## Options
1. **vite-plugin-pwa (generateSW, Workbox) with prompt-to-update (chosen).** In the fixed stack; precache manifest is versioned per build; the teacher applies an update when the lesson is over.
2. Hand-written service worker + precache list: no new dev dependency, but cache versioning, cleanup and navigation fallback are easy to get wrong.
3. autoUpdate (skipWaiting + reload): simplest, but can reload the page mid-lesson (UX-01).

## What Changes
- Service worker precaches the whole built app (JS, CSS, HTML, fonts, brand images, icons, manifest); navigation falls back to the app shell offline.
- Registration loads lazily after boot (workbox-window kept out of the entry); a small chip says when the app is ready offline and offers "Update" when a new build waits.
- vite-plugin-pwa 2.0.0, workbox-build 7.4.1 (dev), workbox-window 7.4.1 pinned.

## Out of scope
Background sync to the server (sync-v1), media packs with progress bars (engine-audio/content).

## Impact
app-classroom build + one shell component. Standards: PERFORMANCE §6 (offline precache), SEC-20 (CSP worker-src self), UX-01.
