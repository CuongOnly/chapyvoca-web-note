/**
 * @file 05-source/frontend/app-classroom/test/home-daily-deck.dom.test.ts
 * @purpose Kiểm tra cụm Holo-Bento Command Deck trên Trang chủ (thẻ lật 3D Từ vựng hôm nay + CTA học tiếp) và dải Quick Prompt Chips 1 chạm trong khung Hỏi đáp Chapy
 * @exports -
 * @reuses app/shell-context (ShellProvider), app/shell-state (DEFAULT_SHELL_STATE), @classplay/storage (createMemoryPreferenceStore)
 * @standards CC-13, TS-03 (synthetic data only), UX-01, MOB-01..05, SEC-01
 * @change openspec/changes/redesign-2026-bento-ui
 */
import * as apiClient from "@classplay/api-client";
import { createMemoryPreferenceStore } from "@classplay/storage";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShellProvider } from "../src/app/shell-context";
import { DEFAULT_SHELL_STATE } from "../src/app/shell-state";
import { DailyCommandDeck } from "../src/routes/home/daily-deck";
import { SupportChat } from "../src/routes/support/support-chat";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("{}", { status: 200 }))));
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("redesign-2026-bento-ui", () => {
  // Scenario: Flip the word of the day card on the home page
  it("Flip the word of the day card on the home page", () => {
    const prefs = createMemoryPreferenceStore();
    act(() => {
      root.render(
        createElement(ShellProvider, {
          prefs,
          initial: DEFAULT_SHELL_STATE,
          children: createElement(DailyCommandDeck, { xp: 145, streak: 7 }),
        }),
      );
    });

    const deck = container.querySelector('[data-testid="daily-command-deck"]');
    expect(deck).not.toBeNull();

    const resumeCta = container.querySelector<HTMLAnchorElement>('[data-testid="daily-resume-cta"]');
    expect(resumeCta).not.toBeNull();
    expect(resumeCta?.tagName).toBe("A");
    expect(resumeCta?.getAttribute("href")).toMatch(/^\/hoc\/tu-vung/);

    const wordCard = container.querySelector<HTMLElement>('[data-testid="daily-word-card"]');
    expect(wordCard).not.toBeNull();
    expect(wordCard?.getAttribute("aria-pressed")).toBe("false");

    act(() => {
      wordCard?.click();
    });

    expect(wordCard?.getAttribute("aria-pressed")).toBe("true");
    expect(wordCard?.classList.contains("is-flipped")).toBe(true);

    const meaning = container.querySelector('[data-testid="daily-word-meaning"]');
    expect(meaning).not.toBeNull();
    expect((meaning?.textContent ?? "").trim().length).toBeGreaterThan(0);
  });

  // Scenario: Tap a quick prompt chip to ask Chapy
  it("Tap a quick prompt chip to ask Chapy", async () => {
    const askSpy = vi.spyOn(apiClient, "askChapy").mockResolvedValue({
      ok: true,
      value: {
        threadId: "t-1",
        ai: "ok",
        quotaLeft: 9,
        answer: { id: 2, role: "assistant", body: "Giải thích 了", sources: [], at: "" },
      },
    });
    const onChangedSpy = vi.fn<(id: string, extra: readonly unknown[]) => void>();
    const prefs = createMemoryPreferenceStore();

    act(() => {
      root.render(
        createElement(ShellProvider, {
          prefs,
          initial: DEFAULT_SHELL_STATE,
          children: createElement(SupportChat, { chat: { thread: null, messages: [] }, onChanged: onChangedSpy }),
        }),
      );
    });

    const quickPrompts = container.querySelector('[data-testid="support-quick-prompts"]');
    expect(quickPrompts).not.toBeNull();

    const chips = container.querySelectorAll<HTMLButtonElement>('[data-testid^="support-chip-"]');
    expect(chips.length).toBeGreaterThanOrEqual(3);

    const chip0 = container.querySelector<HTMLButtonElement>('[data-testid="support-chip-0"]');
    expect(chip0).not.toBeNull();
    const chipText = (chip0?.textContent ?? "").trim();
    expect(chipText.length).toBeGreaterThan(0);

    const consent = container.querySelector<HTMLInputElement>('[data-testid="support-consent-box"]');
    expect(consent?.checked).toBe(false);
    expect(chip0?.disabled).toBe(true);

    await act(async () => {
      consent?.click();
      await Promise.resolve();
    });

    await act(async () => {
      chip0?.click();
      await Promise.resolve();
    });

    expect(askSpy).toHaveBeenCalledWith({ body: { threadId: null, message: chipText } });
    expect(onChangedSpy).toHaveBeenCalledTimes(1);
    expect(onChangedSpy.mock.calls[0]?.[0]).toBe("t-1");
  });
});
