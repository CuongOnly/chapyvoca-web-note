/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx
 * @purpose Mảnh giao diện dùng chung của Góc học tập: chip cấp HSK (radio), ô tìm kiếm, phân trang (≤ 50 dòng/trang — không vẽ cả nghìn dòng), trạng thái đang tải/lỗi, nút nghe, nút sao
 * @exports LevelChips, SearchBox, Pager, PAGE_SIZE, pageOf, LoadState, SpeakBtn, StarBtn, Toggle, PREVIEW_VISIBLE, PreviewCurtain, BuyButton, AccessHold
 * @reuses learn/hsk-note, shared/{lock-banner,locked-help,pack-unlock,level-gate}, app/sale-open, shared/speak, site/site-icons, shell-context, shared/zh-store (Loadable)
 * @standards ALG-16 (không vẽ > 50 dòng), WCAG (radiogroup, nhãn, inert cho phần che), MOB (≥ 48 px), rule 13
 * @change openspec/changes/zh-learning, openspec/changes/fix-unlock-gate, openspec/changes/add-quick-plans, openspec/changes/add-kept-levels
 */
import { isLockedLevel } from "@classplay/domain";
import type { ZhLevel } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { useSaleOpen } from "../../app/sale-open";
import { useT } from "../../app/shell-context";
import { HskNote } from "./hsk-note";
import { Icon } from "../site/site-icons";
import { canSpeak, speakZh } from "../shared/speak";
import { LockBanner, useLockT } from "../shared/lock-banner";
import { LockedHelp } from "../shared/locked-help";
import { BuyPlanButton } from "../shared/buy-plan-button";
import { useKeptLevels, useUnlocked } from "../shared/pack-unlock";
import { useKeepFinishedLevels } from "../shared/keep-levels";
import { useLevelAccess, useLevelGate, type LevelGate } from "../shared/level-gate";
import type { Loadable } from "../shared/zh-store";
import "./learn.css";

/** Số dòng mỗi trang. */
export const PAGE_SIZE = 50;

/** Cắt một trang (trang tính từ 0, tự kẹp vào khoảng hợp lệ). */
export function pageOf<T>(items: readonly T[], page: number): { readonly rows: readonly T[]; readonly page: number; readonly pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const p = Math.min(Math.max(0, page), pages - 1);
  return { rows: items.slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE), page: p, pages };
}

/** Chip chọn cấp HSK (cấp bị khoá có 🔒 khi chưa mở khoá) + ghi chú cấp + dải Mở khoá. */
export function LevelChips({ levels, value, onChange }: { readonly levels: readonly ZhLevel[]; readonly value: ZhLevel; readonly onChange: (l: ZhLevel) => void }): ReactNode {
  const t = useT();
  const lt = useLockT();
  const unlocked = useUnlocked();
  const kept = useKeptLevels();
  const gate = useLevelGate();
  useKeepFinishedLevels(); // đang có gói + cấp đạt 100% → giữ vĩnh viễn (add-kept-levels)
  const [asked, setAsked] = useState<ZhLevel | null>(null); // cấp vừa bấm nhưng chưa đủ tiến độ → Chapy nhắc
  useEffect(() => { // cấp đang chọn (vd. lưu từ trước) chưa đủ tiến độ → về cấp cao nhất học được
    if (gate.reachable(value)) return;
    const ok = [...levels].reverse().find((l) => gate.reachable(l));
    if (ok) onChange(ok);
  }, [gate, value, levels, onChange]);
  const pick = (l: ZhLevel): void => { if (gate.reachable(l)) { setAsked(null); onChange(l); } else setAsked(l); };
  const shown = asked ?? (gate.reachable(value) ? null : value); // góc chỉ có cấp đang khoá (vd. Thương mại HSK 6) → Chapy nhắc luôn, không đợi bấm
  return (
    <>
      <div className="ln-chips" role="radiogroup" aria-label={t("learn.level")}>
        {levels.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={l === value} className="ln-chip" onClick={() => { pick(l); }} data-testid={`level-${l}`}>HSK {l}{(!gate.reachable(l) || (!unlocked && isLockedLevel(l) && !kept.includes(l))) && <span className="ln-chip__lock" aria-label={lt(gate.reachable(l) ? "lock.badge" : "lock.progressBadge")}> 🔒</span>}</button>
        ))}
      </div>
      {shown && <ProgressLock level={shown} gate={gate} />}
      {kept.includes(value) && <p className="ln-lock ln-lock--kept" role="status" data-testid="kept-note"><span className="ln-lock__icon" aria-hidden="true">🎉</span><span className="ln-lock__text">{lt("lock.kept", { level: value })}</span></p>}
      <HskNote level={value} />
      {!shown && !kept.includes(value) && <LockBanner level={value} />}
    </>
  );
}

