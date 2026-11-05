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

/** First poison key or excess depth found (iterative: hostile depth cannot overflow the stack). */
function unsafeShape(input: unknown): ValidationIssue | undefined {
  const stack: { readonly value: unknown; readonly depth: number; readonly path: string }[] = [{ value: input, depth: 0, path: "" }];
  for (let item = stack.pop(); item; item = stack.pop()) {
    if (typeof item.value !== "object" || item.value === null) continue;
    if (item.depth > MAX_DEPTH) return { path: item.path, code: "too_deep" };
    for (const key of Object.keys(item.value)) {
      const path = item.path ? `${item.path}.${key}` : key;
      if (POISON.has(key)) return { path, code: "forbidden_key" };
      stack.push({ value: Object.getOwnPropertyDescriptor(item.value, key)?.value, depth: item.depth + 1, path });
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
