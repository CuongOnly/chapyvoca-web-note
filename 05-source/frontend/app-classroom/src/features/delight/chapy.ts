/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy.ts
 * @purpose Linh vật Chapy chạy quanh trang (module DOM thuần, gắn vào Scope): đi dạo dọc mép dưới bằng CSS transition trên transform (không đổi layout, không vòng rAF), dừng nghỉ rồi đi tiếp; chạm → nói / cáu / khóc / về tổ ngủ (chapy-model); 60 s không chạm → về tổ; tab ẩn → dừng hẳn; giảm chuyển động → nằm yên ở tổ (vẫn chạm được); nút ẩn Chapy; DOM dựng bằng createElement (không innerHTML)
 * @exports mountChapy, ChapyDeps
 * @reuses delight/chapy-model, engine-kit (Scope), contracts (Rng, Localizer)
 * @standards rule 2 (không state React trong vòng animation), rule 4 (Scope dọn hết), rule 5 (không innerHTML), rule 8 (giảm chuyển động), PERFORMANCE §4 (chỉ transform/opacity)
 * @change openspec/changes/add-delight-effects
 */
import type { Localizer, Rng } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { initialChapy, nextTarget, tapChapy, tickChapy, type ChapyState } from "./chapy-model";
import { chapyArt } from "./chapy-art";

/** Phụ thuộc của Chapy. */
export interface ChapyDeps { readonly t: Localizer["t"]; readonly rng: Rng; readonly reduced: boolean; readonly onHide: () => void; readonly now: () => number }

const SPEED_PX_PER_S = 70;
const PAUSE_MIN_MS = 1800;
const PAUSE_SPAN_MS = 2600;
const BUBBLE_MS = 4200;
const TICK_MS = 5000;
const NEST_X = 12;
const RIGHT_GUARD = 104; // chừa chỗ nút chat nổi bên phải
const TIPS = 4;
const MS = 1000;

/** Khung DOM của Chapy. */
interface View { readonly root: HTMLElement; readonly body: HTMLButtonElement; readonly bubble: HTMLElement; readonly nest: HTMLElement }

/** Dựng DOM (không innerHTML). */
function build(t: Localizer["t"]): View {
  const nest = document.createElement("div");
  nest.className = "dl-nest";
  nest.setAttribute("aria-hidden", "true");
  const root = document.createElement("div");
  root.className = "dl-chapy";
  root.dataset["testid"] = "chapy";
  const body = document.createElement("button");
  body.type = "button";
  body.className = "dl-chapy-body";
  body.setAttribute("aria-label", t("delight.chapy.label"));
  body.append(chapyArt());
  const bubble = document.createElement("p");
  bubble.className = "dl-bubble";
  bubble.setAttribute("role", "status");
  bubble.hidden = true;
  const hide = document.createElement("button");
  hide.type = "button";
  hide.className = "dl-hide";
  hide.setAttribute("aria-label", t("delight.chapy.hide"));
  hide.textContent = "×";
  root.append(bubble, body, hide);
  document.body.append(nest, root);
  return { root, body, bubble, nest };
}

/** Bề ngang đi được (px). */
const travel = (v: View): number => Math.max(0, innerWidth - v.root.offsetWidth - RIGHT_GUARD);

/** Bộ di chuyển: đi tới px bằng CSS transition (trả số ms đi), vòng đi dạo trong scope con (dừng = dispose). */
interface Mover { moveTo(px: number): number; wander(): void; stop(): void; settle(ms: number): void; readonly wandering: boolean }

