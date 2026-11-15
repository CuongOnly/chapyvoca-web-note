/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-card.tsx
 * @purpose Thẻ một câu Luyện dịch: nhãn "Câu lặp lại · lần k/N", đề tiếng Việt (luyện nói + tắt "hiện tiếng Việt" → hiện chữ Hán + pinyin để đọc to), thanh thời gian (CSS transform, giảm chuyển động = chỉ số giây), hết giờ → hiện đáp án + đưa vào hàng lặp lại hoặc chỉ báo chậm (theo cài đặt), ô trả lời theo chế độ, rồi đáp án: chữ Hán + pinyin + 🔊 Nghe lại + Câu tiếp
 * @exports TranslateCard, CardResult
 * @reuses answer-type, answer-tiles, answer-speak, practice-settings, translate-model, shared/speak, app/learner (awardXp)
 * @standards UX-01 (một thao tác bắt buộc mỗi câu), rule 6 (lời lẽ tích cực, XP chỉ cộng), rule 8 (thời gian có chữ số giây, không chỉ màu; giảm chuyển động), MOB
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer, Rng } from "@classplay/contracts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { awardXp } from "../../app/learner";
import { canSpeak, speakZh } from "../shared/speak";
import { AnswerSpeak } from "./answer-speak";
import { AnswerTiles } from "./answer-tiles";
import { AnswerType } from "./answer-type";
import type { PracticeSettings } from "./practice-settings";
import type { RunEntry } from "./translate-model";

const XP_RIGHT = 5;
const XP_SPEAK = 3;
const SECOND_MS = 1000;

/** Kết quả một câu (gửi lên trang khi bấm Câu tiếp). */
export interface CardResult { readonly ok: boolean; readonly xp: number }
type Outcome = { readonly ok: boolean; readonly timedOut: boolean; readonly toPractise: number } | null;

interface Props { readonly entry: RunEntry; readonly settings: PracticeSettings; readonly rng: Rng; readonly t: Localizer["t"]; readonly onNext: (r: CardResult) => void }

/** Đếm ngược theo giây khi đang trả lời; 0 giây → onEnd một lần. Đổi giới hạn giữa chừng → đếm lại, tắt → bỏ. */
function useCountdown(limit: number, running: boolean, onEnd: () => void): number {
  const [left, setLeft] = useState(limit);
  const end = useRef(onEnd);
  end.current = onEnd; // luôn gọi bản mới nhất (cài đặt "khi hết giờ" đổi giữa chừng vẫn đúng)
  useEffect(() => {
    setLeft(limit);
    if (!running || limit <= 0) return undefined;
    const id = setInterval(() => { setLeft((s) => Math.max(0, s - 1)); }, SECOND_MS);
    return () => { clearInterval(id); };
  }, [limit, running]);
  useEffect(() => { if (running && limit > 0 && left === 0) end.current(); }, [left, running, limit]);
  return left;
}

/** Thanh thời gian. */
function TimerBar({ limit, left, slow, t }: { readonly limit: number; readonly left: number; readonly slow: boolean; readonly t: Localizer["t"] }): ReactNode {
  return (
    <div className={slow ? "pr-timer is-slow" : "pr-timer"} data-testid="timer">
      <span className="pr-timer__track" aria-hidden="true"><span className="pr-timer__fill" key={limit} style={{ animationDuration: `${String(limit)}s` }} /></span>
      <span className="pr-timer__text">{slow ? t("practice.slow") : t("practice.seconds", { n: left })}</span>
    </div>
  );
}

