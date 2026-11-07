/**
 * @file 05-source/frontend/content/src/zh/load-pack.ts
 * @purpose Nạp gói tiếng Trung cùng nguồn (/packs/zh/…): giới hạn kích thước → JSON → parseWith (chặn khoá độc, quá sâu) → Zod; bộ nhớ đệm có trần (LRU nhỏ) để mở lại tab không tải lại; lỗi dự kiến trả Result
 * @exports ZhLoadError, ZhFetch, ZhPacks, createZhPacks, ZH_PACK_BASE
 * @reuses schemas (parseWith, zh-pack schemas, Result), zh/zh-model
 * @standards SEC-24 (gói là DATA), CC-05 (Result), ALG (LRU có trần), rule 5 (chỉ cùng nguồn, không gọi mạng ngoài)
 * @change openspec/changes/zh-content
 */
import {
  err, ok, parseWith, zhGrammarPackSchema, zhLexiconSchema, zhManifestSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabIndexSchema,
  type Result, type ZhDeck, type ZhLevel, type ZhManifest,
} from "@classplay/schemas";
import type { z } from "zod";
import { grammarFrom, sentencesFrom, vocabFromIndex, type ZhGrammar, type ZhReading, type ZhSentence, type ZhVocab, type ZhVocabDetail, type ZhWord } from "./zh-model";

/** Lỗi nạp gói. */
export type ZhLoadError = "network" | "too_large" | "invalid";
/** Hàm tải (mặc định fetch cùng nguồn; test truyền giả). */
export type ZhFetch = (url: string) => Promise<{ readonly ok: boolean; readonly text: () => Promise<string>; readonly headers?: { get(name: string): string | null } }>;

/** Thư mục gói trên web. */
export const ZH_PACK_BASE = "/packs/zh/";
const MAX_CHARS = 4_000_000;
/** Byte tối đa theo Content-Length (UTF-8: ≤ 4 byte/ký tự) — chặn trước khi đọc thân. */
const MAX_BYTES = MAX_CHARS * 4;
const CACHE_FILES = 16;

/** Bộ nạp gói. */
export interface ZhPacks {
  manifest(): Promise<Result<ZhManifest, ZhLoadError>>;
  vocab(deck: ZhDeck, level: ZhLevel): Promise<Result<ZhVocab[], ZhLoadError>>;
  detail(v: ZhVocab): Promise<Result<ZhVocabDetail, ZhLoadError>>;
  sentences(level: ZhLevel): Promise<Result<ZhSentence[], ZhLoadError>>;
  grammar(level: ZhLevel): Promise<Result<ZhGrammar[], ZhLoadError>>;
  readings(): Promise<Result<ZhReading[], ZhLoadError>>;
  /** Từ điển tra từ (chữ Hán → mục). */
  lexicon(): Promise<Result<ReadonlyMap<string, ZhWord>, ZhLoadError>>;
}

/** Tải + kiểm một tệp theo schema. */
async function fetchPack<T>(fetcher: ZhFetch, file: string, schema: z.ZodType<T>): Promise<Result<T, ZhLoadError>> {
  let text: string;
  try {
    const res = await fetcher(ZH_PACK_BASE + file);
    if (!res.ok) return err("network");
    if (Number(res.headers?.get("content-length") ?? 0) > MAX_BYTES) return err("too_large");
    text = await res.text();
  } catch {
    return err("network");
  }
  if (text.length > MAX_CHARS) return err("too_large");
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return err("invalid"); }
  const parsed = parseWith(schema, raw);
  return parsed.ok ? ok(parsed.value) : err("invalid");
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
export function createZhPacks(fetcher: ZhFetch = (url) => fetch(url)): ZhPacks {
  const c = {
    manifest: new PackCache(fetcher, zhManifestSchema), index: new PackCache(fetcher, zhVocabIndexSchema), detail: new PackCache(fetcher, zhVocabDetailSchema),
    sentences: new PackCache(fetcher, zhSentencePackSchema), grammar: new PackCache(fetcher, zhGrammarPackSchema), readings: new PackCache(fetcher, zhReadingPackSchema),
    lexicon: new PackCache(fetcher, zhLexiconSchema),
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
    lexicon: () => { lexMap ??= c.lexicon.get("lexicon.json").then((r) => { if (!r.ok) lexMap = null; return r; }).then((r) => map(r, (p) => new Map(p.rows.map(([zh, pinyin, meaning, wordType, hanViet]) => [zh, { zh, pinyin, meaning, wordType, hanViet }])))); return lexMap; }, // dựng Map MỘT lần
  };
}
