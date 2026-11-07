/**
 * @file 05-source/frontend/content/src/zh/lexicon.worker.ts
 * @purpose Điểm vào Web Worker: tải + phân tích + kiểm từ điển tra từ (lexicon.json, vài MB) ngoài luồng giao diện rồi gửi Result về; chỉ giao thức tin nhắn
 * @exports -
 * @reuses zh/fetch-pack, schemas (zhLexiconSchema)
 * @standards PERFORMANCE §5 (việc nặng ngoài luồng chính), SEC-24 (gói là DATA, vẫn kiểm Zod), rule 5 (cùng nguồn)
 * @change openspec/changes/zh-games-plus
 */
import { zhLexiconSchema } from "@classplay/schemas";
import { fetchPack } from "./fetch-pack";

self.addEventListener("message", () => {
  void fetchPack((url) => fetch(url), "lexicon.json", zhLexiconSchema).then((r) => { self.postMessage(r); }, () => { self.postMessage({ ok: false, error: "network" }); });
});
