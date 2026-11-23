// @purpose Học theo nghề nghiệp (thay test add-careers cũ, giữ đủ các kiểm tra của nó): bộ dựng thuần (đọc sổ ĐSDS 4 khối cột + danh sách "500 từ ghép", bỏ ô hỏng; pinyin sổ sai → lấy từ điển; glossary cho từ ngoài từ điển; từ ĐSDS vào bài khớp nghĩa đầu tiên; mẫu câu chứa từ của bài, câu khớp nhiều từ trước, mỗi câu một bài trong nghề; bài keep giữ nguyên) + MỌI gói nghề thật qua careerDocSchema (mã nghề không trùng, mã khớp, bài khớp chỉ mục, giới hạn dòng, mỗi bài ≥ 4 từ để luyện tập).
// @standards ADR-0015, rule 7
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CAREER_BLANK, careerDocSchema, careerIndexSchema, careerPackSchema } from "../../05-source/shared/schemas/src/index";
import { attachDialogues, attachDrills, buildCareers, DRILL_BLANK, dsdsEntries, type CareerIndexLike } from "../../00-bootstrap/30-tools/content/zh-careers-lib.mjs";

const QUIZ_MIN_WORDS = 4;
const CAREERS = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom/public/packs/zh/careers");
const READ: Record<string, string[]> = { 发: ["fa"], 票: ["piao"], 税: ["shui"], 号: ["hao"], 客: ["ke"], 户: ["hu"] };
const readings = (ch: string): string[] => READ[ch] ?? [];

describe("career builder", () => {
  it("reads the four word blocks and the numbered list, skipping broken cells", () => {
    const row = (cells: Record<number, string>): unknown[] => Array.from({ length: 21 }, (_, i) => cells[i] ?? null);
    const rows = [
      row({ 1: "发票", 2: "fāpiào", 3: "hóa đơn", 5: "2. 一些 yīxiē: một ít", 7: "税号", 8: "$shuìhào$", 9: "mã số thuế" }),
      row({ 13: "三分之一", 14: "x", 15: "Sat Jan 03 2026 07:00:00 GMT+0700", 18: "在 + 之前", 19: "", 20: "trước" }),
      row({ 1: "隔壁办公室正在开会。", 3: "Văn phòng bên cạnh đang họp" }),
    ];
    const { words, sentences } = dsdsEntries(rows);
    expect(words.map((w) => [w.zh, w.pinyin])).toEqual([["发票", "fāpiào"], ["税号", "shuìhào"], ["一些", "yīxiē"]]);
    expect(sentences.map((s) => s.zh)).toEqual(["隔壁办公室正在开会。"]);
  });

  it("builds lessons from keywords, matching ĐSDS words by meaning and phrases by words", () => {
    const topics = { glossary: { 客户: "khách hàng" }, careers: [{ id: "ke-toan", lessons: [
      { id: "hoa-don", title: "Hoá đơn", words: ["发票"], vi: ["thuế"] },
      { id: "khach", title: "Khách", words: ["客户", "发票"], vi: [] },
    ] }] };
    const index: CareerIndexLike = { v: 1, kind: "career-index", items: [{ id: "ke-toan", title: "Kế toán", titleZh: "", icon: "📒", color: "sky", summary: "", level: "4", lessons: [] }] };
    const dict = new Map([["发票", { pinyin: "fāpiào", meaning: "hoá đơn", type: "Danh từ" }]]);
    const dsds = [{ zh: "税号", pinyin: "shuì hào", vi: "mã số thuế" }, { zh: "发票", pinyin: "fāpiao", vi: "hóa đơn (sổ)" }];
    const sentences = [
      { zh: "请把发票和税号发给我。", pinyin: "Qǐng bǎ fāpiào hé shuìhào fā gěi wǒ.", vi: "Gửi tôi hoá đơn và mã số thuế." },
      { zh: "发票呢？", pinyin: "Fāpiào ne?", vi: "Hoá đơn đâu?" },
      { zh: "客户来了。", pinyin: "Kèhù lái le.", vi: "Khách đến rồi." },
    ];
    const { packs, index: next, report } = buildCareers(topics, index, new Map(), dsds, dict, sentences, readings, () => "kèhù");
    const [a, b] = packs[0]?.lessons ?? [];
    if (!a || !b) throw new Error("two lessons expected");
    expect(a.vocab).toEqual([["发票", "fāpiào", "hóa đơn (sổ)", "Danh từ"], ["税号", "shuì hào", "mã số thuế", ""]]); // từ có trong từ điển → pinyin từ điển (sổ thiếu dấu "fāpiao"), nghĩa của sổ; ngoài từ điển → pinyin sổ
    expect(a.phrases.map((p) => p[0])).toEqual(["请把发票和税号发给我。", "发票呢？"]); // khớp 2 từ trước
    expect(b.vocab).toEqual([["客户", "kèhù", "khách hàng", ""]]); // 发票 đã thuộc bài trước trong nghề
    expect(b.phrases.map((p) => p[0])).toEqual(["客户来了。"]);
    expect(next.items[0]?.lessons.map((l) => l.id)).toEqual(["hoa-don", "khach"]);
    expect(report.missing).toEqual([]);
  });
});

