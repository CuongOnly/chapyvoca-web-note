/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-page.tsx
 * @purpose Trang Luyện dịch (/luyen-dich): chọn nguồn câu (mẫu câu giao tiếp / câu ví dụ theo từ vựng), cấp HSK, cách trả lời (Gõ phím / Ghép từ / Luyện nói — đổi giữa chừng không mất câu), nút ⚙ Cài đặt; phiên 10 câu xáo ngẫu nhiên, câu sai quay lại đủ N lần, đếm câu + XP; tổng kết có Luyện tiếp
 * @exports TranslatePage
 * @reuses translate-source, translate-model, translate-card, settings-panel, practice-settings, practice-t, shared/zh-store (useLoad), learn/learn-bits (LevelChips, LoadState), review/review-model (newRng), site/site-layout
 * @standards UX-01, rule 6 (tổng kết chỉ khen, XP chỉ cộng), MOB (320 px, nút ≥ 48 px), CC (một trách nhiệm: điều phối trang)
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer, Rng } from "@classplay/contracts";
import { ZH_LEVELS } from "@classplay/schemas";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { LevelChips, LoadState } from "../learn/learn-bits";
import { newRng } from "../review/review-model";
import { useLoad } from "../shared/zh-store";
import { SiteLayout } from "../site/site-layout";
import { usePracticeSettings, updatePracticeSettings, type PracticeSettings } from "./practice-settings";
import { usePracticeT } from "./practice-t";
import { Choice, SettingsPanel } from "./settings-panel";
import { TranslateCard, type CardResult } from "./translate-card";
import { answerRun, currentOf, startRun, type Run, type TranslateItem } from "./translate-model";
import { loadTranslateItems, sentenceLevels } from "./translate-source";
import "../learn/learn.css";
import "./practice.css";

/** Thanh điều khiển: nguồn, cấp, cách trả lời, cài đặt. */
function Controls({ s, levels, t, onSettings }: { readonly s: PracticeSettings; readonly levels: readonly (typeof ZH_LEVELS)[number][]; readonly t: Localizer["t"]; readonly onSettings: () => void }): ReactNode {
  return (
    <div className="hm-card pr-controls">
      <Choice label={t("practice.source")} value={s.source} options={[["sentences", t("practice.source.sentences")], ["examples", t("practice.source.examples")]]} onPick={(source) => { updatePracticeSettings({ source }); }} />
      <LevelChips levels={[...levels]} value={s.level} onChange={(level) => { updatePracticeSettings({ level }); }} />
      <Choice label={t("practice.mode")} value={s.mode} options={[["type", t("practice.mode.type")], ["tiles", t("practice.mode.tiles")], ["speak", t("practice.mode.speak")]]} onPick={(mode) => { updatePracticeSettings({ mode }); }} />
      <button type="button" className="cp-button pr-gear" onClick={onSettings} data-testid="open-settings">{t("practice.settings")}</button>
    </div>
  );
}

/** Tổng kết phiên. */
function Done({ run, xp, t, onAgain }: { readonly run: Run; readonly xp: number; readonly t: Localizer["t"]; readonly onAgain: () => void }): ReactNode {
  return (
    <section className="hm-card pr-done" data-testid="practice-done">
      <p className="pr-verdict">🎉 {t("practice.done", { n: run.correct, xp })}</p>
      {run.wrong > 0 && <p className="hm-note">{t("practice.doneNote")}</p>}
      <button type="button" className="cp-button cp-button--primary" onClick={onAgain} autoFocus data-testid="practice-again">{t("practice.again")}</button>
    </section>
  );
}

/** Một phiên trên danh sách câu đã chọn. */
function Session({ items, rng, s, t, onAgain }: { readonly items: readonly TranslateItem[]; readonly rng: Rng; readonly s: PracticeSettings; readonly t: Localizer["t"]; readonly onAgain: () => void }): ReactNode {
  const [run, setRun] = useState(() => startRun(items, s.repeats));
  const [xp, setXp] = useState(0);
  const [turn, setTurn] = useState(0);
  useEffect(() => { setRun((r) => ({ ...r, repeats: s.repeats })); }, [s.repeats]); // đổi số lần lặp áp cho câu sai từ giờ
  const entry = currentOf(run);
  if (items.length === 0) return <p className="hm-card hm-note">{t("practice.empty")}</p>;
  if (!entry) return <Done run={run} xp={xp} t={t} onAgain={onAgain} />;
  const fresh = run.queue.filter((e) => !e.repeat).length;
  const next = (r: CardResult): void => { setRun((x) => answerRun(x, r.ok)); setXp((v) => v + r.xp); setTurn((n) => n + 1); };
  return (
    <>
      <p className="pr-progress" role="status" data-testid="practice-progress">{t("practice.progress", { n: Math.min(items.length, items.length - fresh + (entry.repeat ? 0 : 1)), total: items.length })} · {t("practice.score", { n: run.correct })} · ⭐ {xp} XP</p>
      <TranslateCard key={turn} entry={entry} settings={s} rng={rng} t={t} onNext={next} />
    </>
  );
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
  const data = useLoad(`${s.source}:${level}:${String(round)}`, () => loadTranslateItems(s.source, level, rng));
  return (
    <SiteLayout testId="translate-ready" narrow>
      <div className="hm-hello"><h1 className="hm-h1">{t("practice.title")}</h1><p className="hm-lead">{t("practice.lead")}</p></div>
      <Controls s={{ ...s, level }} levels={levels} t={t} onSettings={() => { setSettingsOpen(true); }} />
      {settingsOpen && <SettingsPanel t={t} onClose={() => { setSettingsOpen(false); }} />}
      {data.state === "ready"
        ? <Session key={`${s.source}:${level}:${String(round)}`} items={data.value} rng={rng} s={s} t={t} onAgain={() => { setRound((n) => n + 1); }} />
        : <LoadState data={data} />}
    </SiteLayout>
  );
}
