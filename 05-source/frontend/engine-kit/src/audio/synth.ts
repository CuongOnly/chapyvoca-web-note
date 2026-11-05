/**
 * @file 05-source/frontend/engine-kit/src/audio/synth.ts
 * @purpose Công thức âm thanh tổng hợp bằng Web Audio (không file, ~1 KB): mỗi cue = vài "giọng" (oscillator hoặc nhiễu lọc) có bao âm ngắn; tiếng "sai" nhẹ nhàng, không còi phạt
 * @exports Voice, CUE_VOICES
 * @reuses contracts (AudioCue)
 * @standards MOTION-MEDIA §6 (âm ngắn tổng hợp), AUDIO.md §2 (không đỉnh đột ngột), UX-06 (không âm thanh tiêu cực)
 * @change openspec/changes/audio-synth
 */
import type { AudioCue } from "@classplay/contracts";

/** Một giọng: dạng sóng hoặc nhiễu, tần số đầu → cuối, thời lượng, độ to, độ trễ (giây). */
export interface Voice {
  readonly kind: OscillatorType | "noise";
  readonly from: number;
  readonly to: number;
  readonly dur: number;
  readonly gain: number;
  readonly delay?: number;
}

const note = (hz: number, delay: number, dur = 0.12, gain = 0.16): Voice => ({ kind: "triangle", from: hz, to: hz, dur, gain, delay });

/** Công thức của từng cue (silence-drop = im lặng có chủ đích). */
export const CUE_VOICES: ReadonlyMap<AudioCue, readonly Voice[]> = new Map<AudioCue, readonly Voice[]>([
  ["tick", [{ kind: "square", from: 1900, to: 1300, dur: 0.018, gain: 0.07 }]],
  ["tick-fast", [{ kind: "square", from: 2200, to: 1600, dur: 0.012, gain: 0.05 }]],
  ["ui-tap", [{ kind: "sine", from: 700, to: 620, dur: 0.05, gain: 0.12 }]],
  ["whoosh", [{ kind: "noise", from: 500, to: 2600, dur: 0.28, gain: 0.16 }]],
  ["drumroll", [{ kind: "noise", from: 180, to: 260, dur: 1.1, gain: 0.12 }]],
  ["silence-drop", []],
  ["correct", [note(880, 0), note(1318.5, 0.11, 0.2)]],
  ["incorrect", [{ kind: "sine", from: 440, to: 392, dur: 0.22, gain: 0.08 }]],
  ["celebrate", [note(523.25, 0), note(659.25, 0.09), note(783.99, 0.18), note(1046.5, 0.27, 0.32, 0.18), { kind: "noise", from: 3000, to: 6000, dur: 0.5, gain: 0.05, delay: 0.27 }]],
]);
