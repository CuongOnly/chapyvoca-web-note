/**
 * @file 05-source/frontend/app-classroom/src/routes/careers/career-lesson.tsx
 * @purpose Một bài học theo nghề: tình huống + 4 thẻ — Từ vựng (nghe từng từ), Mẫu câu (nghe + luyện nói soát lỗi; tới 1500 câu nên hiện 30 câu/lần + "Xem thêm"), Hội thoại A/B (ẩn khi bài chưa có) (bật/tắt pinyin, nghĩa; nghe từng câu), Luyện tập (chọn nghĩa đúng của từ, đúng +5 XP, sai hiện đáp án — chỉ cộng)
 * @exports CareerLessonView
 * @reuses features/zh-arcade (buildChoices, ARCADE_XP), app/learner (awardXp), learn/learn-bits (SpeakBtn, Toggle, LoadState), shared/{glossed,speak-check,zh-store}, review/review-model (newRng), shell-context
 * @standards rule 1 (câu hỏi quyết định trước bằng Rng), rule 6, rule 7 (lang="zh"), UX (một thao tác mỗi câu), WCAG (tablist, role=status), MOB
 * @change openspec/changes/add-careers
 */
import type { CareerLesson, CareerSummary } from "@classplay/schemas";
import { useMemo, useState, type ReactNode } from "react";
import { awardXp } from "../../app/learner";
import { askRating } from "../../app/rating-ask";
import { useT } from "../../app/shell-context";
import { ARCADE_XP, buildChoices } from "../../features/zh-arcade/arcade-logic";
import { LoadState, SpeakBtn, Toggle } from "../learn/learn-bits";
import { newRng } from "../review/review-model";
import { Glossed } from "../shared/glossed";
import { GlossLine, SelectionGloss } from "../shared/selection-gloss";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad } from "../shared/zh-store";
import { CareerDrills } from "./career-drill";
import { loadCareerPack } from "./careers-source";
import { useCareersT } from "./careers-t";
import { SiteLink } from "../site/site-link";

type Tab = "vocab" | "phrases" | "dialogue" | "drill" | "quiz";
const TABS: readonly Tab[] = ["vocab", "phrases", "dialogue", "drill", "quiz"];
const QUIZ_SIZE = 8;

/** Từ vựng. */
function Vocab({ l }: { readonly l: CareerLesson }): ReactNode {
  return (
    <ul className="ln-sents" data-testid="career-vocab">
      {l.vocab.map(([zh, py, mean, type]) => (
        <li key={zh} className="ln-sent"><span className="ln-sent__zh" lang="zh">{zh}</span><span className="hm-pinyin">{py}</span><span>{mean}{type ? ` · ${type}` : ""}</span><span className="ln-sent__btns"><SpeakBtn text={zh} /></span></li>
      ))}
    </ul>
  );
}

/** Số mẫu câu hiện mỗi lần (bài có thể tới 1500 câu — vẽ dần, không dựng cả nghìn dòng một lúc). */
const PHRASE_PAGE = 30;

/** Mẫu câu (nghe + luyện nói), hiện theo trang: "Xem thêm" nối tiếp bên dưới — phần đã đọc không xô. */
function Phrases({ l }: { readonly l: CareerLesson }): ReactNode {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(PHRASE_PAGE);
  const rest = l.phrases.length - shown;
  return (
    <>
      <p className="hm-note" data-testid="career-phrase-count">{t("careers.phraseCount", { n: Math.min(shown, l.phrases.length), total: l.phrases.length })}</p>
      <PhraseList l={l} shown={shown} open={open} setOpen={setOpen} />
      {rest > 0 && <button type="button" className="cp-button cr-more" onClick={() => { setShown(shown + PHRASE_PAGE); }} data-testid="career-phrases-more">{t("careers.morePhrases", { n: Math.min(rest, PHRASE_PAGE), rest })}</button>}
    </>
  );
}

/** Danh sách mẫu câu đang hiện. */
function PhraseList({ l, shown, open, setOpen }: { readonly l: CareerLesson; readonly shown: number; readonly open: string | null; readonly setOpen: (zh: string | null) => void }): ReactNode {
  return (
    <ul className="ln-sents" data-testid="career-phrases">
      {l.phrases.slice(0, shown).map(([zh, py, mean]) => (
        <li key={zh} className="ln-sent">
          <span className="ln-sent__zh"><GlossLine line={{ zh, pinyin: py, meaning: mean }}><Glossed text={zh} /></GlossLine></span><span className="hm-pinyin">{py}</span><span>{mean}</span>
          <span className="ln-sent__btns"><SpeakBtn text={zh} /><button type="button" className="ln-star" aria-pressed={open === zh} aria-label="🎤" onClick={() => { setOpen(open === zh ? null : zh); }}><span aria-hidden="true">🎤</span></button></span>
          {open === zh && <div className="ln-sent__practice"><SpeakCheck target={zh} compact /></div>}
        </li>
      ))}
    </ul>
  );
}

