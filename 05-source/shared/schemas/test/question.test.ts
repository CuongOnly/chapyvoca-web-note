// @purpose Spec "Question data is internally consistent" + hostile text.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { parseWith, questionSchema } from "../src/index";
import { validQuestions } from "./fixtures";

const paths = (input: unknown): string[] => {
  const r = parseWith(questionSchema, input);
  return r.ok ? [] : r.error.issues.map((i) => i.path);
};

describe("Question data is internally consistent", () => {
  it.each(Object.entries(validQuestions))("valid %s parses", (_kind, q) => {
    expect(parseWith(questionSchema, q).ok).toBe(true);
  });

  it("MCQ answer that is not an option", () => {
    expect(paths({ ...validQuestions.mcq, correctOptionIds: ["z"] })).toContain("correctOptionIds");
  });

  it("MCQ correct ids must be unique", () => {
    expect(paths({ ...validQuestions.mcq, correctOptionIds: ["b", "b"] })).toContain("correctOptionIds");
  });

  it("Ordering that is not a permutation", () => {
    expect(paths({ ...validQuestions.ordering, correctOrder: ["x", "x"] })).toContain("correctOrder");
    expect(paths({ ...validQuestions.ordering, correctOrder: ["x"] })).toContain("correctOrder");
  });

  it("sorting item in an unknown category", () => {
    const items = [...validQuestions.sorting.items, { id: "i9", content: { text: "9", format: "plain" }, categoryId: "prime" }];
    expect(paths({ ...validQuestions.sorting, items })).toContain("items");
  });

  it("explanation is required and text has limits", () => {
    const noExplanation = Object.fromEntries(Object.entries(validQuestions.truefalse).filter(([k]) => k !== "explanation"));
    expect(paths(noExplanation)).toContain("explanation");
    expect(paths({ ...validQuestions.truefalse, prompt: { text: "x".repeat(2001), format: "plain" } })).toContain("prompt.text");
    expect(paths({ ...validQuestions.truefalse, prompt: { text: "a\u0000b", format: "plain" } })).toContain("prompt.text");
  });

  it("ai-draft questions never parse as playable", () => {
    expect(paths({ ...validQuestions.truefalse, source: "ai-draft" })).toContain("source");
  });

  it("unknown kind or extra keys are rejected", () => {
    expect(parseWith(questionSchema, { ...validQuestions.truefalse, kind: "essay" }).ok).toBe(false);
    expect(parseWith(questionSchema, { ...validQuestions.truefalse, html: "<img onerror=x>" }).ok).toBe(false);
  });
});
