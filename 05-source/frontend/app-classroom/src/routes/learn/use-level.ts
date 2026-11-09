/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/use-level.ts
 * @purpose Cấp HSK đang xem của một góc: người học bấm chọn thì theo lựa chọn; chưa chọn → cấp trong hồ sơ (nếu góc có cấp đó) → cấp đầu tiên — không cần effect, hồ sơ đến muộn vẫn áp dụng
 * @exports useLevel, startLevel
 * @reuses app/account (usePreferredLevel)
 * @standards UX (mặc định hợp lý, không bắt chọn lại), ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { ZhLevel } from "@classplay/schemas";
import { useState } from "react";
import { usePreferredLevel } from "../../app/account";

/** Cấp mở đầu (thuần). */
export function startLevel(levels: readonly ZhLevel[], preferred: ZhLevel | null): ZhLevel {
  return preferred && levels.includes(preferred) ? preferred : (levels.at(0) ?? "1");
}

/** [cấp đang xem, chọn cấp]. */
export function useLevel(levels: readonly ZhLevel[]): readonly [ZhLevel, (l: ZhLevel) => void] {
  const preferred = usePreferredLevel();
  const [picked, setPicked] = useState<ZhLevel | null>(null);
  return [picked && levels.includes(picked) ? picked : startLevel(levels, preferred), setPicked];
}