/** Các thẻ của một bài: bài chưa có hội thoại thì ẩn thẻ Hội thoại. */
/** Thẻ của bài: bài chưa có hội thoại / bài tập tình huống → không có thẻ trống. */
const tabsOf = (l: CareerLesson): readonly Tab[] => TABS.filter((x) => (x !== "dialogue" || l.dialogue.length > 0) && (x !== "drill" || (l.drills?.length ?? 0) > 0));

/** Hội thoại A/B. */
function Dialogue({ l }: { readonly l: CareerLesson }): ReactNode {
  const t = useT();
  const [py, setPy] = useState(true);
  const [vi, setVi] = useState(true);
  return (
    <>
      <div className="ln-tools"><Toggle on={py} onChange={setPy} label={t("learn.showPinyin")} /><Toggle on={vi} onChange={setVi} label={t("careers.showMeaning")} /></div>
      <ol className="cr-dialogue" data-testid="career-dialogue">
        {l.dialogue.map((d, i) => (
          <li key={`${String(i)}-${d.zh}`} className={`cr-line cr-line--${d.speaker}`}>
            <span className="cr-line__who" aria-label={t(`careers.speaker${d.speaker}`)}>{d.speaker}</span>
            <span className="cr-line__bubble"><span className="cr-line__zh"><GlossLine line={d}><Glossed text={d.zh} /></GlossLine></span>{py && <span className="hm-pinyin">{d.pinyin}</span>}{vi && <span>{d.meaning}</span>}</span>
            <SpeakBtn text={d.zh} />
          </li>
        ))}
      </ol>
    </>
  );
}

const KEYS = ["A", "B", "C", "D"] as const;
type OptionState = "idle" | "right" | "wrong" | "dim";

/** Trạng thái hiển thị của một nút đáp án. */
function optionState(index: number, picked: number | null, answer: number): OptionState {
  if (picked === null) return "idle";
  if (index === answer) return "right";
  return picked === index ? "wrong" : "dim";
}

const OPT_CLASS: ReadonlyMap<OptionState, string> = new Map([["idle", "cr-option"], ["right", "cr-option is-right"], ["wrong", "cr-option is-wrong"], ["dim", "cr-option is-dim"]]);

/** Nút một phương án trắc nghiệm (dạng thẻ nổi thân thiện di động, không chỉ dựa màu). */
function QuizOption({ label, index, picked, answer, onPick }: {
  readonly label: string; readonly index: number; readonly picked: number | null; readonly answer: number; readonly onPick: () => void;
}): ReactNode {
  const state = optionState(index, picked, answer);
  const badge = state === "right" ? "✓" : state === "wrong" ? "✕" : (KEYS.at(index) ?? String(index + 1));
  return (
    <button type="button" className={OPT_CLASS.get(state) ?? "cr-option"} disabled={picked !== null} onClick={onPick} data-testid={index === answer ? "career-right" : "career-option"}>
      <span className="cr-option__key" aria-hidden="true">{badge}</span>
      <span className="cr-option__text">{label}</span>
    </button>
  );
}

interface WordDetail {
  readonly wordType: string;
  readonly example: readonly [string, string, string] | undefined;
}

/** Tra nhanh loại từ và câu ví dụ đầu tiên chứa từ vựng trong bài. */
function buildWordDetails(l: CareerLesson): ReadonlyMap<string, WordDetail> {
  return new Map(l.vocab.map(([zh, , , wordType]) => [zh, { wordType, example: l.phrases.find(([pZh]) => pZh.includes(zh)) }]));
}

/** Thẻ giải thích đáp án chi tiết sau khi chọn (chữ Hán, pinyin, loại từ, nghĩa đầy đủ và câu ví dụ). */
function QuizFeedback({ ok, word, detail }: {
  readonly ok: boolean;
  readonly word: { readonly zh: string; readonly pinyin: string; readonly meaning: string };
  readonly detail: WordDetail | undefined;
}): ReactNode {
  const t = useT();
  const ex = detail?.example;
  return (
    <div className={`cr-feedback${ok ? " is-right" : " is-wrong"}`} role="status">
      <div className="cr-feedback__head">
        <span className="cr-feedback__badge">{ok ? `${t("careers.right")} +${String(ARCADE_XP)} XP` : t("careers.answer", { zh: word.zh, pinyin: word.pinyin, meaning: word.meaning })}</span>
      </div>
      <div className="cr-feedback__word">
        <div className="cr-feedback__main">
          <span className="cr-feedback__zh" lang="zh">{word.zh}</span>
          <span className="hm-pinyin">{word.pinyin}</span>
          {detail?.wordType && <span className="cr-feedback__tag">{detail.wordType}</span>}
        </div>
        <SpeakBtn text={word.zh} />
      </div>
      <p className="cr-feedback__mean">{word.meaning}</p>
      {ex && (
        <div className="cr-feedback__ex">
          <div className="cr-feedback__ex-head">
            <span className="cr-feedback__ex-zh" lang="zh">{ex[0]}</span>
            <SpeakBtn text={ex[0]} />
          </div>
          <span className="hm-pinyin">{ex[1]}</span>
          <span className="cr-feedback__ex-vi">{ex[2]}</span>
        </div>
      )}
    </div>
  );
}

