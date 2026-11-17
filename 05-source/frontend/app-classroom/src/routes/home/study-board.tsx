/**
 * @file 05-source/frontend/app-classroom/src/routes/home/study-board.tsx
 * @purpose "Bảng học tiếng Trung tương tác" chuẩn Holo-Bento 2026: 4 thẻ màu (tab bàn phím ←/→), bảng 3 cột trình bày dạng thẻ Bento Ấn Triện (Chữ Hán + pinyin pill · Nghĩa & Hán Việt · Ví dụ & nút loa sóng âm); dữ liệu nạp lười từ gói tiếng Trung
 * @exports StudyBoard
 * @reuses home/board-data, shared/zh-store, shared/speak, site/site-link, site/site-icons, shell-context
 * @standards WCAG tabs (role tablist/tab/tabpanel, mũi tên), rule 7 (lang="zh" cho chữ Hán), rule 13 (âm thanh luôn có chữ), MOB
 * @change openspec/changes/redesign-2026-bento-ui
 */
import type { KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import { isLockedLevel } from "@classplay/domain";
import { usePreferredLevel } from "../../app/account";
import { useT } from "../../app/shell-context";
import { canSpeak, speakZh } from "../shared/speak";
import { useLoad, zhPacks } from "../shared/zh-store";
import { Icon } from "../site/site-icons";
import { SiteLink } from "../site/site-link";
import { LockedHelp } from "../shared/locked-help";
import { BOARD_ROWS, BOARD_TABS, loadBoardRows, type BoardRow, type BoardTab } from "./board-data";

/** Nút nghe (ẩn khi máy không đọc được). */
function SpeakButton({ text, label }: { readonly text: string; readonly label: string }): ReactNode {
  if (!text || !canSpeak()) return null;
  return <button type="button" className="hm-speak" aria-label={label} onClick={() => { speakZh(text); }}><Icon name="speak" size={24} /></button>;
}

/** Ô ví dụ: nút nghe + câu (nhãn Ghép/Tách nếu có). */
function ExampleCell({ row }: { readonly row: BoardRow }): ReactNode {
  const t = useT();
  const ex = row.example;
  const say = ex?.zh || row.head;
  return (
    <td className="hm-cell hm-cell--ex">
      <SpeakButton text={say} label={t("home.board.listen", { text: say })} />
      {ex ? <span className="hm-ex">{ex.tag && <b className="hm-tag">{ex.tag}</b>}<span lang="zh">{ex.zh}</span><span className="hm-pinyin">{ex.pinyin}</span><span>{ex.vi}</span></span> : <span className="hm-note">—</span>}
    </td>
  );
}

/** Một dòng của bảng (hiển thị như thẻ Bento nổi). */
function Row({ row }: { readonly row: BoardRow }): ReactNode {
  const t = useT();
  return (
    <tr className="hm-row">
      <td className="hm-cell hm-cell--word">
        <span className={row.sub ? "hm-hanzi" : "hm-rule"} lang={row.sub ? "zh" : undefined}>{row.head}</span>
        {row.sub && <span className="hm-pinyin">{row.sub}</span>}
      </td>
      <td className="hm-cell hm-cell--mean">
        <span className="hm-mean">{row.meaning}</span>
        {row.note && <span className="hm-note">{t("home.board.hanViet")}: {row.note}</span>}
      </td>
      <ExampleCell row={row} />
    </tr>
  );
}

/** Nội dung một thẻ (đang tải / lỗi / bảng). */
function Panel({ tab }: { readonly tab: BoardTab }): ReactNode {
  const t = useT();
  const preferred = usePreferredLevel();
  const level = preferred ?? tab.level;
  const data = useLoad(`${tab.id}-${preferred ?? "-"}`, () => loadBoardRows(zhPacks(), tab, preferred));
  if (data.state === "error") return <div className="hm-board__msg" role="alert"><p>{t("home.board.error")}</p>{isLockedLevel(level) && <LockedHelp level={level} />}</div>;
  const rows = data.state === "ready" ? data.value : null;
  return (
    <table className="hm-table" aria-busy={rows ? undefined : true}>
      <thead><tr><th scope="col">{t(tab.deck ? "home.board.colWord" : "home.board.colRule")}</th><th scope="col">{t("home.board.colMeaning")}</th><th scope="col">{t("home.board.colExample")}</th></tr></thead>
      <tbody>
        {rows ? rows.map((r) => <Row key={r.id} row={r} />)
          : Array.from({ length: BOARD_ROWS }, (_, i) => <tr key={i} className="hm-row hm-row--skel" aria-hidden="true"><td /><td /><td /></tr>)}
      </tbody>
    </table>
  );
}

/** Bảng học tương tác. */
export function StudyBoard(): ReactNode {
  const t = useT();
  const [active, setActive] = useState(0);
  const tab = BOARD_TABS.at(active) ?? BOARD_TABS.at(0);
  const onKey = (e: KeyboardEvent): void => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + BOARD_TABS.length) % BOARD_TABS.length;
    setActive(next);
    document.getElementById(`hm-tab-${String(next)}`)?.focus();
  };
  if (!tab) return null;
  return (
    <section className="hm-card hm-board" aria-labelledby="hm-board-h" data-testid="study-board">
      <h2 id="hm-board-h" className="hm-title">{t("home.board.title")}</h2>
      <div className="hm-tabs" role="tablist" aria-label={t("home.board.title")} onKeyDown={onKey}>
        {BOARD_TABS.map((b, i) => (
          <button key={b.id} id={`hm-tab-${String(i)}`} type="button" role="tab" className={`hm-tab hm-tab--${b.color}`} aria-selected={i === active}
            aria-controls="hm-board-panel" tabIndex={i === active ? 0 : -1} onClick={() => { setActive(i); }} data-testid={`board-tab-${b.id}`}>
            {t(`home.board.tab.${b.id}`)}
          </button>
        ))}
      </div>
      <div id="hm-board-panel" role="tabpanel" aria-labelledby={`hm-tab-${String(active)}`} className={`hm-panel hm-panel--${tab.color}`}>
        <Panel key={tab.id} tab={tab} />
        <SiteLink href={tab.href} className="hm-more">{t("home.board.more")} →</SiteLink>
      </div>
    </section>
  );
}
