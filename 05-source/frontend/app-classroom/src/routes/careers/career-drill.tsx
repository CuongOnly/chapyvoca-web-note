/**
 * @file 05-source/frontend/app-classroom/src/routes/careers/career-drill.tsx
 * @purpose Thẻ "Tình huống" của một bài Học theo nghề: bài tập giao tiếp công sở viết tay xếp Dễ → Vừa → Khó — nghe câu của đồng nghiệp/khách rồi chọn câu đáp lại, hoặc chọn từ điền chỗ trống; câu hỏi + đáp án tra được từng từ (rê chuột/chạm → pinyin + nghĩa), thứ tự đáp án xáo mỗi lượt; trả lời xong hiện câu chuẩn (pinyin, nghĩa, nghe) + giải thích; xong lượt → cộng XP
 * @exports CareerDrills
 * @reuses @classplay/schemas (CareerDrill, CAREER_BLANK), features/zh-arcade (shuffle, ARCADE_XP), review/review-model (newRng), app/learner (awardXp), app/rating-ask, learn/learn-bits (SpeakBtn), shared/glossed, careers-t
 * @standards UX (một việc mỗi bước, chạm ≥ 48 px), WCAG (role=status, nút chữ cái có nhãn), rule 7 (lang="zh")
 * @change openspec/changes/enrich-career-lessons
 */
import { CAREER_BLANK, type CareerDrill } from "@classplay/schemas";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { awardXp } from "../../app/learner";
import { askRating } from "../../app/rating-ask";
import { ARCADE_XP, shuffle } from "../../features/zh-arcade/arcade-logic";
import { SpeakBtn } from "../learn/learn-bits";
import { newRng } from "../review/review-model";
import { Glossed } from "../shared/glossed";
import { useCareersT } from "./careers-t";

const KEYS = ["A", "B", "C", "D"] as const;

/** Một lượt: phương án đã xáo + vị trí đáp án đúng. */
interface Round { readonly d: CareerDrill; readonly options: readonly string[]; readonly answer: number }

/** Xáo phương án của từng câu (đáp án đúng đi theo). */
function roundsOf(drills: readonly CareerDrill[]): Round[] {
  const rng = newRng();
  return drills.map((d) => {
    const right = d.options[d.answer] ?? "";
    const options = shuffle(d.options, rng);
    return { d, options, answer: options.indexOf(right) };
  });
}

/** Câu điền từ: chỗ trống nổi bật; đã trả lời → điền từ đúng. */
function FillLine({ q, filled }: { readonly q: string; readonly filled: string | null }): ReactNode {
  const [before = "", after = ""] = q.split(CAREER_BLANK);
  return (
    <p className="cr-drill__q" lang="zh">
      <Glossed text={before} />
      <span className={filled ? "cr-drill__blank is-filled" : "cr-drill__blank"} aria-label={filled ?? CAREER_BLANK}>{filled ?? "?"}</span>
      <Glossed text={after} />
    </p>
  );
}

/** Câu của đồng nghiệp / khách (nghe-đáp): tra từng từ, nghe, pinyin; nghĩa hiện sau khi trả lời. */
function SaidLine({ line, answered }: { readonly line: NonNullable<CareerDrill["line"]>; readonly answered: boolean }): ReactNode {
  const t = useCareersT();
  return (
    <>
      <div className="cr-drill__bubble">
        <span className="cr-drill__who" aria-hidden="true">💬</span>
        <div className="cr-drill__said">
          <p className="cr-drill__q" lang="zh"><Glossed text={line.zh} /><SpeakBtn text={line.zh} /></p>
          <span className="hm-pinyin">{line.pinyin}</span>
          {answered && <span className="cr-drill__vi">{line.meaning}</span>}
        </div>
      </div>
      <p className="cr-drill__ask">{t("careers.drill.reply")}</p>
    </>
  );
}

/** Đề: câu của người kia (nghe-đáp) hoặc câu có chỗ trống (điền từ). */
function Prompt({ r, answered }: { readonly r: Round; readonly answered: boolean }): ReactNode {
  const t = useCareersT();
  const { d } = r;
  if (d.kind === "reply" && d.line) return <SaidLine line={d.line} answered={answered} />;
  return <><p className="cr-drill__ask">{t("careers.drill.fill")}</p><FillLine q={d.q ?? ""} filled={answered ? (r.options[r.answer] ?? null) : null} /></>;
}

const STATE_CLASS = new Map([["idle", "cr-option cr-drill__opt"], ["right", "cr-option cr-drill__opt is-right"], ["wrong", "cr-option cr-drill__opt is-wrong"], ["dim", "cr-option cr-drill__opt is-dim"]]);

