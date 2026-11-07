/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/speaking-view.tsx
 * @purpose Góc "Luyện nói giao tiếp": chọn cấp HSK + chủ đề trong 6.500 mẫu câu → từng câu một (chữ Hán lớn, pinyin, nghĩa) → nghe mẫu, nói, soát lỗi từng chữ → câu tiếp/câu trước; thứ tự câu xáo một lần mỗi chủ đề (đỡ học vẹt)
 * @exports SpeakingView
 * @reuses @classplay/content/zh (ZhSentence), shared/{zh-store,speak-check}, learn/learn-bits, review/review-model (newRng), shell-context
 * @standards UX (một việc mỗi lúc), rule 7 (lang="zh"), MOB, ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import type { ZhSentence } from "@classplay/content/zh";
import type { ZhLevel } from "@classplay/schemas";
import { useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { newRng } from "../review/review-model";
import { Glossed } from "../shared/glossed";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { LevelChips, LoadState, Toggle } from "./learn-bits";

/** Xáo thứ tự (Fisher–Yates trên Rng phiên). */
function shuffled<T>(items: readonly T[]): T[] {
  const rng = newRng();
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const x = a.at(i);
    const y = a.at(j);
    if (x === undefined || y === undefined) continue;
    a.splice(i, 1, y);
    a.splice(j, 1, x);
  }
  return a;
}

/** Luyện từng câu của một cấp. */
function Drill({ items }: { readonly items: readonly ZhSentence[] }): ReactNode {
  const t = useT();
  const topics = useMemo(() => [...new Set(items.map((x) => x.topic))], [items]);
  const [topic, setTopic] = useState(topics.at(0) ?? "");
  const [i, setI] = useState(0);
  const [showPinyin, setShowPinyin] = useState(true);
  const list = useMemo(() => shuffled(items.filter((x) => x.topic === topic)), [items, topic]);
  const s = list.at(i);
  return (
    <>
      <div className="ln-tools">
        <label className="ln-select">{t("learn.topic")} <select value={topic} onChange={(e) => { setTopic(e.target.value); setI(0); }} data-testid="speak-topic">{topics.map((x) => <option key={x}>{x}</option>)}</select></label>
        <Toggle on={showPinyin} onChange={setShowPinyin} label={t("learn.showPinyin")} />
        <span className="hm-note" role="status">{t("speak.count", { n: i + 1, total: list.length })}</span>
      </div>
      {s && (
        <article className="sk-card" data-testid="speak-card">
          <p className="sk-zh"><Glossed text={s.zh} /></p>
          <p className="hm-note sk-hint">{t("gloss.hint")}</p>
          {showPinyin && <p className="hm-pinyin sk-py">{s.pinyin}</p>}
          <p className="sk-vi">{s.meaning}</p>
          <SpeakCheck target={s.zh} />
        </article>
      )}
      <div className="ln-pager">
        <button type="button" className="cp-button" disabled={i === 0} onClick={() => { setI(i - 1); }}>← {t("learn.prev")}</button>
        <button type="button" className="cp-button cp-button--primary" disabled={i >= list.length - 1} onClick={() => { setI(i + 1); }} data-testid="speak-next">{t("speak.next")} →</button>
      </div>
    </>
  );
}

/** Góc luyện nói. */
export function SpeakingView({ levels }: { readonly levels: readonly ZhLevel[] }): ReactNode {
  const [level, setLevel] = useState<ZhLevel>(levels.at(0) ?? "1");
  const data = useLoad(`sentences-${level}`, () => zhPacks().sentences(level));
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{data.state === "ready" ? <Drill key={level} items={data.value} /> : <LoadState data={data} />}</>;
}
