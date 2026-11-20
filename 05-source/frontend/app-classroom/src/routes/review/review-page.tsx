/**
 * @file 05-source/frontend/app-classroom/src/routes/review/review-page.tsx
 * @purpose Trang Ôn tập (/on-tap): chọn nguồn (4 bộ từ, mẫu câu, ngữ pháp) + cấp + số thẻ (+ chỉ từ có sao) → thẻ lật (mặt trước chữ Hán, lật xem pinyin/nghĩa/ví dụ) → "Chưa nhớ" (+2) / "Nhớ rồi" (+10) → tổng kết có Chapy; phím: Cách = lật, ← / → = chấm
 * @exports ReviewPage
 * @reuses review/review-model, learn/{learn-tabs,learn-bits}, shared/zh-store, site/site-layout, shell-context, @classplay/content/zh
 * @standards UX-01 (một thao tác/thẻ, phím tắt), rule 6 (không chữ chê), rule 8 (lật = xoay 3D, giảm chuyển động = đổi ngay), MOB
 * @change openspec/changes/zh-learning
 */
import type { ZhExample, ZhPracticeExample } from "@classplay/content/zh";
import { ok, type ZhLevel } from "@classplay/schemas";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { askRating } from "../../app/rating-ask";
import { useT } from "../../app/shell-context";
import { LevelChips, LoadState, SpeakBtn, Toggle } from "../learn/learn-bits";
import { levelsFor, type LearnTab } from "../learn/learn-tabs";
import { pickOne } from "../shared/example-pick";
import { SpeakCheck } from "../shared/speak-check";
import { useLoad, zhPacks } from "../shared/zh-store";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { kindOf, loadCards, REVIEW_SOURCES, type ReviewCard } from "./review-cards";
import { answer, finishSession, REVIEW_SIZES, startSession, type ReviewSession } from "./review-model";
import "../home/home.css";
import "../learn/learn.css";
import "./review.css";


const NO_EXAMPLES: readonly ZhPracticeExample[] = [];
const PREFETCH_IDLE_MS = 400;

/** Tải trước ví dụ của thẻ kế tiếp lúc trình duyệt rảnh (không phân tích gói giữa lúc thẻ đang lật/vào). */
function prefetchWhenIdle(go: () => void): () => void {
  const idle: unknown = Reflect.get(globalThis, "requestIdleCallback");
  const cancelIdle: unknown = Reflect.get(globalThis, "cancelIdleCallback");
  if (typeof idle !== "function") { const t = setTimeout(go, PREFETCH_IDLE_MS); return () => { clearTimeout(t); }; }
  const id: unknown = Reflect.apply(idle, globalThis, [go, { timeout: PREFETCH_IDLE_MS }]);
  return () => { if (typeof cancelIdle === "function") Reflect.apply(cancelIdle, globalThis, [id]); };
}

/** Ví dụ của thẻ: từ vựng → MỘT câu ngẫu nhiên trong gói ví dụ tách sẵn (mỗi lần ôn gặp câu khác; tra theo id, không phân tích chữ); nguồn khác → đã có sẵn. */
function useExample(card: ReviewCard): ZhExample | null {
  const vocab = card.vocab;
  const examples = useLoad(`rv-${card.kind}-${String(card.id)}`, () => (vocab ? zhPacks().examples(vocab) : Promise.resolve(ok(NO_EXAMPLES))));
  const list = examples.state === "ready" ? examples.value : NO_EXAMPLES;
  const picked = useMemo(() => pickOne(list), [list]);
  return vocab ? picked : card.example;
}

/** Mặt sau của thẻ: pinyin, nghĩa, ghi chú (Hán Việt / chủ đề), ví dụ đầu. */
function Back({ card, shown }: { readonly card: ReviewCard; readonly shown: boolean }): ReactNode {
  const ex = useExample(card);
  return (
    <div className="rv-face rv-face--back" aria-hidden={!shown} aria-live={shown ? "polite" : "off"}>
      <p className={card.frontZh ? "rv-zh" : "rv-rule"} lang={card.frontZh ? "zh" : undefined}>{card.front}</p>
      <p className="ln-pin">{card.pinyin}</p>
      <p className="ln-meaning">{card.meaning}</p>
      {card.note && <p className="hm-note">{card.note}</p>}
      {ex && <p className="rv-ex"><span lang="zh">{ex.zh}</span><span className="hm-pinyin">{ex.pinyin}</span><span>{ex.vi}</span></p>}
    </div>
  );
}

