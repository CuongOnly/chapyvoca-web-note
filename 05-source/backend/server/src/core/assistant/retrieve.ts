/**
 * @file 05-source/backend/server/src/core/assistant/retrieve.ts
 * @purpose Tìm tư liệu cho một câu hỏi (thuần): từ khoá tiếng Việt bỏ dấu (bỏ từ rỗng) + chuỗi chữ Hán (tra từ điển các đoạn 1–4 chữ, ưu tiên dài) → chấm điểm tài liệu theo số khoá trùng (chữ Hán nặng gấp đôi, ngữ pháp/bài hướng dẫn được ưu tiên) → tối đa 6 tư liệu, không trùng
 * @exports retrieve, keywordsOf, MAX_SOURCES
 * @reuses core/assistant/knowledge (KnowledgeDoc, Knowledge, foldVi)
 * @standards ALG (xếp hạng từ khoá như OfficeSync rank_articles), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { foldVi, type Knowledge, type KnowledgeDoc } from "./knowledge";

/** Số tư liệu tối đa gửi kèm câu hỏi. */
export const MAX_SOURCES = 6;
const MAX_WORD = 4;
const MAX_WORD_HITS = 3;
const MIN_TERM = 2;
const HAN_WEIGHT = 2;
const HAN = /[㐀-䶿一-鿿]+/gu;
const STOP = new Set(["la", "gi", "cua", "va", "co", "khong", "cho", "toi", "minh", "ban", "nhu", "the", "nao", "sao", "voi", "mot", "nhung", "cac", "duoc", "trong", "hay", "thi", "ma", "nay", "do", "khi", "de", "di", "lam", "hoi", "chu", "tieng", "trung"]);
const WEIGHT: Readonly<Record<KnowledgeDoc["kind"], number>> = { help: 3, grammar: 2, career: 1.5, word: 1, sentence: 1 };

/** Từ khoá tiếng Việt (bỏ dấu, ≥ 2 ký tự, không phải từ rỗng) + các chuỗi chữ Hán. */
export function keywordsOf(q: string): { readonly vi: readonly string[]; readonly han: readonly string[] } {
  const han = q.match(HAN) ?? [];
  const vi = foldVi(q.replace(HAN, " ")).split(/[^a-z0-9]+/u).filter((w) => w.length >= MIN_TERM && !STOP.has(w));
  return { vi: [...new Set(vi)], han };
}

/** Mọi đoạn 1–4 chữ của một chuỗi chữ Hán (đoạn dài trước). */
function piecesOf(run: string): string[] {
  const out: string[] = [];
  for (let len = Math.min(MAX_WORD, run.length); len >= 1; len -= 1) {
    for (let i = 0; i + len <= run.length; i += 1) out.push(run.slice(i, i + len));
  }
  return out;
}

/** Từ trong từ điển xuất hiện trong các chuỗi chữ Hán (đoạn dài trước). */
function wordHits(han: readonly string[], k: Knowledge): KnowledgeDoc[] {
  const out = new Map<string, KnowledgeDoc>();
  for (const piece of han.flatMap(piecesOf)) {
    const d = k.words.get(piece);
    if (d) out.set(d.label, d);
  }
  return [...out.values()].slice(0, MAX_WORD_HITS);
}

/** Điểm của một tài liệu. */
function scoreOf(d: KnowledgeDoc, vi: readonly string[], han: readonly string[]): number {
  let s = 0;
  for (const w of vi) if (d.key.includes(w)) s += 1;
  for (const h of han) if (d.text.includes(h)) s += HAN_WEIGHT;
  return s * WEIGHT[d.kind];
}

/** Tư liệu cho câu hỏi (kho tĩnh + bài hướng dẫn hiện có). */
export function retrieve(question: string, k: Knowledge, help: readonly KnowledgeDoc[]): KnowledgeDoc[] {
  const { vi, han } = keywordsOf(question);
  if (vi.length === 0 && han.length === 0) return [];
  const ranked = [...help, ...k.docs].map((d) => ({ d, s: scoreOf(d, vi, han) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
  const picked = [...wordHits(han, k), ...ranked.map((x) => x.d)];
  const seen = new Set<string>();
  return picked.filter((d) => !seen.has(d.kind + d.label) && seen.add(d.kind + d.label)).slice(0, MAX_SOURCES);
}
