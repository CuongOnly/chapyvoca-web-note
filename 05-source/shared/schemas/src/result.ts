/**
 * @file 05-source/shared/schemas/src/result.ts
 * @purpose Shared Result<T, E> for expected failures (never throw); used by schemas, content importer and api-client
 * @exports Result, ok, err
 * @reuses -
 * @standards CC-05 (expected failures return Result), TS-02
 * @change openspec/changes/schemas-v1
 */

/** Success with a value, or failure with an error. */
export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

/** Wrap a success value. */
export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

/** Wrap an expected failure. */
export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