/** Tạo bộ di chuyển cho một Chapy. */
function createMover(scope: Scope, v: View, deps: ChapyDeps): Mover {
  let x = NEST_X;
  let ratio = 0;
  let walk: Scope | null = null;
  const root = v.root; // biến cục bộ (không gán thuộc tính trên tham số)
  const still = (): void => { root.dataset["moving"] = "no"; };
  const moveTo = (px: number): number => {
    const ms = deps.reduced ? 0 : (Math.abs(px - x) / SPEED_PX_PER_S) * MS;
    root.dataset["dir"] = px < x ? "left" : "right";
    root.dataset["side"] = px > innerWidth / 2 ? "right" : "left"; // bong bóng mở về phía còn chỗ
    root.dataset["moving"] = ms > 0 ? "yes" : "no";
    root.style.setProperty("--dl-dur", `${(ms / MS).toFixed(2)}s`);
    root.style.transform = `translate3d(${String(Math.round(px))}px,0,0)`;
    x = px;
    return ms;
  };
  const stop = (): void => { walk?.dispose(); walk = null; };
  const wander = (): void => {
    stop();
    const w = scope.child();
    walk = w;
    const step = (): void => {
      ratio = nextTarget(ratio, deps.rng);
      w.timeout(() => { still(); w.timeout(step, PAUSE_MIN_MS + deps.rng.int(PAUSE_SPAN_MS)); }, moveTo(travel(v) * ratio));
    };
    step();
  };
  return { moveTo, wander, stop, settle: (ms) => { scope.timeout(still, ms); }, get wandering() { return walk !== null; } };
}

/** Gắn Chapy; mọi listener/timer thuộc `scope` (dispose = gỡ sạch). */
export function mountChapy(scope: Scope, deps: ChapyDeps): void {
  const v = build(deps.t);
  scope.add(() => { v.root.remove(); v.nest.remove(); });
  let state: ChapyState = deps.reduced ? { ...initialChapy(deps.now()), mood: "sleep" } : initialChapy(deps.now());
  const mover = createMover(scope, v, deps);
  const say = (key: string): void => {
    v.bubble.textContent = deps.t(key);
    v.bubble.hidden = false;
    scope.timeout(() => { v.bubble.hidden = true; }, BUBBLE_MS);
  };
  const render = (): void => {
    v.root.dataset["mood"] = state.mood;
    if (state.mood === "sleep") { mover.stop(); mover.settle(mover.moveTo(NEST_X)); return; }
    if (state.mood === "walk" && !deps.reduced) { if (!mover.wandering) mover.wander(); return; }
    mover.stop();
    mover.settle(0);
  };
  bindEvents(scope, v, {
    onTap: () => {
      const before = state.mood;
      state = tapChapy(state, deps.now());
      say(before === "sleep" ? "delight.chapy.wake" : bubbleKey(state, deps.rng));
      render();
    },
    onTick: () => { const next = tickChapy(state, deps.now()); if (next !== state) { state = next; say("delight.chapy.sleep"); render(); } },
    onHidden: (hidden) => { if (hidden) mover.stop(); else render(); },
    onHide: deps.onHide,
  });
  mover.moveTo(NEST_X);
  render();
}

/** Lời thoại theo tâm trạng. */
function bubbleKey(s: ChapyState, rng: Rng): string {
  if (s.mood === "angry") return "delight.chapy.angry";
  if (s.mood === "cry") return "delight.chapy.cry";
  if (s.mood === "sleep") return "delight.chapy.sleep";
  return `delight.chapy.talk.${String(rng.int(TIPS))}`;
}

/** Sự kiện: chạm, nhịp kiểm 60 s, tab ẩn/hiện, nút ẩn. */
function bindEvents(scope: Scope, v: View, h: { readonly onTap: () => void; readonly onTick: () => void; readonly onHidden: (hidden: boolean) => void; readonly onHide: () => void }): void {
  scope.on(v.body, "click", () => { h.onTap(); });
  scope.on(v.root.querySelector(".dl-hide") ?? v.root, "click", () => { h.onHide(); });
  scope.interval(() => { if (!document.hidden) h.onTick(); }, TICK_MS);
  scope.on(document, "visibilitychange", () => { h.onHidden(document.hidden); });
}
