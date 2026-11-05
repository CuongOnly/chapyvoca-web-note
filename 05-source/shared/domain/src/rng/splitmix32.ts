/**
 * @file 05-source/shared/domain/src/rng/splitmix32.ts
 * @purpose Expand a 32-bit seed into a 128-bit xoshiro state (SplitMix32); never all-zero
 * @exports Seed, expandSeed
 * @reuses -
 * @standards ALG-03, CC-06
 * @change openspec/changes/domain-core
 */

/** 128-bit generator state as four unsigned 32-bit words (logged in game.started). */
export type Seed = readonly [number, number, number, number];

const GOLDEN = 0x9e3779b9;
const MIX_A = 0x85ebca6b;
const MIX_B = 0xc2b2ae35;
const SHIFT_HI = 16;
const SHIFT_MID = 13;
const STATE_WORDS = 4;

/** One SplitMix32 step: returns [output, nextState]. */
function step(state: number): readonly [number, number] {
  const next = (state + GOLDEN) >>> 0;
  let z = next;
  z = Math.imul(z ^ (z >>> SHIFT_HI), MIX_A) >>> 0;
  z = Math.imul(z ^ (z >>> SHIFT_MID), MIX_B) >>> 0;
  return [(z ^ (z >>> SHIFT_HI)) >>> 0, next];
}

/** Expand any 32-bit seed into four well-mixed words (SplitMix32 never yields an all-zero state here). */
export function expandSeed(seed32: number): Seed {
  let s = seed32 >>> 0;
  const words: number[] = [];
  for (let i = 0; i < STATE_WORDS; i += 1) {
    const [out, next] = step(s);
    words.push(out);
    s = next;
  }
  const [a = 1, b = 0, c = 0, d = 0] = words;
  return a === 0 && b === 0 && c === 0 && d === 0 ? [1, 0, 0, 0] : [a, b, c, d];
}
