/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/word-card.tsx
 * @purpose Thẻ chi tiết một từ (hộp thoại <dialog>): chữ Hán lớn + pinyin + nghe, nghĩa, Hán Việt, loại từ, ví dụ đã tách (Ghép/Tách đặt cạnh nhau cho động từ ly hợp), cách dùng; nạp khúc chi tiết khi mở
 * @exports WordCard
 * @reuses @classplay/content/zh (ZhVocab, parseExamples), shared/zh-store, learn/learn-bits, shell-context
 * @standards WCAG (dialog có tiêu đề, Esc đóng, trả focus), rule 7 (lang="zh"), rule 13
 * @change openspec/changes/zh-learning
 */
import { parseExamples, type ZhExample, type ZhVocab } from "@classplay/content/zh";
import { useEffect, useRef, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { LoadState, SpeakBtn, StarBtn } from "./learn-bits";

/** Một ví dụ. */
function Example({ ex }: { readonly ex: ZhExample }): ReactNode {
  return (
    <li className="ln-ex">
      {ex.tag && <b className="hm-tag">{ex.tag}</b>}
      <span className="ln-ex__zh" lang="zh">{ex.zh}<SpeakBtn text={ex.zh} /></span>
      <span className="hm-pinyin">{ex.pinyin}</span>
      <span>{ex.vi}</span>
    </li>
  );
}

/** Ví dụ + cách dùng (nạp lười). */
function Detail({ word }: { readonly word: ZhVocab }): ReactNode {
  const t = useT();
  const data = useLoad(`${word.deck}:${String(word.id)}`, () => zhPacks().detail(word));
  if (data.state !== "ready") return <LoadState data={data} />;
  const examples = parseExamples(data.value.example);
  return (
    <>
      <h3 className="ln-h3">{t("learn.examples")}</h3>
      <ul className={examples.some((e) => e.tag) ? "ln-exs ln-exs--pair" : "ln-exs"}>{examples.map((e, i) => <Example key={i} ex={e} />)}</ul>
      {data.value.usage && <><h3 className="ln-h3">{t("learn.usage")}</h3><p>{data.value.usage}</p></>}
    </>
  );
}

/** Hộp thoại chi tiết từ. */
export function WordCard({ word, starred, onStar, onClose }: { readonly word: ZhVocab; readonly starred: boolean; readonly onStar: () => void; readonly onClose: () => void }): ReactNode {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="ln-dialog" aria-labelledby="ln-word" onClose={onClose} data-testid="word-card">
      <div className="ln-dialog__head">
        <h2 id="ln-word" className="ln-big" lang="zh">{word.zh}</h2>
        <SpeakBtn text={word.zh} />
        <StarBtn on={starred} onToggle={onStar} />
        <button type="button" className="cp-button ln-close" onClick={() => ref.current?.close()}>{t("learn.close")}</button>
      </div>
      <p className="ln-pin">{word.pinyin}</p>
      <p className="ln-meaning">{word.meaning}</p>
      <p className="hm-note">{t("home.board.hanViet")}: {word.hanViet || "—"} · {word.wordType} · HSK {word.level}</p>
      <SpeakCheck target={word.zh} record={{ kind: "vocab", id: word.id }} />
      <Detail word={word} />
    </dialog>
  );
}