/** Số dòng hiển thị rõ trước khi che mờ ở cấp bị khoá. */
export const PREVIEW_VISIBLE = 2;

/** Nút "Mở khóa full 100%" → trang Mua gói cũ (add-quick-plans); chưa mở bán / đã có gói thì ẩn. */
export function BuyButton({ testId }: { readonly testId: string }): ReactNode {
  const lt = useLockT();
  return <BuyPlanButton label={lt("lock.teaseCta")} testId={testId} />;
}

/** Lời dưới tiêu đề màn che: khoá tiến độ → học xong cấp trước (± mua gói); khoá trả phí → mua gói. */
function useCurtainNote(level: string, more: number, progress: boolean): string {
  const lt = useLockT();
  const gate = useLevelGate();
  const sale = useSaleOpen();
  const prev = gate.before(level);
  if (!progress || !prev) return lt("lock.curtainNote", { more });
  return lt(sale ? "lock.curtainProgressNote" : "lock.curtainProgressNoteFree", { more, need: gate.need, prev: prev.level });
}

/** Màn che sau 2 hàng đầu của cấp chưa mở (khoá tiến độ hoặc khoá trả phí) kèm lời trêu Chapy + nút mở khoá; `total` = tổng mục thật của cấp (manifest), phần bị che không bấm/Tab được (inert). */
export function PreviewCurtain({ level, total, children }: { readonly level: string; readonly total: number; readonly children: ReactNode }): ReactNode {
  const lt = useLockT();
  const access = useLevelAccess(level);
  const more = Math.max(0, total - PREVIEW_VISIBLE);
  const note = useCurtainNote(level, more, access === "progress");
  if ((access !== "progress" && access !== "paid") || more <= 0) return null;
  return (
    <div className="ln-curtain" data-testid="preview-curtain" data-lock={access}>
      <div className="ln-curtain__blur" aria-hidden="true" inert>{children}</div>
      <div className="ln-curtain__overlay" role="note">
        <span className="ln-curtain__chapy" aria-hidden="true">🐹</span>
        <p className="ln-curtain__text">
          <strong>{lt(access === "progress" ? "lock.curtainProgress" : "lock.curtainTitle", { level })}</strong>
          <span>{note}</span>
        </p>
        <BuyButton testId="curtain-unlock" />
      </div>
    </div>
  );
}

/** Chapy nhắc học xong cấp trước (đã mở bán gói → trêu thêm: hoặc mua gói mở full 100%). */
function ProgressLock({ level, gate }: { readonly level: ZhLevel; readonly gate: LevelGate }): ReactNode {
  const lt = useLockT();
  const sale = useSaleOpen();
  const prev = gate.before(level);
  if (!prev) return null;
  const tease = gate.mode === "progressive_or_paid" && sale;
  return (
    <div className="ln-lock ln-lock--progress" role="status" data-testid="progress-lock">
      <span className="ln-lock__icon" aria-hidden="true">🐹</span>
      <p className="ln-lock__text">
        <strong>{lt(tease ? "lock.tease" : "lock.progress", { level, prev: prev.level, need: gate.need })}</strong>
        <span>{lt("lock.progressNow", { done: prev.done, prev: prev.level })}</span>
      </p>
      <progress className="ln-lock__bar" max={gate.need} value={Math.min(prev.done, gate.need)} aria-hidden="true" />
      {tease && <BuyButton testId="progress-lock-buy" />}
    </div>
  );
}

