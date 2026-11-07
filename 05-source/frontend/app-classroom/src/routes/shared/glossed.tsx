/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/glossed.tsx
 * @purpose Câu tiếng Trung tra được từng từ: tách từ theo từ điển dự án + từ quản trị thêm; rê chuột / chạm / Tab vào một từ → bong bóng hiện chữ Hán, pinyin, nghĩa, loại từ, Hán Việt và nút nghe; từ chưa có trong từ điển vẫn hiện pinyin (pinyin-pro)
 * @exports Glossed, useLexicon
 * @reuses @classplay/content/zh (segmentZh, ZhWord), @classplay/content/zh-speech (pinyinOf), shared/{zh-store,speak}, app/zh-words, shell-context
 * @standards WCAG (nút có thể Tab, Esc đóng, aria-expanded), rule 7 (lang="zh"), MOB (chạm được), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { segmentZh, type ZhWord } from "@classplay/content/zh";
import { ok } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { adminWords } from "../../app/zh-words";
import { canSpeak, speakZh } from "./speak";
import { useLoad, zhPacks } from "./zh-store";

/** Từ điển gộp: gói dự án + từ quản trị (quản trị ghi đè). */
export function useLexicon(): ReadonlyMap<string, ZhWord> | null {
  const data = useLoad("lexicon+admin", async () => {
    const [base, extra] = await Promise.all([zhPacks().lexicon(), adminWords()]);
    return ok(new Map([...(base.ok ? base.value : []), ...extra]));
  });
  return data.state === "ready" ? data.value : null;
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

/** Câu có thể tra từng từ. */
export function Glossed({ text, className }: { readonly text: string; readonly className?: string }): ReactNode {
  const lex = useLexicon();
  const [open, setOpen] = useState<number | null>(null);
  if (!lex) return <span className={className} lang="zh">{text}</span>;
  const tokens = segmentZh(text, (w) => lex.has(w));
  return (
    <span className={className ? `gl ${className}` : "gl"} lang="zh" onKeyDown={(e) => { if (e.key === "Escape") setOpen(null); }}>
      {tokens.map((tok, i) => (tok.word ? (
        <span key={i} className="gl-wrap" onMouseEnter={() => { setOpen(i); }} onMouseLeave={() => { setOpen(null); }}>
          <button type="button" className={open === i ? "gl-w is-open" : "gl-w"} aria-expanded={open === i} onClick={() => { setOpen(open === i ? null : i); }} onFocus={() => { setOpen(i); }}>{tok.text}</button>
          {open === i && <Bubble zh={tok.text} entry={lex.get(tok.text)} />}
        </span>
      ) : <span key={i}>{tok.text}</span>))}
    </span>
  );
}
