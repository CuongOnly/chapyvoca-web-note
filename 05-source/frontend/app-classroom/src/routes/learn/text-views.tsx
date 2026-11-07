/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/text-views.tsx
 * @purpose Ba góc dạng chữ: Ngữ pháp (cấp, tìm, mở từng điểm: giải thích + ví dụ), Mẫu câu giao tiếp (cấp, chủ đề, tìm, nghe), Đọc mỗi ngày (bài đọc, bật/tắt pinyin + bản dịch, từ mới)
 * @exports GrammarView, SentencesView, ReadingView
 * @reuses @classplay/content/zh (matchesQuery, parseExamples), shared/zh-store, learn/learn-bits, shell-context
 * @standards ALG-16 (≤ 50 dòng), rule 7 (lang="zh"), rule 13, WCAG (<details>, nhãn)
 * @change openspec/changes/zh-learning
 */
import { foldQuery, keyMatches, parseExamples, searchKey, type ZhGrammar, type ZhSentence } from "@classplay/content/zh";
import type { ZhLevel } from "@classplay/schemas";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { Glossed } from "../shared/glossed";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { LevelChips, LoadState, Pager, pageOf, SearchBox, SpeakBtn, Toggle } from "./learn-bits";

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

/** Danh sách ngữ pháp đã nạp. */
function GrammarList({ items }: { readonly items: readonly ZhGrammar[] }): ReactNode {
  const t = useT();
  const s = useListState(items, grammarFields);
  return (
    <>
      <div className="ln-tools"><SearchBox value={s.query} onChange={s.setQuery} /><span className="hm-note" role="status">{t("learn.count", { n: s.count })}</span></div>
      <div className="ln-list">{s.view.rows.map((g) => <GrammarItem key={g.id} g={g} />)}</div>
      <Pager page={s.view.page} pages={s.view.pages} onChange={s.setPage} />
    </>
  );
}

/** Góc ngữ pháp. */
export function GrammarView({ levels }: { readonly levels: readonly ZhLevel[] }): ReactNode {
  const [level, setLevel] = useState<ZhLevel>(levels[0] ?? "1");
  const data = useLoad(`grammar-${level}`, () => zhPacks().grammar(level));
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{data.state === "ready" ? <GrammarList key={level} items={data.value} /> : <LoadState data={data} />}</>;
}

const sentenceFields = (x: ZhSentence): readonly string[] => [x.zh, x.pinyin, x.meaning];

/** Một mẫu câu: nghe + nút mic mở ô luyện nói ngay dưới câu. */
function SentenceRow({ x, open, onPractice }: { readonly x: ZhSentence; readonly open: boolean; readonly onPractice: () => void }): ReactNode {
  const t = useT();
  return (
    <li className="ln-sent">
      <span className="ln-sent__zh"><Glossed text={x.zh} /></span><span className="hm-pinyin">{x.pinyin}</span><span>{x.meaning}</span>
      <span className="ln-sent__btns"><SpeakBtn text={x.zh} /><button type="button" className="ln-star" aria-pressed={open} aria-label={t("speak.mic")} onClick={onPractice}><span aria-hidden="true">🎤</span></button></span>
      {open && <div className="ln-sent__practice"><SpeakCheck target={x.zh} compact /></div>}
    </li>
  );
}

/** Danh sách mẫu câu đã nạp (lọc theo chủ đề). */
function SentenceList({ items }: { readonly items: readonly ZhSentence[] }): ReactNode {
  const t = useT();
  const topics = useMemo(() => [...new Set(items.map((x) => x.topic))], [items]);
  const [topic, setTopic] = useState("");
  const byTopic = useMemo(() => (x: ZhSentence) => !topic || x.topic === topic, [topic]);
  const s = useListState(items, sentenceFields, byTopic);
  const [practice, setPractice] = useState<number | null>(null);
  return (
    <>
      <div className="ln-tools">
        <SearchBox value={s.query} onChange={s.setQuery} />
        <label className="ln-select">{t("learn.topic")} <select value={topic} onChange={(e) => { setTopic(e.target.value); s.setPage(0); }}><option value="">{t("learn.allTopics")}</option>{topics.map((x) => <option key={x}>{x}</option>)}</select></label>
        <span className="hm-note" role="status">{t("learn.count", { n: s.count })}</span>
      </div>
      <ul className="ln-sents">{s.view.rows.map((x) => <SentenceRow key={x.id} x={x} open={practice === x.id} onPractice={() => { setPractice(practice === x.id ? null : x.id); }} />)}</ul>
      <Pager page={s.view.page} pages={s.view.pages} onChange={s.setPage} />
    </>
  );
}

/** Góc mẫu câu giao tiếp. */
export function SentencesView({ levels }: { readonly levels: readonly ZhLevel[] }): ReactNode {
  const [level, setLevel] = useState<ZhLevel>(levels[0] ?? "1");
  const data = useLoad(`sentences-${level}`, () => zhPacks().sentences(level));
  return <><LevelChips levels={levels} value={level} onChange={setLevel} />{data.state === "ready" ? <SentenceList key={level} items={data.value} /> : <LoadState data={data} />}</>;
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
      {data.value.map((r) => (
        <article key={r.id} className="ln-read">
          <h2 className="hm-title">{r.title} {r.level && <span className="ln-chip ln-chip--static">HSK {r.level}</span>}</h2>
          <p className="ln-read__zh"><Glossed text={r.zh} /><SpeakBtn text={r.zh} /></p>
          {pinyin && <p className="ln-pre hm-pinyin">{r.pinyin}</p>}
          {vi && <p className="ln-pre">{r.vi}</p>}
          <h3 className="ln-h3">{t("learn.glossary")}</h3>
          <ul className="ln-gloss">{r.glossary.map((g) => <li key={g.word}><b lang="zh">{g.word}</b> <span className="hm-pinyin">{g.pinyin}</span> — {g.meaning}</li>)}</ul>
        </article>
      ))}
    </>
  );
}
