/**
 * @file 05-source/frontend/app-classroom/src/routes/arcade/arcade-page.tsx
 * @purpose Khu trò chơi (/tro-choi?game=…): chọn trò (thẻ có ảnh SVG), bộ từ + cấp → "Chơi" gắn module trò chơi vào sân (destroy khi rời/đổi), kết thúc → bảng kết quả có Chapy + ghi XP (chỉ cộng); từ chọn theo trí nhớ SRS, mỗi câu trả lời ghi tiến độ từ; chơi lại / đổi trò
 * @exports ArcadePage
 * @reuses features/zh-arcade (GAMES, mount, pickWords, recordAnswer), home/arena-art, learn/{learn-tabs,learn-bits}, shared/{zh-store,speak}, app/learner, site/site-layout, shell-context
 * @standards rule 2 (trò chơi là module mệnh lệnh), rule 4 (destroy khi rời), rule 6, rule 8 (giảm chuyển động/yên tĩnh truyền vào), MOB
 * @change openspec/changes/zh-games, openspec/changes/fix-unlock-gate
 */
import type { ZhLoadError, ZhVocab } from "@classplay/content/zh";
import type { SrsProgress } from "@classplay/domain";
import type { Result, ZhDeck, ZhLevel } from "@classplay/schemas";
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePreferredLevel } from "../../app/account";
import { awardXp, learner } from "../../app/learner";
import { askRating } from "../../app/rating-ask";
import { useShell, useT } from "../../app/shell-context";
import { ARCADE_GAMES, mountArcade, pickWords, recordAnswer, type ArcadeGameId, type ArcadeResult } from "../../features/zh-arcade";
import { ArenaArt } from "../home/arena-art";
import { LevelChips, LoadState } from "../learn/learn-bits";
import { useLevelAccess } from "../shared/level-gate";
import { LEARN_TABS, levelsFor } from "../learn/learn-tabs";
import { startLevel } from "../learn/use-level";
import { newRng } from "../review/review-model";
import { canSpeak, speakZh, stopSpeaking } from "../shared/speak";
import { useLoad, zhPacks } from "../shared/zh-store";
import { SiteLayout } from "../site/site-layout";
import "../home/home.css";
import "../learn/learn.css";
import "../review/review.css";
import "./arcade.css";

/** Từ cho ván: từ yếu/đến hạn trước theo trí nhớ SRS; xếp pinyin cần cả cấp (ghép âm tiết từ chữ đơn) nên dùng đủ bộ. */
async function gameWords(deck: ZhDeck, level: ZhLevel, game: ArcadeGameId): Promise<Result<ZhVocab[], ZhLoadError>> {
  const all = await zhPacks().vocab(deck, level);
  if (!all.ok || game === "pinyin") return all;
  const progress = await learner().progressOf("vocab").catch((): ReadonlyMap<number, SrsProgress> => new Map());
  return { ok: true, value: pickWords(all.value, { progress, now: Date.now(), rng: newRng() }) };
}

const RATE_AFTER_GAME_MS = 2500;
const DECKS = LEARN_TABS.flatMap((t) => (t.view === "deck" ? [t] : []));

/** Trò được chọn từ ?game=… (mặc định trò đầu). */
let prefStore: PreferenceStore | null = null;
/** MỘT kho preferences cho trang (một kết nối IndexedDB). */
const prefs = (): PreferenceStore => { prefStore ??= createDexiePreferenceStore(); return prefStore; };

/** Trò theo ?game=… (null = không chỉ định). */
const askedGame = (): ArcadeGameId | null => ARCADE_GAMES.find((g) => typeof location !== "undefined" && new URLSearchParams(location.search).get("game") === g.id)?.id ?? null;
const gameFromUrl = (): ArcadeGameId => askedGame() ?? "bubbles";

/** Ghi trò vừa chơi (preferences "lastGame"; lỗi bộ nhớ → bỏ qua). */
function rememberGame(id: ArcadeGameId): void {
  void prefs().set("lastGame", id).catch(() => undefined);
}

/** Không chỉ định trò → mở trò KẾ TIẾP sau trò lần trước; người xem tự chọn trò trước khi đọc xong → giữ lựa chọn đó. Trả hàm chọn trò. */
function useNextGame(setGame: (g: ArcadeGameId) => void): (g: ArcadeGameId) => void {
  const picked = useRef(false);
  useEffect(() => {
    if (askedGame()) return undefined;
    let live = true;
    void prefs().get("lastGame").then((last) => {
      const i = ARCADE_GAMES.findIndex((g) => g.id === last);
      const next = i < 0 ? null : ARCADE_GAMES.at((i + 1) % ARCADE_GAMES.length)?.id;
      if (live && next && !picked.current) setGame(next);
    }, () => undefined);
    return () => { live = false; };
  }, [setGame]);
  return (g) => { picked.current = true; setGame(g); };
}