/** Một phương án: nút chữ cái chọn đáp án; chữ tra được từng từ (bấm vào từ = tra, bấm chỗ khác = chọn). */
function Option({ text, k, picked, answer, onPick }: { readonly text: string; readonly k: number; readonly picked: number | null; readonly answer: number; readonly onPick: () => void }): ReactNode {
  const t = useCareersT();
  const state = picked === null ? "idle" : k === answer ? "right" : picked === k ? "wrong" : "dim";
  const key = KEYS.at(k) ?? String(k + 1);
  const pickUnlessWord = (e: MouseEvent): void => { if (picked === null && !(e.target instanceof Element && e.target.closest(".gl-w"))) onPick(); };
  return (
    <div className={STATE_CLASS.get(state) ?? "cr-option"}>
      <button type="button" className="cr-option__key" disabled={picked !== null} onClick={onPick} aria-label={t("careers.drill.pick", { key })} data-testid={k === answer ? "career-drill-right" : "career-drill-option"}>
        {state === "right" ? "✓" : state === "wrong" ? "✕" : key}
      </button>
      <span className="cr-option__text" lang="zh" onClick={pickUnlessWord}><Glossed text={text} /></span>
    </div>
  );
}

/** Sau khi trả lời: đúng/sai, câu chuẩn (pinyin, nghĩa, nghe) + giải thích. */
function Feedback({ d, ok }: { readonly d: CareerDrill; readonly ok: boolean }): ReactNode {
  const t = useCareersT();
  return (
    <div className={`cr-feedback${ok ? " is-right" : " is-wrong"}`} role="status" data-testid="career-drill-feedback">
      <div className="cr-feedback__head"><span className="cr-feedback__badge">{ok ? t("careers.drill.right", { xp: ARCADE_XP }) : t("careers.drill.wrong")}</span></div>
      <div className="cr-feedback__ex">
        <div className="cr-feedback__ex-head"><span className="cr-feedback__ex-zh" lang="zh"><Glossed text={d.full.zh} /></span><SpeakBtn text={d.full.zh} /></div>
        <span className="hm-pinyin">{d.full.pinyin}</span>
        <span className="cr-feedback__ex-vi">{d.full.meaning}</span>
      </div>
      <p className="cr-drill__note">💡 {d.note}</p>
    </div>
  );
}

/** Thanh tiến độ + mức Dễ/Vừa/Khó. */
function StepHead({ i, total, level, done }: { readonly i: number; readonly total: number; readonly level: number; readonly done: boolean }): ReactNode {
  const t = useCareersT();
  const pct = Math.round(((i + (done ? 1 : 0)) / total) * 100);
  return (
    <div className="cr-quiz__head">
      <p className="cr-quiz__step" role="status">{t("careers.drill.step", { n: i + 1, total })} <span className={`cr-drill__lv cr-drill__lv--${String(level)}`}>{t(`careers.drill.level${String(level)}`)}</span></p>
      <div className="cr-quiz__track" aria-hidden="true"><span className="cr-quiz__fill" style={{ width: `${String(pct)}%` }} /></div>
    </div>
  );
}

/** Bài tập tình huống của một bài (danh sách đã xếp dễ → khó lúc dựng gói). */
export function CareerDrills({ drills, title }: { readonly drills: readonly CareerDrill[]; readonly title: string }): ReactNode {
  const t = useCareersT();
  const [seed, setSeed] = useState(0);
  const rounds = useMemo(() => roundsOf(drills), [drills, seed]); // seed đổi khi bấm "Làm lại" → xáo lại phương án
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const r = rounds.at(i);
  if (!r) {
    return (
      <div className="ln-msg cr-quiz__done" role="status" data-testid="career-drill-done">
        <p>{t("careers.drill.done", { total: rounds.length, n: right, xp: right * ARCADE_XP })}</p>
        <button type="button" className="cp-button" onClick={() => { setSeed(seed + 1); setI(0); setRight(0); setPicked(null); }}>{t("careers.drill.again")}</button>
      </div>
    );
  }
  const last = i === rounds.length - 1;
  const choose = (k: number): void => {
    if (picked !== null) return;
    setPicked(k);
    const total = right + (k === r.answer ? 1 : 0);
    if (k === r.answer) setRight(total);
    if (last) { void awardXp("game", title, total * ARCADE_XP); askRating("section:career"); }
  };
  return (
    <div className="cr-quiz cr-drill" data-testid="career-drill">
      {i === 0 && picked === null && <p className="hm-note">{t("careers.drill.intro")}</p>}
      <StepHead i={i} total={rounds.length} level={r.d.level} done={picked !== null} />
      <Prompt r={r} answered={picked !== null} />
      <div className="cr-options cr-drill__opts">
        {r.options.map((o, k) => <Option key={o} text={o} k={k} picked={picked} answer={r.answer} onPick={() => { choose(k); }} />)}
      </div>
      {picked !== null && <Feedback d={r.d} ok={picked === r.answer} />}
      {picked !== null && <button type="button" className="hm-play cr-next" onClick={() => { setPicked(null); setI(i + 1); }} data-testid="career-drill-next">{t("careers.next")} →</button>}
    </div>
  );
}
