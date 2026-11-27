/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/speaking-view.tsx
 * @purpose Góc "Luyện nói giao tiếp": chọn cấp HSK + nhóm chủ đề → chủ đề trong 6.500 mẫu câu → từng câu một (chữ Hán lớn, pinyin, nghĩa) → nghe mẫu, nói, soát lỗi từng chữ → câu tiếp/câu trước; thứ tự câu xáo một lần mỗi chủ đề (đỡ học vẹt)
 * @exports SpeakingView
 * @reuses @classplay/content/zh (ZhSentence), shared/{zh-store,speak-check}, learn/learn-bits, review/review-model (newRng), shell-context
 * @standards UX (một việc mỗi lúc), rule 7 (lang="zh"), MOB, ADR-0015
 * @change openspec/changes/zh-learning-plus, openspec/changes/fix-unlock-gate
 */
import type { ZhSentence } from "@classplay/content/zh";
import type { ZhLevel } from "@classplay/schemas";
import { useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { newRng } from "../review/review-model";
import { Glossed } from "../shared/glossed";
import { GlossLine, SelectionGloss } from "../shared/selection-gloss";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { LevelChips, LoadState, Toggle } from "./learn-bits";
import { useLevelAccess } from "../shared/level-gate";
import { useLevel } from "./use-level";
import { TopicPicker, useTopicFilter } from "./topic-picker";
import { useProgress } from "./use-progress";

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
  const progress = useProgress("sentence");
  const f = useTopicFilter(items, progress, true);
  const [i, setI] = useState(0);
  const [showPinyin, setShowPinyin] = useState(true);
  const list = useMemo(() => shuffled(items.filter(f.match)), [items, f.match]);
  const s = list.at(i);
  return (
    <>
      <TopicPicker f={{ ...f, setGroup: (g) => { f.setGroup(g); setI(0); }, setTopic: (x) => { f.setTopic(x); setI(0); } }} allowAll={false} />
      <div className="ln-tools">
        <Toggle on={showPinyin} onChange={setShowPinyin} label={t("learn.showPinyin")} />
        <span className="hm-note" role="status">{t("speak.count", { n: i + 1, total: list.length })}</span>
      </div>
      <SelectionGloss />
      {s && (
        <article className="sk-card" data-testid="speak-card">
          <p className="sk-zh"><GlossLine line={s}><Glossed text={s.zh} /></GlossLine></p>
          <p className="hm-note sk-hint">{t("gloss.hint")}</p>
          {showPinyin && <p className="hm-pinyin sk-py">{s.pinyin}</p>}
          <p className="sk-vi">{s.meaning}</p>
          <SpeakCheck target={s.zh} record={{ kind: "sentence", id: s.id }} />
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
  const [level, setLevel] = useLevel(levels);
  const data = useLoad(`sentences-${level}`, () => zhPacks().sentences(level));
  const access = useLevelAccess(level);
  const blocked = access === "progress" || access === "loading"; // cấp chưa mở (hoặc chưa biết): Chapy nhắc ở LevelChips, không cho luyện
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{blocked ? null : data.state === "ready" ? <Drill key={level} items={data.value} /> : <LoadState data={data} level={level} />}</>;
}
