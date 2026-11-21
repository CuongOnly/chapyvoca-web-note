/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-art.ts
 * @purpose Hình Chapy (bản thiết kế mascot studio): MỘT <svg> 240×230 gồm đảo cỏ (sau) + ĐÚNG MỘT tư thế + cỏ (trước); mỗi tệp /mascot/chapy/*.svg chỉ tải khi cần rồi giữ bản đã phân tích (tối đa 11 mảnh ~1 KB) — không bao giờ có 10 tư thế trong DOM; nhập bằng DOMParser + importNode (không innerHTML), từ chối nội dung có mã chạy
 * @exports ChapyArt, createChapyArt
 * @reuses chapy-model (ChapyAction)
 * @standards rule 5 (không innerHTML, không script), PERFORMANCE (ít nút DOM, nạp lười), rule 4 (huỷ = gỡ)
 * @change openspec/changes/add-mascot-studio
 */
import type { ChapyPose } from "./chapy-model";

const NS = "http://www.w3.org/2000/svg";
const BASE = "/mascot/chapy/";
const cache = new Map<string, Promise<Element[] | null>>();

/** CSP `style-src 'self'` chặn thuộc tính style / thẻ <style> chèn vào trang: đổi `style="a: b"` thành thuộc tính trình bày SVG `a="b"` (transform-origin, fill, opacity…) và bỏ thẻ <style> — làm trên tài liệu tách rời (chưa vào trang). */
function cspSafe(doc: Document): void {
  for (const el of doc.querySelectorAll("[style]")) {
    for (const decl of (el.getAttribute("style") ?? "").split(";")) {
      const at = decl.indexOf(":");
      const name = decl.slice(0, at).trim();
      if (at > 0 && /^[a-z-]+$/u.test(name)) el.setAttribute(name, decl.slice(at + 1).trim());
    }
    el.removeAttribute("style");
  }
  for (const s of doc.querySelectorAll("style")) s.remove();
}

/** Các nhóm <g> cấp cao của một tệp SVG (null = lỗi / không an toàn). */
function load(name: string): Promise<Element[] | null> {
  const hit = cache.get(name);
  if (hit) return hit;
  const p = fetch(BASE + name + ".svg").then((r) => (r.ok ? r.text() : null)).then((text) => {
    if (!text) return null;
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    if (doc.querySelector("parsererror, script, foreignObject") || /\son[a-z]+\s*=/i.test(text)) return null;
    cspSafe(doc);
    return [...doc.documentElement.children];
  }, () => null);
  cache.set(name, p);
  return p;
}

/** Hình đang gắn. */
export interface ChapyArt {
  readonly svg: SVGSVGElement;
  /** Đổi tư thế (giữ đảo cỏ); trả true khi đã vẽ. */
  show(action: ChapyPose): Promise<boolean>;
}

/** Tạo khung SVG; `ground` = có đảo cỏ. */
export function createChapyArt(ground: boolean): ChapyArt {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 240 230");
  svg.setAttribute("class", "dl-svg");
  svg.setAttribute("aria-hidden", "true");
  const rig = document.createElementNS(NS, "g");
  rig.setAttribute("class", "capy-rig");
  const back = document.createElementNS(NS, "g");
  const pose = document.createElementNS(NS, "g");
  const front = document.createElementNS(NS, "g");
  rig.append(back, pose, front);
  svg.append(rig);
  let want: ChapyPose | null = null;
  if (ground) {
    void load("island").then((parts) => {
      if (!parts) return;
      const [defs, ...layers] = parts.filter((p) => p.localName === "defs" || p.localName === "g");
      if (defs?.localName === "defs") svg.prepend(document.importNode(defs, true));
      const [b, f] = defs?.localName === "defs" ? layers : [defs, ...layers];
      if (b) back.append(document.importNode(b, true));
      if (f) front.append(document.importNode(f, true));
    });
  }
  return {
    svg,
    async show(action) {
      want = action;
      const parts = await load("pose-" + action);
      if (want !== action || !parts) return false; // đổi ý giữa chừng → bỏ kết quả cũ
      pose.replaceChildren(...parts.map((p) => document.importNode(p, true)));
      return true;
    },
  };
}
