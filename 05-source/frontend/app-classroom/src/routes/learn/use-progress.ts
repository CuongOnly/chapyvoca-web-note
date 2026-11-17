/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/use-progress.ts
 * @purpose Tiến độ + sao của một loại mục cho Góc học tập: đọc từ kho người học một lần, bật/tắt sao (ghi ngay, một lần — không trong hàm cập nhật state); API ổn định để useMemo của danh sách không bị phá
 * @exports useProgress, ProgressApi
 * @reuses app/learner, domain (toggleFlag, SrsProgress), schemas (LearnKind)
 * @standards rule 4 (bỏ kết quả khi đã rời trang), ALG-10, ADR-0015
 * @change openspec/changes/zh-learning
 */
import { toggleFlag, type SrsProgress } from "@classplay/domain";
import { PROGRESS_EVENT } from "../../app/answers";
import { markStarChanged } from "../../app/progress-sync";
import type { LearnKind } from "@classplay/schemas";
import { useEffect, useMemo, useRef, useState } from "react";
import { learner } from "../../app/learner";

/** Tiến độ của một loại mục. */
export interface ProgressApi {
  readonly of: (id: number) => SrsProgress | undefined;
  readonly toggleStar: (id: number) => void;
}

/** Hook tiến độ cho `kind`. */
export function useProgress(kind: LearnKind): ProgressApi {
  const [map, setMap] = useState<ReadonlyMap<number, SrsProgress>>(new Map());
  const latest = useRef(map);
  latest.current = map;
  useEffect(() => {
    let live = true;
    const load = (): void => { void learner().progressOf(kind).then((m) => { if (live) setMap(m); }, () => undefined); };
    const onChange = (e: Event): void => { if (!(e instanceof CustomEvent) || e.detail === kind) load(); };
    load();
    addEventListener(PROGRESS_EVENT, onChange); // vừa trả lời ở đâu đó → đọc lại
    return () => { live = false; removeEventListener(PROGRESS_EVENT, onChange); };
  }, [kind]);
  return useMemo(() => ({
    of: (id: number) => map.get(id),
    toggleStar: (id: number) => {
      const next = toggleFlag(latest.current.get(id) ?? null);
      setMap(new Map(latest.current).set(id, next));
      void learner().saveProgress(kind, id, next).then(() => { markStarChanged(kind, id); }, () => undefined); // sao không đổi số liệu tổng → không cần báo; tài khoản gửi kèm lượt sau
    },
  }), [map, kind]);
}