describe("career dialogues", () => {
  const readJson = (p: string): unknown => JSON.parse(readFileSync(resolve(import.meta.dirname, p), "utf8"));
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  const raw = readJson("../../00-bootstrap/30-tools/content/careers-dialogues.json");
  const dialogues: Record<string, Record<string, unknown[]>> = {};
  if (isObj(raw)) for (const [c, byLesson] of Object.entries(raw)) if (isObj(byLesson)) dialogues[c] = Object.fromEntries(Object.entries(byLesson).filter((e): e is [string, unknown[]] => Array.isArray(e[1])));
  it("every authored dialogue points to a real career lesson (no typo silently dropped)", () => {
    const index = careerIndexSchema.parse(readJson("../../05-source/frontend/app-classroom/public/packs/zh/careers/index.json"));
    const lessons = new Set(index.items.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.id}`)));
    const keys = Object.entries(dialogues).flatMap(([c, byLesson]) => Object.keys(byLesson).map((l) => `${c}/${l}`));
    expect(keys.filter((k) => !lessons.has(k))).toEqual([]);
  });
  it("attachDialogues fills only the lessons it knows and keeps the rest", () => {
    const line = { speaker: "A" as const, zh: "你好", pinyin: "nǐ hǎo", meaning: "chào" };
    const packs = [{ v: 1 as const, kind: "career" as const, id: "x", lessons: [{ id: "a", scenario: "", vocab: [], phrases: [], dialogue: [] }, { id: "b", scenario: "", vocab: [], phrases: [], dialogue: [line] }] }];
    expect(attachDialogues(packs, { x: { a: [line, line] } })).toBe(1);
    expect(packs[0]?.lessons.map((l) => l.dialogue.length)).toEqual([2, 1]);
  });
});

describe("career packs on disk", () => {
  it("every career pack matches its index entry and the schema", () => {
    const index = careerIndexSchema.parse(JSON.parse(readFileSync(resolve(CAREERS, "index.json"), "utf8")));
    expect(index.items.length).toBe(12);
    expect(new Set(index.items.map((c) => c.id)).size).toBe(index.items.length);
    for (const meta of index.items) {
      const pack: unknown = JSON.parse(readFileSync(resolve(CAREERS, `${meta.id}.json`), "utf8"));
      const doc = careerDocSchema.safeParse({ meta, pack });
      expect(doc.success, meta.id).toBe(true);
      if (doc.success) {
        expect(doc.data.pack.lessons.some((l) => l.dialogue.length >= 6), `${meta.id} needs >= 1 dialogue`).toBe(true);
      }
      if (doc.success) expect(doc.data.pack.lessons.every((l) => l.vocab.length >= QUIZ_MIN_WORDS && l.phrases.length > 0), meta.id).toBe(true); // ≥ 4 từ: Luyện tập chọn nghĩa cần 4 lựa chọn
    }
  });
});

describe("career situation drills", () => {
  const packOf = (id: string): unknown => JSON.parse(readFileSync(resolve(CAREERS, `${id}.json`), "utf8"));
  const index = careerIndexSchema.parse(JSON.parse(readFileSync(resolve(CAREERS, "index.json"), "utf8")));
  const PER_LESSON = 6;
  const PER_LEVEL = 2;

  it("every shipped career pack still parses with the app's schema (one bad drill would hide a whole career)", () => {
    for (const c of index.items) expect(careerPackSchema.safeParse(packOf(c.id)).success, c.id).toBe(true);
  });

  /** Một câu bài tập: pinyin viết hoa đầu câu, không cách trước dấu câu, 儿化 ghép vào âm trước; câu điền từ = đề + đáp án. */
  const checkDrill = (d: NonNullable<ReturnType<typeof careerPackSchema.parse>["lessons"][number]["drills"]>[number], where: string): void => {
    for (const s of [d.full, ...(d.line ? [d.line] : [])]) {
      expect(s.pinyin, s.zh).toMatch(/^\p{Lu}/u);
      expect(s.pinyin, s.zh).not.toMatch(/\s[，。？！,.?!]|\s$/u);
      expect(s.pinyin, s.zh).not.toMatch(/(^|\s)ér([\s,.?!]|$)/u);
    }
    if (d.kind === "fill") expect(d.full.zh, where).toBe((d.q ?? "").replace(CAREER_BLANK, d.options[d.answer] ?? ""));
  };

  it("every lesson has six drills, two per level, ordered easy → hard, with tidy capitalised pinyin", () => {
    const lessons = index.items.flatMap((c) => careerPackSchema.parse(packOf(c.id)).lessons.map((l) => ({ where: `${c.id}/${l.id}`, drills: l.drills ?? [] })));
    for (const { where, drills } of lessons) {
      expect(drills.length, where).toBe(PER_LESSON);
      expect(drills.map((d) => d.level), where).toEqual([1, 1, 2, 2, 3, 3].slice(0, PER_LEVEL * 3));
      for (const d of drills) checkDrill(d, where);
    }
  });

  it("attachDrills rejects a typo in a lesson id and a fill sentence without exactly one blank", () => {
    const packs = [{ v: 1 as const, kind: "career" as const, id: "ban-hang", lessons: [{ id: "chao-don-khach", scenario: "", vocab: [], phrases: [], dialogue: [] }] }];
    const ok = { lv: 1 as const, k: "f" as const, q: `您穿多大的${DRILL_BLANK}？`, opts: ["尺码", "价格"], vi: "Cỡ?", note: "n" };
    expect(attachDrills(packs, { "ban-hang": { "chao-don-khach": [ok] } }, (zh) => zh)).toBe(1);
    expect(() => attachDrills(packs, { "ban-hang": { "chao-don-khac": [ok] } }, (zh) => zh)).toThrow(/chao-don-khac/u);
    expect(() => attachDrills(packs, { "ban-hang": { "chao-don-khach": [{ ...ok, q: "没有空" }] } }, (zh) => zh)).toThrow(/＿＿/u);
  });
});
