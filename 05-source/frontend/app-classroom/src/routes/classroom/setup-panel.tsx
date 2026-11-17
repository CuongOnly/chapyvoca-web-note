/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/setup-panel.tsx
 * @purpose Bảng thiết lập của giáo viên cạnh vùng game: thẻ lớp học (slot), khối lớp, nền tối, chế độ yên tĩnh, danh sách trò chơi (ghi rõ "Sắp có")
 * @exports SetupPanel
 * @reuses shell-context, ui THEME_IDS
 * @standards UX-01..03, MOB-01..05, rule 8 (trạng thái bật = ✓ + gạch chân, không chỉ dựa vào màu)
 * @change openspec/changes/single-page-classroom
 */
import type { GradeBand } from "@classplay/contracts";
import { THEME_IDS } from "@classplay/ui";
import type { ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { GAMES } from "../../host/registry";
import { gameEnabled } from "../../app/site-settings";
import { useSiteSettings } from "../../app/site-settings-context";
import { LessonOptionsCard } from "../../features/lesson-run";

const isBand = (v: string): v is GradeBand => THEME_IDS.some((id) => id === v);
/** Game đang phát triển (hiện "Sắp có" cho tới khi vào registry). */
const UPCOMING = [["match", "⚗️"]] as const;

/** Tùy chọn hiển thị. */
function DisplayOptions(): ReactNode {
  const { state, t, update } = useShell();
  return (
    <section className="cp-card cp-stack" aria-labelledby="cr-display-h">
      <h2 id="cr-display-h">{t("console.display")}</h2>
      <label className="cp-field">
        <span>{t("console.theme")}</span>
        <select className="cp-select" data-testid="theme-select" value={state.gradeBand}
          onChange={(e) => { if (isBand(e.target.value)) update({ gradeBand: e.target.value }); }}>
          {THEME_IDS.map((id) => <option key={id} value={id}>{t(`theme.${id}`)}</option>)}
        </select>
      </label>
      <div className="cp-toolbar">
        <button className="cp-button cp-toggle" type="button" data-testid="scheme-toggle" aria-pressed={state.scheme === "dark"}
          onClick={() => { update({ scheme: state.scheme === "dark" ? "light" : "dark" }); }}>{t("console.darkScheme")}</button>
        <button className="cp-button cp-toggle" type="button" data-testid="quiet-toggle" aria-pressed={state.quiet}
          onClick={() => { update({ quiet: !state.quiet }); }}>{t("console.quiet")}</button>
      </div>
    </section>
  );
}

/** Thẻ chọn trò chơi (việc chính của giáo viên → đứng đầu lưới). */
function GamesCard(props: { readonly gameId: string | null; readonly onPickGame: (id: string | null) => void }): ReactNode {
  const { t } = useShell();
  const site = useSiteSettings();
  const games = GAMES.filter((g) => gameEnabled(site, g.id)); // quản trị có thể tắt từng trò chơi
  return (
    <section className="cp-card cp-stack cr-card--games" aria-labelledby="cr-games-h">
      <h2 id="cr-games-h">{t("classroom.games")}</h2>
      <ul className="cr-games">
        {games.map((g) => (
          <li key={g.id} className="cr-game">
            <button type="button" className="cp-button cp-toggle cr-game__pick" aria-pressed={props.gameId === g.id} data-testid={`pick-${g.id}`}
              onClick={() => { props.onPickGame(props.gameId === g.id ? null : g.id); }}>
              <span aria-hidden="true">{g.icon}</span> {t(g.titleKey)}
            </button>
          </li>
        ))}
        {UPCOMING.filter(([g]) => !GAMES.some((e) => e.id.includes(g))).map(([g, icon]) => (
          <li key={g} className="cr-game">
            <span aria-hidden="true">{icon}</span>
            <span className="cr-game__name">{t(`landing.games.${g}.title`)}</span>
            <span className="lp-badge">{t("landing.games.soon")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Bảng thiết lập dưới vùng chiếu, các thẻ xếp NGANG thành lưới (không bao giờ nằm trong phần tử toàn màn hình, nên không có thông tin riêng nào bị chiếu lên). */
export function SetupPanel(props: { readonly gameId: string | null; readonly onPickGame: (id: string | null) => void; readonly roster?: ReactNode; readonly questions?: ReactNode; readonly sync?: ReactNode; readonly volunteers?: ReactNode; readonly remote?: ReactNode; readonly attendance?: ReactNode }): ReactNode {
  const { t } = useShell();
  return (
    <aside className="cr-panel" aria-label={t("classroom.setup")}>
      <GamesCard gameId={props.gameId} onPickGame={props.onPickGame} />
      {props.roster}
      {props.questions}
      <LessonOptionsCard />
      {props.attendance}
      {props.volunteers}
      {props.remote}
      <DisplayOptions />
      {props.sync}
    </aside>
  );
}
