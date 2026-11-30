/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/type-hint.tsx
 * @purpose Gợi ý khi GÕ câu Luyện dịch: chưa gõ đúng thêm chữ nào sau `hintDelayMs` (7 s, câu dài nhanh hơn) → chữ đã gõ sai hiện ĐỎ (kèm gạch sóng + ✗, không chỉ màu) và cụm từ kế tiếp hiện MỜ (chữ Hán, pinyin dòng dưới); vẫn chậm → hiện thêm một cụm mỗi lần chờ; gõ đúng thêm → ẩn và đếm lại. Cụm từ theo pinyin đã soạn (căn từng chữ, nạp lười zh-speech), không căn được thì từng chữ + pinyin tự động
 * @exports TypeHint
 * @reuses type-hint-model, @classplay/content/zh-speech (alignPinyin, charReadings, phraseTokens, pinyinOf — nạp lười), translate-model (TranslateItem)
 * @standards rule 8 (đỏ + gạch sóng + ✗, không chỉ màu), rule 7 (lang="zh"), rule 4 (huỷ hẹn giờ khi rời), WCAG (role=status, aria-live), UX-01 (không thêm thao tác)
 * @change openspec/changes/upgrade-translate-hints
 */
import type { Localizer } from "@classplay/contracts";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { buildHintWords, hintDelayMs, matchedPrefix, nextWords, wrongMarks, type HintWord } from "./type-hint-model";
import type { TranslateItem } from "./translate-model";

const HAN = /\p{Script=Han}/u;
const hanOf = (s: string): string[] => Array.from(s.normalize("NFC")).filter((c) => HAN.test(c));

/** Cụm từ gợi ý của câu (null = chưa cần / đang chuẩn bị); chỉ nạp bộ pinyin khi sắp hiện gợi ý lần đầu. */
function useHintWords(item: TranslateItem, need: boolean): readonly HintWord[] | null {
  const [got, setGot] = useState<{ readonly id: number; readonly words: readonly HintWord[] } | null>(null);
  useEffect(() => {
    if (!need) return undefined;
    let live = true;
    void import("@classplay/content/zh-speech").then(({ alignPinyin, charReadings, phraseTokens, pinyinOf }) => {
      const syl = alignPinyin(item.zh, item.pinyin, charReadings);
      const tokens = syl ? phraseTokens(item.zh, item.pinyin, syl) : null;
      if (live) setGot({ id: item.id, words: buildHintWords(item.zh, tokens, syl, pinyinOf) });
    }, () => { if (live) setGot({ id: item.id, words: buildHintWords(item.zh, null, null, () => "") }); });
    return () => { live = false; };
  }, [item, need]);
  return got?.id === item.id ? got.words : null;
}

/** Số lần đã gợi ý: tăng sau mỗi `delay` không có tiến bộ; tiến bộ (đoạn đúng đổi) → về 0. */
function useHintLevel(progress: number, active: boolean, delay: number, max: number): number {
  const [state, setState] = useState({ progress, level: 0 });
  const level = state.progress === progress ? state.level : 0;
  useEffect(() => {
    if (!active || level >= max) return undefined;
    const id = setTimeout(() => { setState({ progress, level: level + 1 }); }, delay);
    return () => { clearTimeout(id); };
  }, [active, progress, level, delay, max]);
  return level;
}

/** Dòng gợi ý dưới ô gõ. */
export function TypeHint({ item, typed, active, t }: { readonly item: TranslateItem; readonly typed: string; readonly active: boolean; readonly t: Localizer["t"] }): ReactNode {
  const target = useMemo(() => hanOf(item.zh), [item]);
  const got = hanOf(typed);
  const progress = matchedPrefix(got, target);
  const max = target.length - progress; // còn tối đa bấy nhiêu cụm (mỗi cụm ≥ 1 chữ)
  const level = useHintLevel(progress, active && progress < target.length, hintDelayMs(target.length), max);
  const words = useHintWords(item, active && level > 0);
  if (!active || level === 0 || !words) return null;
  const wrong = wrongMarks(got, target);
  const show = nextWords(words, progress, level);
  return (
    <div className="pr-hint" data-testid="type-hint">
      <span className="pr-hint__label">💡 {t("practice.hint")}</span>
      {wrong.some(Boolean) && (
        <p className="pr-hint__typed" lang="zh" data-testid="hint-typed">
          {got.map((c, i) => wrong.at(i) ? <span key={i} className="pr-hint__bad" title={t("practice.hintWrong")}>{c}<span className="pr-hint__x" aria-hidden="true">✗</span></span> : <span key={i}>{c}</span>)}
        </p>
      )}
      <p className="pr-hint__next" role="status" aria-live="polite" data-testid="hint-next">
        {show.map((w) => <span key={w.start} className="pr-hint__word"><span className="pr-hint__zh" lang="zh">{w.zh}</span><span className="pr-hint__py">{w.pinyin}</span></span>)}
      </p>
    </div>
  );
}
