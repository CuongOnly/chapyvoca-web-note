# Design: redesign-2026-bento-ui

## Interfaces

### 1. `05-source/frontend/app-classroom/src/routes/shared/motion-primitives.tsx`
- **Standards:** `CC-01` (≤ 300 lines, ≤ 40 lines/fn), `TS-01` (strict typing), `MOB-01..05` (touch target ≥ 48px, no overflow at 320px), `MOTION-MEDIA §1, §9` (only `transform` & `opacity`, respect `prefers-reduced-motion` and `[data-motion="reduced"]`), `Rule 2` (no React `setState` in animation or pointer loops).
- **Exports:**
```ts
/** Props cho khung Bento có hiệu ứng quầng sáng theo con trỏ (Spotlight) + nghiêng 3D nhẹ tùy chọn. */
export interface SpotlightCardProps {
  readonly as?: "div" | "section" | "article" | "li";
  readonly className?: string;
  readonly tilt?: boolean;
  readonly watermark?: string;
  readonly testId?: string;
  readonly ariaLabelledBy?: string;
  readonly children: ReactNode;
}

/** Thẻ Bento 2026: ghi trực tiếp --mx, --my, --rx, --ry vào style qua requestAnimationFrame (0 React re-render). */
export function SpotlightCard(props: SpotlightCardProps): ReactNode;

/** Bộ đếm số động học (tabular-nums) cuộn mượt tới `value` qua requestAnimationFrame; nhảy thẳng tới đích khi reduced-motion. */
export function NumberTicker(props: {
  readonly value: number;
  readonly suffix?: string;
  readonly className?: string;
  readonly testId?: string;
}): ReactNode;
```

### 2. `05-source/frontend/app-classroom/src/routes/home/daily-deck.tsx`
- **Standards:** `CC-01`, `TS-01`, `UX-01`, `MOB-01..05`, `Rule 7` (i18n keys, `lang="zh"`), `Rule 8` (reduced-motion & accessibility).
- **Exports:**
```ts
/** Cụm "Holo-Bento Command Deck" đầu Trang chủ: Ngăn trái = Tiến độ mục tiêu ngày (SVG Ring + NumberTicker XP/Streak + nút Học tiếp Shimmer); Ngăn phải = Thẻ lật 3D "Từ vựng hôm nay" tương tác tức thì. */
export function DailyCommandDeck(props: {
  readonly xp: number;
  readonly streak: number;
}): ReactNode;
```

### 3. `05-source/frontend/app-classroom/src/routes/support/support-chat.tsx`
- **Standards:** `SEC-01` (no `innerHTML`), `UX-01`, `MOB-01..05`, `WCAG` (accessible buttons & log).
- **Exports:**
```ts
export interface ChatState {
  readonly thread: SupportThread | null;
  readonly messages: readonly SupportMessage[];
}
/** Khung trò chuyện Chapy kèm dải Quick Prompt Chips 1 chạm khi mở cuộc trò chuyện mới. */
export function SupportChat(props: {
  readonly chat: ChatState;
  readonly onChanged: (threadId: string, extra: readonly SupportMessage[]) => void;
}): ReactNode;
```

## Reuse check

| Need | Existing module used | Or new, because |
|---|---|---|
| Kiểm tra chế độ giảm chuyển động (`prefers-reduced-motion` / `data-motion="reduced"`) | `@classplay/engine-kit` (`motionReduced`) | Tái sử dụng trực tiếp để tắt Spotlight, Tilt 3D và NumberTicker khi cần |
| Phát âm tiếng Trung trên thẻ lật "Từ vựng hôm nay" và Bảng học | `05-source/frontend/app-classroom/src/routes/shared/speak.ts` (`canSpeak`, `speakZh`) | Tái sử dụng trực tiếp |
| Lấy cấp độ HSK ưu tiên & tổng điểm học viên | `05-source/frontend/app-classroom/src/app/account.ts` (`usePreferredLevel`), `app/learner.ts` (`useLearnerTotals`) | Tái sử dụng trực tiếp |
| Hệ thống biến màu & kiểm tra tương phản WCAG AAA/AA | `05-source/frontend/ui/src/tokens/tokens.json` + `00-bootstrap/30-tools/ui/build-tokens.mjs` | Cập nhật giá trị token trong `tokens.json` và chạy `pnpm tokens:build` |
| Hiệu ứng Spotlight con trỏ, Tilt 3D và NumberTicker không gây re-render React | — | Tạo mới `05-source/frontend/app-classroom/src/routes/shared/motion-primitives.tsx` dùng chung cho Home, Learn, Review, Careers, League |
| Cụm "Holo-Bento Command Deck" & Thẻ lật 3D tức thì ở đầu Trang chủ | — | Tạo mới `05-source/frontend/app-classroom/src/routes/home/daily-deck.tsx` để giữ `home-page.tsx` gọn dưới 80 dòng |

## Rejected approaches

- **Dùng `useState` để lưu tọa độ chuột `(x, y)` cho hiệu ứng Spotlight / Tilt 3D:** Bị loại vì vi phạm Rule 2 (`No React state inside animation loops`) và gây 60–120 lần re-render mỗi giây khi di chuột. Thay bằng cập nhật trực tiếp biến CSS `--mx`, `--my`, `--rx`, `--ry` trên phần tử DOM trong một khung `requestAnimationFrame` duy nhất.
- **Animate `box-shadow`, `filter: blur()` hoặc `background-position` trên diện rộng:** Bị loại theo `PERFORMANCE.md` §4 và `00-bootstrap/LESSONS.md` vì gây tốn GPU fill-rate trên màn hình 4K/bảng tương tác. Mọi vệt sáng (`ShimmerBeam`), lật thẻ 3D và trượt pill đều chỉ dùng `transform` và `opacity`.
- **Đặt màu nền trắng tinh `#FFFFFF`:** Bị loại vì `05-source/frontend/ui/test/contrast.test.ts` bắt buộc màu nền mang sắc độ thương hiệu (`not.toBe("#FFFFFF")`) và đạt tương phản `>= 7:1` (WCAG AAA) với `on-surface`.

## Budgets

- **Shell JS budget:** Tăng `~3.2 KB` gzip (tổng `~101 KB / 250 KB` cho phép).
- **Chinese learning zone (`zone-*`) JS budget:** Tăng `< 0.5 KB` gzip (tổng `~25.2 KB / 120 KB` cho phép).
- **Frame time:** `p95 <= 16.7 ms` (60fps khóa cứng nhờ chỉ dùng thuộc tính Compositor `transform`/`opacity` và passive `requestAnimationFrame`).
- **Accessibility & Contrast:** Đạt 100% bài test `05-source/frontend/ui/test/contrast.test.ts` (tương phản chữ chính `>= 7:1`, chữ phụ/nút `>= 4.5:1`) và `06-testing/50-devices` (không tràn ngang ở `320px` với cỡ chữ `200%`).

