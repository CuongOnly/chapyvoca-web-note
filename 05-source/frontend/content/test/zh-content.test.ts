/**
 * @file 05-source/frontend/content/test/zh-content.test.ts
 * @purpose Nội dung tiếng Trung: bộ nạp gói (đúng, sai schema, quá lớn, lỗi mạng, khoá độc, tải một lần, chi tiết theo khúc), tách ví dụ ("•" ba dòng, [Ghép]/[Tách]), tìm kiếm không dấu
 * @exports -
 * @reuses content/zh
 * @standards SEC-07, CC-05, TS-03 (dữ liệu giả)
 * @change openspec/changes/zh-content
 */
import { describe, expect, it } from "vitest";
import { createZhPacks, matchesQuery, parseExamples, toneless, type ZhFetch } from "../src/zh";

const vocabIndex = { v: 1, kind: "vocab-index", deck: "luong_tu", level: "1", rows: [[7, "个", "gè", "Cá", "cái, chiếc", "Lượng từ", "Lượng từ"], [8, "本", "běn", "Bản", "quyển", "Lượng từ", "Lượng từ"]] };
const detail = { v: 1, kind: "vocab-detail", deck: "luong_tu", level: "1", part: 0, rows: [[7, "• 一个人。\n• Yí gè rén.\n• Một người.", "Dùng cho người"], [8, "", ""]] };

/** Fetch giả theo bảng tệp; đếm số lần gọi. */
function fakeFetch(files: Record<string, string>): { fetcher: ZhFetch; calls: string[] } {
  const calls: string[] = [];
  const fetcher: ZhFetch = (url) => {
    calls.push(url);
    const body = files[url.replace("/packs/zh/", "")];
    return Promise.resolve(body === undefined ? { ok: false, text: () => Promise.resolve("") } : { ok: true, text: () => Promise.resolve(body) });
  };
  return { fetcher, calls };
}

describe("zh pack loader", () => {
  it("loads a vocab index once and its detail chunk on demand", async () => {
    const { fetcher, calls } = fakeFetch({ "vocab-luong_tu-1.json": JSON.stringify(vocabIndex), "vocab-luong_tu-1-d0.json": JSON.stringify(detail) });
    const packs = createZhPacks(fetcher);
    const [a, b] = await Promise.all([packs.vocab("luong_tu", "1"), packs.vocab("luong_tu", "1")]);
    expect(a.ok && b.ok).toBe(true);
    expect(calls).toHaveLength(1);
    if (!a.ok) return;
    expect(a.value[0]).toMatchObject({ id: 7, zh: "个", pinyin: "gè", hanViet: "Cá", meaning: "cái, chiếc", part: 0 });
    const first = a.value[0];
    if (!first) return;
    const d = await packs.detail(first);
    expect(d.ok && d.value.usage).toBe("Dùng cho người");
  });

  it("looks examples up by word id from the pre-split examples pack, one fetch per chunk", async () => {
    const examples = { v: 1, kind: "vocab-examples", deck: "luong_tu", level: "1", part: 0, rows: [[7, "一个人。", "Yí gè rén.", "Một người.", 1, ""], [7, "三个", "sān gè", "ba cái", 1, ""]] };
    const { fetcher, calls } = fakeFetch({ "vocab-luong_tu-1.json": JSON.stringify(vocabIndex), "vocab-luong_tu-1-e0.json": JSON.stringify(examples) });
    const packs = createZhPacks(fetcher);
    const words = await packs.vocab("luong_tu", "1");
    if (!words.ok) throw new Error("index");
    const [ge, ben] = words.value;
    if (!ge || !ben) throw new Error("rows");
    const a = await packs.examples(ge);
    const b = await packs.examples(ben);
    expect(a.ok && a.value).toEqual([{ wordId: 7, zh: "一个人。", pinyin: "Yí gè rén.", vi: "Một người.", hit: 1, tag: "" }, { wordId: 7, zh: "三个", pinyin: "sān gè", vi: "ba cái", hit: 1, tag: "" }]);
    expect(b.ok && b.value).toEqual([]);
    const part = await packs.examplesPart("luong_tu", "1", 0);
    expect(part.ok && part.value.get(7)?.length).toBe(2);
    expect(calls.filter((c) => c.endsWith("-e0.json"))).toHaveLength(1);
  });

  it("rejects bad shapes, poison keys, huge files and network errors with a Result", async () => {
    const bad = { ...vocabIndex, rows: [[1, "x"]] };
    const poison = `{"v":1,"kind":"vocab-index","deck":"luong_tu","level":"2","rows":[],"__proto__":{"x":1}}`;
    const { fetcher } = fakeFetch({ "vocab-luong_tu-1.json": JSON.stringify(bad), "vocab-luong_tu-2.json": poison, "vocab-luong_tu-3.json": "x".repeat(4_000_001), "vocab-luong_tu-4.json": "{not json" });
    const packs = createZhPacks(fetcher);
    expect(await packs.vocab("luong_tu", "1")).toEqual({ ok: false, error: "invalid" });
    expect(await packs.vocab("luong_tu", "2")).toEqual({ ok: false, error: "invalid" });
    expect(await packs.vocab("luong_tu", "3")).toEqual({ ok: false, error: "too_large" });
    expect(await packs.vocab("luong_tu", "4")).toEqual({ ok: false, error: "invalid" });
    expect(await packs.vocab("luong_tu", "5")).toEqual({ ok: false, error: "network" });
  });
});

