/**
 * @file 05-source/frontend/app-classroom/src/routes/league/league-page.tsx
 * @purpose Bảng thi đua công khai /thi-dua: chọn kỳ (tuần này / mọi lúc), lọc cấp HSK + bạn là ai; bục vinh danh 3 người đầu (mọc lên lần lượt, giảm chuyển động thì đứng yên), danh sách tới hạng 20, thẻ "hạng của bạn" (học viên) hoặc mời đăng nhập (khách) — chỉ cộng, không danh sách cuối bảng
 * @exports LeaguePage
 * @reuses @classplay/api-client (nạp lười: getLeague, getMyLeague), app/account, app/router, site/site-layout, shell-context
 * @standards rule 6 (không bêu tên, không điểm âm), rule 8 (giảm chuyển động), UX (một hành động chính), WCAG (radiogroup, bảng có tiêu đề), MOB, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { LEARNER_PERSONAS, ZH_LEVELS, type LeagueRow, type ZhLevel } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { useAccount } from "../../app/account";
import { navigate } from "../../app/router";
import { useT } from "../../app/shell-context";
import { SiteLayout } from "../site/site-layout";
import "../home/home.css";
import "../learn/learn.css";
import "./league.css";

type Period = "week" | "all";
type Persona = (typeof LEARNER_PERSONAS)[number];
interface Filters { readonly period: Period; readonly level: ZhLevel | null; readonly persona: Persona | null }
type Board = { readonly state: "loading" } | { readonly state: "error" } | { readonly state: "ready"; readonly rows: readonly LeagueRow[]; readonly total: number };
interface Mine { readonly rank: number | null; readonly xp: number; readonly sections: number; readonly total: number }

const api = () => import("@classplay/api-client");
const query = (f: Filters) => ({ period: f.period, ...(f.level ? { level: f.level } : {}), ...(f.persona ? { persona: f.persona } : {}) });

/** Nạp bảng + hạng của tôi khi bộ lọc đổi (kết quả cũ bị bỏ). */
function useBoard(f: Filters, learner: boolean): { readonly board: Board; readonly mine: Mine | null } {
  const [board, setBoard] = useState<Board>({ state: "loading" });
  const [mine, setMine] = useState<Mine | null>(null);
  useEffect(() => {
    const stop = new AbortController(); // đổi lọc nhanh: huỷ yêu cầu cũ; bảng cũ vẫn hiện tới khi có bảng mới (bục không vẽ lại)
    const live = (): boolean => !stop.signal.aborted;
    setMine(null);
    void api().then((m) => m.getLeague({ query: query(f) }, { signal: stop.signal })).then((r) => { if (live()) setBoard(r.ok ? { state: "ready", rows: r.value.rows, total: r.value.total } : { state: "error" }); }, () => { if (live()) setBoard({ state: "error" }); });
    if (learner) void api().then((m) => m.getMyLeague({ query: query(f) }, { signal: stop.signal })).then((r) => { if (live() && r.ok) setMine(r.value); }, () => undefined);
    return () => { stop.abort(); };
  }, [f, learner]);
  return { board, mine };
}

/** Một nhóm chip lọc (có "Tất cả"). */
function Chips<T extends string>({ label, items, value, onPick, text }: { readonly label: string; readonly items: readonly T[]; readonly value: T | null; readonly onPick: (v: T | null) => void; readonly text: (v: T) => string }): ReactNode {
  const t = useT();
  return (
    <div className="ln-chips lg-chips" role="radiogroup" aria-label={label}>
      <button type="button" role="radio" aria-checked={value === null} className="ln-chip" onClick={() => { onPick(null); }}>{t("league.all")}</button>
      {items.map((v) => <button key={v} type="button" role="radio" aria-checked={value === v} className="ln-chip" onClick={() => { onPick(v); }}>{text(v)}</button>)}
    </div>
  );
}

/** Tên hiển thị (ẩn tên → "Bạn học ẩn danh"). */
const nameOf = (r: LeagueRow, anon: string): string => r.name ?? anon;

