/**
 * @file 05-source/frontend/app-classroom/test/listen.dom.test.ts
 * @purpose Nghe giọng nói (fix-speech-listen) với bộ nhận dạng giả mô phỏng Chrome: trình duyệt tự cắt phiên khi chưa nghe gì → mở lại; nói xong im 1,5 s → chốt; "Dừng" giữa chừng → chấm phần đã nghe (không vứt); huỷ → không gọi kết quả; chờ 8 s không nói → "không nghe thấy"; chặn mic → "denied"
 * @exports -
 * @reuses routes/shared/listen
 * @standards CC-13, rule 4
 * @change openspec/changes/fix-speech-listen
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listenZh, transcriptsOf, type ListenResult } from "../src/routes/shared/listen";

/** Bộ nhận dạng giả: ghi lại mọi phiên đã tạo. */
class FakeRec {
  static all: FakeRec[] = [];
  lang = ""; interimResults = false; maxAlternatives = 1; continuous = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  started = false;
  aborted = false;
  constructor() { FakeRec.all.push(this); }
  start(): void { this.started = true; }
  stop(): void { this.onend?.(); }
  abort(): void { this.aborted = true; }
  /** Trình duyệt đưa kết quả (mỗi đoạn một danh sách phương án). */
  say(...segments: string[][]): void { this.onresult?.({ results: segments.map((alts) => alts.map((transcript) => ({ transcript }))) }); }
}

const last = (): FakeRec => { const r = FakeRec.all.at(-1); if (!r) throw new Error("no session"); return r; };

beforeEach(() => {
  FakeRec.all = [];
  vi.useFakeTimers();
  vi.stubGlobal("SpeechRecognition", FakeRec);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Listening to the learner", () => {
  it("re-opens when the browser ends the session before hearing anything, then settles after a pause", () => {
    const done = vi.fn<(r: ListenResult) => void>();
    const heard: string[] = [];
    listenZh(done, (t) => { heard.push(t); });
    expect(last()).toMatchObject({ continuous: true, interimResults: true, lang: "zh-CN", started: true });
    last().onend?.(); // Chrome tự cắt (khoảng lặng đầu / vừa phát âm mẫu)
    expect(FakeRec.all).toHaveLength(2);
    expect(done).not.toHaveBeenCalled();
    last().say(["你好"]);
    expect(heard).toEqual(["你好"]);
    vi.advanceTimersByTime(1499);
    expect(done).not.toHaveBeenCalled();
    last().say(["你好吗", "你好嘛"]);
    vi.advanceTimersByTime(1500);
    expect(done).toHaveBeenCalledWith({ ok: true, texts: ["你好吗", "你好嘛"] });
  });

  it("Stop scores what was already heard instead of throwing it away", () => {
    const done = vi.fn<(r: ListenResult) => void>();
    const run = listenZh(done);
    last().say(["我是"], ["学生"]);
    run.stop();
    expect(done).toHaveBeenCalledWith({ ok: true, texts: ["我是学生"] });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("cancel never reports; silence for 8 s is 'no-speech'; a blocked mic is 'denied'", () => {
    const cancelled = vi.fn();
    listenZh(cancelled).cancel();
    vi.advanceTimersByTime(30_000);
    expect(cancelled).not.toHaveBeenCalled();

    const quiet = vi.fn<(r: ListenResult) => void>();
    listenZh(quiet);
    vi.advanceTimersByTime(8000);
    last().onend?.();
    expect(quiet).toHaveBeenCalledWith({ ok: false, error: "no-speech" });

    const blocked = vi.fn<(r: ListenResult) => void>();
    listenZh(blocked);
    last().onerror?.({ error: "not-allowed" });
    expect(blocked).toHaveBeenCalledWith({ ok: false, error: "denied" });
  });

  it("reads alternatives safely and joins continuous segments", () => {
    expect(transcriptsOf({ results: [[{ transcript: "a" }, { transcript: "b" }, { transcript: "a" }]] })).toEqual(["a", "b"]);
    expect(transcriptsOf({ results: [[{ transcript: "我" }], [{ transcript: "爱你" }]] })).toEqual(["我爱你"]);
    expect(transcriptsOf(null)).toEqual([]);
  });
});

describe("Reading aloud", () => {
  it("splits long passages into sentences under 60 characters (Chrome cuts a single long utterance)", async () => {
    const { chunksOf } = await import("../src/routes/shared/speak");
    expect(chunksOf("你好。我是学生！你呢？")).toEqual(["你好。", "我是学生！", "你呢？"]);
    const long = "很".repeat(130);
    expect(chunksOf(long).map((c) => c.length)).toEqual([60, 60, 10]);
    expect(chunksOf("  ")).toEqual([]);
  });
});

describe("Listening ends on its own", () => {
  it("noise without words for 8 s ends as 'no-speech' even when the browser keeps the session open", () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", FakeRec);
    const done = vi.fn<(r: ListenResult) => void>();
    listenZh(done);
    last().onresult?.({ results: [[{ transcript: "" }]] });
    vi.advanceTimersByTime(8000);
    expect(done).toHaveBeenCalledWith({ ok: false, error: "no-speech" });
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("a network error right after start means the browser has no recognition service", () => {
    vi.useFakeTimers();
    vi.stubGlobal("SpeechRecognition", FakeRec);
    const done = vi.fn<(r: ListenResult) => void>();
    listenZh(done);
    last().onerror?.({ error: "network" });
    expect(done).toHaveBeenCalledWith({ ok: false, error: "service" });
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});
