/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/glossed.tsx
 * @purpose Câu tiếng Trung tra được từng từ: tách từ theo từ điển dự án + từ quản trị thêm (MỘT bản gộp dùng chung, nạp lúc rảnh); rê chuột / chạm / Tab vào một từ → bong bóng hiện chữ Hán, pinyin, nghĩa, loại từ, Hán Việt và nút nghe; chỉ từ đang mở/đóng vẽ lại; từ chưa có trong từ điển vẫn hiện pinyin (pinyin-pro nạp lười)
 * @exports Glossed, useLexicon
 * @reuses @classplay/content/zh (segmentZh, ZhWord), shared/{zh-store,speak}, app/zh-words, shell-context
 * @standards WCAG (nút có thể Tab, Esc đóng, aria-expanded), rule 7 (lang="zh"), PERF §3/§4 (một Map dùng chung, memo theo câu, hover không vẽ lại cả đoạn), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { segmentZh, type ZhWord } from "@classplay/content/zh";
import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { adminWords } from "../../app/zh-words";
import { canSpeak, speakZh } from "./speak";
import { zhPacks } from "./zh-store";

let lexP: Promise<ReadonlyMap<string, ZhWord>> | null = null;
const IDLE_TIMEOUT_MS = 2000;

/** Từ điển gộp (gói dự án + từ quản trị ghi đè), dựng MỘT lần cho cả app. */
function loadLexicon(): Promise<ReadonlyMap<string, ZhWord>> {
  lexP ??= Promise.all([zhPacks().lexicon(), adminWords()]).then(([base, extra]) => {
    const merged = new Map(base.ok ? base.value : []);
    for (const [k, v] of extra) merged.set(k, v);
    if (!base.ok) lexP = null; // lỗi (offline lần đầu) → lần sau thử lại
    return merged;
  });
  return lexP;
}

/** Từ điển gộp; nạp lúc trình duyệt rảnh (không chặn lần vẽ đầu). */
export function useLexicon(): ReadonlyMap<string, ZhWord> | null {
  const [lex, setLex] = useState<ReadonlyMap<string, ZhWord> | null>(null);
  useEffect(() => {
    let live = true;
    const go = (): void => { void loadLexicon().then((m) => { if (live) setLex(m); }, () => undefined); };
    const idle: unknown = Reflect.get(globalThis, "requestIdleCallback");
    const cancelIdle: unknown = Reflect.get(globalThis, "cancelIdleCallback");
    const timer = typeof idle === "function" ? null : setTimeout(go, 0);
    const idleId: unknown = typeof idle === "function" ? Reflect.apply(idle, globalThis, [go, { timeout: IDLE_TIMEOUT_MS }]) : null;
    return () => {
      live = false;
      if (timer !== null) clearTimeout(timer);
      if (idleId !== null && typeof cancelIdle === "function") Reflect.apply(cancelIdle, globalThis, [idleId]);
    };
  }, []);
  return lex;
}

/** Pinyin của từ chưa có trong từ điển (từ điển pinyin nạp lười). */
function useFallbackPinyin(zh: string, known: string | undefined): string {
  const [py, setPy] = useState("");
  useEffect(() => {
    if (known) return undefined;
    let live = true;
    void import("@classplay/content/zh-speech").then((m) => { if (live) setPy(m.pinyinOf(zh)); }, () => undefined);
    return () => { live = false; };
  }, [zh, known]);
  return known ?? py;
}

/** Bong bóng giải nghĩa. */
function Bubble({ zh, entry }: { readonly zh: string; readonly entry: ZhWord | undefined }): ReactNode {
  const t = useT();
  const py = useFallbackPinyin(zh, entry?.pinyin || undefined);
  return (
    <span className="gl-tip" role="tooltip">
      <span className="gl-tip__zh" lang="zh">{zh}</span>
      <span className="gl-tip__py">{py}</span>
      {entry ? <span className="gl-tip__mean">{entry.meaning}</span> : <span className="gl-tip__none">{t("gloss.unknown")}</span>}
      {entry?.wordType && <span className="gl-tip__type">{entry.wordType}{entry.hanViet ? ` · ${t("home.board.hanViet")}: ${entry.hanViet}` : ""}</span>}
      {canSpeak() && <button type="button" className="gl-tip__say" onClick={() => { speakZh(zh); }}>🔊 {t("speak.listen")}</button>}
    </span>
  );
}

/** Một từ (memo: chỉ vẽ lại khi chính nó mở/đóng). */
const Word = memo(function Word({ i, text, open, entry, onOpen }: { readonly i: number; readonly text: string; readonly open: boolean; readonly entry: ZhWord | undefined; readonly onOpen: (i: number | null) => void }): ReactNode {
  return (
    <span className="gl-wrap" onMouseEnter={() => { onOpen(i); }} onMouseLeave={() => { onOpen(null); }}>
      <span role="button" tabIndex={0} className={open ? "gl-w is-open" : "gl-w"} aria-expanded={open} onClick={() => { if (!getSelection()?.toString()) onOpen(open ? null : i); }} onFocus={() => { onOpen(i); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(open ? null : i); } }}>{text}</span>
      {open && <Bubble zh={text} entry={entry} />}
    </span>
  );
});

/** Câu có thể tra từng từ. */
export function Glossed({ text, className }: { readonly text: string; readonly className?: string }): ReactNode {
  const lex = useLexicon();
  const [open, setOpen] = useState<number | null>(null);
  const onOpen = useCallback((i: number | null) => { setOpen(i); }, []);
  const tokens = useMemo(() => (lex ? segmentZh(text, (w) => lex.has(w)) : null), [text, lex]);
  if (!lex || !tokens) return <span className={className} lang="zh">{text}</span>;
  return (
    <span className={className ? `gl ${className}` : "gl"} lang="zh" onKeyDown={(e) => { if (e.key === "Escape") setOpen(null); }}>
      {tokens.map((tok, i) => (tok.word ? <Word key={i} i={i} text={tok.text} open={open === i} entry={lex.get(tok.text)} onOpen={onOpen} /> : <span key={i}>{tok.text}</span>))}
    </span>
  );
}
