/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/answer-speak.tsx
 * @purpose Trả lời bằng LUYỆN NÓI: bấm mic (hoặc tự bật khi chuyển câu nếu cài đặt bật) → Web Speech zh-CN → soát từng chữ (pinyin-pro, nạp lười) → tô từng chữ Hán: xanh = chuẩn, cam = đúng âm lệch thanh + gợi ý "cần thanh X thay vì thanh Y" (khi bật chấm thanh), đỏ = sai/thiếu; ≥ 80 % chữ chuẩn = đạt; trình duyệt không hỗ trợ / lỗi mic → lời nhắc rõ ràng
 * @exports AnswerSpeak
 * @reuses shared/listen (listenZh, canListen), @classplay/content/zh-speech (bestOf, nạp lười), translate-model (gradeSpeech)
 * @standards rule 8 (màu + chữ "chuẩn/lệch thanh/sai" + gợi ý, không chỉ màu), ADR-0016 (chỉ nghe khi bấm, ghi chú quyền riêng tư), UX-01
 * @change openspec/changes/add-practice-translate
 */
import type { Localizer } from "@classplay/contracts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { canListen, listenZh, type ListenError, type Listening } from "../shared/listen";
import { gradeSpeech, type GradedMark, type GradedSpeech, type TranslateItem } from "./translate-model";

const PASS = 0.8;

type State = { readonly kind: "idle" } | { readonly kind: "listening"; readonly heard: string } | { readonly kind: "error"; readonly error: ListenError } | { readonly kind: "done"; readonly graded: GradedSpeech };

interface Props {
  readonly item: TranslateItem; readonly locked: boolean; readonly strictTone: boolean; readonly autoMic: boolean;
  readonly t: Localizer["t"]; readonly onChecked: (ok: boolean, toPractise: number) => void;
}

/** Gợi ý của một chữ. */
function hintOf(m: GradedMark, t: Localizer["t"]): string {
  const tone = (n: number | null): string => (n === null ? "?" : n === 0 ? t("practice.tone0") : String(n));
  if (m.grade === "tone") return t("practice.toneHint", { want: tone(m.want), got: tone(m.got) });
  return m.grade === "miss" ? t("practice.missHint") : t("practice.okMark");
}

/** Từng chữ đã chấm (màu + chữ gợi ý). */
function Graded({ graded, strict, t }: { readonly graded: GradedSpeech; readonly strict: boolean; readonly t: Localizer["t"] }): ReactNode {
  return (
    <div className="pr-diff" role="status" data-testid="speak-graded">
      <p className="pr-marks" lang="zh">
        {graded.marks.map((m, i) => (
          <span key={i} className={`pr-ch is-${m.grade}`} title={hintOf(m, t)}>
            <span className="pr-ch__py">{m.pinyin}</span><span className="pr-ch__han">{m.char}</span><span className="pr-ch__mark" aria-hidden="true">{m.grade === "ok" ? "✓" : m.grade === "tone" ? "~" : "✗"}</span>
          </span>
        ))}
      </p>
      <ul className="pr-hints">{graded.marks.filter((m) => m.grade !== "ok").map((m, i) => <li key={i}><b lang="zh">{m.char}</b> ({m.pinyin}): {hintOf(m, t)}</li>)}</ul>
      <p className="hm-note">{t(strict ? "practice.legend" : "practice.legendLoose")}</p>
      {graded.heard && <p className="hm-note">{t("practice.heard")}: <span lang="zh">{graded.heard}</span></p>}
    </div>
  );
}

/** Nghe + chấm một câu. */
function useSpeakRun(item: TranslateItem, strict: boolean, onChecked: (ok: boolean, toPractise: number) => void): { readonly s: State; readonly start: () => void; readonly stop: () => void } {
  const [s, setS] = useState<State>({ kind: "idle" });
  const run = useRef<Listening | null>(null);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; run.current?.cancel(); }; }, []);
  const start = (): void => {
    setS({ kind: "listening", heard: "" });
    run.current = listenZh((r) => {
      if (!live.current) return;
      if (!r.ok) { setS({ kind: "error", error: r.error }); return; }
      void import("@classplay/content/zh-speech").then(({ bestOf }) => { // từ điển pinyin chỉ tải khi soát
        if (!live.current) return;
        const graded = gradeSpeech(bestOf(item.zh, r.texts), strict);
        setS({ kind: "done", graded });
        onChecked(graded.total > 0 && graded.correct / graded.total >= PASS, graded.total - graded.correct);
      }, () => { setS({ kind: "error", error: "failed" }); });
    }, (heard) => { if (live.current) setS({ kind: "listening", heard }); });
  };
  return { s, start, stop: () => { run.current?.stop(); } }; // Dừng = chấm phần đã nói
}

/** Nút mic (bề rộng cố định) + MỘT dòng trạng thái giữ chỗ: lời nhắc / chữ đang nghe / lỗi — bấm mic không làm gì xô lệch. */
function MicRow({ s, t, onMic }: { readonly s: State; readonly t: Localizer["t"]; readonly onMic: () => void }): ReactNode {
  const listening = s.kind === "listening";
  return (
    <div className="pr-mic-row">
      <button type="button" className={listening ? "cp-button cp-button--primary pr-mic is-on" : "cp-button cp-button--primary pr-mic"} aria-pressed={listening} onClick={onMic} data-testid="speak-mic">{t(listening ? "practice.stop" : "practice.mic")}</button>
      <MicStatus s={s} t={t} />
    </div>
  );
}

/** Dòng trạng thái của mic. */
function MicStatus({ s, t }: { readonly s: State; readonly t: Localizer["t"] }): ReactNode {
  if (s.kind === "error") return <p className="mic-status is-error" role="alert">{t(`speak.error.${s.error}`)}</p>;
  if (s.kind !== "listening") return <p className="mic-status">{t("practice.micHint")}</p>;
  return <p className={s.heard ? "mic-status is-heard" : "mic-status is-on"} role="status" lang={s.heard ? "zh" : undefined} data-testid="speak-live">{s.heard || t("practice.listening")}</p>;
}

/** Nói câu tiếng Trung rồi xem chấm từng chữ. */
export function AnswerSpeak({ item, locked, strictTone, autoMic, t, onChecked }: Props): ReactNode {
  const { s, start, stop } = useSpeakRun(item, strictTone, onChecked);
  const started = useRef(false); // tự bật mic MỘT lần khi câu vừa mở (đổi cài đặt giữa chừng không bật lại)
  useEffect(() => { if (!started.current && autoMic && !locked && canListen()) { started.current = true; start(); } });
  if (!canListen()) return <p className="hm-note pr-answer" role="alert">{t("speak.unsupported")}</p>;
  const listening = s.kind === "listening";
  const done = locked || s.kind === "done";
  return (
    <div className="pr-answer">
      {!done && <MicRow s={s} t={t} onMic={listening ? stop : start} />}
      {s.kind === "done" && <Graded graded={s.graded} strict={strictTone} t={t} />}
      <p className="hm-note">{t("speak.privacyShort")}</p>
    </div>
  );
}
