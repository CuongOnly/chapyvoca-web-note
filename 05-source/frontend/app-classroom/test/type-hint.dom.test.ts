/**
 * @file 05-source/frontend/app-classroom/test/type-hint.dom.test.ts
 * @purpose upgrade-translate-hints: thời gian chờ theo độ dài (≤ 8 chữ 7 s, dài nhanh dần, tối thiểu 4 s); đoạn đúng, chữ sai theo vị trí, cụm kế tiếp; trên giao diện: chưa tới giờ thì không gợi ý, tới giờ → chữ sai đỏ + cụm kế tiếp mờ có pinyin, chậm tiếp → thêm cụm, gõ đúng thêm → ẩn
 * @exports -
 * @reuses vitest, react, routes/practice/{type-hint,type-hint-model}
 * @standards CC-13, rule 8
 * @change openspec/changes/upgrade-translate-hints
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@classplay/content/zh-speech", () => ({
  alignPinyin: () => ["wǒ", "měi", "tiān", "liàn", "xí", null],
  charReadings: () => [],
  phraseTokens: () => ["我", "每天", "练习"],
  pinyinOf: (s: string) => s,
}));

import { buildHintWords, hintDelayMs, matchedPrefix, nextWords, wrongMarks } from "../src/routes/practice/type-hint-model";
import { TypeHint } from "../src/routes/practice/type-hint";

const item = { id: 1, vi: "Tôi luyện tập mỗi ngày.", zh: "我每天练习。", pinyin: "Wǒ měitiān liànxí." };
const t = (k: string): string => k;

describe("type hint model", () => {
  it("waits 7 s for short answers and less for long ones, never under 4 s", () => {
    expect(hintDelayMs(3)).toBe(7000);
    expect(hintDelayMs(8)).toBe(7000);
    expect(hintDelayMs(12)).toBe(6000);
    expect(hintDelayMs(40)).toBe(4000);
  });

  it("finds the correct prefix, the wrong characters and the next words", () => {
    const words = buildHintWords(item.zh, ["我", "每天", "练习"], ["wǒ", "měi", "tiān", "liàn", "xí", null], (w) => w);
    expect(words).toEqual([{ zh: "我", pinyin: "wǒ", start: 0 }, { zh: "每天", pinyin: "měitiān", start: 1 }, { zh: "练习", pinyin: "liànxí", start: 3 }]);
    expect(matchedPrefix(["我", "每", "大"], ["我", "每", "天", "练", "习"])).toBe(2);
    expect(wrongMarks(["我", "每", "大"], ["我", "每", "天"])).toEqual([false, false, true]);
    expect(nextWords(words, 2, 1)).toEqual([{ zh: "每天", pinyin: "měitiān", start: 1 }]); // cụm đang gõ dở hiện cả cụm
    expect(nextWords(words, 3, 2).map((w) => w.zh)).toEqual(["练习"]);
    expect(buildHintWords("你好", null, null, () => "?").map((w) => w.zh)).toEqual(["你", "好"]);
  });
});

let root: Root | null = null;
const host = (): HTMLElement => document.body;
afterEach(() => { act(() => { root?.unmount(); }); root = null; document.body.replaceChildren(); vi.useRealTimers(); });

/** Vẽ gợi ý với chuỗi đã gõ. */
async function draw(typed: string): Promise<void> {
  if (!root) { const el = document.createElement("div"); document.body.append(el); root = createRoot(el); }
  const r = root;
  await act(async () => { r.render(createElement(TypeHint, { item, typed, active: true, t })); await Promise.resolve(); });
}

describe("TypeHint", () => {
  it("shows nothing before the delay, then red wrong characters and the next word with pinyin; more words if still stuck; hides on progress", async () => {
    vi.useFakeTimers();
    await draw("我大");
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    expect(host().querySelector("[data-testid='type-hint']")).toBeNull();
    await act(async () => { await vi.advanceTimersByTimeAsync(7000); });
    expect(host().querySelector("[data-testid='hint-typed'] .pr-hint__bad")?.textContent).toContain("大");
    expect(host().querySelector("[data-testid='hint-next']")?.textContent).toBe("每天měitiān");
    await act(async () => { await vi.advanceTimersByTimeAsync(7000); });
    expect(host().querySelector("[data-testid='hint-next']")?.textContent).toBe("每天měitiān练习liànxí");
    await draw("我每天");
    expect(host().querySelector("[data-testid='type-hint']")).toBeNull();
  });
});
