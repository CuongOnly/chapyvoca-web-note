/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-art.ts
 * @purpose Hình Chapy: ảnh chính chủ (public/brand/chapy-256.webp, ADR-0012) + lớp SVG biểu cảm vẽ bằng createElementNS (dấu cáu 💢, hai giọt nước mắt, chữ "Z z") — CSS bật/tắt theo data-mood, chỉ animate transform/opacity
 * @exports chapyArt
 * @reuses -
 * @standards rule 5 (không innerHTML), MOTION-MEDIA §1 (bậc thấp nhất: ảnh + SVG + CSS), BRAND.md (Chapy chính chủ)
 * @change openspec/changes/add-delight-effects
 */
const NS = "http://www.w3.org/2000/svg";
const SIZE = 96;

/** Một phần tử SVG với thuộc tính. */
function svg(tag: string, attrs: Readonly<Record<string, string>>, text?: string): SVGElement {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Lớp biểu cảm phủ lên ảnh (toạ độ trên khung 96 × 96). */
function marks(): SVGElement {
  const root = svg("svg", { class: "dl-marks", viewBox: `0 0 ${String(SIZE)} ${String(SIZE)}`, "aria-hidden": "true" });
  const angry = svg("g", { class: "dl-mark dl-mark--angry" });
  angry.append(svg("path", { d: "M70 10 l6 6 m0 -6 l-6 6 M82 14 l5 5 m0 -5 l-5 5", stroke: "#d33a2c", "stroke-width": "3.5", "stroke-linecap": "round", fill: "none" }));
  const tears = svg("g", { class: "dl-mark dl-mark--cry" });
  tears.append(svg("path", { d: "M36 46 q-4 8 0 11 q4 -3 0 -11z", fill: "#5aa9e6" }), svg("path", { d: "M58 46 q-4 8 0 11 q4 -3 0 -11z", fill: "#5aa9e6" }));
  const zzz = svg("g", { class: "dl-mark dl-mark--sleep", fill: "#6b5bd6", "font-weight": "700" });
  zzz.append(svg("text", { x: "66", y: "22", "font-size": "16" }, "Z"), svg("text", { x: "80", y: "10", "font-size": "11" }, "z"));
  root.append(angry, tears, zzz);
  return root;
}

/** Hình Chapy (ảnh + biểu cảm). */
export function chapyArt(): HTMLElement {
  const wrap = document.createElement("span");
  wrap.className = "dl-art";
  const img = document.createElement("img");
  img.src = "/brand/chapy-256.webp";
  img.width = SIZE;
  img.height = SIZE;
  img.alt = "";
  img.decoding = "async";
  img.draggable = false;
  wrap.append(img, marks());
  return wrap;
}
