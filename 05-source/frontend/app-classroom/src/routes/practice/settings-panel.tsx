/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/settings-panel.tsx
 * @purpose Ngăn "Cài đặt luyện dịch" (TAB 4 + số lần lặp lại câu sai) dạng hộp thoại: 3 cụm — Thời gian phản xạ (giới hạn mỗi câu, khi hết giờ), Gõ phím & ghép từ (đọc khi chọn, kiểu bàn phím, độ khó thẻ), Luyện nói (hiện tiếng Việt, chấm thanh, tự bật mic) — mỗi thay đổi áp ngay, không mất câu đang làm; Khôi phục mặc định; đóng bằng nút/Esc
 * @exports SettingsPanel, Choice
 * @reuses practice-settings (usePracticeSettings, updatePracticeSettings, resetPracticeSettings), @classplay/schemas/zh/practice-settings (PRACTICE_TIME_LIMITS), learn/learn-bits (Toggle)
 * @standards WCAG (dialog có nhãn, nút có aria-pressed, Esc đóng), MOB (nút ≥ 48 px, cuộn trong hộp trên điện thoại), rule 8
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { PRACTICE_TIME_LIMITS } from "@classplay/schemas/zh/practice-settings";
import { useEffect, useRef, type ReactNode } from "react";
import { Toggle } from "../learn/learn-bits";
import { resetPracticeSettings, updatePracticeSettings, usePracticeSettings, type PracticeSettings } from "./practice-settings";

const REPEATS = [1, 2, 3] as const;

/** Nhóm nút chọn một — dùng cả ở thanh điều khiển của trang (trạng thái bằng aria-pressed + viền, không chỉ màu). */
export function Choice<V extends string | number>({ label, value, options, onPick }: { readonly label: string; readonly value: V; readonly options: readonly (readonly [V, string])[]; readonly onPick: (v: V) => void }): ReactNode {
  return (
    <fieldset className="pr-set__row">
      <legend>{label}</legend>
      <div className="pr-seg">
        {options.map(([v, text]) => <button key={String(v)} type="button" className="pr-seg__btn" aria-pressed={value === v} onClick={() => { onPick(v); }}>{text}</button>)}
      </div>
    </fieldset>
  );
}

/** Cụm Thời gian phản xạ. */
function TimerGroup({ s, t }: { readonly s: PracticeSettings; readonly t: Localizer["t"] }): ReactNode {
  return (
    <section className="pr-set__group">
      <h3>{t("practice.set.timer")}</h3>
      <Choice label={t("practice.set.timeLimit")} value={s.timeLimit} options={PRACTICE_TIME_LIMITS.map((n) => [n, n === 0 ? t("practice.set.off") : t("practice.seconds", { n })] as const)} onPick={(timeLimit) => { updatePracticeSettings({ timeLimit }); }} />
      <Choice label={t("practice.set.onTimeout")} value={s.onTimeout} options={[["requeue", t("practice.set.requeue")], ["warn", t("practice.set.warn")]]} onPick={(onTimeout) => { updatePracticeSettings({ onTimeout }); }} />
    </section>
  );
}

/** Cụm Gõ phím & ghép từ. */
function TypingGroup({ s, t }: { readonly s: PracticeSettings; readonly t: Localizer["t"] }): ReactNode {
  return (
    <section className="pr-set__group">
      <h3>{t("practice.set.typing")}</h3>
      <Toggle on={s.speakTiles} onChange={(speakTiles) => { updatePracticeSettings({ speakTiles }); }} label={t("practice.set.speakTiles")} />
      <Choice label={t("practice.set.keyboard")} value={s.keyboard} options={[["device", t("practice.set.device")], ["web", t("practice.set.web")]]} onPick={(keyboard) => { updatePracticeSettings({ keyboard }); }} />
      <Choice label={t("practice.set.tileLevel")} value={s.tileLevel} options={[["phrase", t("practice.set.phrase")], ["char", t("practice.set.char")]]} onPick={(tileLevel) => { updatePracticeSettings({ tileLevel }); }} />
    </section>
  );
}

/** Cụm Luyện nói + số lần lặp lại. */
function SpeakGroup({ s, t }: { readonly s: PracticeSettings; readonly t: Localizer["t"] }): ReactNode {
  return (
    <section className="pr-set__group">
      <h3>{t("practice.set.speaking")}</h3>
      <Toggle on={s.speakShowVi} onChange={(speakShowVi) => { updatePracticeSettings({ speakShowVi }); }} label={t("practice.set.speakShowVi")} />
      <Toggle on={s.strictTone} onChange={(strictTone) => { updatePracticeSettings({ strictTone }); }} label={t("practice.set.strictTone")} testId="set-strict-tone" />
      <Toggle on={s.autoMic} onChange={(autoMic) => { updatePracticeSettings({ autoMic }); }} label={t("practice.set.autoMic")} />
      <Choice label={t("practice.set.repeats")} value={s.repeats} options={REPEATS.map((n) => [n, t("practice.set.times", { n })] as const)} onPick={(repeats) => { updatePracticeSettings({ repeats }); }} />
    </section>
  );
}

/** Hộp thoại cài đặt luyện dịch. */
export function SettingsPanel({ t, onClose }: { readonly t: Localizer["t"]; readonly onClose: () => void }): ReactNode {
  const s = usePracticeSettings();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="ln-dialog pr-set" aria-labelledby="pr-set-h" onClose={onClose} data-testid="practice-settings">
      <div className="ln-dialog__head"><h2 id="pr-set-h">{t("practice.settings")}</h2><button type="button" className="cp-button ln-close" onClick={() => ref.current?.close()}>{t("practice.set.close")}</button></div>
      <TimerGroup s={s} t={t} />
      <TypingGroup s={s} t={t} />
      <SpeakGroup s={s} t={t} />
      <div className="pr-actions"><button type="button" className="cp-button" onClick={resetPracticeSettings} data-testid="set-reset">{t("practice.set.reset")}</button></div>
    </dialog>
  );
}
