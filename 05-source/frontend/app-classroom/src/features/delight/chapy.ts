/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy.ts
 * @purpose Linh vật Chapy theo bản thiết kế mascot studio (module DOM thuần trên Scope): 10 hành động kawaii trên đảo cỏ, đi dạo dọc mép dưới, chạm → nảy + lời thoại, lâu không chạm → ngủ và hiện chữ “Z Z Z Z”; cỡ/tốc độ/màu lông theo cài đặt; giảm chuyển động / máy yếu → đứng yên
 * @exports ChapyDeps, mountChapy
 * @reuses engine-kit (Scope), chapy-model, chapy-motion, chapy-art
 * @standards rule 2 (không state React), rule 4 (Scope dọn hết), rule 5 (không innerHTML), rule 8 (giảm chuyển động), PERFORMANCE §4 (chỉ transform/opacity, dừng khi ẩn)
 * @change openspec/changes/add-mascot-studio, openspec/changes/update-home-chapy-art
 */
import type { Localizer, Rng } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { createChapyArt, type ChapyArt } from "./chapy-art";
import { initialChapy, sizeOf, tapChapy, tickChapy, type ChapyAction, type ChapyState, type MascotConfig } from "./chapy-model";
import { createMotion, speedMul, type Motion } from "./chapy-motion";

/** Phụ thuộc của Chapy. */
export interface ChapyDeps { readonly t: Localizer["t"]; readonly rng: Rng; readonly reduced: boolean; readonly cfg: MascotConfig; readonly onHide: () => void; readonly now: () => number }

const BUBBLE_MS = 4200;
const TICK_MS = 5000;
const POP_MS = 760;
const POPS = 5;
const MS = 1000;
const PHONE = "(max-width: 767.98px)";
const REST_MS = 8000; // ngủ lâu (không ai ở đó): sau ~3 nhịp thở thì dừng hẳn hoạt ảnh — tab mở cả ngày vẫn không tốn CPU

/** Khung DOM. */
interface View { readonly root: HTMLElement; readonly body: HTMLButtonElement; readonly bubble: HTMLElement; readonly sleepCue: HTMLSpanElement; readonly hide: HTMLButtonElement; readonly art: ChapyArt }

/** Dựng DOM (không innerHTML). */
function build(d: ChapyDeps): View {
  const root = document.createElement("div");
  root.className = "dl-chapy";
  root.dataset["testid"] = "chapy";
  root.dataset["palette"] = d.cfg.palette;
  root.style.setProperty("--capy-speed", String(speedMul(d.cfg.speed)));
  const art = createChapyArt(d.cfg.ground);
  const body = document.createElement("button");
  body.type = "button";
  body.className = "dl-chapy-body";
  body.setAttribute("aria-label", d.t("delight.chapy.label"));
  body.append(art.svg);
  const bubble = document.createElement("p");
  bubble.className = "dl-bubble";
  bubble.setAttribute("role", "status");
  bubble.hidden = true;
  const sleepCue = document.createElement("span");
  sleepCue.className = "dl-chapy-sleep-cue";
  sleepCue.setAttribute("aria-hidden", "true");
  sleepCue.textContent = "Z Z Z Z";
  sleepCue.hidden = true;
  const hide = document.createElement("button");
  hide.type = "button";
  hide.className = "dl-hide";
  hide.setAttribute("aria-label", d.t("delight.chapy.hide"));
  hide.textContent = "×";
  root.append(bubble, body, sleepCue, hide);
  document.body.append(root);
  return { root, body, bubble, sleepCue, hide, art };
}

/** Cỡ theo màn hình (điện thoại nhỏ xinh; 0 = ẩn). */
function fit(el: HTMLElement, cfg: MascotConfig, phone: boolean): void {
  const root = el;
  const px = sizeOf(cfg, phone);
  root.hidden = px === 0;
  root.style.setProperty("--dl-size", `${String(px)}px`);
}

/** Lời thoại tạm thời. */
function sayer(scope: Scope, el: HTMLElement): (text: string) => void {
  const bubble = el;
  let timer: Scope | null = null;
  return (text) => {
    timer?.dispose();
    bubble.textContent = text;
    bubble.hidden = false;
    const s = scope.child();
    timer = s;
    s.timeout(() => { bubble.hidden = true; }, BUBBLE_MS);
  };
}

