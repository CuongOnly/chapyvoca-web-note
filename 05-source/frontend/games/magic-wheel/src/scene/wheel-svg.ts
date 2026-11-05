/**
 * @file 05-source/frontend/games/magic-wheel/src/scene/wheel-svg.ts
 * @purpose Dựng SVG tĩnh của vòng quay: các ô màu theo token + tên (textContent, không innerHTML), vành đèn, kim; không quyết định gì
 * @exports SVG_NS, buildDisc, buildRim, buildPointer, buildGlow
 * @reuses logic/wheel-math (sliceAngle)
 * @standards SEC-24 (chữ qua textContent), rule 7 (chữ Việt trong SVG text), rule 8 (màu kèm chữ), PERFORMANCE §4 (đĩa là SVG tĩnh, quay bằng transform của lớp HTML)
 * @change openspec/changes/game-magic-wheel
 */
import { sliceAngle } from "../logic/wheel-math";

/** Namespace SVG. */
export const SVG_NS = "http://www.w3.org/2000/svg";
const R = 480;
const LABEL_R = 0.9;
const LABEL_MAX = 12;
const BULBS = 24;
const PALETTE = ["primary", "accent", "success", "focus"] as const;

/** Tạo phần tử SVG với thuộc tính. */
function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Readonly<Record<string, string | number>>): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/** Điểm trên vòng tròn bán kính r ở góc deg (0 = đỉnh, chiều kim đồng hồ). */
function polar(r: number, deg: number): string {
  const rad = (deg * Math.PI) / 180;
  return `${(r * Math.sin(rad)).toFixed(2)} ${(-r * Math.cos(rad)).toFixed(2)}`;
}

/** Màu ô i: xoay vòng bảng màu, tránh hai ô kề nhau trùng màu ở chỗ nối. */
function colorOf(i: number, n: number): string {
  const last = i === n - 1 && n % PALETTE.length === 1;
  return last ? "warn" : (PALETTE.at(i % PALETTE.length) ?? "primary");
}

/** Cắt tên dài để vừa ô (tên đầy đủ vẫn hiện ở thẻ kết quả). */
const shortName = (s: string): string => (s.length > LABEL_MAX ? `${s.slice(0, LABEL_MAX - 1)}…` : s);

/** Hình quạt của ô i (n = 1 → cả hình tròn). */
function wedge(i: number, n: number, cls: string): SVGElement {
  const a = sliceAngle(n);
  if (n === 1) return el("circle", { r: R, class: cls });
  return el("path", { d: `M0 0 L${polar(R, i * a)} A${String(R)} ${String(R)} 0 ${String(a > 180 ? 1 : 0)} 1 ${polar(R, (i + 1) * a)} Z`, class: cls });
}

/** Lớp sáng của ô thắng (nằm NGOÀI đĩa: nhấp nháy opacity không vẽ lại đĩa). */
export function buildGlow(index: number, n: number): SVGSVGElement {
  const svg = el("svg", { viewBox: `${String(-R)} ${String(-R)} ${String(2 * R)} ${String(2 * R)}`, class: "mw-glow__svg", "aria-hidden": "true" });
  svg.append(wedge(index, n, "mw-glow__wedge"));
  return svg;
}

/** Một ô: hình quạt + nhãn chạy theo bán kính. */
function slice(i: number, n: number, label: string): SVGGElement {
  const a = sliceAngle(n);
  const g = el("g", { class: `mw-slice mw-slice--${colorOf(i, n)}`, "data-slice": i });
  const shape = wedge(i, n, "mw-slice__fill");
  const size = n <= 6 ? 46 : n <= 9 ? 38 : 32;
  const text = el("text", { class: "mw-slice__label", x: R * LABEL_R, y: 0, "font-size": size, "text-anchor": "end", "dominant-baseline": "central", transform: `rotate(${String(i * a + a / 2 - 90)})` });
  text.textContent = shortName(label);
  g.append(shape, text);
  return g;
}

/** Đĩa quay: các ô + vạch chia. */
export function buildDisc(labels: readonly string[]): SVGSVGElement {
  const svg = el("svg", { viewBox: `${String(-R)} ${String(-R)} ${String(2 * R)} ${String(2 * R)}`, class: "mw-disc__svg", "aria-hidden": "true" });
  labels.forEach((name, i) => { svg.append(slice(i, labels.length, name)); });
  return svg;
}

/** Vành tĩnh có đèn (đèn nhấp nháy bằng CSS khi quay, ≤ 1 lần/giây mỗi bóng). */
export function buildRim(): SVGSVGElement {
  const svg = el("svg", { viewBox: "-500 -500 1000 1000", class: "mw-rim", "aria-hidden": "true" });
  svg.append(el("circle", { r: 488, class: "mw-rim__ring" }));
  for (let k = 0; k < BULBS; k += 1) {
    const [x, y] = polar(488, (k * 360) / BULBS).split(" ");
    const side = k % 2 === 0 ? "a" : "b";
    svg.append(el("circle", { cx: x ?? 0, cy: y ?? 0, r: 9, class: "mw-rim__bulb" }), el("circle", { cx: x ?? 0, cy: y ?? 0, r: 9, class: `mw-rim__lit mw-rim__lit--${side}` }));
  }
  return svg;
}

/** Kim chỉ (hình giọt nước, gốc xoay ở trên để "lật" khi chạm vạch). */
export function buildPointer(): SVGSVGElement {
  const svg = el("svg", { viewBox: "-60 -20 120 150", class: "mw-pointer__svg", "aria-hidden": "true" });
  svg.append(
    el("path", { d: "M0 120 C -26 70 -48 40 -48 12 A48 48 0 0 1 48 12 C 48 40 26 70 0 120 Z", class: "mw-pointer__body" }),
    el("circle", { cx: 0, cy: 12, r: 16, class: "mw-pointer__dot" }),
  );
  return svg;
}
