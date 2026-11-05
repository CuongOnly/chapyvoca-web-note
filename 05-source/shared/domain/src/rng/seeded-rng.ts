/**
 * @file 05-source/shared/domain/src/rng/seeded-rng.ts
 * @purpose Deterministic Rng (xoshiro128**) implementing contracts.Rng; seed comes from crypto in the host and is logged in game.started
 * @exports SeededRng, createSeededRng
 * @reuses splitmix32.ts (Seed), bounded-int.ts
 * @standards ALG-03, SEC-16 (never for secrets), CC-04
 * @change openspec/changes/domain-core
 */
import type { Rng } from "@classplay/contracts";
import { boundedInt } from "./bounded-int";
import type { Seed } from "./splitmix32";

const TWO_32 = 0x1_0000_0000;
const WORD_BITS = 32;
/** xoshiro128** constants (Blackman & Vigna). */
const MUL_A = 5;
const ROT_A = 7;
const MUL_B = 9;
const SHIFT_T = 9;
const ROT_B = 11;

/** contracts.Rng plus raw 32-bit output (for bounded draws and tests). */
export interface SeededRng extends Rng {
  nextU32(): number;
}

const rotl = (x: number, k: number): number => ((x << k) | (x >>> (WORD_BITS - k))) >>> 0;

/** xoshiro128** generator over a 128-bit seed. Not cryptographic (SEC-16). */
export function createSeededRng(seed: Seed): SeededRng {
  let [s0, s1, s2, s3] = seed;
  const nextU32 = (): number => {
    const result = Math.imul(rotl(Math.imul(s1, MUL_A) >>> 0, ROT_A), MUL_B) >>> 0;
    const t = (s1 << SHIFT_T) >>> 0;
    s2 = (s2 ^ s0) >>> 0;
    s3 = (s3 ^ s1) >>> 0;
    s1 = (s1 ^ s2) >>> 0;
    s0 = (s0 ^ s3) >>> 0;
    s2 = (s2 ^ t) >>> 0;
    s3 = rotl(s3, ROT_B);
    return result;
  };
  return {
    nextU32,
    next: () => nextU32() / TWO_32,
    int: (maxExclusive) => boundedInt(nextU32, maxExclusive),
  };
}
