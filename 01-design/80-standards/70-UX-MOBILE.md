# UX & MOB — Thao tác của giáo viên và giao diện điện thoại

> Hai sự thật thiết kế: (1) giữa tiết, giáo viên đang giảng, không thể bấm nhiều; (2) màn điều khiển chạy trên **điện thoại của chính giáo viên**,
> có thể là bất kỳ máy nào đang bán hoặc đang dùng ở Việt Nam, và thường được mở từ link trong **Zalo**.
> Bản mẫu kiểm chứng: `01-design/20-ui-ux/prototypes/phone-remote/` · Ma trận thiết bị: `06-testing/50-devices/DEVICE-MATRIX.md`.

## A. Thao tác trong tiết (UX)
| ID | Rule | Máy kiểm |
|---|---|---|
| UX-01 | At most **one required action** per student turn. Everything else is optional or deferred. | e2e counts inputs per turn |
| UX-02 | No screen blocks the lesson waiting for input: every wait has a default and a timeout (no judgment → `participated`, auto-advance). | turn-machine tests |
| UX-03 | Every in-class action works from a **presentation clicker**: Next (`PageDown`, `ArrowRight`, `Space`) = call / correct · Back (`PageUp`, `ArrowLeft`) = not yet · `B`/`.` (black screen key) = pause/quiet. | keyboard e2e |
| UX-04 | Detailed assessment (contribution tags, comments) only **after** the lesson, in a ≤ 30-second recap that can be skipped. | review |
| UX-05 | At most **6 choices** on one in-class screen; volunteer tiles sorted by fewest calls this week. | review |
| UX-06 | Wrong answers never get negative wording, sounds or points; feedback copy comes from i18n keys reviewed for tone. | i18n snapshot |
| UX-07 | Data from teacher actions is evidence, not surveillance: no camera/microphone capture of students. | review, SEC |

## B. Màn hình điện thoại (MOB)
| ID | Rule | Máy kiểm |
|---|---|---|
| MOB-01 | **Mobile-first, fluid** from **320 to 1024 CSS px** wide: no horizontal scroll, no fixed widths; layout by `clamp()`, flex/grid and container queries. | device matrix |
| MOB-02 | Height uses `dvh`/`svh` with `vh` fallback; never `100vh` alone (mobile URL bars). Works in portrait **and** landscape (orientation never locked). | device matrix (landscape cases) |
| MOB-03 | Respect safe areas: `viewport-fit=cover` + `env(safe-area-inset-*)` on edge-fixed bars (notch, Dynamic Island, gesture bar, punch-hole). | screenshot review |
| MOB-04 | Touch targets: **≥ 48×48 px** for all controls, **≥ 56 px** for in-class primary actions; ≥ 8 px gap; primary actions in the bottom **thumb zone**. | device matrix measures boxes |
| MOB-05 | Text in `rem`, base 16 px, readable at **200% system text size** without overlap or truncation of labels; inputs ≥ 16 px (no iOS zoom on focus). | device matrix (text 200%) |
| MOB-06 | No hover-only behaviour; pointer events (not mouse/touch-specific); visible `:active` feedback within 100 ms; optional `navigator.vibrate` on Android. | review |
| MOB-07 | Low-end budget: remote route JS ≤ 60 KB gzip, first interaction ≤ 2 s on 4× CPU throttling, no heavy animation on the phone (animation lives on the projector). | size-limit, perf smoke |
| MOB-08 | Browsers supported: iOS Safari 16.4+, Chrome Android (last 2 years), Samsung Internet, **Zalo and Facebook in-app browsers**; feature-detect, never UA-sniff. | device matrix + manual monthly |
| MOB-09 | Keep the screen awake during a lesson with the Screen Wake Lock API when available (graceful fallback message). | feature test |
| MOB-10 | Works offline after first load (PWA); clear state when the connection to the classroom screen is lost, with one-tap reconnect. | e2e offline |
| MOB-11 | Light and dark themes from tokens; contrast ≥ 4.5:1 for text, never colour-only state (shape + label). | axe check |
| MOB-12 | Virtual keyboard never hides the focused field or primary button (`visualViewport` / `interactive-widget=resizes-content`). | device matrix (keyboard case) |
