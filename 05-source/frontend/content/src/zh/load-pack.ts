/**
 * @file 05-source/frontend/content/src/zh/load-pack.ts
 * @purpose Nạp gói tiếng Trung cùng nguồn (/packs/zh/…): giới hạn kích thước → JSON → parseWith (chặn khoá độc, quá sâu) → Zod; bộ nhớ đệm có trần (LRU nhỏ) để mở lại tab không tải lại; từ điển tra từ (lớn) phân tích trong Worker khi có (zh-games-plus); ví dụ tách sẵn theo khúc → Map theo id dựng MỘT lần mỗi tệp, tra O(1) (add-practice-examples); gói luyện tập theo cấp đã sắp dễ → khó (add-practice-progression); lỗi dự kiến trả Result
 * @exports ZhLoadError, ZhFetch, ZhPacks, PracticeKind, createZhPacks, ZH_PACK_BASE
 * @reuses schemas (zh-pack schemas, Result), zh/{fetch-pack,lexicon-client,zh-model}
 * @standards SEC-24 (gói là DATA), CC-05 (Result), ALG (LRU có trần), rule 5 (chỉ cùng nguồn, không gọi mạng ngoài)
 * @change openspec/changes/zh-content
 */
import {
  CAREER_SLUG, careerIndexSchema, careerPackSchema, err, ok, zhGrammarPackSchema, zhLexiconSchema, zhManifestSchema, zhPracticePackSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabExamplesSchema, zhVocabIndexSchema,
  type CareerIndex, type CareerPack, type Result, type ZhDeck, type ZhLevel, type ZhManifest, type ZhPracticePack, type ZhVocabExamplesPack,
} from "@classplay/schemas";
import type { z } from "zod";
import { fetchPack, type ZhFetch, type ZhLoadError } from "./fetch-pack";
import { buildLexicon, lexiconInWorker } from "./lexicon-client";
export { ZH_PACK_BASE, type ZhFetch, type ZhLoadError } from "./fetch-pack";
import { examplesByWord, grammarFrom, sentencesFrom, vocabFromIndex, type ZhGrammar, type ZhPracticeExample, type ZhReading, type ZhSentence, type ZhVocab, type ZhVocabDetail, type ZhWord } from "./zh-model";

const CACHE_FILES = 16;
/** Gói ví dụ lớn (~350 KB) — ôn tập/luyện tập chỉ cần khúc hiện tại + kế tiếp. */
const EXAMPLE_FILES = 4;

/** Nguồn câu luyện tập. */
export type PracticeKind = "sentences" | "examples";

/** Bộ nạp gói. */
export interface ZhPacks {
  manifest(): Promise<Result<ZhManifest, ZhLoadError>>;
  vocab(deck: ZhDeck, level: ZhLevel): Promise<Result<ZhVocab[], ZhLoadError>>;
  detail(v: ZhVocab): Promise<Result<ZhVocabDetail, ZhLoadError>>;
  /** Câu ví dụ đã tách sẵn của một từ (rỗng = từ không có ví dụ). */
  examples(v: ZhVocab): Promise<Result<readonly ZhPracticeExample[], ZhLoadError>>;
  /** Mọi ví dụ của một khúc 500 từ, theo id từ (dùng cho phiên luyện tập). */
  examplesPart(deck: ZhDeck, level: ZhLevel, part: number): Promise<Result<ReadonlyMap<number, readonly ZhPracticeExample[]>, ZhLoadError>>;
  sentences(level: ZhLevel): Promise<Result<ZhSentence[], ZhLoadError>>;
  /** Một khúc gói luyện tập đã sắp dễ → khó (add-practice-progression). */
  practice(source: PracticeKind, level: ZhLevel, part: number): Promise<Result<ZhPracticePack, ZhLoadError>>;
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
  constructor(private readonly fetcher: ZhFetch, private readonly schema: z.ZodType<T>, private readonly cap = CACHE_FILES) {}
  /** Lấy hoặc tải; lỗi thì không giữ lại (lần sau thử lại). */
  get(file: string): Promise<Result<T, ZhLoadError>> {
    const hit = this.map.get(file);
    if (hit) { this.map.delete(file); this.map.set(file, hit); return hit; }
    const p = fetchPack(this.fetcher, file, this.schema);
    this.map.set(file, p);
    void p.then((r) => { if (!r.ok) this.map.delete(file); });
    for (const k of this.map.keys()) { if (this.map.size <= this.cap) break; this.map.delete(k); }
    return p;
  }
}

type ExampleMap = ReadonlyMap<number, readonly ZhPracticeExample[]>;
const NONE: readonly ZhPracticeExample[] = [];
/** Map theo id gắn với chính đối tượng gói đã kiểm (gói bị LRU bỏ → Map cũng được thu hồi). */
const exampleMaps = new WeakMap<ZhVocabExamplesPack, ExampleMap>();
const mapOf = (p: ZhVocabExamplesPack): ExampleMap => {
  const hit = exampleMaps.get(p);
  if (hit) return hit;
  const built = examplesByWord(p);
  exampleMaps.set(p, built);
  return built;
};

const map = <A, B>(r: Result<A, ZhLoadError>, f: (a: A) => B): Result<B, ZhLoadError> => (r.ok ? ok(f(r.value)) : r);

/** Tạo bộ nạp (fetcher mặc định = fetch cùng nguồn). */
export function createZhPacks(custom?: ZhFetch): ZhPacks {
  const fetcher: ZhFetch = custom ?? ((url) => fetch(url));
  const c = {
    manifest: new PackCache(fetcher, zhManifestSchema), index: new PackCache(fetcher, zhVocabIndexSchema), detail: new PackCache(fetcher, zhVocabDetailSchema),
    sentences: new PackCache(fetcher, zhSentencePackSchema), grammar: new PackCache(fetcher, zhGrammarPackSchema), readings: new PackCache(fetcher, zhReadingPackSchema),
    lexicon: new PackCache(fetcher, zhLexiconSchema), examples: new PackCache(fetcher, zhVocabExamplesSchema, EXAMPLE_FILES), practice: new PackCache(fetcher, zhPracticePackSchema, EXAMPLE_FILES),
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
    examplesPart: async (deck, level, part) => (!Number.isInteger(part) || part < 0 ? err("invalid") : map(await c.examples.get(`vocab-${deck}-${level}-e${String(part)}.json`), mapOf)),
    examples: async (v) => map(await c.examples.get(`vocab-${v.deck}-${v.level}-e${String(v.part)}.json`), (p) => mapOf(p).get(v.id) ?? NONE),
    sentences: async (level) => map(await c.sentences.get(`sentences-${level}.json`), sentencesFrom),
    practice: (source, level, part) => (!Number.isInteger(part) || part < 0 ? Promise.resolve(err("invalid")) : c.practice.get(`practice-${source}-${level}-${String(part)}.json`)),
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
