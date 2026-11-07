/**
 * @file 05-source/shared/testing/src/perf/leak-check.ts
 * @purpose Đếm listener đang sống trên một EventTarget (window/document) để test rò rỉ: bọc add/removeEventListener, trả số listener còn lại; luôn gỡ bọc sau test
 * @exports ListenerWatch, watchListeners
 * @reuses -
 * @standards rule 4 (destroy giải phóng hết), CC-13
 * @change openspec/changes/testing-kit
 */

/** Bộ đếm listener. */
export interface ListenerWatch { live(): number; restore(): void }

/** Bắt đầu đếm listener của `target` (khoá = loại sự kiện + hàm). */
export function watchListeners(target: EventTarget): ListenerWatch {
  const add = target.addEventListener.bind(target);
  const remove = target.removeEventListener.bind(target);
  const live = new Map<string, Set<unknown>>();
  const key = (type: string, capture: boolean): string => `${type}:${String(capture)}`;
  const isCapture = (o?: boolean | AddEventListenerOptions | EventListenerOptions): boolean => (typeof o === "boolean" ? o : (o?.capture ?? false));
  const forget = (type: string, fn: unknown, capture: boolean): void => { live.get(key(type, capture))?.delete(fn); };
  const wrappedAdd: EventTarget["addEventListener"] = (type, fn, o): void => {
    const k = key(type, isCapture(o));
    if (!live.has(k)) live.set(k, new Set());
    live.get(k)?.add(fn);
    const signal = typeof o === "object" ? o.signal : undefined;
    signal?.addEventListener("abort", () => { forget(type, fn, isCapture(o)); }, { once: true });
    add(type, fn, o);
  };
  const wrappedRemove: EventTarget["removeEventListener"] = (type, fn, o): void => { forget(type, fn, isCapture(o)); remove(type, fn, o); };
  Reflect.set(target, "addEventListener", wrappedAdd);
  Reflect.set(target, "removeEventListener", wrappedRemove);
  return {
    live: () => [...live.values()].reduce((n, s) => n + s.size, 0),
    restore: () => { Reflect.set(target, "addEventListener", add); Reflect.set(target, "removeEventListener", remove); },
  };
}
