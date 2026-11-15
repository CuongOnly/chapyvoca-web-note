/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/hsk-note.tsx
 * @purpose Thẻ "HSK 3.0" gọn dưới chip cấp: dòng tóm tắt (bậc + số từ mục tiêu) luôn thấy, mở ra xem mục tiêu năng lực của cấp, 4 chỉ số chuẩn (âm tiết, chữ, từ, ngữ pháp) và điểm mới của HSK 3.0 — <details> gốc (bàn phím, đọc màn hình sẵn)
 * @exports HskNote
 * @reuses learn/hsk3, shared/zone-t (useZoneT — chữ "hsk3.*" ở learn/i18n, đi cùng chunk khu học, không vào shell)
 * @standards UX (chi tiết là tuỳ chọn, mặc định thu gọn), WCAG (<details>), rule 7, MOB (chữ 200% không tràn)
 * @change openspec/changes/add-hsk-topic-groups
 */
import type { ZhLevel } from "@classplay/schemas";
import type { ReactNode } from "react";
import { useZoneT } from "../shared/zone-t";
import { hsk3Of } from "./hsk3";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };

const NF = new Intl.NumberFormat("vi-VN");
const fmt = (n: number): string => NF.format(n);

/** Ghi chú HSK 3.0 của một cấp. */
export function HskNote({ level }: { readonly level: ZhLevel }): ReactNode {
  const t = useZoneT(CATALOG);
  const x = hsk3Of(level);
  if (!x) return null;
  const stats: readonly (readonly [string, number])[] = [["syllables", x.syllables], ["chars", x.chars], ["words", x.words], ["grammar", x.grammar]];
  return (
    <details className="hsk-note" data-testid="hsk-note">
      <summary className="hsk-note__sum">
        <span className="hsk-note__badge">HSK 3.0</span>
        <span>{t("hsk3.summary", { level, band: t(`hsk3.band.${x.band}`), words: fmt(x.words) })}</span>
      </summary>
      <div className="hsk-note__body">
        <p className="hsk-note__can">{t(`hsk3.can.${level}`)}</p>
        <dl className="hsk-note__stats">
          {stats.map(([k, n]) => <div key={k} className="hsk-note__stat"><dt>{t(`hsk3.stat.${k}`)}</dt><dd>{fmt(n)}</dd></div>)}
        </dl>
        <p className="hm-note">{t("hsk3.new")}</p>
      </div>
    </details>
  );
}
