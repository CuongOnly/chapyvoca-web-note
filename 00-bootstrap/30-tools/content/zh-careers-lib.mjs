// @purpose Dựng gói "Học theo nghề nghiệp" từ bảng chủ đề (careers-topics.json) + sổ từ công sở ĐSDS + kho câu ví dụ đang có (thuần — cùng đầu vào → cùng kết quả): từ vựng mỗi bài = từ khoá của bài (tra từ điển dự án) + từ ĐSDS có nghĩa khớp chủ đề (mỗi từ ĐSDS vào MỘT bài đầu tiên khớp); mẫu câu = mọi câu chứa từ của bài (từ ≥ 2 chữ), câu chứa nhiều từ của bài xếp trước, mỗi câu chỉ ở một bài trong một nghề; bài đánh dấu keep giữ nguyên bản viết tay (cả hội thoại).
// @exports dsdsEntries, buildCareers, attachDialogues, attachDrills, DRILL_BLANK, PHRASES_MAX, VOCAB_MAX
// @standards ADR-0015, rule 7 (pinyin của sổ phải khớp chữ, không thì lấy từ điển — không đoán nghĩa), có test ở 06-testing/60-repo-gates/zh-careers.test.ts
import { alignPinyin } from "../../../05-source/frontend/content/src/zh/align-pinyin.ts";

/** Trần mỗi bài (khớp careerPackSchema: từ vựng 200, mẫu câu 1500 — "đầy đủ toàn bộ ví dụ", giao diện hiện theo trang). */
export const PHRASES_MAX = 1500;
export const VOCAB_MAX = 200;
const MAX_SENTENCE_HAN = 40; // câu quá dài khó dùng làm mẫu câu nghề
const SHORT = 120;
const HAN = /[㐀-鿿]/gu;
const ONLY_HAN = /^[㐀-鿿]{1,12}$/u;
const BLOCKS = [[1, 2, 3], [7, 8, 9], [13, 14, 15], [18, 19, 20]];
const LIST_ITEM = /^\s*\d+\.\s*([㐀-鿿]+)\s+([^:：]+)[:：]\s*(.+)$/u;

const tidy = (s) => String(s ?? "").normalize("NFC").replace(/\s+/gu, " ").trim();
const hanCount = (s) => (s.match(HAN) ?? []).length;

