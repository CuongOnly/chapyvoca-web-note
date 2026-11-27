/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-page.tsx
 * @purpose Trang Luyện dịch (/luyen-dich): chọn nguồn câu (mẫu câu giao tiếp / câu ví dụ theo từ vựng), cấp HSK, cách trả lời (Gõ phím / Ghép từ / Luyện nói — đổi giữa chừng không mất câu), nút ⚙ Cài đặt; phiên N câu theo cài đặt quản trị (dễ → khó, tiếp từ chỗ đã dừng, hết cấp → mời lên cấp; hoặc ngẫu nhiên), câu sai quay lại đủ N lần, đếm câu + XP; tổng kết có Luyện tiếp
 * @exports TranslatePage
 * @reuses translate-source, practice-progress, app/site-settings-context, translate-model, translate-card, settings-panel, practice-settings, practice-t, shared/zh-store (useLoad), learn/learn-bits (LevelChips, LoadState), review/review-model (newRng), site/site-layout
 * @standards UX-01, rule 6 (tổng kết chỉ khen, XP chỉ cộng), MOB (320 px, nút ≥ 48 px), CC (một trách nhiệm: điều phối trang)
 * @change openspec/changes/add-practice-translate, openspec/changes/fix-unlock-gate
 */
import type { Localizer, Rng } from "@classplay/contracts";
import { PRACTICE_TIME_LIMITS, ZH_LEVELS, type ZhLevel } from "@classplay/schemas";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { LevelChips, LoadState } from "../learn/learn-bits";
import { useLevelAccess } from "../shared/level-gate";
import { newRng } from "../review/review-model";
import { useLoad } from "../shared/zh-store";
import { SiteLayout } from "../site/site-layout";
import { usePracticeSettings, updatePracticeSettings, type PracticeSettings } from "./practice-settings";
import { usePracticeT } from "./practice-t";
import { Choice, SettingsPanel } from "./settings-panel";
import { TranslateCard, type CardResult } from "./translate-card";
import { answerRun, currentOf, startRun, type Run, type TranslateItem } from "./translate-model";
import { askRating } from "../../app/rating-ask";
import { useSiteSettings } from "../../app/site-settings-context";
import { progressKey, readCursor, saveCursor } from "./practice-progress";
import { recordPractice } from "./practice-record";
import { loadBatch, practicePlan, sentenceLevels, type Batch, type PracticePlan } from "./translate-source";
import "../learn/learn.css";
import "./practice.css";

/** Thanh điều khiển: nguồn, cấp, cách trả lời, cài đặt. */
function Controls({ s, levels, t, onSettings, onLevel }: { readonly s: PracticeSettings; readonly levels: readonly (typeof ZH_LEVELS)[number][]; readonly t: Localizer["t"]; readonly onSettings: () => void; readonly onLevel: (l: ZhLevel) => void }): ReactNode {
  return (
    <div className="hm-card pr-controls">
      <Choice label={t("practice.source")} value={s.source} options={[["sentences", t("practice.source.sentences")], ["examples", t("practice.source.examples")]]} onPick={(source) => { updatePracticeSettings({ source }); }} />
      <LevelChips levels={[...levels]} value={s.level} onChange={onLevel} />
      <Choice label={t("practice.mode")} value={s.mode} options={[["type", t("practice.mode.type")], ["tiles", t("practice.mode.tiles")], ["speak", t("practice.mode.speak")]]} onPick={(mode) => { updatePracticeSettings({ mode }); }} />
      <Choice label={t("practice.set.timeLimit")} value={s.timeLimit} options={PRACTICE_TIME_LIMITS.map((n) => [n, n === 0 ? t("practice.set.off") : t("practice.seconds", { n })] as const)} onPick={(timeLimit) => { updatePracticeSettings({ timeLimit }); }} />
      <button type="button" className="cp-button pr-gear" onClick={onSettings} data-testid="open-settings">{t("practice.settings")}</button>
    </div>
  );
}

