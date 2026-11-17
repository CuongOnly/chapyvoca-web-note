/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/progress-meter.tsx
 * @purpose Thanh tiến độ dùng chung cho mọi góc học (từ vựng HSK, ngữ pháp, ly hợp, lượng từ, thương mại, mẫu câu) và từng cấp: "đã học X/Y · Z%", phần đầy chạy bằng transform (luồng tổng hợp), vạch mốc 25/50/75 %, màu theo mức (mới bắt đầu → đang lên → sắp xong → hoàn thành ✓), dòng phụ "đã thuộc N"; role=progressbar cho trình đọc màn hình; không thư viện ngoài
 * @exports ProgressMeter, percentOf
 * @reuses -
 * @standards WCAG (progressbar + chữ, không chỉ màu), MOTION-MEDIA §9 (chỉ transform), rule 8 (giảm chuyển động)
 * @change openspec/changes/add-learned-progress
 */
import type { CSSProperties, ReactNode } from "react";
import "./progress-meter.css";

const FULL = 100;
const STEPS = [25, 50, 75] as const;

const SMALL = 10;
const TENTHS = 10;

/** % làm tròn XUỐNG (chưa đủ không bao giờ báo 100 %); dưới 10 % giữ một chữ số thập phân để bước nhỏ vẫn thấy tiến bộ (3/500 = 0,6 %); 0 khi tổng 0. */
export function percentOf(done: number, total: number): number {
  if (total <= 0) return 0;
  const raw = (Math.max(0, done) / total) * FULL;
  return Math.min(FULL, raw < SMALL ? Math.floor(raw * TENTHS) / TENTHS : Math.floor(raw));
}

/** Mức màu theo %. */
const toneOf = (p: number): string => (p >= FULL ? "done" : p >= 75 ? "high" : p >= 25 ? "mid" : "low");

/** Thanh tiến độ: `label` (ví dụ "Đã học 120/500 từ"), `sub` (ví dụ "đã thuộc 30"). */
export function ProgressMeter({ done, total, label, sub, size = "md", testId }: { readonly done: number; readonly total: number; readonly label: string; readonly sub?: string; readonly size?: "sm" | "md"; readonly testId?: string }): ReactNode {
  const p = percentOf(done, total);
  const style: CSSProperties & Record<"--pm-fill", string> = { "--pm-fill": String(p / FULL) };
  return (
    <div className={`pm-meter pm-meter--${size} pm-meter--${toneOf(p)}`} data-testid={testId}>
      <div className="pm-meter__head">
        <span className="pm-meter__label">{label}</span>
        <strong className="pm-meter__pct">{p >= FULL ? "✓ " : ""}{p.toLocaleString(document.documentElement.lang || "vi")}%</strong>
      </div>
      <div className="pm-meter__track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(done, total)} aria-valuetext={`${label} (${String(p)}%)`} style={style}>
        <span className="pm-meter__fill" />
        {STEPS.map((s) => <span key={s} className={p >= s ? "pm-meter__tick is-past" : "pm-meter__tick"} style={{ insetInlineStart: `${String(s)}%` }} aria-hidden="true" />)}
      </div>
      {sub && <span className="pm-meter__sub">{sub}</span>}
    </div>
  );
}
