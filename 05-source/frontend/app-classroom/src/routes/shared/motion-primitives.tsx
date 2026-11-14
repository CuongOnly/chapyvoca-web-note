/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/motion-primitives.tsx
 * @purpose Bộ thành phần chuyển động 60fps chuẩn 2026: SpotlightCard (quầng sáng viền theo con trỏ + nghiêng 3D nhẹ qua biến CSS trực tiếp, 0 React re-render) và NumberTicker (bộ đếm số động học tabular-nums qua requestAnimationFrame); tự tắt khi giảm chuyển động
 * @exports SpotlightCard, SpotlightCardProps, NumberTicker
 * @reuses @classplay/engine-kit (motionReduced)
 * @standards CC-01, TS-01, MOB-01..05, MOTION-MEDIA §1/§9, rule 2 (không setState trong vòng lặp rAF/pointer), rule 8
 * @change openspec/changes/redesign-2026-bento-ui
 */
import { motionReduced } from "@classplay/engine-kit";
import { createElement, useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/** Thuộc tính của thẻ Spotlight Bento 2026. */
export interface SpotlightCardProps {
  readonly as?: "div" | "section" | "article" | "li";
  readonly className?: string;
  readonly tilt?: boolean;
  readonly watermark?: string;
  readonly testId?: string;
  readonly ariaLabelledBy?: string;
  readonly children: ReactNode;
}

const MAX_TILT_DEG = 3.2;

/** Cập nhật biến CSS ánh sáng con trỏ và góc nghiêng 3D trực tiếp trên phần tử DOM. */
function applyPointerVars(el: HTMLElement, clientX: number, clientY: number, tilt: boolean): void {
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  el.style.setProperty("--mx", `${String(Math.round(x))}px`);
  el.style.setProperty("--my", `${String(Math.round(y))}px`);
  el.style.setProperty("--spot-o", "1");
  if (!tilt) return;
  const nx = (x / rect.width) * 2 - 1;
  const ny = (y / rect.height) * 2 - 1;
  el.style.setProperty("--rx", `${(-ny * MAX_TILT_DEG).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${(nx * MAX_TILT_DEG).toFixed(2)}deg`);
}

/** Xoá biến ánh sáng & góc nghiêng khi con trỏ rời khỏi thẻ. */
function resetPointerVars(el: HTMLElement): void {
  el.style.setProperty("--spot-o", "0");
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}

/** Thẻ Bento 2026 có quầng sáng theo chuột, chữ Hán in chìm tùy chọn và nghiêng 3D nhẹ (0 React re-render). */
export function SpotlightCard(props: SpotlightCardProps): ReactNode {
  const { as: tag = "div", className = "", tilt = false, watermark, testId, ariaLabelledBy, children } = props;
  const ref = useRef<HTMLElement | null>(null);
  const raf = useRef<number>(0);
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);
  const onMove = (e: ReactPointerEvent<HTMLElement>): void => {
    if (e.pointerType !== "mouse" || motionReduced() || !ref.current || raf.current) return;
    const { clientX, clientY } = e;
    raf.current = requestAnimationFrame(() => { raf.current = 0; if (ref.current) applyPointerVars(ref.current, clientX, clientY, tilt); });
  };
  const onLeave = (): void => {
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = 0; }
    if (ref.current) resetPointerVars(ref.current);
  };
  const cls = `bento-spotlight${tilt ? " bento-tilt" : ""}${className ? ` ${className}` : ""}`;
  return createElement(
    tag,
    { ref: (n: HTMLElement | null) => { ref.current = n; }, className: cls, "data-testid": testId, "aria-labelledby": ariaLabelledBy, onPointerMove: onMove, onPointerLeave: onLeave },
    watermark ? <span className="bento-seal" aria-hidden="true" lang="zh">{watermark}</span> : null,
    children,
  );
}

/** Bộ đếm số động học (tabular-nums) cuộn mượt qua requestAnimationFrame mà không gọi setState. */
export function NumberTicker({
  value,
  suffix = "",
  className = "",
  testId,
}: {
  readonly value: number;
  readonly suffix?: string;
  readonly className?: string;
  readonly testId?: string;
}): ReactNode {
  const ref = useRef<HTMLSpanElement | null>(null);
  const prev = useRef<number>(value);

  useEffect(() => {
    const el = ref.current;
    const from = prev.current;
    prev.current = value;
    if (!el || from === value || motionReduced() || typeof requestAnimationFrame !== "function") {
      if (el) el.textContent = `${String(value)}${suffix}`;
      return;
    }
    let id = 0;
    const t0 = performance.now();
    const dur = 380;
    const step = (now: number): void => {
      const p = Math.min(1, (now - t0) / dur);
      const cur = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      el.textContent = `${String(cur)}${suffix}`;
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(id); };
  }, [value, suffix]);

  return (
    <span ref={ref} className={`cp-num ${className}`.trim()} data-testid={testId}>
      {value}{suffix}
    </span>
  );
}