/** Hướng tiếp theo khi xong phiên. */
interface After { readonly batch: Batch; readonly plan: PracticePlan; readonly nextLevel: ZhLevel | null; readonly onAgain: () => void; readonly onLevel: (l: ZhLevel) => void; readonly onFinish: () => void }

/** Nút sau phiên: hết cấp → "Lên HSK …" (nếu có cấp sau) + "Luyện lại từ đầu"; chưa hết → "Luyện tiếp N câu". */
function DoneActions({ after, levelDone, t }: { readonly after: After; readonly levelDone: boolean; readonly t: Localizer["t"] }): ReactNode {
  const up = levelDone ? after.nextLevel : null;
  return (
    <div className="pr-done-actions">
      {up !== null && <button type="button" className="cp-button cp-button--primary" onClick={() => { after.onLevel(up); }} data-testid="practice-next-level">{t("practice.nextLevel", { level: up })}</button>}
      <button type="button" className={up === null ? "cp-button cp-button--primary" : "cp-button"} onClick={after.onAgain} autoFocus data-testid="practice-again">{levelDone ? t("practice.restart") : t("practice.again", { n: after.plan.size })}</button>
    </div>
  );
}

/** Tổng kết phiên: hết cấp → mời lên cấp hoặc luyện lại từ đầu; chưa hết → luyện tiếp N câu kế tiếp. */
function Done({ run, xp, t, after }: { readonly run: Run; readonly xp: number; readonly t: Localizer["t"]; readonly after: After }): ReactNode {
  const levelDone = after.plan.order === "progressive" && after.batch.finished;
  const { onFinish } = after;
  useEffect(() => { onFinish(); }, [onFinish]); // xong phiên mới lưu tiến độ (rời giữa chừng → lần sau làm lại đúng lô này)
  return (
    <section className="hm-card pr-done" data-testid="practice-done">
      <p className="pr-verdict">🎉 {t("practice.done", { n: run.correct, xp })}</p>
      {run.wrong > 0 && <p className="hm-note">{t("practice.doneNote")}</p>}
      {levelDone && <p className="hm-note" data-testid="practice-level-done">{t("practice.levelDone", { n: after.batch.next })}</p>}
      <DoneActions after={after} levelDone={levelDone} t={t} />
    </section>
  );
}

/** Một phiên trên danh sách câu đã chọn. */
function Session({ items, rng, s, t, after }: { readonly items: readonly TranslateItem[]; readonly rng: Rng; readonly s: PracticeSettings; readonly t: Localizer["t"]; readonly after: After }): ReactNode {
  const [run, setRun] = useState(() => startRun(items, s.repeats));
  const [xp, setXp] = useState(0);
  const [turn, setTurn] = useState(0);
  useEffect(() => { setRun((r) => ({ ...r, repeats: s.repeats })); }, [s.repeats]); // đổi số lần lặp áp cho câu sai từ giờ
  const entry = currentOf(run);
  if (items.length === 0) return <p className="hm-card hm-note">{t("practice.empty")}</p>;
  if (!entry) return <Done run={run} xp={xp} t={t} after={after} />;
  const fresh = run.queue.filter((e) => !e.repeat).length;
  const next = (r: CardResult): void => {
    void recordPractice(s.source, s.level, entry.item, r.ok); // đúng ở đây cũng tính "đã học" (mẫu câu / từ trong câu ví dụ)
    setRun((x) => answerRun(x, r.ok)); setXp((v) => v + r.xp); setTurn((n) => n + 1);
  };
  return (
    <>
      <p className="pr-progress" role="status" data-testid="practice-progress">{t("practice.progress", { n: Math.min(items.length, items.length - fresh + (entry.repeat ? 0 : 1)), total: items.length })} · {t("practice.score", { n: run.correct })} · ⭐ {xp} XP</p>
      <TranslateCard key={turn} entry={entry} settings={s} rng={rng} t={t} onNext={next} />
    </>
  );
}