/** Một thẻ + nút chấm. */
function Card({ s, onAnswer }: { readonly s: ReviewSession; readonly onAnswer: (remembered: boolean) => void }): ReactNode {
  const t = useT();
  const [flipped, setFlipped] = useState(false);
  const card = s.cards.at(s.index);
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      if (e.repeat) return; // giữ phím không trả lời liên tục
      if (e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } else if (flipped && e.key === "ArrowRight") onAnswer(true); else if (flipped && e.key === "ArrowLeft") onAnswer(false);
    };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); };
  }, [flipped, onAnswer]);
  const next = s.cards.at(s.index + 1);
  useEffect(() => { const v = next?.vocab; return v ? prefetchWhenIdle(() => { void zhPacks().examples(v); }) : undefined; }, [next]); // tải trước ví dụ của thẻ KẾ TIẾP lúc rảnh
  if (!card) return null;
  return (
    <div className="rv-stage">
      <p className="hm-note" role="status">{t("review.progress", { n: s.index + 1, total: s.cards.length })}</p>
      <progress className="rv-bar" value={s.index} max={s.cards.length} aria-hidden="true" />
      <button type="button" className={flipped ? "rv-card is-flipped" : "rv-card"} onClick={() => { setFlipped(!flipped); }} aria-label={t("review.flip")} data-testid="review-card">
        <span className="rv-face rv-face--front"><span className={card.frontZh ? "ln-big" : "rv-rule"} lang={card.frontZh ? "zh" : undefined}>{card.front}</span><span className="hm-note">{t("review.tapToFlip")}</span></span>
        <Back card={card} shown={flipped} />
      </button>
      {flipped && card.frontZh && <SpeakCheck target={card.front} compact />}
      <div className="rv-actions">
        <SpeakBtn text={card.frontZh ? card.front : (card.example?.zh ?? "")} />
        <button type="button" className="cp-button rv-btn" disabled={!flipped} onClick={() => { onAnswer(false); }} data-testid="review-again">{t("review.again")} (+2)</button>
        <button type="button" className="cp-button cp-button--primary rv-btn" disabled={!flipped} onClick={() => { onAnswer(true); }} data-testid="review-good">{t("review.good")} (+10)</button>
      </div>
    </div>
  );
}

/** Tổng kết phiên. */
function Summary({ s, onAgain }: { readonly s: ReviewSession; readonly onAgain: () => void }): ReactNode {
  const t = useT();
  return (
    <div className="rv-done" role="status" data-testid="review-done">
      <img src="/brand/chapy-256.webp" width="160" height="160" alt={t("stage.mascotAlt")} className="rv-chapy" />
      <h2 className="hm-title">{t("review.doneTitle")}</h2>
      <p>{t("review.doneBody", { n: s.index, good: s.remembered, xp: s.xp })}</p>
      <div className="cp-toolbar"><button type="button" className="cp-button cp-button--primary" onClick={onAgain}>{t("review.again2")}</button><SiteLink href="/hoc" className="cp-button">{t("site.nav.learn")}</SiteLink></div>
    </div>
  );
}

/** Chọn bộ từ / cấp / số thẻ. */
function Setup({ onStart }: { readonly onStart: (tab: LearnTab, level: ZhLevel, size: number, starred: boolean) => void }): ReactNode {
  const t = useT();
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  const [deckIdx, setDeckIdx] = useState(0);
  const [level, setLevel] = useState<ZhLevel | null>(null);
  const [size, setSize] = useState<number>(REVIEW_SIZES[0]);
  const [starred, setStarred] = useState(false);
  const tab = REVIEW_SOURCES.at(deckIdx) ?? REVIEW_SOURCES.at(0);
  if (manifest.state !== "ready" || !tab) return <LoadState data={manifest} />;
  const levels = levelsFor(manifest.value, tab);
  const lv = level && levels.includes(level) ? level : (levels[0] ?? "1");
  return (
    <div className="rv-setup">
      <div className="ln-chips" role="radiogroup" aria-label={t("review.deck")}>{REVIEW_SOURCES.map((d, i) => <button key={d.slug} type="button" role="radio" aria-checked={i === deckIdx} className="ln-chip" onClick={() => { setDeckIdx(i); }}>{t(d.key)}</button>)}</div>
      <LevelChips levels={levels} value={lv} onChange={setLevel} />
      <div className="ln-chips" role="radiogroup" aria-label={t("review.size")}>{REVIEW_SIZES.map((n) => <button key={n} type="button" role="radio" aria-checked={n === size} className="ln-chip" onClick={() => { setSize(n); }}>{t("review.cards", { n })}</button>)}</div>
      <Toggle on={starred} onChange={setStarred} label={t("learn.starredOnly")} />
      <button type="button" className="hm-play hm-play--big" onClick={() => { onStart(tab, lv, size, starred); }} data-testid="review-start">{t("review.start")}</button>
    </div>
  );
}

/** Trang ôn tập. */
export function ReviewPage(): ReactNode {
  const t = useT();
  const [s, setS] = useState<ReviewSession | null>(null);
  const [empty, setEmpty] = useState(false);
  const start = (tab: LearnTab, level: ZhLevel, size: number, starred: boolean): void => {
    void loadCards(tab, level).then(async (r) => { const next = r.ok ? await startSession(r.value, kindOf(tab), size, starred) : null; setEmpty(!next?.cards.length); setS(next?.cards.length ? next : null); });
  };
  const [busy, setBusy] = useState(false);
  const onAnswer = (remembered: boolean): void => {
    if (!s || busy) return; // một câu trả lời mỗi thẻ (không chấm hai lần khi bấm nhanh)
    setBusy(true);
    void answer(s, remembered).then((n) => { setS(n); if (n.index >= n.cards.length) { void finishSession(n, t("review.logLine", { n: n.index })); askRating("section:review"); } }, () => undefined).finally(() => { setBusy(false); });
  };
  return (
    <SiteLayout testId="review-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("site.nav.review")}</h1><p className="hm-lead">{t("review.lead")}</p></div>
      <section className="ln-panel">
        {!s && <Setup onStart={start} />}
        {!s && empty && <p className="ln-msg" role="status">{t("review.empty")}</p>}
        {s && s.index < s.cards.length && <Card key={s.index} s={s} onAnswer={onAnswer} />}
        {s && s.index >= s.cards.length && <Summary s={s} onAgain={() => { setS(null); }} />}
      </section>
    </SiteLayout>
  );
}
