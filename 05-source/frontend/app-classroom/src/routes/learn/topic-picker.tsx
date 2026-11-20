/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/topic-picker.tsx
 * @purpose Chọn chủ đề hai bước cho mẫu câu / luyện nói: thẻ nhóm chủ đề (biểu tượng, số câu, thanh tiến độ đã học) → chip chủ đề nhỏ trong nhóm; nhóm rỗng ở cấp đó không hiện
 * @exports useTopicFilter, TopicPicker, TopicFilter
 * @reuses @classplay/content/zh (TOPIC_GROUPS, topicGroupOf), learn/use-progress (ProgressApi), app/xp-sync (reportSection), shell-context
 * @standards UX (≤ 9 lựa chọn mỗi bước, một thao tác), WCAG (radiogroup, aria-checked, tiến độ bằng chữ — không chỉ màu), MOB (thẻ ≥ 56 px)
 * @change openspec/changes/add-hsk-topic-groups
 */
import { TOPIC_GROUPS, topicGroupOf, type TopicGroupId, type ZhSentence } from "@classplay/content/zh";
import { isLearned } from "@classplay/domain";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { askRating } from "../../app/rating-ask";
import { reportSection } from "../../app/xp-sync";
import { useT } from "../../app/shell-context";
import type { ProgressApi } from "./use-progress";

interface GroupBase { readonly id: TopicGroupId; readonly icon: string; readonly total: number; readonly ids: readonly number[]; readonly topics: readonly string[] }
interface GroupStat extends GroupBase { readonly learned: number }

/** Một lượt qua các câu: id + chủ đề theo nhóm (nhóm rỗng bị bỏ). */
function groupBase(items: readonly ZhSentence[], groupOf: ReadonlyMap<number, TopicGroupId>): GroupBase[] {
  const acc = new Map(TOPIC_GROUPS.map((g) => [g.id, { ids: new Array<number>(), topics: new Set<string>() }]));
  for (const x of items) {
    const a = acc.get(groupOf.get(x.id) ?? "doi-song");
    a?.ids.push(x.id);
    a?.topics.add(x.topic);
  }
  return TOPIC_GROUPS.flatMap((g) => {
    const a = acc.get(g.id);
    return a && a.ids.length ? [{ ...g, total: a.ids.length, ids: a.ids, topics: [...a.topics] }] : [];
  });
}

/** Bộ lọc nhóm + chủ đề đang chọn. */
export interface TopicFilter {
  readonly groups: readonly GroupStat[];
  readonly group: TopicGroupId | null; readonly topic: string;
  readonly setGroup: (g: TopicGroupId | null) => void; readonly setTopic: (t: string) => void;
  readonly match: (x: ZhSentence) => boolean;
  /** Cấp của các câu (null khi rỗng). */
  readonly level: ZhSentence["level"] | null;
}

/** Thống kê nhóm của một cấp + trạng thái chọn; `firstGroup` = bắt đầu ở nhóm đầu (luyện nói) thay vì "Tất cả". */
export function useTopicFilter(items: readonly ZhSentence[], progress: ProgressApi | null, firstGroup = false): TopicFilter {
  const groupOf = useMemo(() => new Map(items.map((x) => [x.id, topicGroupOf(x.topic)])), [items]);
  const base = useMemo(() => groupBase(items, groupOf), [items, groupOf]);
  const groups = useMemo(() => base.map((g) => ({ ...g, learned: progress ? g.ids.filter((id) => isLearned(progress.of(id))).length : 0 })), [base, progress]);
  const [group, setGroupState] = useState<TopicGroupId | null>(firstGroup ? (groups.at(0)?.id ?? null) : null);
  const [topic, setTopic] = useState("");
  const match = useMemo(() => (x: ZhSentence) => (!group || groupOf.get(x.id) === group) && (!topic || x.topic === topic), [group, topic, groupOf]);
  return { groups, group, topic, setGroup: (g) => { setGroupState(g); setTopic(""); }, setTopic, match, level: items.at(0)?.level ?? null };
}

/** Thẻ một nhóm. */
function GroupCard({ g, on, onPick }: { readonly g: GroupStat; readonly on: boolean; readonly onPick: () => void }): ReactNode {
  const t = useT();
  return (
    <button type="button" role="radio" aria-checked={on} className={`tp-card tp-card--${g.id}`} onClick={onPick} data-testid={`topic-group-${g.id}`}>
      <span className="tp-card__icon" aria-hidden="true">{g.icon}</span>
      <span className="tp-card__name">{t(`topicGroup.${g.id}`)}</span>
      <span className="tp-card__n">{t("topicGroup.learned", { n: g.learned, total: g.total })}</span>
      <progress className="ln-corner__bar tp-card__bar" max={Math.max(1, g.total)} value={g.learned} aria-hidden="true" />
    </button>
  );
}

/** Chọn nhóm (thẻ) + chủ đề nhỏ (chip). `allowAll` = có lựa chọn "Tất cả". */
export function TopicPicker({ f, allowAll = true }: { readonly f: TopicFilter; readonly allowAll?: boolean }): ReactNode {
  const t = useT();
  const doneAtOpen = useRef<Set<string> | null>(null); // phần đã xong từ trước khi mở trang — không hỏi đánh giá lại
  useEffect(() => {
    const done = f.groups.filter((g) => f.level && g.total > 0 && g.learned >= g.total);
    for (const g of done) if (f.level) reportSection(f.level, g.id); // phần xong → thi đua
    if (f.groups.length === 0) return;
    if (doneAtOpen.current === null) { doneAtOpen.current = new Set(done.map((g) => g.id)); return; }
    const fresh = done.find((g) => !doneAtOpen.current?.has(g.id));
    if (fresh) { doneAtOpen.current.add(fresh.id); askRating(`section:topic-${fresh.id}`); } // vừa học xong một phần → Chapy xin đánh giá (add-launch-access)
  }, [f.groups, f.level]);
  const current = f.groups.find((g) => g.id === f.group);
  const subs = current?.topics ?? [];
  return (
    <div className="tp">
      <div className="tp-grid" role="radiogroup" aria-label={t("topicGroup.label")}>
        {f.groups.map((g) => <GroupCard key={g.id} g={g} on={g.id === f.group} onPick={() => { f.setGroup(g.id); }} />)}
      </div>
      {(allowAll || subs.length > 1) && (
        <div className="ln-chips tp-sub" role="radiogroup" aria-label={t("learn.topic")}>
          {allowAll && <button type="button" role="radio" aria-checked={f.group === null} className="ln-chip" onClick={() => { f.setGroup(null); }} data-testid="topic-all">✨ {t("learn.allTopics")}</button>}
          {subs.length > 1 && <button type="button" role="radio" aria-checked={f.topic === ""} className="ln-chip" onClick={() => { f.setTopic(""); }}>{t("topicGroup.allIn")}</button>}
          {subs.map((x) => <button key={x} type="button" role="radio" aria-checked={f.topic === x} className="ln-chip" onClick={() => { f.setTopic(x); }}>{x}</button>)}
        </div>
      )}
    </div>
  );
}
