/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/text-views.tsx
 * @purpose Ba góc dạng chữ: Ngữ pháp (cấp, tìm, mở từng điểm: giải thích + ví dụ), Mẫu câu giao tiếp (cấp, nhóm chủ đề → chủ đề, tìm, nghe), Đọc mỗi ngày (bài đọc, bật/tắt pinyin + bản dịch, từ mới)
 * @exports GrammarView, SentencesView, ReadingView
 * @reuses @classplay/content/zh (matchesQuery, parseExamples), shared/zh-store, learn/learn-bits, shell-context
 * @standards ALG-16 (≤ 50 dòng), rule 7 (lang="zh"), rule 13, WCAG (<details>, nhãn)
 * @change openspec/changes/zh-learning, openspec/changes/fix-unlock-gate
 */
import { foldQuery, keyMatches, parseExamples, searchKey, type ZhGrammar, type ZhSentence } from "@classplay/content/zh";
import type { ZhLevel } from "@classplay/schemas";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { Glossed } from "../shared/glossed";
import { useLevelAccess, useLevelCount } from "../shared/level-gate";
import { GlossLine, SelectionGloss } from "../shared/selection-gloss";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { AccessHold, LevelChips, LoadState, Pager, pageOf, PREVIEW_VISIBLE, PreviewCurtain, SearchBox, SpeakBtn, Toggle } from "./learn-bits";
import { LevelProgress, useStatusFilter } from "./progress-bits";
import { useLevel } from "./use-level";
import { TopicPicker, useTopicFilter } from "./topic-picker";
import { useProgress } from "./use-progress";

/** Danh sách lọc + phân trang dùng chung. */
function useListState<T>(items: readonly T[], fields: (x: T) => readonly string[], extra: (x: T) => boolean = () => true) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const keys = useMemo(() => items.map((x) => searchKey(fields(x))), [items, fields]);
  const q = foldQuery(useDeferredValue(query));
  const filtered = useMemo(() => items.filter((x, i) => extra(x) && keyMatches(keys.at(i) ?? "", q)), [items, keys, q, extra]);
  return { query, setQuery: (q: string) => { setQuery(q); setPage(0); }, view: pageOf(filtered, page), count: filtered.length, setPage };
}

const grammarFields = (g: ZhGrammar): readonly string[] => [g.title, g.explanation];

/** Một điểm ngữ pháp (mở ra xem). */
function GrammarItem({ g }: { readonly g: ZhGrammar }): ReactNode {
  const t = useT();
  return (
    <details className="ln-gram">
      <summary className="ln-gram__title">{g.title}</summary>
      <div className="ln-gram__body">
        <p className="ln-pre">{g.explanation}</p>
        <h3 className="ln-h3">{t("learn.examples")}</h3>
        <ul className="ln-exs">{parseExamples(g.examples).map((e, i) => <li key={i} className="ln-ex"><span className="ln-ex__zh" lang="zh">{e.zh}<SpeakBtn text={e.zh} /></span><span className="hm-pinyin">{e.pinyin}</span><span>{e.vi}</span></li>)}</ul>
      </div>
    </details>
  );
}

const CURTAIN_ROWS = 4;

/** Danh sách ngữ pháp đã nạp (cấp chưa mở — khoá tiến độ hoặc trả phí — chỉ hiện rõ 2 dòng đầu, phần dưới che mờ kèm nút mở khoá). */
function GrammarList({ items, level }: { readonly items: readonly ZhGrammar[]; readonly level: ZhLevel }): ReactNode {
  const t = useT();
  const access = useLevelAccess(level);
  const locked = access !== "open";
  const total = Math.max(useLevelCount("grammar", level), items.length);
  const progress = useProgress("grammar");
  const status = useStatusFilter(items, progress);
  const s = useListState(status.shown, grammarFields);
  const visible = locked ? s.view.rows.slice(0, PREVIEW_VISIBLE) : s.view.rows;
  const blurred = locked ? s.view.rows.slice(PREVIEW_VISIBLE, PREVIEW_VISIBLE + CURTAIN_ROWS) : [];
  return (
    <>
      <LevelProgress level={level} unit="grammar" counts={status.counts} filter={status.filter} onFilter={(x) => { status.setFilter(x); s.setPage(0); }} />
      <div className="ln-tools"><SearchBox value={s.query} onChange={s.setQuery} /><span className="hm-note" role="status">{t("learn.count", { n: s.count })}</span></div>
      {access === "loading" ? <AccessHold /> : <div className="ln-list" data-empty={t("learn.emptyList")}>{visible.map((g) => <GrammarItem key={g.id} g={g} />)}</div>}
      {locked && <PreviewCurtain level={level} total={total}><div className="ln-list">{blurred.map((g) => <GrammarItem key={g.id} g={g} />)}</div></PreviewCurtain>}
      {!locked && <Pager page={s.view.page} pages={s.view.pages} onChange={s.setPage} />}
    </>
  );
}

/** Góc ngữ pháp. */
export function GrammarView({ levels }: { readonly levels: readonly ZhLevel[] }): ReactNode {
  const [level, setLevel] = useLevel(levels);
  const data = useLoad(`grammar-${level}`, () => zhPacks().grammar(level));
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{data.state === "ready" ? <GrammarList key={level} items={data.value} level={level} /> : <LoadState data={data} level={level} />}</>;
}

