/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/answer-type.tsx
 * @purpose Trả lời bằng GÕ PHÍM: ô gõ (bàn phím thiết bị, đọc phần vừa gõ xong khi bộ gõ chốt chữ nếu bật) hoặc bàn phím chữ Hán trong ứng dụng (chữ của câu + chữ gây nhiễu, xáo bằng Rng, xoá/xoá hết); chậm → gợi ý (chữ sai đỏ + cụm kế tiếp mờ có pinyin); Kiểm tra → so từng chữ: chữ đúng ✓ xanh, chữ sai/thiếu ✗ đỏ hiện chữ đúng, chữ gõ thừa gạch ngang
 * @exports AnswerType
 * @reuses translate-model (diffChars, TranslateItem), type-hint (gợi ý khi chậm), arcade-logic (shuffle), shared/speak (speakZh)
 * @standards SEC (chữ thường, không innerHTML), rule 8 (✓/✗ + chữ, không chỉ màu), MOB (nút ≥ 48 px), UX-01 (một thao tác: Kiểm tra)
 * @change openspec/changes/add-practice-translate, openspec/changes/upgrade-translate-hints
 */
import type { Localizer, Rng } from "@classplay/contracts";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { shuffle } from "../../features/zh-arcade/arcade-logic";
import { speakZh } from "../shared/speak";
import { diffChars, type CharDiff, type TranslateItem } from "./translate-model";
import { TypeHint } from "./type-hint";

const DISTRACTORS = Array.from("的是不了人我在有他这中大来上国个到说们为子和你地出道也时年得就那要下以生会着去过家学对可她里后小么心多天能好都没日起还发成事只作想看开手用行方又前本见头面同三老从动两长");
const EXTRA_KEYS = 8;
/** Giới hạn ô gõ (gấp đôi câu dài nhất) — dán chuỗi rất dài không làm chậm phép so LCS. */
const MAX_TYPED = 80;
const HAN = /\p{Script=Han}/u;

interface Props {
  readonly item: TranslateItem; readonly locked: boolean; readonly web: boolean; readonly speakOn: boolean;
  readonly rng: Rng; readonly t: Localizer["t"]; readonly onChecked: (ok: boolean) => void;
}

/** Phím của bàn phím trong ứng dụng: chữ của câu (không trùng) + vài chữ gây nhiễu. */
function keysFor(target: string, rng: Rng): string[] {
  const own = [...new Set(Array.from(target).filter((c) => HAN.test(c)))];
  const extra = shuffle(DISTRACTORS.filter((c) => !own.includes(c)), rng).slice(0, EXTRA_KEYS);
  return shuffle([...own, ...extra], rng);
}

/** Kết quả so từng chữ. */
function DiffView({ diff, typed, t }: { readonly diff: CharDiff; readonly typed: string; readonly t: Localizer["t"] }): ReactNode {
  return (
    <div className="pr-diff" data-testid="type-diff">
      <p className="pr-marks" lang="zh">
        {diff.marks.map((m, i) => <span key={i} className={m.ok ? "pr-ch is-ok" : "pr-ch is-miss"}><span className="pr-ch__han">{m.char}</span><span className="pr-ch__mark" aria-hidden="true">{m.ok ? "✓" : "✗"}</span></span>)}
      </p>
      <p className="hm-note">{t("practice.youTyped")}: <span lang="zh">{typed || "—"}</span>{diff.extra.length > 0 && <> · {t("practice.extra")}: <s lang="zh">{diff.extra.join("")}</s></>}</p>
    </div>
  );
}

/** Bàn phím chữ Hán trong ứng dụng. */
function WebKeys({ keys, disabled, onKey, onBack, onClear, t }: { readonly keys: readonly string[]; readonly disabled: boolean; readonly onKey: (k: string) => void; readonly onBack: () => void; readonly onClear: () => void; readonly t: Localizer["t"] }): ReactNode {
  return (
    <div className="pr-keys" role="group" aria-label={t("practice.keyboard")}>
      {keys.map((k) => <button key={k} type="button" className="pr-key" lang="zh" disabled={disabled} onClick={() => { onKey(k); }}>{k}</button>)}
      <button type="button" className="pr-key pr-key--wide" disabled={disabled} onClick={onBack}>{t("practice.backspace")}</button>
      <button type="button" className="pr-key pr-key--wide" disabled={disabled} onClick={onClear}>{t("practice.clear")}</button>
    </div>
  );
}

/** Gõ câu tiếng Trung rồi kiểm tra. */
export function AnswerType({ item, locked, web, speakOn, rng, t, onChecked }: Props): ReactNode {
  const [typed, setTyped] = useState("");
  const [diff, setDiff] = useState<CharDiff | null>(null);
  const keys = useMemo(() => keysFor(item.zh, rng), [item, rng]);
  const done = locked || diff !== null;
  const check = (e: FormEvent): void => {
    e.preventDefault();
    if (done) return;
    const d = diffChars(typed, item.zh);
    setDiff(d);
    onChecked(d.ok);
  };
  const add = (k: string): void => { setTyped((v) => v + k); if (speakOn) speakZh(k); };
  return (
    <form className="pr-answer" onSubmit={check}>
      <input className="pr-input" lang="zh" value={typed} readOnly={web} disabled={done} placeholder={t("practice.typeHere")} aria-label={t("practice.typeHere")} maxLength={MAX_TYPED} autoComplete="off" autoCorrect="off" spellCheck={false}
        onChange={(e) => { setTyped(e.target.value); }} onCompositionEnd={(e) => { if (speakOn && e.data) speakZh(e.data); }} data-testid="type-input" />
      {web && <WebKeys keys={keys} disabled={done} onKey={add} onBack={() => { setTyped((v) => Array.from(v).slice(0, -1).join("")); }} onClear={() => { setTyped(""); }} t={t} />}
      {!done && <div className="pr-actions"><button type="submit" className="cp-button cp-button--primary" data-testid="type-check">{t("practice.check")}</button></div>}
      <TypeHint item={item} typed={typed} active={!done} t={t} />
      {diff && <DiffView diff={diff} typed={typed} t={t} />}
    </form>
  );
}