/** Ô tìm kiếm (chữ Hán, pinyin không dấu, tiếng Việt). */
export function SearchBox({ value, onChange }: { readonly value: string; readonly onChange: (v: string) => void }): ReactNode {
  const t = useT();
  return (
    <label className="ln-search">
      <span className="cp-visually-hidden">{t("learn.search")}</span>
      <input type="search" value={value} placeholder={t("learn.searchHint")} maxLength={40} onChange={(e) => { onChange(e.target.value); }} data-testid="learn-search" />
    </label>
  );
}

/** Phân trang trước / sau. */
export function Pager({ page, pages, onChange }: { readonly page: number; readonly pages: number; readonly onChange: (p: number) => void }): ReactNode {
  const t = useT();
  if (pages <= 1) return null;
  return (
    <nav className="ln-pager" aria-label={t("learn.pages")}>
      <button type="button" className="cp-button" disabled={page === 0} onClick={() => { onChange(page - 1); }}>← {t("learn.prev")}</button>
      <span className="ln-pager__at">{t("learn.page", { n: page + 1, total: pages })}</span>
      <button type="button" className="cp-button" disabled={page >= pages - 1} onClick={() => { onChange(page + 1); }} data-testid="page-next">{t("learn.next")} →</button>
    </nav>
  );
}

/** Giữ chỗ khi chưa biết cấp có bị khoá không (không vẽ cả danh sách rồi co lại). */
export function AccessHold(): ReactNode {
  const t = useT();
  return <p className="ln-msg ln-msg--hold" role="status">{t("learn.loading")}</p>;
}

/** Đang tải / lỗi (null = đã sẵn sàng → người gọi tự vẽ). */
export function LoadState<T>({ data, level }: { readonly data: Loadable<T>; readonly level?: string }): ReactNode {
  const t = useT();
  if (data.state === "loading") return <p className="ln-msg ln-msg--hold" role="status">{t("learn.loading")}</p>; // giữ chỗ: đổi cấp không làm trang co lại rồi giãn (chân trang không nhảy)
  if (data.state !== "error") return null;
  return (
    <div className="ln-msg" role="alert">
      <p>{t("home.board.error")}</p>
      {level !== undefined && isLockedLevel(level) && <LockedHelp level={level} />}
    </div>
  );
}

/** Nút nghe (ẩn khi máy không đọc được). */
export function SpeakBtn({ text }: { readonly text: string }): ReactNode {
  const t = useT();
  if (!text || !canSpeak()) return null;
  return <button type="button" className="hm-speak" aria-label={t("home.board.listen", { text })} onClick={(e) => { e.stopPropagation(); speakZh(text); }}><Icon name="speak" size={24} /></button>;
}

/** Nút sao (đánh dấu để ôn riêng). */
export function StarBtn({ on, onToggle }: { readonly on: boolean; readonly onToggle: () => void }): ReactNode {
  const t = useT();
  return (
    <button type="button" className="ln-star" aria-pressed={on} aria-label={t(on ? "learn.unstar" : "learn.star")} onClick={(e) => { e.stopPropagation(); onToggle(); }}>
      <Icon name="star" size={22} />
    </button>
  );
}

/** Nút bật/tắt lớn (thay checkbox nhỏ: vùng chạm ≥ 48 px, aria-pressed). */
export function Toggle({ on, onChange, label, testId }: { readonly on: boolean; readonly onChange: (on: boolean) => void; readonly label: string; readonly testId?: string }): ReactNode {
  return (
    <button type="button" className="ln-toggle" aria-pressed={on} onClick={() => { onChange(!on); }} data-testid={testId}>
      <span className="ln-toggle__box" aria-hidden="true">{on ? "✓" : ""}</span>{label}
    </button>
  );
}
