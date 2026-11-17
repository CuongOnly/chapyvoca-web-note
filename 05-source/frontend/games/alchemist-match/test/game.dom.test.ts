/**
 * @file 05-source/frontend/games/alchemist-match/test/game.dom.test.ts
 * @purpose Game trong DOM: vẽ bàn từ câu pairs, ghép đúng hết → +10 cho tổ đang tới lượt (một lần), ghép sai không cộng/trừ, không câu pairs → hướng dẫn nhập, destroy dọn sạch
 * @exports -
 * @reuses src/game, contracts
 * @standards CC-13, rule 4 (dọn sạch), rule 6, TS-03 (dữ liệu giả)
 * @change openspec/changes/game-alchemist-match
 */
import type { AwardInput, GameContext, PairsQuestion, QuestionId, TeamId } from "@classplay/contracts";
import { afterEach, describe, expect, it } from "vitest";
import { createMatchGame, POINTS_PER_BOARD } from "../src/game";

const qid = (s: string): QuestionId => s as QuestionId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const rt = (text: string) => ({ text, format: "plain" as const });
const Q: PairsQuestion = { id: qid("q1"), kind: "pairs", subject: "chemistry", gradeBand: "g6-9", difficulty: 2, bloom: "remember", prompt: rt("Ghép chất"), explanation: rt("Ký hiệu"), source: "teacher",
  pairs: [{ left: rt("H2O"), right: rt("Nước") }, { left: rt("NaCl"), right: rt("Muối ăn") }, { left: rt("O2"), right: rt("Khí oxi") }] };

function setup(questions: readonly PairsQuestion[], opts: { readonly reducedMotion?: boolean; readonly tier?: "low" | "high" } = {}) {
  const container = document.createElement("div");
  document.body.append(container);
  const awards: AwardInput[] = [];
  let s = 11;
  const next = (): number => { s = (s * 1_103_515_245 + 12_345) % 2_147_483_648; return s / 2_147_483_648; };
  const ctx: GameContext = {
    container, signal: new AbortController().signal, students: [], teams: [{ id: tid("t1"), name: "Tổ Cam", colorToken: "accent" }],
    questions: { next: () => questions[0] ?? null, byId: () => undefined },
    selection: { draw: () => [], heat: () => new Map() },
    scores: { award: (a) => { awards.push(a); } },
    rng: { next, int: (m) => Math.floor(next() * m) }, clock: { now: () => 0 },
    audio: { play: () => undefined, stopAll: () => undefined },
    i18n: { locale: "vi", t: (k, p) => (p ? `${k}:${JSON.stringify(p)}` : k) },
    quality: { tier: opts.tier ?? "low", onChange: () => () => undefined },
    assets: { url: () => null },
    theme: { gradeBand: "g6-9", intensity: "normal", reducedMotion: opts.reducedMotion ?? true },
    settings: {}, emit: () => undefined,
  };
  return { container, awards, game: createMatchGame(ctx) };
}
const flasks = (c: HTMLElement, side: string) => [...c.querySelectorAll<HTMLButtonElement>(`.am-flask[data-side=${side}]`)];
afterEach(() => { document.body.replaceChildren(); });

describe("Alchemist Match in the DOM", () => {
  it("matching every pair awards the team once; a miss costs nothing", async () => {
    const { container, awards, game } = setup([Q]);
    await game.start();
    const left = flasks(container, "left");
    const right = flasks(container, "right");
    expect(left.map((b) => b.textContent)).toEqual(["H2O", "NaCl", "O2"]);
    const partner = (name: string) => right.find((b) => b.textContent === name);
    left[0]?.click(); partner("Muối ăn")?.click(); // sai
    expect(awards).toEqual([]);
    for (const [i, name] of [[0, "Nước"], [1, "Muối ăn"], [2, "Khí oxi"]] as const) { left[i]?.click(); partner(name)?.click(); }
    expect(awards).toEqual([{ teamId: "t1", questionId: "q1", verdict: "correct", points: POINTS_PER_BOARD, role: "primary" }]);
    expect(flasks(container, "right").every((b) => b.dataset["state"] === "matched")).toBe(true);
    game.destroy();
    expect(container.children).toHaveLength(0);
  });

  it("without pairs questions it explains how to add them", async () => {
    const { container, game } = setup([]);
    await game.start();
    expect(container.querySelector(".am-status")?.textContent).toBe("game.alchemistMatch.empty");
    game.destroy();
  });
});

describe("Alchemist Match performance paths", () => {
  it("low tier skips all choreography even with motion allowed", async () => {
    const { container, game } = setup([Q], { reducedMotion: false, tier: "low" });
    await game.start();
    const left = [...container.querySelectorAll<HTMLButtonElement>(".am-flask[data-side=left]")];
    const right = [...container.querySelectorAll<HTMLButtonElement>(".am-flask[data-side=right]")];
    left[0]?.click();
    right.find((b) => b.textContent === "Nước")?.click();
    expect([...left, ...right].every((b) => b.style.transform === "" && b.style.opacity === "")).toBe(true);
    game.destroy();
  });
});