/** Sang câu kế: câu cuối mà trả lời sai → vẫn cộng XP đã đúng; xong bài → Chapy xin đánh giá (add-launch-access). */
function finishQuiz(last: boolean, wrong: boolean, title: string, right: number): void {
  if (!last) return;
  if (wrong) void awardXp("game", title, right * ARCADE_XP);
  askRating("section:career");
}

/** Luyện tập: chọn nghĩa đúng. */
function Quiz({ l, title }: { readonly l: CareerLesson; readonly title: string }): ReactNode {
  const t = useT();
  const qs = useMemo(() => buildChoices(l.vocab.map(([zh, pinyin, meaning], id) => ({ id, zh, pinyin, meaning })), QUIZ_SIZE, newRng()), [l]);
  const details = useMemo(() => buildWordDetails(l), [l]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const q = qs.at(i);
  if (qs.length === 0) return <p className="ln-msg">{t("careers.quizNeedsWords")}</p>;
  if (!q) return <p className="ln-msg cr-quiz__done" role="status" data-testid="career-quiz-done">{t("careers.quizDone", { n: right, total: qs.length, xp: right * ARCADE_XP })}</p>;
  const choose = (k: number): void => {
    if (picked !== null) return;
    setPicked(k);
    if (k !== q.answer) return;
    setRight(right + 1);
    if (i === qs.length - 1) void awardXp("game", title, (right + 1) * ARCADE_XP);
  };
  const next = (): void => { finishQuiz(i === qs.length - 1, picked !== null && picked !== q.answer, title, right); setPicked(null); setI(i + 1); };
  const pct = Math.round(((i + (picked !== null ? 1 : 0)) / qs.length) * 100);
  return (
    <div className="cr-quiz" data-testid="career-quiz">
      <div className="cr-quiz__head">
        <p className="cr-quiz__step" role="status">{t("careers.quizStep", { n: i + 1, total: qs.length })}</p>
        <div className="cr-quiz__track" aria-hidden="true"><span className="cr-quiz__fill" style={{ width: `${String(pct)}%` }} /></div>
      </div>
      <div className="cr-quiz__prompt">
        <p className="cr-quiz__zh" lang="zh">{q.word.zh}</p>
        <SpeakBtn text={q.word.zh} />
      </div>
      <div className="cr-options">
        {q.options.map((o, k) => <QuizOption key={o} label={o} index={k} picked={picked} answer={q.answer} onPick={() => { choose(k); }} />)}
      </div>
      {picked !== null && <QuizFeedback ok={picked === q.answer} word={q.word} detail={details.get(q.word.zh)} />}
      {picked !== null && <button type="button" className="hm-play cr-next" onClick={next} data-testid="career-next">{t("careers.next")} →</button>}
    </div>
  );
}

/** Nội dung một thẻ. */
function TabBody({ tab, l, title }: { readonly tab: Tab; readonly l: CareerLesson; readonly title: string }): ReactNode {
  if (tab === "vocab") return <Vocab l={l} />;
  if (tab === "phrases") return <Phrases l={l} />;
  if (tab === "drill") return <CareerDrills drills={l.drills ?? []} title={title} />;
  return tab === "dialogue" ? <Dialogue l={l} /> : <Quiz l={l} title={title} />;
}

/** Một bài học (nạp gói nghề khi mở). */
export function CareerLessonView({ career, meta }: { readonly career: CareerSummary; readonly meta: CareerSummary["lessons"][number] }): ReactNode {
  const t = useT();
  const tc = useCareersT(); // nhãn thẻ (thẻ "Tình huống" ở bộ chữ riêng của khu nghề)
  const pack = useLoad(`career-${career.id}`, () => loadCareerPack(career.id));
  const [tab, setTab] = useState<Tab>("vocab");
  if (pack.state !== "ready") return <LoadState data={pack} />;
  const l = pack.value.lessons.find((x) => x.id === meta.id);
  return (
    <section className="ln-panel cr-lesson-view" data-testid="career-lesson">
      <SiteLink href={`/nghe-nghiep/${career.id}`} className="cr-back">← {career.title}</SiteLink>
      <h2 className="hm-title">{meta.title} <span lang="zh" className="cr-card__zh">{meta.titleZh}</span></h2>
      {!l ? <p className="ln-msg">{t("careers.soonLong")}</p> : (
        <>
          <p className="cr-scenario">💼 {l.scenario}</p>
          <div className="cr-tabs" role="tablist" aria-label={meta.title}>
            {tabsOf(l).map((x) => <button key={x} type="button" role="tab" aria-selected={tab === x} className="cr-tab" onClick={() => { setTab(x); }} data-testid={`career-tab-${x}`}>{tc(`careers.tab.${x}`)}</button>)}
          </div>
          <div role="tabpanel"><TabBody tab={tab} l={l} title={`${career.title} · ${meta.title}`} /></div>
          <SelectionGloss />
        </>
      )}
    </section>
  );
}
