/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/deck-view.tsx
 * @purpose Một bộ từ (Từ vựng HSK, Động từ ly hợp, Lượng từ, Thương mại): chọn cấp, tìm kiếm (chữ Hán/pinyin không dấu/tiếng Việt), chỉ hiện từ có sao, danh sách phân trang, mở thẻ chi tiết
 * @exports DeckView
 * @reuses @classplay/content/zh (matchesQuery, ZhVocab), shared/zh-store, learn/{learn-bits,learn-tabs,use-progress,word-card}, shell-context
 * @standards ALG-16 (≤ 50 dòng), ALG-19 (truy vấn trễ), PERF §3 (khoá tính sẵn: lọc ≤ vài ms), rule 7, MOB
 * @change openspec/changes/zh-learning, openspec/changes/fix-unlock-gate
 */
import { foldQuery, keyMatches, searchKey, type ZhVocab } from "@classplay/content/zh";
import type { ZhDeck, ZhLevel } from "@classplay/schemas";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { useLevelAccess, useLevelCount } from "../shared/level-gate";
import { useLoad, zhPacks } from "../shared/zh-store";
import { SiteLink } from "../site/site-link";
import { useLevel } from "./use-level";
import { AccessHold, LevelChips, LoadState, Pager, pageOf, PREVIEW_VISIBLE, PreviewCurtain, SearchBox, SpeakBtn, StarBtn, Toggle } from "./learn-bits";
import { LevelProgress, useStatusFilter } from "./progress-bits";
import { useProgress, type ProgressApi } from "./use-progress";
import { WordCard } from "./word-card";

/** Một dòng từ. */
function WordRow({ w, progress, onOpen }: { readonly w: ZhVocab; readonly progress: ProgressApi; readonly onOpen: () => void }): ReactNode {
  const status = progress.of(w.id)?.status ?? "new";
  return (
    <li className={`ln-word ln-word--${status}`}>
      <button type="button" className="ln-word__main" onClick={onOpen} data-testid="word-row">
        <span className="ln-word__zh" lang="zh">{w.zh}</span>
        <span className="ln-word__text"><span className="hm-pinyin">{w.pinyin}</span><span className="ln-word__mean">{w.meaning}</span><span className="hm-note">{w.hanViet}</span></span>
      </button>
      <SpeakBtn text={w.zh} />
      <StarBtn on={progress.of(w.id)?.flagged ?? false} onToggle={() => { progress.toggleStar(w.id); }} />
    </li>
  );
}

/** Bộ lọc: khoá tìm kiếm tính một lần mỗi bộ; mỗi phím chỉ `includes` trên truy vấn trễ (gõ không bị giật). */
function useFiltered(words: readonly ZhVocab[], query: string, starredOnly: boolean, progress: ProgressApi): readonly ZhVocab[] {
  const q = foldQuery(useDeferredValue(query));
  const searching = q !== "";
  const keys = useMemo(() => (searching ? words.map((w) => searchKey([w.zh, w.pinyin, w.meaning, w.hanViet])) : []), [words, searching]); // chỉ dựng khi bắt đầu tìm
  return useMemo(() => words.filter((w, i) => (!starredOnly || progress.of(w.id)?.flagged) && (!searching || keyMatches(keys.at(i) ?? "", q))), [words, keys, q, searching, starredOnly, progress]);
}

const CURTAIN_ROWS = 4;

/** Danh sách đã nạp (cấp chưa mở — khoá tiến độ hoặc trả phí — chỉ hiện rõ 2 dòng đầu, phần dưới che mờ kèm nút mở khoá). */
function WordList({ words, deck, level }: { readonly words: readonly ZhVocab[]; readonly deck: ZhDeck; readonly level: ZhLevel }): ReactNode {
  const t = useT();
  const access = useLevelAccess(level);
  const locked = access !== "open";
  const total = Math.max(useLevelCount("vocab-index", level, deck), words.length);
  const progress = useProgress("vocab");
  const status = useStatusFilter(words, progress);
  const [query, setQuery] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<ZhVocab | null>(null);
  const filtered = useFiltered(status.shown, query, starredOnly, progress);
  const view = pageOf(filtered, page);
  const visible = locked ? view.rows.slice(0, PREVIEW_VISIBLE) : view.rows;
  const blurred = locked ? view.rows.slice(PREVIEW_VISIBLE, PREVIEW_VISIBLE + CURTAIN_ROWS) : [];
  return (
    <>
      <LevelProgress level={level} unit="word" counts={status.counts} filter={status.filter} onFilter={(f) => { status.setFilter(f); setPage(0); }} />
      <div className="ln-tools">
        <SearchBox value={query} onChange={(v) => { setQuery(v); setPage(0); }} />
        <Toggle on={starredOnly} onChange={(v) => { setStarredOnly(v); setPage(0); }} label={t("learn.starredOnly")} />
        <span className="hm-note" role="status">{t("learn.count", { n: filtered.length })}</span>
      </div>
      {access === "loading" ? <AccessHold /> : <ul className="ln-words" data-empty={t("learn.emptyList")}>{visible.map((w) => <WordRow key={w.id} w={w} progress={progress} onOpen={() => { setOpen(w); }} />)}</ul>}
      {locked && <PreviewCurtain level={level} total={total}><ul className="ln-words">{blurred.map((w) => <WordRow key={w.id} w={w} progress={progress} onOpen={() => undefined} />)}</ul></PreviewCurtain>}
      {!locked && <Pager page={view.page} pages={view.pages} onChange={(p) => { setPage(p); scrollTo({ top: 0 }); }} />}
      {open && <WordCard word={open} starred={progress.of(open.id)?.flagged ?? false} onStar={() => { progress.toggleStar(open.id); }} onClose={() => { setOpen(null); }} />}
    </>
  );
}

/** Một bộ từ với chọn cấp. */
export function DeckView({ deck, levels }: { readonly deck: ZhDeck; readonly levels: readonly ZhLevel[] }): ReactNode {
  const t = useT();
  const [level, setLevel] = useLevel(levels);
  const data = useLoad(`${deck}-${level}`, () => zhPacks().vocab(deck, level));
  return (
    <>
      <div className="st-level-bar">
        {deck === "tu_vung_mau" && <SiteLink href="/hoc/mo-dau" className="ln-chip st-chip">🌱 {t("learn.starterBeforeHsk1")}</SiteLink>}
        <LevelChips levels={levels} value={level} onChange={setLevel} />
      </div>
      {data.state === "ready" ? <WordList key={`${deck}-${level}`} words={data.value} deck={deck} level={level} /> : <LoadState data={data} level={level} />}
    </>
  );
}
