/**
 * @file 05-source/frontend/app-classroom/src/routes/review/review-cards.ts
 * @purpose Thẻ ôn tập chung cho mọi nguồn học: bộ từ (từ vựng, ly hợp, lượng từ, thương mại), mẫu câu giao tiếp, ngữ pháp — chuyển dữ liệu gói thành thẻ (mặt trước / pinyin / nghĩa / ghi chú / ví dụ) cùng loại tiến độ SRS tương ứng
 * @exports ReviewCard, REVIEW_SOURCES, kindOf, loadCards
 * @reuses @classplay/content/zh (ZhVocab, ZhSentence, ZhGrammar, parseExamples), learn/learn-tabs, shared/zh-store
 * @standards CC-05 (Result), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { parseExamples, type ZhExample, type ZhGrammar, type ZhLoadError, type ZhSentence, type ZhVocab } from "@classplay/content/zh";
import { ok, type LearnKind, type Result, type ZhLevel } from "@classplay/schemas";
import { isCardCorner, LEARN_TABS, type LearnTab } from "../learn/learn-tabs";
import { zhPacks } from "../shared/zh-store";

/** Một thẻ ôn. `vocab` có → mặt sau nạp ví dụ từ khúc chi tiết. */
export interface ReviewCard {
  readonly kind: LearnKind; readonly id: number; readonly front: string; readonly frontZh: boolean;
  readonly pinyin: string; readonly meaning: string; readonly note: string; readonly example: ZhExample | null; readonly vocab: ZhVocab | null;
}

/** Nguồn ôn được: các góc có thẻ (không gồm Mở đầu / Luyện nói / Bài đọc — Mở đầu từng đứng đầu và làm Ôn tập mặc định nạp nhầm ngữ pháp). */
export const REVIEW_SOURCES: readonly LearnTab[] = LEARN_TABS.filter(isCardCorner);

/** Loại tiến độ của một nguồn. */
export function kindOf(tab: LearnTab): LearnKind {
  if (tab.view === "deck") return "vocab";
  return tab.view === "sentences" ? "sentence" : "grammar";
}

const firstLine = (s: string): string => s.split(/\r?\n/).map((l) => l.replace(/^\s*[•·-]\s*/u, "").trim()).find(Boolean) ?? "";

const fromVocab = (v: ZhVocab): ReviewCard => ({ kind: "vocab", id: v.id, front: v.zh, frontZh: true, pinyin: v.pinyin, meaning: v.meaning, note: v.hanViet, example: null, vocab: v });
const fromSentence = (s: ZhSentence): ReviewCard => ({ kind: "sentence", id: s.id, front: s.zh, frontZh: true, pinyin: s.pinyin, meaning: s.meaning, note: s.topic, example: null, vocab: null });
const fromGrammar = (g: ZhGrammar): ReviewCard => ({ kind: "grammar", id: g.id, front: g.title, frontZh: false, pinyin: "", meaning: firstLine(g.explanation), note: "", example: parseExamples(g.examples)[0] ?? null, vocab: null });

/** Mọi thẻ của một nguồn + cấp. */
export async function loadCards(tab: LearnTab, level: ZhLevel): Promise<Result<ReviewCard[], ZhLoadError>> {
  const packs = zhPacks();
  if (tab.view === "deck") { const r = await packs.vocab(tab.deck, level); return r.ok ? ok(r.value.map(fromVocab)) : r; }
  if (tab.view === "sentences") { const r = await packs.sentences(level); return r.ok ? ok(r.value.map(fromSentence)) : r; }
  const r = await packs.grammar(level);
  return r.ok ? ok(r.value.map(fromGrammar)) : r;
}