/** Bục 3 người đầu (thứ tự 2 · 1 · 3). */
function Podium({ rows }: { readonly rows: readonly LeagueRow[] }): ReactNode {
  const t = useT();
  const order = [rows.at(1), rows.at(0), rows.at(2)];
  return (
    <ol className="lg-podium" aria-label={t("league.podium")}>
      {order.map((r, i) => r && (
        <li key={`${String(r.rank)}-${String(i)}`} className={`lg-step lg-step--${String(r.rank)}`}>
          <span className="lg-medal" aria-hidden="true">{r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : "🥉"}</span>
          <span className="lg-step__name">{nameOf(r, t("league.anon"))}</span>
          <span className="lg-step__xp">{t("league.xp", { n: r.xp })}</span>
          <span className="lg-step__block" aria-hidden="true">{r.rank}</span>
        </li>
      ))}
    </ol>
  );
}

/** Danh sách hạng 4–20. */
function Rest({ rows }: { readonly rows: readonly LeagueRow[] }): ReactNode {
  const t = useT();
  if (rows.length === 0) return null;
  return (
    <ol className="lg-list" start={rows.at(0)?.rank}>
      {rows.map((r, i) => (
        <li key={`${String(r.rank)}-${String(i)}`} className="lg-row">
          <span className="lg-row__rank">{r.rank}</span>
          <span className="lg-row__name">{nameOf(r, t("league.anon"))}<span className="lg-row__meta">{r.level === "0" ? t("account.level0") : `HSK ${r.level}`} · {t(`account.persona-${r.persona}`)}</span></span>
          <span className="lg-row__xp">{t("league.xp", { n: r.xp })}</span>
          <span className="lg-row__sec" title={t("league.sections")}>🏅 {r.sections}</span>
        </li>
      ))}
    </ol>
  );
}

/** Thẻ của tôi / mời đăng nhập. */
function MyCard({ mine, kind }: { readonly mine: Mine | null; readonly kind: string }): ReactNode {
  const t = useT();
  if (kind !== "learner") {
    return <div className="lg-me lg-me--guest"><p>{t("league.guest")}</p><button type="button" className="hm-play" onClick={() => { navigate("/ca-nhan"); }}>{t("league.join")}</button></div>;
  }
  return (
    <div className="lg-me" role="status" data-testid="league-me">
      <strong>{mine?.rank ? t("league.myRank", { rank: mine.rank, total: mine.total }) : t("league.noXpYet")}</strong>
      <span>{t("league.xp", { n: mine?.xp ?? 0 })} · 🏅 {mine?.sections ?? 0}</span>
    </div>
  );
}

/** Trang thi đua. */
export function LeaguePage(): ReactNode {
  const t = useT();
  const account = useAccount();
  const [f, setF] = useState<Filters>({ period: "week", level: null, persona: null });
  const { board, mine } = useBoard(f, account.kind === "learner");
  return (
    <SiteLayout testId="league-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("league.title")}</h1><p className="hm-lead">{t("league.lead")}</p></div>
      <section className="ln-panel lg-panel">
        <div className="lg-tabs" role="radiogroup" aria-label={t("league.period")}>
          {(["week", "all"] as const).map((p) => <button key={p} type="button" role="radio" aria-checked={f.period === p} className="lg-tab" onClick={() => { setF({ ...f, period: p }); }} data-testid={`league-${p}`}>{t(`league.period.${p}`)}</button>)}
        </div>
        <Chips label={t("account.level")} items={ZH_LEVELS} value={f.level} onPick={(level) => { setF({ ...f, level }); }} text={(v) => `HSK ${v}`} />
        <Chips label={t("account.persona")} items={LEARNER_PERSONAS} value={f.persona} onPick={(persona) => { setF({ ...f, persona }); }} text={(v) => t(`account.persona-${v}`)} />
        <MyCard mine={mine} kind={account.kind} />
        {board.state === "loading" && <p className="ln-msg" role="status">{t("learn.loading")}</p>}
        {board.state === "error" && <p className="ln-msg" role="alert">{t("league.error")}</p>}
        {board.state === "ready" && board.rows.length === 0 && <p className="ln-msg" data-testid="league-empty">{t("league.empty")}</p>}
        {board.state === "ready" && board.rows.length > 0 && <div data-testid="league-board"><Podium rows={board.rows.slice(0, 3)} /><Rest rows={board.rows.slice(3)} /></div>}
      </section>
    </SiteLayout>
  );
}