/** Đề bài. */
function Prompt({ entry, readZh, t }: { readonly entry: RunEntry; readonly readZh: boolean; readonly t: Localizer["t"] }): ReactNode {
  return (
    <div className="pr-prompt">
      {entry.repeat && <span className="pr-repeat" data-testid="repeat-tag">↻ {t("practice.repeat", { n: entry.repeat.attempt, total: entry.repeat.of })}</span>}
      <p className="pr-label">{t(readZh ? "practice.readAloud" : "practice.prompt")}</p>
      {readZh ? <p className="pr-vi" lang="zh">{entry.item.zh}<span className="pr-pinyin">{entry.item.pinyin}</span></p> : <p className="pr-vi" data-testid="prompt-vi">{entry.item.vi}</p>}
    </div>
  );
}

/** Đáp án + nghe lại + câu tiếp. */
function Reveal({ entry, outcome, xp, t, onNext }: { readonly entry: RunEntry; readonly outcome: NonNullable<Outcome>; readonly xp: number; readonly t: Localizer["t"]; readonly onNext: () => void }): ReactNode {
  const good = outcome.toPractise > 0 ? t("practice.passed", { n: xp, miss: outcome.toPractise }) : t("practice.good", { n: xp });
  const msg = outcome.timedOut ? t("practice.timeout") : outcome.ok ? good : t("practice.almost");
  return (
    <section className={outcome.ok ? "pr-reveal is-ok" : "pr-reveal"} aria-live="polite" data-testid="reveal">
      <p className="pr-verdict">{outcome.ok ? "✓ " : "↻ "}{msg}</p>
      <p className="pr-label">{t("practice.answer")}</p>
      <p className="pr-zh" lang="zh" data-testid="answer-zh">{entry.item.zh}</p>
      <p className="pr-pinyin" data-testid="answer-pinyin">{entry.item.pinyin}</p>
      <p className="hm-note">{entry.item.vi}</p>
      <div className="pr-actions">
        {canSpeak() && <button type="button" className="cp-button" onClick={() => { speakZh(entry.item.zh); }} data-testid="listen-again">{t("practice.listen")}</button>}
        <button type="button" className="cp-button cp-button--primary" onClick={onNext} autoFocus data-testid="next">{t("practice.next")}</button>
      </div>
    </section>
  );
}

/** Một câu. */
export function TranslateCard({ entry, settings, rng, t, onNext }: Props): ReactNode {
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [slow, setSlow] = useState(false);
  const mode = settings.mode;
  const xp = mode === "speak" ? XP_SPEAK : XP_RIGHT;
  const checked = (ok: boolean, toPractise = 0): void => {
    setOutcome({ ok, timedOut: false, toPractise });
    if (ok) void awardXp(mode === "speak" ? "speaking" : "review", t("practice.logLine"), xp);
  };
  const timeUp = (): void => { if (settings.onTimeout === "warn") setSlow(true); else setOutcome({ ok: false, timedOut: true, toPractise: 0 }); };
  const left = useCountdown(settings.timeLimit, outcome === null && !slow, timeUp);
  const locked = outcome !== null;
  const answer = mode === "tiles"
    ? <AnswerTiles item={entry.item} locked={locked} level={settings.tileLevel} speakOn={settings.speakTiles} rng={rng} t={t} onChecked={checked} />
    : mode === "speak"
      ? <AnswerSpeak item={entry.item} locked={locked} strictTone={settings.strictTone} autoMic={settings.autoMic} t={t} onChecked={checked} />
      : <AnswerType item={entry.item} locked={locked} web={settings.keyboard === "web"} speakOn={settings.speakTiles} rng={rng} t={t} onChecked={checked} />;
  return (
    <article className="hm-card pr-card" data-testid="translate-card">
      <Prompt entry={entry} readZh={mode === "speak" && !settings.speakShowVi} t={t} />
      {settings.timeLimit > 0 && outcome === null && <TimerBar limit={settings.timeLimit} left={left} slow={slow} t={t} />}
      {answer}
      {outcome && <Reveal entry={entry} outcome={outcome} xp={xp} t={t} onNext={() => { onNext({ ok: outcome.ok, xp: outcome.ok ? xp : 0 }); }} />}
    </article>
  );
}