/** Phiên của một lô câu: hiện vị trí trong cấp; XONG phiên → lưu vị trí kế tiếp (hết cấp → về đầu). */
function BatchView({ batch, after, rng, s, t, progressKey: pk }: { readonly batch: Batch; readonly after: After; readonly rng: Rng; readonly s: PracticeSettings; readonly t: Localizer["t"]; readonly progressKey: string }): ReactNode {
  const save = after.plan.order === "progressive";
  const onFinish = useCallback(() => { if (save) void saveCursor(pk, batch.finished ? 0 : batch.next); askRating("section:translate"); }, [save, pk, batch]); // xong một lượt luyện → Chapy xin đánh giá
  const wrapped: After = { ...after, onFinish };
  return (
    <>
      {save && batch.items.length > 0 && <p className="hm-note pr-range" data-testid="practice-range">{t("practice.range", { from: batch.start + 1, to: batch.next, total: batch.total })}</p>}
      <Session items={batch.items} rng={rng} s={s} t={t} after={wrapped} />
    </>
  );
}

/** Chọn cấp HSK xong → khi câu đã nạp, cuộn xuống khung luyện (giảm chuyển động → nhảy thẳng, không trượt). */
function useJumpToStage(ready: boolean): { readonly stage: RefObject<HTMLDivElement | null>; readonly jump: RefObject<boolean> } {
  const stage = useRef<HTMLDivElement>(null);
  const jump = useRef(false);
  useEffect(() => {
    if (!ready || !jump.current) return;
    jump.current = false;
    const still = document.documentElement.dataset["motion"] === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  });
  return { stage, jump };
}

/** Trang Luyện dịch. */
export function TranslatePage(): ReactNode {
  const t = usePracticeT();
  const s = usePracticeSettings();
  const [round, setRound] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const levels = s.source === "sentences" ? sentenceLevels() : ZH_LEVELS;
  const level = levels.includes(s.level) ? s.level : "1";
  const rng = useMemo(() => newRng(), [round, s.source, level]); // phiên mới = dãy ngẫu nhiên mới
  const plan = practicePlan(useSiteSettings());
  const key = progressKey(s.source, level);
  const data = useLoad(`${key}:${plan.order}:${String(plan.size)}:${String(plan.maxChars)}:${String(round)}`, async () => loadBatch({ source: s.source, level, plan, cursor: await readCursor(key) }, rng));
  const nextLevel = levels.at(levels.indexOf(level) + 1) ?? null;
  const { stage, jump } = useJumpToStage(data.state === "ready");
  const access = useLevelAccess(level);
  const blocked = access === "progress" || access === "loading"; // cấp chưa mở (hoặc chưa biết): Chapy nhắc ở LevelChips, không cho luyện
  const after = (batch: Batch): After => ({
    batch, plan, nextLevel,
    onAgain: () => { setRound((n) => n + 1); },
    onLevel: (l) => { updatePracticeSettings({ level: l }); },
    onFinish: () => undefined, // BatchView thay bằng hàm lưu tiến độ
  });
  return (
    <SiteLayout testId="translate-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("practice.title")}</h1><p className="hm-lead">{t("practice.lead")}</p></div>
      <Controls s={{ ...s, level }} levels={levels} t={t} onSettings={() => { setSettingsOpen(true); }} onLevel={(l) => { jump.current = true; updatePracticeSettings({ level: l }); }} />
      {settingsOpen && <SettingsPanel t={t} onClose={() => { setSettingsOpen(false); }} />}
      <div className="pr-stage" ref={stage}>
        {blocked ? null : data.state === "ready"
          ? <BatchView key={`${key}:${String(round)}`} batch={data.value} after={after(data.value)} rng={rng} s={s} t={t} progressKey={key} />
          : <LoadState data={data} level={level} />}
      </div>
    </SiteLayout>
  );
}
