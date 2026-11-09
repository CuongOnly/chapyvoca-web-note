/**
 * @file 05-source/backend/server/src/core/assistant/knowledge-cache.ts
 * @purpose Kho tri thức của trợ lý: dựng một lần cho mỗi thư mục gói (giữ Promise — các yêu cầu đồng thời dùng chung), lỗi → xoá để lần sau dựng lại; bài hướng dẫn đã xuất bản đệm 60 s
 * @exports knowledgeFor, cachedHelp, invalidateHelp
 * @reuses core/assistant/knowledge
 * @standards ALG (đệm), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { loadKnowledge, type Knowledge, type KnowledgeDoc } from "./knowledge";

const built = new Map<string, Promise<Knowledge>>();
const HELP_TTL_MS = 60_000;
let help: { readonly at: number; readonly value: Promise<readonly KnowledgeDoc[]> } | null = null;

/** Kho của một thư mục gói. */
export function knowledgeFor(dir: string): Promise<Knowledge> {
  let p = built.get(dir);
  if (!p) {
    p = loadKnowledge(dir);
    built.set(dir, p);
    p.catch(() => { built.delete(dir); });
  }
  return p;
}

/** Bài hướng dẫn đã xuất bản (đệm 60 s). */
export function cachedHelp(now: number, load: () => Promise<readonly KnowledgeDoc[]>): Promise<readonly KnowledgeDoc[]> {
  if (help && now - help.at < HELP_TTL_MS) return help.value;
  const value = load();
  help = { at: now, value };
  value.catch(() => { help = null; });
  return value;
}

/** Xoá đệm bài hướng dẫn (sau khi quản trị ghi). */
export function invalidateHelp(): void {
  help = null;
}
