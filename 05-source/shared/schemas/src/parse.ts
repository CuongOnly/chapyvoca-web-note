/**
 * @file 05-source/shared/schemas/src/parse.ts
 * @purpose Safe boundary parse: reject poison keys and absurd depth, then Zod safeParse → Result with error.validation + issue paths
 * @exports ValidationIssue, ValidationError, parseWith
 * @reuses result.ts
 * @standards TS-03, SEC-24, CC-05
 * @change openspec/changes/schemas-v1
 */
import type { z } from "zod";
import { err, ok, type Result } from "./result";

/** One problem, with a dotted path ("options.2.text.text") and a Zod issue code. */
export interface ValidationIssue {
  readonly path: string;
  readonly code: string;
}

/** Shape of every validation failure (maps to ERROR-CODES `error.validation`). */
export interface ValidationError {
  readonly errorKey: "error.validation";
  readonly issues: readonly ValidationIssue[];
}

const POISON = new Set(["__proto__", "constructor", "prototype"]);
const MAX_DEPTH = 32;
const MAX_NODES = 100_000;

interface Frame { readonly value: unknown; readonly depth: number; readonly path: string }

/** Problem with one key of an object: poison name or accessor (getter/setter = check-then-use gap). */
function badKey(obj: object, key: string, path: string): ValidationIssue | undefined {
  if (POISON.has(key)) return { path, code: "forbidden_key" };
  const d = Object.getOwnPropertyDescriptor(obj, key);
  return d && !("value" in d) ? { path, code: "accessor_property" } : undefined;
}

/** Depth or total-size limit reached at this frame. */
function limitIssue(item: Frame, nodes: number): ValidationIssue | undefined {
  if (item.depth > MAX_DEPTH) return { path: item.path, code: "too_deep" };
  return nodes > MAX_NODES ? { path: item.path, code: "too_large" } : undefined;
}

/**
 * First poison key, accessor, excess depth or excess size found. Iterative (hostile depth cannot overflow the stack);
 * each object is visited once (WeakSet), so shared sub-objects from structured clone cannot explode the walk.
 */
function unsafeShape(input: unknown): ValidationIssue | undefined {
  const seen = new WeakSet<object>();
  const stack: Frame[] = [{ value: input, depth: 0, path: "" }];
  let nodes = 0;
  for (let item = stack.pop(); item; item = stack.pop()) {
    const { value } = item;
    if (typeof value !== "object" || value === null || seen.has(value)) continue;
    seen.add(value);
    nodes += 1;
    const limit = limitIssue(item, nodes);
    if (limit) return limit;
    for (const key of Object.getOwnPropertyNames(value)) {
      const path = item.path ? `${item.path}.${key}` : key;
      const bad = badKey(value, key, path);
      if (bad) return bad;
      stack.push({ value: Object.getOwnPropertyDescriptor(value, key)?.value, depth: item.depth + 1, path });
    }
  }
  return undefined;
}

/** Parse untrusted input with `schema`; expected failures come back as Result, never thrown. */
export function parseWith<T>(schema: z.ZodType<T>, input: unknown): Result<T, ValidationError> {
  const unsafe = unsafeShape(input);
  if (unsafe) return err({ errorKey: "error.validation", issues: [unsafe] });
  const parsed = schema.safeParse(input);
  if (parsed.success) return ok(parsed.data);
  const issues = parsed.error.issues.map((i) => ({ path: i.path.map(String).join("."), code: i.code }));
  return err({ errorKey: "error.validation", issues });
}
