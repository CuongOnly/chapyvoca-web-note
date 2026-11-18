/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy.ts
 * @purpose Linh vật Chapy theo bản thiết kế mascot studio (module DOM thuần trên Scope): vẫy chào rồi đi dạo LIÊN TỤC dọc mép dưới, mỗi nhịp (mặc định 10 s) làm một hành động (đổi kiểu đi hoặc đứng làm 4 s rồi đi tiếp); chạm liên tiếp: 1 → chạy nhanh, 2 → khóc, 3 → ngủ (hiện “Z Z Z Z”, tự dậy sau idleSeconds hoặc khi chạm); không bao giờ tự ngủ; cỡ/tốc độ/màu lông theo cài đặt; giảm chuyển động / máy yếu → đứng yên
 * @exports ChapyDeps, mountChapy
 * @reuses engine-kit (Scope), chapy-model, chapy-motion, chapy-art
 * @standards rule 2 (không state React), rule 4 (Scope dọn hết), rule 5 (không innerHTML), rule 8 (giảm chuyển động), PERFORMANCE §4 (chỉ transform/opacity, dừng khi ẩn)
 * @change openspec/changes/add-mascot-studio, openspec/changes/update-home-chapy-art, openspec/changes/update-mascot-taps
 */
import type { Localizer, Rng } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { createChapyArt, type ChapyArt } from "./chapy-art";
import { initialChapy, moveFactor, pickAction, sizeOf, tapChapy, wakeIfRested, type ChapyAction, type ChapyPose, type ChapyState, type MascotConfig } from "./chapy-model";
import { createMotion, speedMul } from "./chapy-motion";

/** Phụ thuộc của Chapy. */
export interface ChapyDeps { readonly t: Localizer["t"]; readonly rng: Rng; readonly reduced: boolean; readonly cfg: MascotConfig; readonly onHide: () => void; readonly now: () => number }

const BUBBLE_MS = 4200;
const ACT_MS = 4000; // đứng làm một hành động rồi đi tiếp
const CRY_MS = 4500;
const WAKE_MS = 1600; // vẫy tay rồi mới đi
const DASH = 2.6; // chạm 1 lần: chạy nhanh gấp 2,6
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

/** Bộ điều khiển: đi liên tục, mỗi nhịp làm một hành động, phản ứng khi bị chạm (chạy nhanh → khóc → ngủ). */
interface Brain { readonly tap: () => void; readonly tick: () => void; readonly pause: () => void; readonly resume: () => void }

/** Đặt / bỏ chế độ chạy nhanh (hoạt ảnh bước chân cũng nhanh theo). */
function setDash(el: HTMLElement, on: boolean, cfg: MascotConfig): void {
  const root = el;
  root.dataset["dash"] = on ? "yes" : "no";
  root.style.setProperty("--capy-speed", String(speedMul(cfg.speed) * (on ? DASH : 1)));
}

/** Những việc bộ điều khiển làm được (dùng chung cho phản ứng khi chạm). */
interface Rig {
  readonly begin: () => Scope;
  readonly show: (p: ChapyPose) => void;
  readonly say: (key: string) => void;
  readonly roam: () => void;
  /** Chạy nhanh tới điểm mới; false = không đi được (đứng yên). */
  readonly dash: () => boolean;
}

/** Phản ứng theo chế độ mới (sau khi chạm hoặc tự dậy). */
function react(r: Rig, s: ChapyState): void {
  const p = r.begin();
  r.show(s.pose);
  if (s.mode === "roam") { r.say("delight.chapy.wake"); p.timeout(r.roam, WAKE_MS); return; }
  if (s.mode === "sleep") { r.say("delight.chapy.sleep"); return; }
  if (s.mode === "cry") { r.say("delight.chapy.cry"); p.timeout(r.roam, CRY_MS); return; }
  r.say("delight.chapy.dash");
  if (!r.dash()) p.timeout(r.roam, ACT_MS);
}

