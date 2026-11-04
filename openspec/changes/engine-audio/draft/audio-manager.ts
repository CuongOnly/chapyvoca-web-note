/**
 * AudioManager — host-side audio for ClassPlay (01-design/20-ui-ux/AUDIO.md, ADR-0007). Plain Web Audio, no library.
 * Graph: [sfx | music | voice | video] bus gains -> master gain -> limiter -> destination.
 * Games only see the frozen `AudioPort` (play cue / stopAll). Music, voice and video are owned by the host.
 */
import type { AudioCue, AudioPort, GradeBand } from "../../../../05-source/shared/contracts/src/game-plugin";

/** Mixer buses. */
export type Bus = "sfx" | "music" | "voice" | "video";
/** Per-grade mix (linear gains) and music ducking depth in dB. */
export interface AudioProfile { readonly sfx: number; readonly music: number; readonly voice: number; readonly video: number; readonly duckDb: number; readonly silenceDrop: boolean }
/** One media file in two encodings (Opus/WebM first, AAC/M4A fallback). */
export interface Encoded { readonly opus: string; readonly aac: string }
/** Shape of 05-source/frontend/app-classroom/public/media/manifest.json written by 00-bootstrap/30-tools/media/build-media.mjs. */
export interface MediaManifest {
  readonly sfx?: Encoded & { readonly cues: Readonly<Record<string, readonly [number, number]>> };
  readonly music?: Readonly<Record<string, Encoded>>;
  readonly voice?: Readonly<Record<string, Encoded>>;
}
/** Events the host turns into visual equivalents (DESIGN-SYSTEM §6: every sound has a visual cue). */
export type AudioEvent =
  | { readonly type: "cue"; readonly cue: AudioCue }
  | { readonly type: "duck"; readonly active: boolean }
  | { readonly type: "state"; readonly state: AudioContextState };

/** Default mixes. Young grades: softer music, no silence-drop (DESIGN-SYSTEM §6). */
export const PROFILES: Readonly<Record<GradeBand, AudioProfile>> = {
  preschool: { sfx: 0.7, music: 0.35, voice: 1, video: 0.9, duckDb: -14, silenceDrop: false },
  "g1-2": { sfx: 0.75, music: 0.4, voice: 1, video: 0.9, duckDb: -14, silenceDrop: false },
  "g3-5": { sfx: 0.8, music: 0.45, voice: 1, video: 0.9, duckDb: -12, silenceDrop: true },
  "g6-9": { sfx: 0.8, music: 0.5, voice: 1, video: 0.9, duckDb: -12, silenceDrop: true },
  "g10-11": { sfx: 0.8, music: 0.5, voice: 1, video: 0.9, duckDb: -10, silenceDrop: true },
};

const DUCK_ATTACK = 0.04, DUCK_RELEASE = 0.25, FADE = 0.3; // setTargetAtTime time constants (s)
const dbToGain = (db: number): number => Math.pow(10, db / 20);

/** Host audio engine. Create once per classroom session; call `unlock()` from the "Bắt đầu tiết học" click. */
export class AudioManager implements AudioPort {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly bus: Record<Bus, GainNode>;
  private readonly duckNode: GainNode;
  private sprite: { buffer: AudioBuffer; cues: Readonly<Record<string, readonly [number, number]>> } | null = null;
  private readonly live = new Set<AudioScheduledSourceNode>();
  private readonly elements = new Map<HTMLMediaElement, MediaElementAudioSourceNode>();
  // A media element can be bound to an AudioContext only once; keep video nodes for re-attach.
  private readonly videoNodes = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
  private music: HTMLAudioElement | null = null;
  private ducks = 0; private quiet = false; private muted = false; private destroyed = false;
  private readonly listeners = new Set<(e: AudioEvent) => void>();