/** Một ô bộ ba của ĐSDS → mục (bỏ ô không phải từ chữ Hán thuần, nghĩa trống hoặc là ngày tháng Excel tự đổi). */
function entryOf(zh, pinyin, vi) {
  const z = tidy(zh);
  const v = tidy(vi);
  if (!ONLY_HAN.test(z) || !v || v.length > SHORT || /GMT|^\d+([.,]\d+)?$/u.test(v)) return null;
  return { zh: z, pinyin: tidy(String(pinyin ?? "").replace(/[^\p{L}\p{M}' ]/gu, "")).toLowerCase(), vi: v }; // sổ có ô lẫn ký tự lạ ($shuìhào$) và chữ hoa đầu
}

/** Các hàng của sổ ĐSDS (sheet đầu) → mục từ [{ zh, pinyin, vi }] từ 4 khối cột + danh sách "500 từ ghép" (cột F). Câu trọn vẹn (có dấu câu) → `sentences`. */
export function dsdsEntries(rows) {
  const words = [];
  const sentences = [];
  for (const r of rows) {
    for (const [a, b, c] of BLOCKS) {
      const zh = tidy(r[a]);
      if (/[。！？]$/u.test(zh) && hanCount(zh) > 3) sentences.push({ zh, vi: tidy(r[c]) });
      const e = entryOf(r[a], r[b], r[c]);
      if (e) words.push(e);
    }
    const m = LIST_ITEM.exec(String(r[5] ?? ""));
    const e = m ? entryOf(m[1], m[2], m[3]) : null;
    if (e) words.push(e);
  }
  return { words, sentences };
}

/** Mục từ có pinyin đáng tin: từ có trong từ điển dự án → pinyin + loại từ của từ điển (đã soát dấu thanh; bộ căn không so dấu thanh nên pinyin sổ thiếu dấu vẫn "khớp"), nghĩa ưu tiên của sổ; ngoài từ điển → pinyin sổ nếu khớp chữ; không thì nghĩa trong bảng chủ đề (glossary) + pinyin tự động; không có gì → null (không đoán nghĩa). */
function vocabRow(zh, ctx) {
  const d = ctx.dict.get(zh);
  const s = ctx.dsds.get(zh);
  if (d) return [zh, d.pinyin, s?.vi ?? d.meaning, d.type ?? ""];
  if (s && s.pinyin && alignPinyin(zh, s.pinyin, ctx.readings)) return [zh, s.pinyin, s.vi, ""];
  const g = ctx.glossary[zh] ?? s?.vi;
  return g ? [zh, ctx.autoPinyin(zh), g, ""] : null;
}

/** Từ ĐSDS khớp nghĩa bài (chuỗi con, không phân biệt hoa thường). */
const meaningHits = (vi, keys) => { const low = vi.toLowerCase(); return keys.some((k) => low.includes(k.toLowerCase())); };

/** Từ vựng một bài: từ khoá trước, rồi từ ĐSDS chưa dùng có nghĩa khớp. */
function lessonVocab(topic, ctx, report) {
  const out = new Map();
  for (const zh of topic.words ?? []) {
    const row = ctx.taken.has(zh) ? null : vocabRow(zh, ctx);
    if (row) out.set(zh, row);
    else if (!ctx.taken.has(zh)) report.missing.push(zh);
  }
  for (const e of ctx.dsdsList) {
    if (out.has(e.zh) || ctx.taken.has(e.zh) || ctx.usedDsds.has(e.zh) || !meaningHits(e.vi, topic.vi ?? [])) continue;
    const row = vocabRow(e.zh, ctx);
    if (row) { out.set(e.zh, row); ctx.usedDsds.add(e.zh); }
  }
  for (const zh of out.keys()) ctx.taken.add(zh);
  return [...out.values()].slice(0, VOCAB_MAX);
}

/** Mẫu câu một bài: câu chứa ≥ 1 từ (≥ 2 chữ) của bài, chưa dùng trong nghề; nhiều từ khớp trước, ngắn trước. */
function lessonPhrases(vocab, pool, usedSentences, report) {
  const keys = vocab.map((v) => v[0]).filter((zh) => zh.length >= 2);
  const scored = [];
  for (const s of pool) {
    if (usedSentences.has(s.zh)) continue;
    const hits = keys.filter((k) => s.zh.includes(k)).length;
    if (hits > 0) scored.push({ s, hits, len: hanCount(s.zh) });
  }
  scored.sort((a, b) => b.hits - a.hits || a.len - b.len || (a.s.zh < b.s.zh ? -1 : a.s.zh > b.s.zh ? 1 : 0));
  const picked = scored.slice(0, PHRASES_MAX).map((x) => x.s);
  report.matched.push(scored.length);
  for (const s of picked) usedSentences.add(s.zh);
  return picked.map((s) => [s.zh, s.pinyin, s.vi]);
}

/** Kho câu: bỏ câu thiếu trường, quá dài hoặc trùng. */
function cleanPool(sentences) {
  const seen = new Set();
  const out = [];
  for (const s of sentences) {
    const zh = tidy(s.zh);
    const ok = zh && tidy(s.pinyin) && tidy(s.vi) && hanCount(zh) <= MAX_SENTENCE_HAN && zh.length <= SHORT && tidy(s.pinyin).length <= SHORT && tidy(s.vi).length <= SHORT;
    if (!ok || seen.has(zh)) continue;
    seen.add(zh);
    out.push({ zh, pinyin: tidy(s.pinyin), vi: tidy(s.vi) });
  }
  return out;
}

/** Một bài mới (chưa viết tay). */
function newLesson(topic, ctx, report) {
  const vocab = lessonVocab(topic, ctx, report);
  return { id: topic.id, scenario: topic.scenario ?? "", vocab, phrases: lessonPhrases(vocab, ctx.pool, ctx.usedSentences, ctx.report), dialogue: [] };
}

/** Một nghề: gói + mục bài cho chỉ mục. */
function careerOf(topic, old, ctx, report) {
  ctx.taken = new Set();
  ctx.usedSentences = new Set();
  const lessons = [];
  const metas = [];
  for (const t of topic.lessons) {
    const kept = t.keep ? old.pack?.lessons.find((l) => l.id === t.id) : null;
    const meta = t.keep ? old.meta?.lessons.find((l) => l.id === t.id) : { id: t.id, title: t.title, titleZh: t.titleZh ?? "", summary: t.summary ?? "" };
    const lesson = kept ?? newLesson(t, ctx, report);
    if (kept) for (const v of kept.vocab) ctx.taken.add(v[0]);
    if (!meta || lesson.vocab.length === 0) { report.empty.push(`${topic.id}/${t.id}`); continue; }
    lessons.push(lesson);
    metas.push(meta);
  }
  return { pack: { v: 1, kind: "career", id: topic.id, lessons }, lessons: metas };
}

/**
 * Dựng mọi gói nghề.
 * @param {{ careers: { id: string; lessons: object[] }[] }} topics bảng chủ đề
 * @param {{ items: object[] }} index chỉ mục nghề hiện có (giữ tên, biểu tượng, màu, cấp)
 * @param {Map<string, object>} oldPacks gói nghề hiện có theo mã (cho bài keep)
 * @param {{ zh: string; pinyin: string; vi: string }[]} dsdsWords mục từ ĐSDS
 * @param {Map<string, { pinyin: string; meaning: string; type?: string }>} dict từ điển dự án
 * @param {{ zh: string; pinyin: string; vi: string }[]} sentences kho câu ví dụ
 * @param {(ch: string) => readonly string[]} readings cách đọc không dấu của một chữ
 * @param {(zh: string) => string} autoPinyin pinyin tự động cho từ chỉ có trong glossary
 */
export function buildCareers(topics, index, oldPacks, dsdsWords, dict, sentences, readings, autoPinyin = () => "") {
  const report = { missing: [], empty: [], matched: [] };
  const dsds = new Map();
  for (const e of dsdsWords) if (!dsds.has(e.zh)) dsds.set(e.zh, e);
  const ctx = { dict, dsds, dsdsList: [...dsds.values()], readings, autoPinyin, glossary: topics.glossary ?? {}, pool: cleanPool(sentences), usedDsds: new Set(), taken: new Set(), usedSentences: new Set(), report };
  const packs = [];
  const items = index.items.map((meta) => {
    const topic = topics.careers.find((c) => c.id === meta.id);
    if (!topic) return meta;
    const built = careerOf(topic, { pack: oldPacks.get(meta.id), meta }, ctx, report);
    packs.push(built.pack);
    return { ...meta, lessons: built.lessons };
  });
  return { index: { ...index, items }, packs, report };
}

/**
 * Gắn hội thoại A/B biên soạn tay (careers-dialogues.json: nghề → bài → lượt thoại) vào các gói vừa dựng — chạy trong CÙNG bước dựng nên dựng lại từ ĐSDS không làm mất hội thoại. Bài không có trong tệp giữ hội thoại sẵn có.
 * @param {{ id: string; lessons: { id: string; dialogue: object[] }[] }[]} packs gói nghề đã dựng
 * @param {Record<string, Record<string, object[]>>} dialogues hội thoại theo nghề/bài
 * @returns {number} số bài được gắn hội thoại
 */
export function attachDialogues(packs, dialogues) {
  let n = 0;
  for (const p of packs) {
    const byLesson = Object.hasOwn(dialogues, p.id) ? new Map(Object.entries(dialogues[p.id])) : new Map();
    for (const l of p.lessons) {
      const d = byLesson.get(l.id);
      if (Array.isArray(d) && d.length > 0) { l.dialogue = d; n += 1; }
    }
  }
  return n;
}

/** Chỗ trống của câu điền từ (khớp CAREER_BLANK trong career-pack.schema). */
export const DRILL_BLANK = "＿＿";

/** Một bài tập viết tay (careers-drills.json) → dạng gói: "r" nghe-đáp (line + lineVi), "f" điền từ (q có đúng một ＿＿); đáp án đúng luôn là opts[0] (giao diện xáo thứ tự). */
function drillOf(d, where, toPinyin) {
  const opts = Array.isArray(d.opts) ? d.opts.map(String) : [];
  if (opts.length < 2 || new Set(opts).size !== opts.length) throw new Error(`${where}: cần ≥ 2 phương án khác nhau`);
  if (![1, 2, 3].includes(d.lv)) throw new Error(`${where}: lv phải là 1, 2 hoặc 3`);
  if (d.k === "r") {
    if (!d.line || !d.lineVi) throw new Error(`${where}: câu nghe-đáp cần line + lineVi`);
    return { level: d.lv, kind: "reply", line: { zh: d.line, pinyin: toPinyin(d.line), meaning: d.lineVi }, options: opts, answer: 0, full: { zh: opts[0], pinyin: toPinyin(opts[0]), meaning: d.vi }, note: d.note };
  }
  if (d.k !== "f" || typeof d.q !== "string" || d.q.split(DRILL_BLANK).length !== 2) throw new Error(`${where}: câu điền từ cần đúng một ${DRILL_BLANK}`);
  const full = d.q.replace(DRILL_BLANK, opts[0]);
  return { level: d.lv, kind: "fill", q: d.q, options: opts, answer: 0, full: { zh: full, pinyin: toPinyin(full), meaning: d.vi }, note: d.note };
}

/**
 * Gắn bài tập tình huống viết tay (careers-drills.json: { mã nghề: { mã bài: [...] } }) vào bài cùng mã — cùng bước dựng nên không mất khi dựng lại; xếp dễ → khó. Mã nghề / mã bài không có → lỗi (bắt gõ sai).
 * @param {readonly { id: string; lessons: { id: string; drills?: unknown[] }[] }[]} packs
 * @param {Readonly<Record<string, Readonly<Record<string, readonly unknown[]>>>>} drills
 * @param {(zh: string) => string} toPinyin pinyin theo từ của một câu
 * @returns {number} số câu đã gắn
 */
export function attachDrills(packs, drills, toPinyin) {
  const byId = new Map(packs.map((p) => [p.id, p]));
  let n = 0;
  for (const [careerId, lessons] of Object.entries(drills)) {
    const pack = byId.get(careerId);
    if (!pack) throw new Error(`careers-drills: không có nghề ${careerId}`);
    for (const [lessonId, list] of Object.entries(lessons)) {
      const lesson = pack.lessons.find((l) => l.id === lessonId);
      if (!lesson) throw new Error(`careers-drills: nghề ${careerId} không có bài ${lessonId}`);
      lesson.drills = list.map((d, i) => drillOf(d, `${careerId}/${lessonId}#${String(i + 1)}`, toPinyin)).sort((a, b) => a.level - b.level);
      n += lesson.drills.length;
    }
  }
  return n;
}
