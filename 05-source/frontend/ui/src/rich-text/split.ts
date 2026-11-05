/**
 * @file 05-source/frontend/ui/src/rich-text/split.ts
 * @purpose Tách chuỗi rich text thành đoạn chữ / công thức $…$ (trong dòng) / $$…$$ (riêng dòng); "\$" là ký tự đô-la; dấu $ lẻ giữ nguyên là chữ
 * @exports Segment, splitTex
 * @reuses -
 * @standards SEC-24 (chỉ tách chuỗi, không diễn giải HTML), CC-04
 * @change openspec/changes/rich-text-katex
 */

/** Một đoạn của rich text. */
export interface Segment { readonly kind: "text" | "inline" | "display"; readonly value: string }

const ESCAPED = "\u0000"; // giữ chỗ cho "\$" trong lúc tách (ký tự điều khiển không có trong dữ liệu đã làm sạch)

/** Tách `text` thành các đoạn. */
export function splitTex(text: string): readonly Segment[] {
  const src = text.replaceAll("\\$", ESCAPED);
  const out: Segment[] = [];
  const re = /\$\$([^$]+)\$\$|\$([^$]+)\$/gu;
  let at = 0;
  for (const m of src.matchAll(re)) {
    const start = m.index;
    if (start > at) out.push({ kind: "text", value: src.slice(at, start) });
    const display = m[1];
    out.push(display !== undefined ? { kind: "display", value: display } : { kind: "inline", value: m[2] ?? "" });
    at = start + m[0].length;
  }
  if (at < src.length) out.push({ kind: "text", value: src.slice(at) });
  return out.map((s) => ({ kind: s.kind, value: s.value.replaceAll(ESCAPED, s.kind === "text" ? "$" : "\\$") }));
}
