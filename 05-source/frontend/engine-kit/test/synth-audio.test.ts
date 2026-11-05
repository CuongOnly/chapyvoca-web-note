// @purpose Âm thanh tổng hợp: yên tĩnh thì không tạo AudioContext, một context cho mọi cue, tick dồn dập bị chặn, tối đa 12 giọng, dispose đóng context.
// @standards CC-13, ADR-0007, rule 4, rule 13
import { describe, expect, it } from "vitest";
import { createSynthAudio } from "../src/index";

/** AudioContext giả tối thiểu (đếm nguồn đã start). */
function fakeContext() {
  const stats = { contexts: 0, started: 0, closed: 0, time: 0 };
  const param = () => ({ value: 0, setValueAtTime: () => undefined, linearRampToValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined });
  const node = (): Record<string, unknown> => {
    const n: Record<string, unknown> = { gain: param(), frequency: param(), type: "", buffer: null, onended: null };
    n["connect"] = (to: unknown) => to;
    n["disconnect"] = () => undefined;
    n["start"] = () => { stats.started += 1; };
    n["stop"] = () => undefined;
    return n;
  };
  const make = () => {
    stats.contexts += 1;
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- AudioContext giả cho test
    return {
      state: "running", sampleRate: 8000, destination: node(),
      get currentTime() { return stats.time; },
      createGain: node, createOscillator: node, createBufferSource: node, createBiquadFilter: node, createDynamicsCompressor: node,
      createBuffer: (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) }),
      resume: () => Promise.resolve(), close: () => { stats.closed += 1; return Promise.resolve(); },
    } as unknown as AudioContext;
  };
  return { stats, make };
}

describe("synth audio", () => {
  it("quiet mode never creates an AudioContext", () => {
    const f = fakeContext();
    const a = createSynthAudio({ silent: () => true, createContext: f.make });
    a.play("celebrate");
    expect(f.stats.contexts).toBe(0);
  });

  it("one context for every cue; ticks closer than 35 ms are dropped", () => {
    const f = fakeContext();
    const a = createSynthAudio({ silent: () => false, createContext: f.make });
    a.play("tick"); a.play("tick"); a.play("tick");
    expect(f.stats.started).toBe(1);
    f.stats.time = 0.05;
    a.play("tick");
    a.play("correct");
    expect(f.stats.contexts).toBe(1);
    expect(f.stats.started).toBe(1 + 1 + 2);
  });

  it("caps simultaneous voices at 12 and closes the context on dispose", () => {
    const f = fakeContext();
    const a = createSynthAudio({ silent: () => false, createContext: f.make });
    for (let i = 0; i < 10; i += 1) a.play("celebrate"); // 5 giọng mỗi lần, chưa giọng nào kết thúc
    expect(f.stats.started).toBe(12);
    a.dispose();
    expect(f.stats.closed).toBe(1);
  });
});