/** Sân chơi: gắn module, gỡ khi đổi/rời. */
function Stage({ game, deck, level, onDone }: { readonly game: ArcadeGameId; readonly deck: ZhDeck; readonly level: ZhLevel; readonly onDone: (r: ArcadeResult) => void }): ReactNode {
  const t = useT();
  const { state } = useShell();
  const box = useRef<HTMLDivElement>(null);
  const words = useLoad(`arc-${game}-${deck}-${level}`, () => gameWords(deck, level, game));
  const quiet = state.quiet;
  useEffect(() => {
    const host = box.current;
    if (!host || words.state !== "ready") return undefined;
    const reduced = quiet || document.documentElement.dataset["motion"] === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = mountArcade(game, host, { words: words.value, rng: newRng(), reduced, t, speak: quiet ? () => undefined : speakZh, voice: !quiet && canSpeak(), onFinish: onDone, onAnswer: (id, ok) => { void recordAnswer(id, ok); } });
    return () => { g.destroy(); stopSpeaking(); }; // rời/đổi trò: dừng cả giọng đọc
  }, [game, words, quiet]); // t/onDone ổn định trong một ván
  return words.state === "ready" ? <div ref={box} className="za-stage" data-testid="arcade-stage" /> : <LoadState data={words} />;
}

/** Kết quả một ván. */
function Result({ r, onAgain }: { readonly r: ArcadeResult; readonly onAgain: () => void }): ReactNode {
  const t = useT();
  return (
    <div className="rv-done" role="status" data-testid="arcade-done">
      <img src="/brand/chapy-256.webp" width="150" height="150" alt={t("stage.mascotAlt")} className="za-chapy" />
      <h2 className="hm-title">{t("arcade.doneTitle")}</h2>
      <p>{t("arcade.doneBody", { n: r.correct, total: r.total, xp: r.xp })}</p>
      <button type="button" className="hm-play hm-play--big" onClick={onAgain} data-testid="arcade-again">{t("arcade.again")}</button>
    </div>
  );
}

/** Chọn trò. */
function Picker({ game, onPick }: { readonly game: ArcadeGameId; readonly onPick: (g: ArcadeGameId) => void }): ReactNode {
  const t = useT();
  return (
    <div className="za-pick" role="radiogroup" aria-label={t("site.nav.games")}>
      {ARCADE_GAMES.map((g) => (
        <button key={g.id} type="button" role="radio" aria-checked={g.id === game} className="za-pick__card" onClick={() => { onPick(g.id); }} data-testid={`pick-${g.id}`}>
          <ArenaArt id={g.art} /><span className="hm-game__name">{t(`home.arena.${g.id}.name`)}</span>
        </button>
      ))}
    </div>
  );
}

/** Bộ từ + cấp + nút chơi. */
function Setup({ onPlay }: { readonly onPlay: (deck: ZhDeck, level: ZhLevel) => void }): ReactNode {
  const t = useT();
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  const [deckIdx, setDeckIdx] = useState(0);
  const [level, setLevel] = useState<ZhLevel | null>(null);
  const preferred = usePreferredLevel();
  const tab = DECKS.at(deckIdx) ?? DECKS.at(0);
  const levels = manifest.state === "ready" && tab ? levelsFor(manifest.value, tab) : [];
  const lv = level && levels.includes(level) ? level : startLevel(levels, preferred);
  const access = useLevelAccess(lv);
  const blocked = access === "progress" || access === "loading"; // cấp chưa mở (hoặc chưa biết): Chapy nhắc ở LevelChips, ẩn nút Chơi
  if (manifest.state !== "ready" || !tab) return <LoadState data={manifest} />;
  return (
    <div className="rv-setup">
      <div className="ln-chips" role="radiogroup" aria-label={t("review.deck")}>{DECKS.map((d, i) => <button key={d.slug} type="button" role="radio" aria-checked={i === deckIdx} className="ln-chip" onClick={() => { setDeckIdx(i); }}>{t(d.key)}</button>)}</div>
      <LevelChips levels={levels} value={lv} onChange={setLevel} />
      {!blocked && <button type="button" className="hm-play hm-play--big" onClick={() => { onPlay(tab.deck, lv); }} data-testid="arcade-play">{t("home.arena.play")}</button>}
    </div>
  );
}

/** Khu trò chơi. */
export function ArcadePage(): ReactNode {
  const t = useT();
  const [game, setGame] = useState<ArcadeGameId>(gameFromUrl);
  const pick = useNextGame(setGame);
  const [run, setRun] = useState<{ readonly deck: ZhDeck; readonly level: ZhLevel; readonly n: number } | null>(null);
  const [result, setResult] = useState<ArcadeResult | null>(null);
  const locale = useShell().state.locale;
  const done = (r: ArcadeResult): void => {
    setResult(r);
    void awardXp("game", t(`home.arena.${game}.name`), r.xp);
    rememberGame(game);
    const level = run?.level;
    if (level) void import("../../features/delight/level-done").then((m) => { m.afterGame(level, locale); }, () => undefined); // pháo + kiểm học xong cấp (chunk lười)
    setTimeout(() => { askRating("section:game"); }, RATE_AFTER_GAME_MS); // pháo xong rồi Chapy mới xin đánh giá
  };
  return (
    <SiteLayout testId="arcade-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("site.nav.games")}</h1><p className="hm-lead">{t("arcade.lead")}</p></div>
      <Picker game={game} onPick={(g) => { pick(g); setRun(null); setResult(null); }} />
      <section className="ln-panel">
        {!run && <Setup onPlay={(deck, level) => { setResult(null); setRun({ deck, level, n: 1 }); }} />}
        {run && !result && <Stage key={`${game}-${String(run.n)}`} game={game} deck={run.deck} level={run.level} onDone={done} />}
        {run && result && <Result r={result} onAgain={() => { setResult(null); setRun({ ...run, n: run.n + 1 }); }} />}
      </section>
    </SiteLayout>
  );
}