const sentenceFields = (x: ZhSentence): readonly string[] => [x.zh, x.pinyin, x.meaning];

/** Một mẫu câu: nghe + nút mic mở ô luyện nói ngay dưới câu. */
function SentenceRow({ x, open, onPractice }: { readonly x: ZhSentence; readonly open: boolean; readonly onPractice: () => void }): ReactNode {
  const t = useT();
  return (
    <li className="ln-sent">
      <span className="ln-sent__zh"><GlossLine line={x}><Glossed text={x.zh} /></GlossLine></span><span className="hm-pinyin">{x.pinyin}</span><span>{x.meaning}</span>
      <span className="ln-sent__btns"><SpeakBtn text={x.zh} /><button type="button" className="ln-star" aria-pressed={open} aria-label={t("speak.mic")} onClick={onPractice}><span aria-hidden="true">🎤</span></button></span>
      {open && <div className="ln-sent__practice"><SpeakCheck target={x.zh} compact record={{ kind: "sentence", id: x.id }} /></div>}
    </li>
  );
}

/** Danh sách mẫu câu đã nạp (lọc theo chủ đề; cấp bị khoá chỉ hiện rõ 2 dòng đầu, phần dưới che mờ kèm nút mở khoá). */
function SentenceList({ items, level }: { readonly items: readonly ZhSentence[]; readonly level: ZhLevel }): ReactNode {
  const t = useT();
  const access = useLevelAccess(level);
  const locked = access !== "open";
  const total = Math.max(useLevelCount("sentences", level), items.length);
  const progress = useProgress("sentence");
  const status = useStatusFilter(items, progress);
  const f = useTopicFilter(items, progress);
  const s = useListState(status.shown, sentenceFields, f.match);
  const [practice, setPractice] = useState<number | null>(null);
  const visible = locked ? s.view.rows.slice(0, PREVIEW_VISIBLE) : s.view.rows;
  const blurred = locked ? s.view.rows.slice(PREVIEW_VISIBLE, PREVIEW_VISIBLE + CURTAIN_ROWS) : [];
  return (
    <>
      <LevelProgress level={level} unit="sentence" counts={status.counts} filter={status.filter} onFilter={(x) => { status.setFilter(x); s.setPage(0); }} />
      <TopicPicker f={{ ...f, setGroup: (g) => { f.setGroup(g); s.setPage(0); }, setTopic: (x) => { f.setTopic(x); s.setPage(0); } }} />
      <div className="ln-tools">
        <SearchBox value={s.query} onChange={s.setQuery} />
        <span className="hm-note" role="status">{t("learn.count", { n: s.count })}</span>
      </div>
      <SelectionGloss />
      {access === "loading" ? <AccessHold /> : <ul className="ln-sents" data-empty={t("learn.emptyList")}>{visible.map((x) => <SentenceRow key={x.id} x={x} open={practice === x.id} onPractice={() => { setPractice(practice === x.id ? null : x.id); }} />)}</ul>}
      {locked && <PreviewCurtain level={level} total={total}><ul className="ln-sents">{blurred.map((x) => <SentenceRow key={x.id} x={x} open={false} onPractice={() => undefined} />)}</ul></PreviewCurtain>}
      {!locked && <Pager page={s.view.page} pages={s.view.pages} onChange={s.setPage} />}
    </>
  );
}

/** Góc mẫu câu giao tiếp. */
export function SentencesView({ levels }: { readonly levels: readonly ZhLevel[] }): ReactNode {
  const [level, setLevel] = useLevel(levels);
  const data = useLoad(`sentences-${level}`, () => zhPacks().sentences(level));
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{data.state === "ready" ? <SentenceList key={level} items={data.value} level={level} /> : <LoadState data={data} level={level} />}</>;
}

/** Góc đọc mỗi ngày. */
export function ReadingView(): ReactNode {
  const t = useT();
  const data = useLoad("readings", () => zhPacks().readings());
  const [pinyin, setPinyin] = useState(false);
  const [vi, setVi] = useState(false);
  if (data.state !== "ready") return <LoadState data={data} />;
  return (
    <>
      <div className="ln-tools">
        <Toggle on={pinyin} onChange={setPinyin} label={t("learn.showPinyin")} />
        <Toggle on={vi} onChange={setVi} label={t("learn.showTranslation")} />
      </div>
      <SelectionGloss />
      {data.value.map((r) => (
        <article key={r.id} className="ln-read">
          <h2 className="hm-title">{r.title} {r.level && <span className="ln-chip ln-chip--static">HSK {r.level}</span>}</h2>
          <p className="ln-read__zh"><GlossLine line={{ zh: r.zh, pinyin: r.pinyin, meaning: r.vi, glossary: r.glossary }}><Glossed text={r.zh} /></GlossLine><SpeakBtn text={r.zh} /></p>
          {pinyin && <p className="ln-pre hm-pinyin">{r.pinyin}</p>}
          {vi && <p className="ln-pre">{r.vi}</p>}
          <h3 className="ln-h3">{t("learn.glossary")}</h3>
          <ul className="ln-gloss">{r.glossary.map((g) => <li key={g.word}><b lang="zh">{g.word}</b> <span className="hm-pinyin">{g.pinyin}</span> — {g.meaning}</li>)}</ul>
        </article>
      ))}
    </>
  );
}
