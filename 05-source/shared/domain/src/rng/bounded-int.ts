/**
 * @file 05-source/shared/domain/src/rng/bounded-int.ts
 * @purpose Unbiased integer in [0, n) from any 32-bit source (Lemire multiply + rejection) — never `x % n`
 * @exports MAX_BOUND, boundedInt
 * @reuses -
 * @standards ALG-02, TS-08
 * @change openspec/changes/domain-core
 */

const TWO_16 = 0x1_0000;
const TWO_32 = 0x1_0000_0000;
/** Largest n accepted (full 32-bit range). */
export const MAX_BOUND = TWO_32;

/** Exact 64-bit product x · n split into [high32, low32] using 16-bit halves (every partial stays below 2⁵³). */
function mul64(x: number, n: number): readonly [number, number] {
  const a = Math.floor(x / TWO_16) * n; // < 2^48
  const b = (x % TWO_16) * n; // < 2^48
  const c = (a % TWO_16) * TWO_16 + b; // < 2^49
  return [Math.floor(a / TWO_16) + Math.floor(c / TWO_32), c % TWO_32];
}

/** Uniform integer in [0, n). Throws RangeError for n outside 1..2³² or non-integer n (programmer error). */
export function boundedInt(nextU32: () => number, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > MAX_BOUND) throw new RangeError(`bound must be an integer in 1..${String(MAX_BOUND)}`);
  let [high, low] = mul64(nextU32(), n);
  if (low < n) {
    const threshold = (TWO_32 - n) % n;
    while (low < threshold) [high, low] = mul64(nextU32(), n);
  }
  return high;
}
