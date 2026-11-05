/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/rich-text.tsx
 * @purpose Cầu nối React → ui.renderRichText: chữ thường hiện ngay, công thức (KaTeX nạp lười) thay vào khi sẵn sàng; không innerHTML
 * @exports RichText
 * @reuses ui (renderRichText, RichTextValue)
 * @standards SEC-24, rule 2 (DOM do ui dựng, React chỉ giữ chỗ)
 * @change openspec/changes/rich-text-katex
 */
import { renderRichText, type RichTextValue } from "@classplay/ui";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Hiển thị một RichText. */
export function RichText(props: { readonly value: RichTextValue; readonly className?: string }): ReactNode {
  const el = useRef<HTMLSpanElement>(null);
  const { text, format } = props.value;
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return undefined;
    let live = true;
    node.textContent = text; // hiện ngay (cả khi KaTeX chưa tải xong / mất mạng lần đầu)
    if (format === "tex") void renderRichText(node, { text, format }).catch(() => { if (live) node.textContent = text; });
    return () => { live = false; };
  }, [text, format]);
  return <span ref={el} className={props.className} />;
}
