/**
 * @file 05-source/frontend/engine-kit/src/audio/synth-audio.ts
 * @purpose AudioPort tổng hợp: MỘT AudioContext tạo lười ở lần phát đầu (sau thao tác của giáo viên), master gain + limiter, giới hạn số giọng, chặn tick dồn dập; yên tĩnh/tắt tiếng luôn thắng
 * @exports SynthAudio, SynthOptions, createSynthAudio
 * @reuses audio/synth (CUE_VOICES), contracts (AudioPort, AudioCue)
 * @standards ADR-0007 (một AudioContext do host sở hữu; game chỉ dùng ctx.audio), rule 4 (dispose đóng context), rule 13 (quiet/mute thắng), AUDIO.md §2
 * @change openspec/changes/audio-synth
 */
import type { AudioCue, AudioPort } from "@classplay/contracts";
import { CUE_VOICES, type Voice } from "./synth";

/** AudioPort có dọn dẹp. */
export interface SynthAudio extends AudioPort { dispose(): void }

/** Tuỳ chọn: im lặng (đọc mỗi lần phát), âm lượng chung, nhà máy AudioContext (test tiêm bản giả). */
export interface SynthOptions {
  readonly silent: () => boolean;
  readonly volume?: number;
  readonly createContext?: () => AudioContext;
}

/** Bộ trộn đang mở. */
interface Mixer { readonly ctx: AudioContext; readonly master: GainNode; readonly live: Set<AudioScheduledSourceNode>; readonly noise: AudioBuffer }

const MAX_VOICES = 12;
const MIN_GAP_S: ReadonlyMap<AudioCue, number> = new Map([["tick", 0.035], ["tick-fast", 0.025]]);
const ATTACK = 0.004;
const TAIL = 0.02;
const SILENT_GAIN = 0.0001;
const DEFAULT_VOLUME = 0.9;
const LCG_A = 1_664_525;
const LCG_C = 1_013_904_223;
const UINT = 2 ** 32;

/** Bộ đệm nhiễu trắng 1 giây (tạo một lần; LCG cố định → không cần Math.random). */
function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let s = 1;
  for (let i = 0; i < data.length; i += 1) { s = (s * LCG_A + LCG_C) % UINT; data.fill((s / UINT) * 2 - 1, i, i + 1); }
  return buf;
}

/** Nguồn âm cho một giọng (oscillator, hoặc nhiễu qua bộ lọc dải quét tần số). */
function source(mx: Mixer, v: Voice, t0: number): { readonly node: AudioScheduledSourceNode; readonly out: AudioNode } {
  if (v.kind === "noise") {
    const src = mx.ctx.createBufferSource();
    src.buffer = mx.noise;
    const band = mx.ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(v.from, t0);
    band.frequency.exponentialRampToValueAtTime(v.to, t0 + v.dur);
    src.connect(band);
    return { node: src, out: band };
  }
  const osc = mx.ctx.createOscillator();
  osc.type = v.kind;
  osc.frequency.setValueAtTime(v.from, t0);
  if (v.to !== v.from) osc.frequency.exponentialRampToValueAtTime(v.to, t0 + v.dur);
  return { node: osc, out: osc };
}

/** Phát một giọng với bao âm (tấn công nhanh, tắt dần theo hàm mũ); bỏ qua khi đã đủ số giọng. */
function playVoice(mx: Mixer, v: Voice, volume: number): void {
  if (mx.live.size >= MAX_VOICES) return;
  const t0 = mx.ctx.currentTime + (v.delay ?? 0);
  const env = mx.ctx.createGain();
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(v.gain * volume, t0 + ATTACK);
  env.gain.exponentialRampToValueAtTime(SILENT_GAIN, t0 + v.dur);
  const { node, out } = source(mx, v, t0);
  out.connect(env).connect(mx.master);
  mx.live.add(node);
  node.onended = () => { mx.live.delete(node); env.disconnect(); };
  node.start(t0);
  node.stop(t0 + v.dur + TAIL);
}

/** Mở bộ trộn (context + master + limiter mềm). */
function openMixer(opts: SynthOptions): Mixer {
  const ctx = (opts.createContext ?? (() => new AudioContext({ latencyHint: "interactive" })))();
  const limiter = ctx.createDynamicsCompressor(); // trần mềm: không đỉnh đột ngột
  const master = ctx.createGain();
  master.gain.value = opts.volume ?? DEFAULT_VOLUME;
  master.connect(limiter).connect(ctx.destination);
  return { ctx, master, live: new Set(), noise: noiseBuffer(ctx) }; // nhiễu tạo một lần khi mở (1 giây, rẻ)
}

/** Tạo AudioPort tổng hợp. */
export function createSynthAudio(opts: SynthOptions): SynthAudio {
  let mx: Mixer | null = null;
  const lastAt = new Map<AudioCue, number>();
  const tooSoon = (cue: AudioCue, now: number): boolean => {
    const gap = MIN_GAP_S.get(cue) ?? 0;
    if (gap > 0 && now - (lastAt.get(cue) ?? -1) < gap) return true; // tick dồn dập lúc quay nhanh: bỏ bớt
    lastAt.set(cue, now);
    return false;
  };
  return {
    play(cue, options) {
      const voices = CUE_VOICES.get(cue) ?? [];
      if (opts.silent() || voices.length === 0) return;
      mx ??= openMixer(opts);
      if (mx.ctx.state === "suspended") void mx.ctx.resume();
      if (tooSoon(cue, mx.ctx.currentTime)) return;
      const volume = Math.min(1, Math.max(0, options?.volume ?? 1));
      for (const v of voices) playVoice(mx, v, volume);
    },
    stopAll() { if (!mx) return; for (const n of mx.live) { try { n.stop(); } catch { /* đã dừng */ } } mx.live.clear(); },
    dispose() { this.stopAll(); void mx?.ctx.close(); mx = null; },
  };
}