describe("zh text helpers", () => {
  it("splits bullet examples into zh / pinyin / meaning", () => {
    expect(parseExamples("• 我爱我的家人。\n• Wǒ ài wǒ de jiārén。\n• Tôi yêu gia đình của tôi。\n• 他很爱看书。\n• Tā hěn ài kànshū。\n• Anh ấy rất thích đọc sách。")).toEqual([
      { tag: "", zh: "我爱我的家人。", pinyin: "Wǒ ài wǒ de jiārén。", vi: "Tôi yêu gia đình của tôi。" },
      { tag: "", zh: "他很爱看书。", pinyin: "Tā hěn ài kànshū。", vi: "Anh ấy rất thích đọc sách。" },
    ]);
  });

  it("drops Markdown emphasis marks the source data uses (the app does not render Markdown)", () => {
    expect(parseExamples("• 这份合同的**正本**需要盖章。\n• Zhè fèn hétong de **zhèngběn** xūyào gàizhāng.\n• **Bản chính** của hợp đồng cần đóng dấu.")).toEqual([
      { tag: "", zh: "这份合同的正本需要盖章。", pinyin: "Zhè fèn hétong de zhèngběn xūyào gàizhāng.", vi: "Bản chính của hợp đồng cần đóng dấu." },
    ]);
  });

  it("reads separable-verb examples with [Ghép]/[Tách] tags", () => {
    const out = parseExamples("[Ghép] 爸爸每天八点上班。(Bàba měitiān bā diǎn shàngbān.) - Bố đi làm lúc 8 giờ.\n[Tách] 我今天上了八个小时班。(Wǒ jīntiān shàng le bā gè xiǎoshí bān.) - Hôm nay tôi đã đi làm 8 tiếng.");
    expect(out.map((e) => e.tag)).toEqual(["Ghép", "Tách"]);
    expect(out[1]).toMatchObject({ zh: "我今天上了八个小时班。", vi: "Hôm nay tôi đã đi làm 8 tiếng." });
  });

  it("searches without tone marks or Vietnamese diacritics", () => {
    expect(toneless("Zhōngguó")).toBe("zhongguo");
    expect(matchesQuery(["中国", "Zhōngguó", "Trung Quốc"], "zhong guo")).toBe(true);
    expect(matchesQuery(["中国", "Zhōngguó", "Trung Quốc"], "trung quoc")).toBe(true);
    expect(matchesQuery(["中国", "Zhōngguó", "Trung Quốc"], "中")).toBe(true);
    expect(matchesQuery(["中国", "Zhōngguó", "Trung Quốc"], "mei")).toBe(false);
  });
});