/** Tạo bộ điều khiển trên khung `v`. */
function createBrain(scope: Scope, v: View, d: ChapyDeps, say: (text: string) => void): Brain {
  let state: ChapyState = initialChapy();
  let travel: ChapyAction = "walk";
  let phase: Scope | null = null;
  const show = shower(scope, v);
  const motion = createMotion(scope, v.root, { cfg: d.cfg, rng: d.rng });
  const canWalk = d.cfg.roam && !d.reduced;
  const begin = (): Scope => { phase?.dispose(); motion.halt(); setDash(v.root, false, d.cfg); const p = scope.child(); phase = p; return p; };
  const roam = (): void => {
    begin();
    state = { ...state, mode: "roam", pose: canWalk ? travel : "wave" };
    show(state.pose);
    const go = (): void => { motion.walk(moveFactor(travel), go); };
    if (canWalk) go(); // đi liên tục: tới nơi → đi tiếp điểm khác
  };
  const act = (a: ChapyAction): void => {
    say(d.t(`delight.chapy.act.${a}`));
    if (moveFactor(a) > 0) { travel = a; roam(); return; } // đổi kiểu di chuyển
    const p = begin();
    state = { ...state, pose: a };
    show(a);
    if (canWalk) p.timeout(roam, ACT_MS); // làm một lúc rồi đi tiếp
  };
  const rig: Rig = { begin, show, roam, say: (k) => { say(d.t(k)); }, dash: () => { travel = "walk"; setDash(v.root, true, d.cfg); if (canWalk) motion.walk(moveFactor("walk") * DASH, roam); return canWalk; } };
  return {
    tap: () => { state = tapChapy(state, d.now()); poke(scope, v, d.t(`delight.chapy.pop.${String(d.rng.int(POPS))}`), d.reduced); react(rig, state); },
    tick: () => {
      const woke = wakeIfRested(state, d.now(), d.cfg.idleSeconds * MS);
      if (woke) { state = woke; react(rig, state); return; }
      if (state.mode === "roam" && d.cfg.auto && !d.reduced) act(pickAction(state.pose, d.rng, d.cfg.roam));
    },
    pause: () => { begin(); },
    resume: () => { if (state.mode !== "sleep") roam(); }, // đang ngủ thì ngủ tiếp
  };
}

/** Vẽ tư thế + chữ Z khi ngủ; ngủ lâu thì dừng hẳn hoạt ảnh. */
function shower(scope: Scope, v: View): (p: ChapyPose) => void {
  const root = v.root;
  const cue = v.sleepCue;
  let rest: Scope | null = null;
  return (p) => {
    rest?.dispose();
    root.dataset["pose"] = p;
    root.dataset["rest"] = "no";
    cue.hidden = p !== "sleep";
    void v.art.show(p);
    if (p === "sleep") { const r = scope.child(); rest = r; r.timeout(() => { root.dataset["rest"] = "yes"; }, REST_MS); }
  };
}

/** Gắn Chapy; mọi listener/timer thuộc `scope` (dispose = gỡ sạch). */
export function mountChapy(scope: Scope, d: ChapyDeps): void {
  const v = build(d);
  scope.add(() => { v.root.remove(); });
  const phone = matchMedia(PHONE);
  fit(v.root, d.cfg, phone.matches);
  scope.on(phone, "change", () => { fit(v.root, d.cfg, phone.matches); });
  const say = sayer(scope, v.bubble);
  const brain = createBrain(scope, v, d, say);
  scope.on(v.body, "click", () => { brain.tap(); });
  scope.on(v.hide, "click", () => { d.onHide(); });
  scope.interval(() => { if (!document.hidden) brain.tick(); }, d.cfg.actionSeconds * MS); // mỗi nhịp (mặc định 10 s): một hành động
  scope.on(document, "visibilitychange", () => { v.root.dataset["paused"] = document.hidden ? "yes" : "no"; if (document.hidden) brain.pause(); else brain.resume(); });
  v.root.dataset["pose"] = "wave";
  void v.art.show("wave");
  const greet = scope.child();
  greet.timeout(() => { brain.resume(); }, WAKE_MS); // vẫy chào rồi bắt đầu đi dạo
  scope.on(v.body, "click", () => { greet.dispose(); });
  say(d.cfg.greeting || d.t("delight.chapy.hello"));
}
