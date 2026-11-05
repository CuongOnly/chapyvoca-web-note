/**
 * @file 05-source/frontend/engine-kit/src/i18n/format-message.ts
 * @purpose Fill {param} placeholders; output is plain text (callers set textContent, never innerHTML)
 * @exports formatMessage, MessageParams
 * @reuses -
 * @standards TS-02, SEC-24
 * @change openspec/changes/add-i18n-vi-en
 */

/** Values a message may interpolate. */
export type MessageParams = Readonly<Record<string, string | number>>;

const PARAM = /\{(\w+)\}/g;

/** Replace each known {param}; unknown placeholders stay visible so mistakes are noticed, never thrown. */
export function formatMessage(message: string, params?: MessageParams): string {
  if (!params || !message.includes("{")) return message; // fast path: no allocation
  return message.replace(PARAM, (whole, name: string) => {
    const value: unknown = Object.getOwnPropertyDescriptor(params, name)?.value; // own keys only (no __proto__)
    return typeof value === "string" || typeof value === "number" ? String(value) : whole;
  });
}
