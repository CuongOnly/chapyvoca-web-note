/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/use-progress.ts
 * @purpose Tiến độ + sao của một loại mục cho Góc học tập: đọc từ kho người học, bật/tắt sao (ghi ngay, báo cập nhật)
 * @exports useProgress, ProgressApi
 * @reuses app/learner, domain (toggleFlag, SrsProgress), schemas (LearnKind)
 * @standards rule 4 (bỏ kết quả khi đã rời trang), ADR-0015
 * @change openspec/changes/zh-learning
 */
import { toggleFlag, type SrsProgress } from "@classplay/domain";
import type { LearnKind } from "@classplay/schemas";
import { useCallback, useEffect, useState } from "react";
import { learner, notifyLearner } from "../../app/learner";

/** Tiến độ của một loại mục. */
export interface ProgressApi {
  readonly of: (id: number) => SrsProgress | undefined;
  readonly toggleStar: (id: number) => void;
}

/** Hook tiến độ cho `kind`. */
export function useProgress(kind: LearnKind): ProgressApi {
  const [map, setMap] = useState<ReadonlyMap<number, SrsProgress>>(new Map());
  useEffect(() => {
    let live = true;
    void learner().progressOf(kind).then((m) => { if (live) setMap(m); });
    return () => { live = false; };
  }, [kind]);
  const toggleStar = useCallback((id: number) => {
    setMap((old) => {
      const next = toggleFlag(old.get(id) ?? null);
      void learner().saveProgress(kind, id, next).then(() => { notifyLearner(); });
      return new Map(old).set(id, next);
    });
  }, [kind]);
  return { of: (id) => map.get(id), toggleStar };
}
