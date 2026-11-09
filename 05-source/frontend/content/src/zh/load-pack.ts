/**
 * @file 05-source/frontend/content/src/zh/load-pack.ts
 * @purpose Nạp gói tiếng Trung cùng nguồn (/packs/zh/…): giới hạn kích thước → JSON → parseWith (chặn khoá độc, quá sâu) → Zod; bộ nhớ đệm có trần (LRU nhỏ) để mở lại tab không tải lại; từ điển tra từ (lớn) phân tích trong Worker khi có (zh-games-plus); lỗi dự kiến trả Result
 * @exports ZhLoadError, ZhFetch, ZhPacks, createZhPacks, ZH_PACK_BASE
 * @reuses schemas (zh-pack schemas, Result), zh/{fetch-pack,lexicon-client,zh-model}
 * @standards SEC-24 (gói là DATA), CC-05 (Result), ALG (LRU có trần), rule 5 (chỉ cùng nguồn, không gọi mạng ngoài)
 * @change openspec/changes/zh-content
 */
import {
  CAREER_SLUG, careerIndexSchema, careerPackSchema, err, ok, zhGrammarPackSchema, zhLexiconSchema, zhManifestSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabIndexSchema,
  type CareerIndex, type CareerPack, type Result, type ZhDeck, type ZhLevel, type ZhManifest,
} from "@classplay/schemas";
import type { z } from "zod";
import { fetchPack, type ZhFetch, type ZhLoadError } from "./fetch-pack";
import { buildLexicon, lexiconInWorker } from "./lexicon-client";
export { ZH_PACK_BASE, type ZhFetch, type ZhLoadError } from "./fetch-pack";
import { grammarFrom, sentencesFrom, vocabFromIndex, type ZhGrammar, type ZhReading, type ZhSentence, type ZhVocab, type ZhVocabDetail, type ZhWord } from "./zh-model";

const CACHE_FILES = 16;

/** Bộ nạp gói. */
export interface ZhPacks {
  manifest(): Promise<Result<ZhManifest, ZhLoadError>>;
  vocab(deck: ZhDeck, level: ZhLevel): Promise<Result<ZhVocab[], ZhLoadError>>;
  detail(v: ZhVocab): Promise<Result<ZhVocabDetail, ZhLoadError>>;
  sentences(level: ZhLevel): Promise<Result<ZhSentence[], ZhLoadError>>;
  grammar(level: ZhLevel): Promise<Result<ZhGrammar[], ZhLoadError>>;
  readings(): Promise<Result<ZhReading[], ZhLoadError>>;
  /** Danh sách nghề (Học theo nghề nghiệp). */
  careers(): Promise<Result<CareerIndex, ZhLoadError>>;
  /** Gói một nghề (mã đã kiểm slug — không ghép đường dẫn lạ). */
  career(id: string): Promise<Result<CareerPack, ZhLoadError>>;
  /** Từ điển tra từ (chữ Hán → mục). */
  lexicon(): Promise<Result<ReadonlyMap<string, ZhWord>, ZhLoadError>>;
}

/** Bộ nhớ đệm LRU theo tên tệp cho MỘT loại gói (giữ Promise để hai lần gọi cùng lúc chỉ tải một lần). */
class PackCache<T> {
  private readonly map = new Map<string, Promise<Result<T, ZhLoadError>>>();
  /** Tạo cho một schema. */
  constructor(private readonly fetcher: ZhFetch, private readonly schema: z.ZodType<T>) {}
  /** Lấy hoặc tải; lỗi thì không giữ lại (lần sau thử lại). */
  get(file: string): Promise<Result<T, ZhLoadError>> {
    const hit = this.map.get(file);
    if (hit) { this.map.delete(file); this.map.set(file, hit); return hit; }
    const p = fetchPack(this.fetcher, file, this.schema);
    this.map.set(file, p);
    void p.then((r) => { if (!r.ok) this.map.delete(file); });
    for (const k of this.map.keys()) { if (this.map.size <= CACHE_FILES) break; this.map.delete(k); }
    return p;
  }
}

const map = <A, B>(r: Result<A, ZhLoadError>, f: (a: A) => B): Result<B, ZhLoadError> => (r.ok ? ok(f(r.value)) : r);

/** Tạo bộ nạp (fetcher mặc định = fetch cùng nguồn). */
export function createZhPacks(custom?: ZhFetch): ZhPacks {
  const fetcher: ZhFetch = custom ?? ((url) => fetch(url));
  const c = {
    manifest: new PackCache(fetcher, zhManifestSchema), index: new PackCache(fetcher, zhVocabIndexSchema), detail: new PackCache(fetcher, zhVocabDetailSchema),
    sentences: new PackCache(fetcher, zhSentencePackSchema), grammar: new PackCache(fetcher, zhGrammarPackSchema), readings: new PackCache(fetcher, zhReadingPackSchema),
    lexicon: new PackCache(fetcher, zhLexiconSchema),
    careers: new PackCache(fetcher, careerIndexSchema), career: new PackCache(fetcher, careerPackSchema),
  };
  let lexMap: Promise<Result<ReadonlyMap<string, ZhWord>, ZhLoadError>> | null = null;
  return {
    manifest: () => c.manifest.get("manifest.json"),
    vocab: async (deck, level) => map(await c.index.get(`vocab-${deck}-${level}.json`), vocabFromIndex),
    detail: async (v) => map(await c.detail.get(`vocab-${v.deck}-${v.level}-d${String(v.part)}.json`), (p) => {
      const row = p.rows.find((r) => r[0] === v.id);
      return { example: row?.[1] ?? "", usage: row?.[2] ?? "" };
    }),
    sentences: async (level) => map(await c.sentences.get(`sentences-${level}.json`), sentencesFrom),
    grammar: async (level) => map(await c.grammar.get(`grammar-${level}.json`), grammarFrom),
    readings: async () => map(await c.readings.get("readings.json"), (p) => p.items),
    careers: () => c.careers.get("careers/index.json"),
    career: (id) => (CAREER_SLUG.test(id) ? c.career.get(`careers/${id}.json`) : Promise.resolve(err("invalid"))),
    lexicon: () => { // dựng Map MỘT lần; fetch mặc định → phân tích trong Worker (không giật giao diện), không có Worker → luồng chính
      lexMap ??= (custom ? c.lexicon.get("lexicon.json") : lexiconInWorker(() => c.lexicon.get("lexicon.json")))
        .then(async (r): Promise<Result<ReadonlyMap<string, ZhWord>, ZhLoadError>> => (r.ok ? ok(await buildLexicon(r.value.rows)) : r))
        .catch((): Result<ReadonlyMap<string, ZhWord>, ZhLoadError> => err("invalid"))
        .then((r) => { if (!r.ok) lexMap = null; return r; });
      return lexMap;
    },
  };
}
