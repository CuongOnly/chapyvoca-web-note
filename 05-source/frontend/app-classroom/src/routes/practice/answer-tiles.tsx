/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/answer-tiles.tsx
 * @purpose Trả lời bằng GHÉP TỪ: thẻ cụm từ (theo cách người soạn cách từ trong pinyin — căn từng chữ bằng alignPinyin, nạp lười; không căn được → tách theo từ điển dự án) hoặc từng chữ Hán, xáo bằng Rng; chạm thẻ để đặt vào câu (đọc từ đó nếu bật), chạm thẻ đã đặt để bỏ, Làm lại; Kiểm tra khi đã dùng hết thẻ → đúng/sai theo chuỗi chữ (thẻ trùng chữ đổi chỗ vẫn đúng)
 * @exports AnswerTiles
 * @reuses translate-model (tileSet, phraseTokens, TileLevel), @classplay/content/zh-speech (alignPinyin, charReadings — nạp lười), shared/glossed (useLexicon), @classplay/content/zh (segmentZh), shared/speak
 * @standards MOB (thẻ ≥ 48 px), rule 8 (thứ tự + chữ, không chỉ màu), UX-01
 * @change openspec/changes/add-practice-translate
 */
import { segmentZh } from "@classplay/content/zh";
import type { Localizer, Rng } from "@classplay/contracts";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLexicon } from "../shared/glossed";
import { speakZh } from "../shared/speak";
import { phraseTokens, tileSet, type TileLevel, type TileSet, type TranslateItem } from "./translate-model";

interface Props {
  readonly item: TranslateItem; readonly locked: boolean; readonly level: TileLevel; readonly speakOn: boolean;
  readonly rng: Rng; readonly t: Localizer["t"]; readonly onChecked: (ok: boolean) => void;
}

/** Cụm từ theo pinyin đã soạn: undefined = đang tính, null = không căn được. */
function useAuthoredPhrases(item: TranslateItem, on: boolean): readonly string[] | null | undefined {
  const [got, setGot] = useState<{ readonly id: number; readonly tokens: readonly string[] | null } | null>(null);
  useEffect(() => {
    if (!on) return undefined;
    let live = true;
    void import("@classplay/content/zh-speech").then(({ alignPinyin, charReadings }) => {
      const syl = alignPinyin(item.zh, item.pinyin, charReadings);
      if (live) setGot({ id: item.id, tokens: syl ? phraseTokens(item.zh, item.pinyin, syl) : null });
    }, () => { if (live) setGot({ id: item.id, tokens: null }); });
    return () => { live = false; };
  }, [item, on]);
  return got?.id === item.id ? got.tokens : undefined;
}

/** Bộ thẻ của câu; null = đang chuẩn bị (chờ căn pinyin, hoặc từ điển khi pinyin không căn được). */
function useTileSet(item: TranslateItem, level: TileLevel, rng: Rng): TileSet | null {
  const lex = useLexicon();
  const phrase = level === "phrase";
  const authored = useAuthoredPhrases(item, phrase);
  const dict = phrase && authored === null ? lex : null; // "từng chữ" không cần từ điển → thẻ không bị xáo lại khi từ điển nạp xong
  const tokens = useMemo(() => authored ?? segmentZh(item.zh, (w) => dict?.has(w) ?? false).map((x) => x.text), [authored, dict, item]);
  const set = useMemo(() => tileSet(item.zh, tokens, level, rng), [item, tokens, level, rng]);
  return phrase && (authored === undefined || (authored === null && lex === null)) ? null : set;
}

/** Hai hàng thẻ (đã chọn / còn lại) + Kiểm tra / Làm lại. */
function TileBoard({ set, done, result, speakOn, t, onCheck }: { readonly set: TileSet; readonly done: boolean; readonly result: boolean | null; readonly speakOn: boolean; readonly t: Localizer["t"]; readonly onCheck: (ok: boolean) => void }): ReactNode {
  const [pickState, setPickState] = useState<{ readonly of: TileSet; readonly picked: readonly number[] }>({ of: set, picked: [] });
  const picked = pickState.of === set ? pickState.picked : []; // bộ thẻ đổi (đổi độ khó) → chọn lại từ đầu
  const setPicked = (next: readonly number[]): void => { setPickState({ of: set, picked: next }); };
  const pick = (i: number): void => {
    if (done || picked.includes(i)) return;
    setPicked([...picked, i]);
    const tile = set.tiles.at(i);
    if (speakOn && tile) speakZh(tile);
  };
  return (
    <>
      <div className={result === null ? "pr-slots" : result ? "pr-slots is-ok" : "pr-slots is-miss"} aria-live="polite" data-testid="tiles-answer">
        {picked.length === 0 && <span className="hm-note">{t("practice.tilesEmpty")}</span>}
        {picked.map((i) => <button key={i} type="button" className="pr-tile is-picked" lang="zh" disabled={done} onClick={() => { setPicked(picked.filter((x) => x !== i)); }}>{set.tiles.at(i)}</button>)}
      </div>
      <div className="pr-tiles">
        {set.tiles.map((w, i) => <button key={i} type="button" className="pr-tile" lang="zh" disabled={done || picked.includes(i)} aria-pressed={picked.includes(i)} onClick={() => { pick(i); }} data-testid="tile">{w}</button>)}
      </div>
      {!done && (
        <div className="pr-actions">
          <button type="button" className="cp-button cp-button--primary" disabled={picked.length !== set.tiles.length} onClick={() => { onCheck(picked.map((i) => set.tiles.at(i) ?? "").join("") === set.answer.join("")); }} data-testid="tiles-check">{t("practice.check")}</button>
          <button type="button" className="cp-button" disabled={picked.length === 0} onClick={() => { setPicked([]); }}>{t("practice.reset")}</button>
        </div>
      )}
    </>
  );
}

/** Ghép thẻ thành câu. */
export function AnswerTiles({ item, locked, level, speakOn, rng, t, onChecked }: Props): ReactNode {
  const set = useTileSet(item, level, rng);
  const [result, setResult] = useState<boolean | null>(null);
  if (!set) return <p className="hm-note pr-answer" role="status">{t("practice.loadingTiles")}</p>;
  return (
    <div className="pr-answer">
      <p className="hm-note">{t("practice.tilesHint")}</p>
      <TileBoard set={set} done={locked || result !== null} result={result} speakOn={speakOn} t={t} onCheck={(ok) => { setResult(ok); onChecked(ok); }} />
    </div>
  );
}
