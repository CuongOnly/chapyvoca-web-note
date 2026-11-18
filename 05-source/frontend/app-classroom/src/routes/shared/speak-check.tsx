/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/speak-check.tsx
 * @purpose Ô "Luyện nói" dùng lại ở mọi nơi (thẻ từ, mẫu câu, ôn tập, góc Luyện nói): nghe mẫu → bấm mic nói → soát từng chữ (✓ đúng / chữ đúng + pinyin để sửa), "Bạn nói: …", thử lại; cộng XP luyện tập (chỉ cộng); ghi chú rõ âm thanh do trình duyệt gửi đi nhận dạng
 * @exports SpeakCheck
 * @reuses shared/listen, shared/speak, @classplay/content/zh-speech (bestOf, SpeechCheck — pinyin-pro), app/learner (awardXp), site/site-icons, shell-context
 * @standards rule 6 (chỉ khen phần đúng, không chữ chê), rule 8 (đúng/sai có dấu ✓/○ + chữ, không chỉ màu), rule 13, MOB (≥ 48 px), SEC (ghi chú gửi âm thanh)
 * @change openspec/changes/zh-learning-plus
 */
import type { SpeechCheck } from "@classplay/content/zh-speech";
import type { LearnKind } from "@classplay/schemas";
import { recordAnswer } from "../../app/answers";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { awardXp } from "../../app/learner";
import { useT } from "../../app/shell-context";
import { Icon } from "../site/site-icons";
import { canListen, listenZh, type ListenError, type Listening } from "./listen";
import { canSpeak, speakZh } from "./speak";

const PASS = 0.8;
const XP_GOOD = 3;
const XP_TRY = 1;

type State = { readonly kind: "idle" } | { readonly kind: "listening"; readonly heard: string } | { readonly kind: "error"; readonly error: ListenError } | { readonly kind: "done"; readonly check: SpeechCheck };

/** Kết quả soát: chữ đúng có ✓, chữ cần sửa hiện chữ đúng + pinyin. */
function Marks({ check }: { readonly check: SpeechCheck }): ReactNode {
  const t = useT();
  const good = check.total > 0 && check.correct / check.total >= PASS;
  return (
    <div className="sk-result" role="status" data-testid="speak-result">
      <p className={good ? "sk-verdict is-good" : "sk-verdict"}>{t(good ? "speak.good" : "speak.almost", { n: check.correct, total: check.total })}</p>
      <p className="sk-marks" lang="zh">
        {check.marks.map((m, i) => (
          <span key={i} className={`sk-ch is-${m.status}`} title={m.pinyin}>
            <span className="sk-ch__han">{m.char}</span>
            <span className="sk-ch__py">{m.pinyin}</span>
            <span className="sk-ch__mark">{m.status === "ok" ? "✓" : m.status === "tone" ? t("speak.toneSaid", { py: m.heardPinyin }) : t("speak.missing")}</span>
          </span>
        ))}
      </p>
      {check.toneSlips > 0 && <p className="hm-note">{t("speak.toneTip", { n: check.toneSlips })}</p>}
      {check.heard && <p className="hm-note">{t("speak.heard")}: <span lang="zh">{check.heard}</span></p>}
    </div>
  );
}

/** Chạy nghe + soát cho `target`; trạng thái, bắt đầu, dừng. */
function useSpeakRun(target: string, record?: SpeakRecord): { readonly s: State; readonly start: () => void; readonly stop: () => void } {
  const t = useT();
  const [s, setS] = useState<State>({ kind: "idle" });
  const run = useRef<Listening | null>(null);
  const gen = useRef(0); // tăng khi đổi câu / rời màn: bỏ kết quả đến muộn
  useEffect(() => () => { gen.current += 1; run.current?.cancel(); }, []);
  useEffect(() => { gen.current += 1; run.current?.cancel(); setS({ kind: "idle" }); }, [target]);
  const start = (): void => {
    const my = gen.current;
    setS({ kind: "listening", heard: "" });
    run.current = listenZh((r) => {
      if (my !== gen.current) return;
      if (!r.ok) { setS({ kind: "error", error: r.error }); return; }
      void import("@classplay/content/zh-speech").then(({ bestOf }) => { // từ điển pinyin chỉ tải khi thật sự soát (chunk riêng)
        if (my !== gen.current) return;
        const check = bestOf(target, r.texts);
        setS({ kind: "done", check });
        const passed = check.total > 0 && check.correct / check.total >= PASS;
        void awardXp("speaking", t("speak.logLine"), passed ? XP_GOOD : XP_TRY);
        if (passed && record) void recordAnswer(record.kind, record.id, true); // nói đạt = đã học; nói chưa đạt KHÔNG ghi sai (máy nghe có thể nhầm)
      }, () => { setS({ kind: "error", error: "failed" }); });
    }, (heard) => { if (my === gen.current) setS({ kind: "listening", heard }); });
  };
  return { s, start, stop: () => { run.current?.stop(); } }; // Dừng = chấm phần đã nói
}

/** Nút nghe mẫu + nút mic. */
function Buttons({ target, listening, onMic }: { readonly target: string; readonly listening: boolean; readonly onMic: () => void }): ReactNode {
  const t = useT();
  return (
    <div className="sk-actions">
      {canSpeak() && <button type="button" className="cp-button sk-btn" onClick={() => { speakZh(target); }}><Icon name="speak" size={20} /> {t("speak.listen")}</button>}
      <button type="button" className={listening ? "cp-button cp-button--primary sk-btn sk-mic is-on" : "cp-button cp-button--primary sk-btn sk-mic"} aria-pressed={listening} onClick={onMic} data-testid="speak-mic">
        <span className="sk-mic__dot" aria-hidden="true" /> {t(listening ? "speak.stop" : "speak.mic")}
      </button>
    </div>
  );
}

/** MỘT dòng trạng thái giữ chỗ dưới nút: lời nhắc / chữ đang nghe / lỗi — bấm mic không đẩy nội dung bên dưới. */
function MicStatus({ s }: { readonly s: State }): ReactNode {
  const t = useT();
  if (s.kind === "error") return <p className="mic-status is-error" role="alert">{t(`speak.error.${s.error}`)}</p>;
  if (s.kind !== "listening") return <p className="mic-status">{t("speak.micHint")}</p>;
  return <p className={s.heard ? "mic-status is-heard" : "mic-status is-on"} role="status" lang={s.heard ? "zh" : undefined} data-testid="speak-live">{s.heard || t("speak.listening")}</p>;
}

/** Mục học được ghi khi nói đạt. */
export interface SpeakRecord { readonly kind: LearnKind; readonly id: number }

/** Ô luyện nói cho một câu/từ; `record` = ghi "đã học" khi nói đạt. */
export function SpeakCheck({ target, compact = false, record }: { readonly target: string; readonly compact?: boolean; readonly record?: SpeakRecord }): ReactNode {
  const t = useT();
  const { s, start, stop } = useSpeakRun(target, record);
  if (!canListen()) return compact ? null : <p className="hm-note sk-note">{t("speak.unsupported")}</p>;
  const listening = s.kind === "listening";
  return (
    <div className={compact ? "sk sk--compact" : "sk"} data-testid="speak-check">
      <Buttons target={target} listening={listening} onMic={listening ? stop : start} />
      {s.kind !== "done" && <MicStatus s={s} />}
      {s.kind === "done" && <Marks check={s.check} />}
      <p className="hm-note sk-note">{t(compact ? "speak.privacyShort" : "speak.privacy")}</p>
    </div>
  );
}
