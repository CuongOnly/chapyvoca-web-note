/**
 * @file 05-source/backend/server/src/core/assistant/knowledge.ts
 * @purpose Kho tri thức của trợ lý Chapy dựng MỘT lần từ chính các gói tiếng Trung tĩnh của web (ngữ pháp, mẫu câu, từ điển tra từ, bài theo nghề): đọc + kiểm Zod, tạo tài liệu {loại, nhãn, đường dẫn nội bộ, đoạn chữ, khoá tìm (bỏ dấu)}; từ điển giữ dạng Map để tra chữ Hán trực tiếp
 * @exports KnowledgeDoc, Knowledge, loadKnowledge, foldVi
 * @reuses schemas (parseWith, zh-pack + career-pack schemas)
 * @standards SEC-24 (gói là DATA, Zod), ALG (dựng một lần, tra Map), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { careerIndexSchema, careerPackSchema, parseWith, zhGrammarPackSchema, zhLexiconSchema, zhSentencePackSchema } from "@classplay/schemas";
import type { z } from "zod";

/** Một tài liệu có thể trích cho trợ lý. */
export interface KnowledgeDoc {
  readonly kind: "grammar" | "word" | "sentence" | "career" | "help";
  readonly label: string; readonly href: string; readonly text: string; readonly key: string;
}
/** Kho đã dựng. */
export interface Knowledge { readonly docs: readonly KnowledgeDoc[]; readonly words: ReadonlyMap<string, KnowledgeDoc> }

const MAX_TEXT = 700;
const MAX_LABEL = 120;

/** Chữ thường, bỏ dấu tiếng Việt (đ → d) — khoá tìm kiếm. */
export function foldVi(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
}

const doc = (kind: KnowledgeDoc["kind"], label: string, href: string, text: string): KnowledgeDoc => ({ kind, label: label.slice(0, MAX_LABEL), href, text: text.slice(0, MAX_TEXT), key: foldVi(`${label} ${text}`) });

/** Đọc + kiểm một tệp (sai/thiếu → null, không làm hỏng cả kho). */
async function readPack<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- đường dẫn = thư mục gói do cấu hình máy chủ + tên tệp cố định/đã liệt kê, không từ người dùng
    const r = parseWith(schema, JSON.parse(await readFile(path, "utf8")));
    return r.ok ? r.value : null;
  } catch {
    return null;
  }
}

/** Ngữ pháp theo cấp. */
async function grammarDocs(dir: string, files: readonly string[]): Promise<KnowledgeDoc[]> {
  const packs = await Promise.all(files.filter((x) => x.startsWith("grammar-")).map((f) => readPack(join(dir, f), zhGrammarPackSchema)));
  return packs.flatMap((p) => (p ? p.rows.map(([, title, expl, ex]) => doc("grammar", `${title} (HSK ${p.level})`, "/hoc/ngu-phap", `${expl}\n${ex}`)) : []));
}

/** Mẫu câu theo cấp. */
async function sentenceDocs(dir: string, files: readonly string[]): Promise<KnowledgeDoc[]> {
  const packs = await Promise.all(files.filter((x) => x.startsWith("sentences-")).map((f) => readPack(join(dir, f), zhSentencePackSchema)));
  return packs.flatMap((p) => (p ? p.rows.map(([, zh, py, mean, topic]) => doc("sentence", zh, "/hoc/mau-cau", `${zh} (${py}) — ${mean} · ${topic} · HSK ${p.level}`)) : []));
}

/** Bài theo nghề. */
async function careerDocs(dir: string): Promise<KnowledgeDoc[]> {
  const index = await readPack(join(dir, "careers", "index.json"), careerIndexSchema);
  const out: KnowledgeDoc[] = [];
  for (const c of index?.items ?? []) {
    const pack = c.lessons.length ? await readPack(join(dir, "careers", `${c.id}.json`), careerPackSchema) : null;
    for (const l of pack?.lessons ?? []) {
      const title = c.lessons.find((x) => x.id === l.id)?.title ?? l.id;
      const words = l.vocab.map(([zh, py, m]) => `${zh} ${py} ${m}`).join("; ");
      out.push(doc("career", `${c.title} · ${title}`, `/nghe-nghiep/${c.id}/${l.id}`, `${l.scenario}\nTừ: ${words}`));
    }
  }
  return out;
}

/** Dựng kho từ thư mục gói (…/packs/zh). */
export async function loadKnowledge(dir: string): Promise<Knowledge> {
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- thư mục gói do cấu hình máy chủ, không từ người dùng
  const files = await readdir(dir).catch(() => []);
  const lex = await readPack(join(dir, "lexicon.json"), zhLexiconSchema);
  const words = new Map((lex?.rows ?? []).map(([zh, py, mean, type, hv]) => [zh, doc("word", `${zh} (${py})`, "/hoc/tu-vung", `${zh} — ${py} — ${mean}${type ? ` · ${type}` : ""}${hv ? ` · Hán Việt: ${hv}` : ""}`)]));
  return { docs: [...(await grammarDocs(dir, files)), ...(await sentenceDocs(dir, files)), ...(await careerDocs(dir))], words };
}