const POKE: Keyframe[] = [{ transform: "none" }, { transform: "translateY(6px) scale(1.12, 0.88)", offset: 0.25 }, { transform: "translateY(-18px) scale(0.94, 1.08)", offset: 0.55 }, { transform: "translateY(3px) scale(1.04, 0.96)", offset: 0.8 }, { transform: "none" }];
const POKE_MS = 520;

/** Chạm: nảy (Web Animations — không ép tính lại bố cục) + một hạt nổi lên (gỡ sau khi bay xong); giảm chuyển động → chỉ hạt. */
function poke(scope: Scope, v: View, text: string, still: boolean): void {
  if (!still) { const a = v.body.animate(POKE, { duration: POKE_MS, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }); scope.add(() => { a.cancel(); }); }
  const root = v.root;
  root.dataset["pokes"] = String(Number(root.dataset["pokes"] ?? "0") + 1); // đếm lần chạm (công cụ / kiểm thử đọc được, hạt thì tự biến mất)
  const pop = document.createElement("span");
  pop.className = "dl-pop";
  pop.setAttribute("aria-hidden", "true");
  pop.textContent = text;
  v.root.append(pop);
  scope.timeout(() => { pop.remove(); }, POP_MS);
}

/** Gắn Chapy; mọi listener/timer thuộc `scope` (dispose = gỡ sạch). */
export function mountChapy(scope: Scope, d: ChapyDeps): void {
  const v = build(d);
  scope.add(() => { v.root.remove(); });
  const phone = matchMedia(PHONE);
  fit(v.root, d.cfg, phone.matches);
  scope.on(phone, "change", () => { fit(v.root, d.cfg, phone.matches); });
  let state: ChapyState = initialChapy(d.now());
  const say = sayer(scope, v.bubble);
  let rest: Scope | null = null;
  const show = (a: ChapyAction): void => {
    rest?.dispose();
    v.root.dataset["pose"] = a;
    v.root.dataset["rest"] = "no";
    v.sleepCue.hidden = a !== "sleep";
    void v.art.show(a);
    if (a === "sleep") { const r = scope.child(); rest = r; r.timeout(() => { v.root.dataset["rest"] = "yes"; }, REST_MS); }
  };
  const motion: Motion = createMotion(scope, v.root, { cfg: d.cfg, rng: d.rng, still: d.reduced, current: () => state.action, onAction: (a) => { state = { ...state, action: a }; show(a); motion.play(a); } });
  const enter = (a: ChapyAction): void => { show(a); motion.play(a); };
  bind(scope, v, {
    tap: () => {
      const wasAsleep = state.action === "sleep";
      state = tapChapy(state, d.now(), d.cfg.roam);
      poke(scope, v, d.t(`delight.chapy.pop.${String(d.rng.int(POPS))}`), d.reduced);
      say(d.t(wasAsleep ? "delight.chapy.wake" : `delight.chapy.act.${state.action}`));
      enter(state.action);
      motion.direct(); // vừa chạm: tính lại nhịp đổi hành động
    },
    tick: () => { const n = tickChapy(state, d.now(), d.cfg.idleSeconds * MS); if (n !== state) { state = n; motion.stop(); say(d.t("delight.chapy.sleep")); enter("sleep"); } },
    hidden: (h) => { v.root.dataset["paused"] = h ? "yes" : "no"; if (h) motion.stop(); else if (state.action !== "sleep") motion.direct(); },
    hide: d.onHide,
  });
  enter(state.action);
  say(d.cfg.greeting || d.t("delight.chapy.hello"));
  motion.direct();
}

/** Sự kiện: chạm, nhịp kiểm "lâu không chạm", tab ẩn/hiện, nút ẩn. */
function bind(scope: Scope, v: View, h: { readonly tap: () => void; readonly tick: () => void; readonly hidden: (hidden: boolean) => void; readonly hide: () => void }): void {
  scope.on(v.body, "click", () => { h.tap(); });
  scope.on(v.hide, "click", () => { h.hide(); });
  scope.interval(() => { if (!document.hidden) h.tick(); }, TICK_MS);
  scope.on(document, "visibilitychange", () => { h.hidden(document.hidden); });
}
