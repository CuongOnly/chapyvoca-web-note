/**
 * @file 05-source/frontend/app-classroom/src/routes/home/daily-deck.tsx
 * @purpose Cụm "Holo-Bento Command Deck" đầu Trang chủ: Ngăn trái = Tiến độ mục tiêu ngày (Vòng SVG + NumberTicker XP/Streak + nút Học tiếp Shimmer); Ngăn phải = Thẻ lật 3D "Từ vựng hôm nay" tương tác tức thì
 * @exports DailyCommandDeck
 * @reuses shared/motion-primitives, shared/speak, site/site-link, site/site-icons, app/account (usePreferredLevel), shell-context
 * @standards CC-01, TS-01, UX-01, MOB-01..05 (nút ≥ 48 px, không tràn ở 320 px @200%), rule 7 (lang="zh"), rule 8
 * @change openspec/changes/redesign-2026-bento-ui
 */
import { useState, type ReactNode } from "react";
import { usePreferredLevel } from "../../app/account";
import { useT } from "../../app/shell-context";
import { NumberTicker, SpotlightCard } from "../shared/motion-primitives";
import { canSpeak, speakZh } from "../shared/speak";
import { Icon } from "../site/site-icons";
import { SiteLink } from "../site/site-link";

/** Dữ liệu từ vựng mẫu trong ngày (xoay vòng nhanh ngay tại Trang chủ). */
interface DailyWord {
  readonly zh: string;
  readonly py: string;
  readonly vi: string;
  readonly hv: string;
  readonly exZh: string;
  readonly exVi: string;
}

const FIRST_WORD: DailyWord = { zh: "加油", py: "jiā yóu", vi: "Cố lên! Tiếp thêm năng lượng", hv: "GIA DU", exZh: "学习汉语，一起加油！", exVi: "Học tiếng Trung, cùng cố lên!" };

const DAILY_WORDS: readonly DailyWord[] = [
  FIRST_WORD,
  { zh: "进步", py: "jìn bù", vi: "Tiến bộ, thăng tiến", hv: "TIẾN BỘ", exZh: "你每天都在进步。", exVi: "Mỗi ngày bạn đều tiến bộ." },
  { zh: "坚持", py: "jiān chí", vi: "Kiên trì, bền bỉ", hv: "KIÊN TRÌ", exZh: "坚持就是胜利。", exVi: "Kiên trì là chiến thắng." },
];

/** Vòng tiến độ XP SVG (0–100 XP mỗi cấp nhỏ). */
function XpRing({ xp }: { readonly xp: number }): ReactNode {
  const pct = Math.min(100, Math.max(8, xp % 100 || (xp > 0 ? 100 : 12)));
  const c = 150.8;
  return (
    <div className="hm-ring" aria-hidden="true">
      <svg className="hm-ring__svg" viewBox="0 0 60 60" width="58" height="58">
        <circle className="hm-ring__track" cx="30" cy="30" r={24} />
        <circle className="hm-ring__bar" cx="30" cy="30" r={24} strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} />
      </svg>
      <span className="hm-ring__icon"><Icon name="star" size={22} /></span>
    </div>
  );
}

/** Ngăn trái: Trạm chỉ huy mục tiêu ngày + CTA Học tiếp có vệt sáng Shimmer. */
function MissionPod({ xp, streak }: { readonly xp: number; readonly streak: number }): ReactNode {
  const t = useT();
  const preferred = usePreferredLevel();
  const href = preferred ? `/hoc/tu-vung?level=${preferred}` : "/hoc/tu-vung";
  const ctaText = preferred ? t("account.studyNow", { level: preferred }) : t("account.start");
  return (
    <SpotlightCard className="hm-deck__pod hm-deck__pod--mission" watermark="学">
      <div className="hm-deck__head">
        <span className="hm-deck__badge"><span className="hm-deck__pulse" aria-hidden="true" />{t("home.deck.badge")}</span>
        {preferred && <span className="hm-deck__hsk">HSK {preferred}</span>}
      </div>
      <div className="hm-deck__metrics">
        <div className="hm-deck__metric">
          <XpRing xp={xp} />
          <div className="hm-deck__mbody">
            <strong className="hm-deck__mval"><NumberTicker value={xp} suffix=" XP" /></strong>
            <span className="hm-deck__mlabel">{t("account.goal")}</span>
          </div>
        </div>
        <div className="hm-deck__metric hm-deck__metric--streak">
          <span className="hm-deck__flame" aria-hidden="true">🔥</span>
          <div className="hm-deck__mbody">
            <strong className="hm-deck__mval"><NumberTicker value={streak} /></strong>
            <span className="hm-deck__mlabel">{t("account.stat.streak")}</span>
          </div>
        </div>
      </div>
      <SiteLink href={href} className="hm-play hm-play--shimmer hm-deck__cta" testId="daily-resume-cta">
        <span>{ctaText}</span>
        <span aria-hidden="true">→</span>
      </SiteLink>
    </SpotlightCard>
  );
}

/** Ngăn phải: Thẻ lật 3D "Từ vựng hôm nay" tương tác tức thì. */
function WordOfTheDayPod(): ReactNode {
  const t = useT();
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const w = DAILY_WORDS[idx % DAILY_WORDS.length] ?? FIRST_WORD;
  return (
    <SpotlightCard className="hm-deck__pod hm-deck__pod--wotd" watermark="词">
      <div className="hm-deck__head">
        <span className="hm-deck__badge hm-deck__badge--jade">✦ {t("home.deck.wotdBadge")}</span>
        <div className="hm-deck__tools">
          {canSpeak() && <button type="button" className="hm-speak" aria-label={t("home.board.listen", { text: w.zh })} onClick={() => { speakZh(w.zh); }}><Icon name="speak" size={22} /></button>}
          <button type="button" className="hm-wotd__next" onClick={() => { setFlipped(false); setIdx((i) => (i + 1) % DAILY_WORDS.length); }} data-testid="daily-word-next">{t("learn.next")} <span className="hm-wotd__spin" aria-hidden="true">↻</span></button>
        </div>
      </div>
      <button type="button" className={`hm-wotd-card${flipped ? " is-flipped" : ""}`} aria-pressed={flipped} onClick={() => { setFlipped((f) => !f); }} data-testid="daily-word-card">
        <span className="hm-wotd__front">
          <span className="hm-wotd__zh" lang="zh">{w.zh}</span>
          <span className="hm-wotd__py">{w.py}</span>
        </span>
        <span className="hm-wotd__swap">{/* lời nhắc và mặt sau chung MỘT ô lưới: lật không đổi chiều cao thẻ (không xô) */}
          <span className="hm-wotd__hint" aria-hidden={flipped}>{t("review.tapToFlip")} ↻</span>
          <span className="hm-wotd__back" aria-hidden={!flipped}>
            <strong className="hm-wotd__vi" data-testid="daily-word-meaning">{w.vi}</strong>
            <span className="hm-wotd__hv">{t("home.board.hanViet")}: {w.hv}</span>
            <span className="hm-wotd__ex"><span lang="zh">{w.exZh}</span> — {w.exVi}</span>
          </span>
        </span>
      </button>
    </SpotlightCard>
  );
}

/** Cụm "Holo-Bento Command Deck" đầu Trang chủ. */
export function DailyCommandDeck({ xp, streak }: { readonly xp: number; readonly streak: number }): ReactNode {
  return (
    <section className="hm-deck" data-testid="daily-command-deck">
      <MissionPod xp={xp} streak={streak} />
      <WordOfTheDayPod />
    </section>
  );
}
