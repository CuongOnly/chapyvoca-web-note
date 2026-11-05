/**
 * @file 05-source/frontend/ui/src/rich-text/render.ts
 * @purpose RichText → DOM: chữ thường bằng text node; đoạn TeX bằng KaTeX + mhchem (nạp lười, trust:false, giới hạn kích thước/mở rộng, lỗi hiện tại chỗ) — KaTeX tự dựng DOM, không innerHTML từ dữ liệu
 * @exports RichTextValue, renderRichText
 * @reuses rich-text/split, katex 0.19 (MIT)
 * @standards SEC-24 (dữ liệu không thành mã), PERFORMANCE §3 (KaTeX chỉ tải khi có công thức), rule 7 (chữ Việt quanh công thức)
 * @change openspec/changes/rich-text-katex
 */
import { splitTex } from "./split";

/** Giá trị rich text (khớp contracts.RichText). */
export interface RichTextValue { readonly text: string; readonly format: "plain" | "tex" }

type Katex = typeof import("katex").default;
let katexLoad: Promise<Katex> | null = null;

/** Nạp KaTeX + mhchem + CSS một lần. */
function loadKatex(): Promise<Katex> {
  katexLoad ??= Promise.all([import("katex"), import("katex/dist/katex.min.css")])
    .then(async ([k]) => { await import("katex/contrib/mhchem"); return k.default; });
  return katexLoad;
}

const OPTIONS = { trust: false, throwOnError: false, strict: "ignore", maxSize: 10, maxExpand: 200, output: "htmlAndMathml" } as const;

/** Vẽ `rt` vào `el` (thay toàn bộ nội dung). */
export async function renderRichText(el: HTMLElement, rt: RichTextValue): Promise<void> {
  const parts = rt.format === "tex" ? splitTex(rt.text) : [{ kind: "text" as const, value: rt.text }];
  if (parts.every((p) => p.kind === "text")) { el.replaceChildren(document.createTextNode(rt.text)); return; }
  const katex = await loadKatex();
  const nodes = parts.map((p) => {
    if (p.kind === "text") return document.createTextNode(p.value);
    const span = document.createElement("span");
    // công thức trong dòng vẫn dựng cỡ lớn (\displaystyle): phân số đọc được từ cuối lớp khi chiếu
    katex.render(p.kind === "display" ? p.value : String.raw`\displaystyle ` + p.value, span, { ...OPTIONS, displayMode: p.kind === "display" });
    return span;
  });
  el.replaceChildren(...nodes);
}
