/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/practice-record.ts
 * @purpose Luyện dịch ghi vào tiến độ học: nguồn "mẫu câu" → mẫu câu đó (đúng / cần ôn); nguồn "câu ví dụ" dịch ĐÚNG → các từ vựng HSK cùng cấp có trong câu được tính đã học (từ dài trước, chữ đã khớp không đếm lại — không cộng nhầm chữ đơn nằm trong từ ghép); dịch sai câu ví dụ không ghi gì cho từ (một chỗ sai chưa chắc là do từ đó)
 * @exports wordsInSentence, recordPractice
 * @reuses app/answers (recordAnswer, recordAnswers), shared/zh-store (zhPacks), schemas (ZhLevel)
 * @standards ALG (khớp chuỗi tham lam theo độ dài, thuần + test), rule 6 (sai không trừ)
 * @change openspec/changes/add-learned-progress
 */
import type { ZhLevel } from "@classplay/schemas";
import { recordAnswer, recordAnswers } from "../../app/answers";
import { zhPacks } from "../shared/zh-store";

const HSK_DECK = "tu_vung_mau";

/** Id các từ (trong `vocab`) có mặt trong câu: thử từ dài trước, mỗi chữ của câu chỉ thuộc một từ. */
export function wordsInSentence(sentence: string, vocab: readonly { readonly id: number; readonly zh: string }[]): number[] {
  const chars = Array.from(sentence);
  const used = new Set<number>(); // vị trí chữ đã thuộc một từ
  const found: number[] = [];
  for (const w of [...vocab].filter((v) => v.zh.length > 0).sort((a, b) => b.zh.length - a.zh.length)) {
    const len = Array.from(w.zh).length;
    for (let i = 0; i + len <= chars.length; i += 1) {
      if (chars.slice(i, i + len).join("") !== w.zh) continue;
      const span = Array.from({ length: len }, (_, k) => i + k);
      if (span.some((k) => used.has(k))) continue;
      for (const k of span) used.add(k);
      found.push(w.id);
      break;
    }
  }
  return found;
}

/** Ghi kết quả một câu luyện dịch. */
export async function recordPractice(source: "sentences" | "examples", level: ZhLevel, item: { readonly id: number; readonly zh: string }, ok: boolean): Promise<void> {
  if (source === "sentences") { await recordAnswer("sentence", item.id, ok); return; }
  if (!ok) return;
  const vocab = await zhPacks().vocab(HSK_DECK, level);
  if (vocab.ok) await recordAnswers("vocab", wordsInSentence(item.zh, vocab.value), true);
}