  constructor(private profile: AudioProfile, private readonly fetchBytes: (url: string) => Promise<ArrayBuffer>,
              ctx: AudioContext = new AudioContext({ latencyHint: "interactive" })) {
    this.ctx = ctx;
    const limiter = ctx.createDynamicsCompressor(); // soft ceiling: no sudden peaks (AUDIO.md §2)
    limiter.threshold.value = -3; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.15;
    this.master = ctx.createGain(); this.master.connect(limiter).connect(ctx.destination);
    this.duckNode = ctx.createGain(); this.duckNode.connect(this.master);
    const mk = (dest: AudioNode): GainNode => { const g = ctx.createGain(); g.connect(dest); return g; };
    this.bus = { sfx: mk(this.master), music: mk(this.duckNode), voice: mk(this.master), video: mk(this.master) };
    ctx.onstatechange = (): void => this.emit({ type: "state", state: ctx.state });
    this.applyMix(0);
  }

  /** Must run inside a user gesture (browser autoplay policy). Safe to call twice. */
  async unlock(): Promise<void> {
    if (this.ctx.state !== "running") await this.ctx.resume();
    const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate), s = this.ctx.createBufferSource(); // iOS warm-up
    s.buffer = b; s.connect(this.master); s.start();
  }

  /** Decode the SFX sprite only. Music and voice stream from <audio> so they never sit decoded in RAM. */
  async load(manifest: MediaManifest, base: string): Promise<void> {
    if (!manifest.sfx) return;
    const bytes = await this.fetchBytes(base + this.pick(manifest.sfx));
    this.sprite = { buffer: await this.ctx.decodeAudioData(bytes), cues: manifest.sfx.cues };
  }

  /** AudioPort: play a sprite cue on the sfx bus. Unknown or unloaded cues are ignored (games never crash on audio). */
  play(cue: AudioCue, options?: { readonly volume?: number }): void {
    if (cue === "silence-drop") { this.silenceDrop(); return; }
    const c = this.sprite?.cues[cue];
    if (!this.sprite || !c || this.destroyed) return;
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.sprite.buffer; g.gain.value = Math.min(1, Math.max(0, options?.volume ?? 1));
    src.connect(g).connect(this.bus.sfx);
    this.track(src); src.start(0, c[0] / 1000, c[1] / 1000);
    this.emit({ type: "cue", cue });
  }

  /** Play generated samples (e.g. ZzFX output) on the sfx bus: zero bytes of audio files. */
  playSamples(samples: Float32Array<ArrayBuffer>, sampleRate = this.ctx.sampleRate): void {
    if (this.destroyed || samples.length === 0) return;
    const b = this.ctx.createBuffer(1, samples.length, sampleRate); b.copyToChannel(samples, 0);
    const src = this.ctx.createBufferSource(); src.buffer = b; src.connect(this.bus.sfx); this.track(src); src.start();
  }

  /** Background music: streamed, looped, faded in; replaces the current track with a crossfade. */
  async playMusic(track: Encoded, base: string): Promise<void> {
    const prev = this.music, el = this.mediaElement(base + this.pick(track), "music");
    el.loop = true; this.music = el;
    const g = this.bus.music.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.setTargetAtTime(this.target("music"), t, FADE);
    await el.play().catch(() => undefined);
    if (prev) { prev.pause(); this.release(prev); }
  }

  /** Narration on the voice bus; music ducks while it plays. Resolves when it ends. */
  async playVoice(track: Encoded, base: string): Promise<void> {
    const el = this.mediaElement(base + this.pick(track), "voice");
    this.duck(true);
    try { await el.play(); await new Promise<void>((r) => { el.onended = (): void => r(); el.onpause = (): void => r(); }); }
    finally { this.duck(false); this.release(el); }
  }

  /** Route a lesson <video> through the video bus; music ducks while it plays. Returns a detach function. */
  attachVideo(el: HTMLVideoElement): () => void {
    this.connectElement(el, "video");
    const on = (): void => this.duck(true), off = (): void => this.duck(false);
    el.addEventListener("play", on); el.addEventListener("pause", off); el.addEventListener("ended", off);
    return (): void => { el.removeEventListener("play", on); el.removeEventListener("pause", off); el.removeEventListener("ended", off); if (!el.paused) off(); this.release(el); };
  }

  /** Teacher "quiet mode": music off, sfx at half, voice/video unchanged. */
  setQuiet(on: boolean): void { this.quiet = on; this.applyMix(FADE); }
  /** Console mute switch (always visible on Console). */
  setMuted(on: boolean): void { this.muted = on; this.applyMix(0.02); }
  /** Swap grade profile (theme change). */
  setProfile(p: AudioProfile): void { this.profile = p; this.applyMix(FADE); }
  /** Call from `visibilitychange`: suspend when hidden so nothing plays in the background. */
  async setPageVisible(visible: boolean): Promise<void> {
    if (this.destroyed) return;
    if (visible) { if (this.ctx.state === "suspended") await this.ctx.resume(); this.music?.play().catch(() => undefined); }
    else { this.music?.pause(); await this.ctx.suspend(); }
  }
  /** Subscribe to cue/duck/state events. Returns unsubscribe. */
  on(listener: (e: AudioEvent) => void): () => void { this.listeners.add(listener); return () => this.listeners.delete(listener); }
  /** Current effective gain of a bus (diagnostics + tests). */
  busGain(b: Bus | "duck" | "master"): number { return b === "duck" ? this.duckNode.gain.value : b === "master" ? this.master.gain.value : this.bus[b].gain.value; }

  /** AudioPort: stop every sound effect now (music keeps its own lifecycle). */
  stopAll(): void { for (const s of this.live) { try { s.stop(); } catch { /* already stopped */ } } this.live.clear(); }

  /** Idempotent. Frees sources, media elements and the AudioContext. */
  async destroy(): Promise<void> {
    if (this.destroyed) return; this.destroyed = true;
    this.stopAll(); this.music?.pause();
    for (const el of [...this.elements.keys()]) { el.pause(); this.release(el); }
    this.listeners.clear(); await this.ctx.close();
  }

  // ───────── internals ─────────
  private pick(e: Encoded): string { return new Audio().canPlayType('audio/webm; codecs="opus"') ? e.opus : e.aac; }
  private target(b: Bus): number {
    if (this.muted) return 0;
    const base = this.profile[b];
    if (!this.quiet) return base;
    return b === "music" ? 0 : b === "sfx" ? base * 0.5 : base;
  }
  private applyMix(tc: number): void {
    const t = this.ctx.currentTime;
    for (const b of Object.keys(this.bus) as Bus[]) {
      const g = this.bus[b].gain; g.cancelScheduledValues(t);
      if (tc === 0) g.setValueAtTime(this.target(b), t); else g.setTargetAtTime(this.target(b), t, tc);
    }
  }
  private duck(on: boolean): void {
    this.ducks = Math.max(0, this.ducks + (on ? 1 : -1));
    const g = this.duckNode.gain, t = this.ctx.currentTime, active = this.ducks > 0;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(active ? dbToGain(this.profile.duckDb) : 1, t, active ? DUCK_ATTACK : DUCK_RELEASE);
    this.emit({ type: "duck", active });
  }
  private silenceDrop(): void {
    if (!this.profile.silenceDrop) return; // young grades: soft cue only
    const g = this.duckNode.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.02); g.setTargetAtTime(this.ducks ? dbToGain(this.profile.duckDb) : 1, t + 1.2, 0.3);
    this.emit({ type: "cue", cue: "silence-drop" });
  }
  private mediaElement(url: string, b: Bus): HTMLAudioElement {
    const el = new Audio(); el.preload = "auto"; el.src = url; this.connectElement(el, b); return el;
  }
  private connectElement(el: HTMLMediaElement, b: Bus): void {
    if (this.elements.has(el)) return;
    const node = this.videoNodes.get(el) ?? this.ctx.createMediaElementSource(el);
    if (el instanceof HTMLVideoElement) this.videoNodes.set(el, node);
    node.connect(this.bus[b]); this.elements.set(el, node);
  }
  private release(el: HTMLMediaElement): void {
    const node = this.elements.get(el); if (!node) return;
    node.disconnect(); this.elements.delete(el);
    if (el instanceof HTMLAudioElement) { el.removeAttribute("src"); el.load(); }
  }
  private track(src: AudioScheduledSourceNode): void { this.live.add(src); src.onended = (): void => { this.live.delete(src); }; }
  private emit(e: AudioEvent): void { for (const l of this.listeners) l(e); }
}