describe("zh pack loader limits", () => {
  it("rejects a pack by Content-Length before reading the body", async () => {
    let read = false;
    const packs = createZhPacks(() => Promise.resolve({ ok: true, headers: { get: () => "99999999" }, text: () => { read = true; return Promise.resolve("{}"); } }));
    expect(await packs.vocab("luong_tu", "1")).toEqual({ ok: false, error: "too_large" });
    expect(read).toBe(false);
  });
});

describe("precomputed search keys", () => {
  it("match like matchesQuery, without per-keystroke folding of every field", async () => {
    const { foldQuery, keyMatches, searchKey } = await import("../src/zh");
    const key = searchKey(["中国", "Zhōngguó", "Trung Quốc"]);
    expect(keyMatches(key, foldQuery("zhong guo"))).toBe(true);
    expect(keyMatches(key, foldQuery("trung quoc"))).toBe(true);
    expect(keyMatches(key, foldQuery("中"))).toBe(true);
    expect(keyMatches(key, foldQuery("mei"))).toBe(false);
    expect(keyMatches(key, foldQuery(""))).toBe(true);
  });
});

describe("speech check (soát lỗi phát âm, pinyin-pro)", () => {
  it("marks each target character: ok, tone slip (shows both tones) or missing", async () => {
    const { checkSpeech } = await import("../src/zh/speech");
    const ok = checkSpeech("你好！", "你好");
    expect(ok.marks.map((m) => [m.pinyin, m.status])).toEqual([["nǐ", "ok"], ["hǎo", "ok"]]);
    const tone = checkSpeech("妈妈买马", "妈妈买妈"); // 马 mǎ nói thành mā
    expect(tone.marks.map((m) => m.status)).toEqual(["ok", "ok", "ok", "tone"]);
    expect(tone.marks.at(3)).toMatchObject({ pinyin: "mǎ", heardPinyin: "mā" });
    const miss = checkSpeech("我今天上班。", "我今上班了");
    expect(miss.marks.map((m) => m.status)).toEqual(["ok", "ok", "missing", "ok", "ok"]);
  });

  it("homophones and Arabic digits count as right; contextual polyphones; best alternative wins", async () => {
    const { bestOf, checkSpeech } = await import("../src/zh/speech");
    expect(checkSpeech("她是老师", "他是老师").correct).toBe(4);
    expect(checkSpeech("八点", "8点").correct).toBe(2);
    expect(checkSpeech("银行行长", "银行行长").marks.map((m) => m.pinyin)).toEqual(["yín", "háng", "háng", "zhǎng"]);
    expect(bestOf("中国", ["钟果", "中国", "中"]).heard).toBe("中国");
    expect(checkSpeech("中国", "").correct).toBe(0);
  });
});

describe("segmentZh (tách từ theo từ điển)", () => {
  it("takes the longest dictionary word first; unknown characters stand alone; punctuation passes through", async () => {
    const { segmentZh } = await import("../src/zh");
    const dict = new Set(["我们", "明天", "银行", "办理", "业务", "去"]);
    const tokens = segmentZh("我们明天去银行办理业务吧！", (w) => dict.has(w));
    expect(tokens.map((t) => t.text)).toEqual(["我们", "明天", "去", "银行", "办理", "业务", "吧", "！"]);
    expect(tokens.map((t) => t.word)).toEqual([true, true, true, true, true, true, true, false]);
    expect(segmentZh("Hi 你好", () => false).map((t) => t.text)).toEqual(["Hi ", "你", "好"]);
  });
});
