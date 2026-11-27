/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/topic-picker.tsx
 * @purpose Chọn chủ đề hai bước cho mẫu câu / luyện nói: thẻ nhóm chủ đề (biểu tượng, số câu, thanh tiến độ đã học) → chip chủ đề nhỏ trong nhóm; nhóm rỗng ở cấp đó không hiện
 * @exports useTopicFilter, TopicPicker, TopicFilter, openGroupCount
 * @reuses @classplay/content/zh (TOPIC_GROUPS, topicGroupOf), @classplay/domain (isTopicGroupReachable), learn/{use-progress,learn-bits}, shared/{level-gate,lock-banner}, app/xp-sync (reportSection), shell-context
 * @standards UX (≤ 9 lựa chọn mỗi bước, một thao tác), WCAG (radiogroup, aria-checked, tiến độ bằng chữ — không chỉ màu), MOB (thẻ ≥ 56 px)
 * @change openspec/changes/add-hsk-topic-groups, openspec/changes/fix-unlock-gate
 */
import { TOPIC_GROUPS, topicGroupOf, type TopicGroupId, type ZhSentence } from "@classplay/content/zh";
import { isLearned, isTopicGroupReachable } from "@classplay/domain";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { askRating } from "../../app/rating-ask";
import { reportSection } from "../../app/xp-sync";
import { useT } from "../../app/shell-context";
import { useLevelGate } from "../shared/level-gate";
import { useLockT } from "../shared/lock-banner";
import { BuyButton } from "./learn-bits";
import type { ProgressApi } from "./use-progress";

const PERCENT_FULL = 100;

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

/** Thẻ một nhóm (nhóm bị khoá tuần tự có biểu tượng 🔒). */
function GroupCard({ g, on, locked, onPick }: { readonly g: GroupStat; readonly on: boolean; readonly locked: boolean; readonly onPick: () => void }): ReactNode {
  const t = useT();
  return (
    <button type="button" role="radio" aria-checked={on} className={`tp-card tp-card--${g.id}${locked ? " tp-card--locked" : ""}`} onClick={onPick} data-testid={`topic-group-${g.id}`}>
      <span className="tp-card__icon" aria-hidden="true">{locked ? "🔒" : g.icon}</span>
      <span className="tp-card__name">{t(`topicGroup.${g.id}`)}</span>
      <span className="tp-card__n">{t("topicGroup.learned", { n: g.learned, total: g.total })}</span>
      <progress className="ln-corner__bar tp-card__bar" max={Math.max(1, g.total)} value={g.learned} aria-hidden="true" />
    </button>
  );
}

/** Chapy trêu khi học viên bấm vào nhóm chủ đề giao tiếp chưa mở khoá. */
function TopicLockNotice({ prev, next, need }: { readonly prev: GroupStat; readonly next: GroupStat; readonly need: number }): ReactNode {
  const t = useT();
  const lt = useLockT();
  const pct = prev.total > 0 ? Math.floor((prev.learned * PERCENT_FULL) / prev.total) : 0;
  const prevName = t(`topicGroup.${prev.id}`);
  const nextName = t(`topicGroup.${next.id}`);
  return (
    <div className="ln-lock ln-lock--progress" role="status" data-testid="topic-lock">
      <span className="ln-lock__icon" aria-hidden="true">🐹</span>
      <p className="ln-lock__text">
        <strong>{lt("lock.topicTease", { prev: prevName, next: nextName, need })}</strong>
        <span>{lt("lock.topicNow", { prev: prevName, done: prev.learned, total: prev.total, pct })}</span>
      </p>
      <progress className="ln-lock__bar" max={need} value={Math.min(pct, need)} aria-hidden="true" />
      <BuyButton testId="topic-lock-buy" />
    </div>
  );
}

/** Ghi nhận nhóm chủ đề vừa học xong 100% → báo thi đua & xin đánh giá. */
function useSectionDoneEffect(groups: readonly GroupStat[], level: ZhSentence["level"] | null): void {
  const doneAtOpen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const done = groups.filter((g) => level && g.total > 0 && g.learned >= g.total);
    for (const g of done) if (level) reportSection(level, g.id);
    if (groups.length === 0) return;
    if (doneAtOpen.current === null) { doneAtOpen.current = new Set(done.map((g) => g.id)); return; }
    const fresh = done.find((g) => !doneAtOpen.current?.has(g.id));
    if (fresh) { doneAtOpen.current.add(fresh.id); askRating(`section:topic-${fresh.id}`); }
  }, [groups, level]);
}

/** Chip chủ đề con bên dưới nhóm đã chọn. */
function SubTopics({ f, showAll, subs }: { readonly f: TopicFilter; readonly showAll: boolean; readonly subs: readonly string[] }): ReactNode {
  const t = useT();
  if (!showAll && subs.length <= 1) return null;
  return (
    <div className="ln-chips tp-sub" role="radiogroup" aria-label={t("learn.topic")}>
      {showAll && <button type="button" role="radio" aria-checked={f.group === null} className="ln-chip" onClick={() => { f.setGroup(null); }} data-testid="topic-all">✨ {t("learn.allTopics")}</button>}
      {subs.length > 1 && <button type="button" role="radio" aria-checked={f.topic === ""} className="ln-chip" onClick={() => { f.setTopic(""); }}>{t("topicGroup.allIn")}</button>}
      {subs.map((x) => <button key={x} type="button" role="radio" aria-checked={f.topic === x} className="ln-chip" onClick={() => { f.setTopic(x); }}>{x}</button>)}
    </div>
  );
}

/** Cặp (nhóm trước, nhóm bị khoá) khi người học bấm vào nhóm chưa mở. */
function lockedPair(groups: readonly GroupStat[], idx: number | null): readonly [GroupStat, GroupStat] | null {
  if (idx === null || idx <= 0) return null;
  const prev = groups.at(idx - 1);
  const next = groups.at(idx);
  return prev && next ? [prev, next] : null;
}

/** Số nhóm đầu đang mở theo chuỗi (nhóm i mở khi MỌI nhóm trước nó đã đạt % — không nhảy cóc qua nhóm còn khoá). */
export function openGroupCount(groups: readonly { readonly learned: number; readonly total: number }[], need: number): number {
  let i = 1;
  while (i < groups.length && isTopicGroupReachable(i, groups, need, false)) i += 1;
  return Math.min(i, groups.length);
}

/** Chế độ tuần tự: nhóm đang chọn chưa có / đang khoá (chọn trước đó, gói vừa hết hạn) → về nhóm cao nhất đã mở (nhóm đang học dở). */
function useKeepOpenGroup(f: TopicFilter, sequential: boolean, opened: number): void {
  const setGroup = useRef(f.setGroup);
  setGroup.current = f.setGroup;
  const { groups, group } = f;
  useEffect(() => {
    if (!sequential || groups.length === 0) return;
    const idx = groups.findIndex((g) => g.id === group);
    if (idx >= 0 && idx < opened) return;
    const target = groups.at(opened - 1);
    if (target) setGroup.current(target.id);
  }, [sequential, groups, group, opened]);
}

/** Chọn nhóm (thẻ) + chủ đề nhỏ (chip); chế độ tuần tự: chỉ mở nhóm đầu (Chào hỏi) cho tới khi học xong % của nó hoặc mua gói, rồi lần lượt các nhóm sau. */
export function TopicPicker({ f, allowAll = true }: { readonly f: TopicFilter; readonly allowAll?: boolean }): ReactNode {
  const t = useT();
  const gate = useLevelGate();
  const sequential = gate.mode === "progressive_or_paid" && !gate.paidBypass && gate.need > 0;
  const opened = sequential ? openGroupCount(f.groups, gate.need) : f.groups.length;
  const [askedIdx, setAskedIdx] = useState<number | null>(null);
  useSectionDoneEffect(f.groups, f.level);
  useKeepOpenGroup(f, sequential, opened);
  const subs = f.groups.find((g) => g.id === f.group)?.topics ?? [];
  const pair = lockedPair(f.groups, askedIdx === null ? null : Math.min(askedIdx, opened));
  return (
    <div className="tp">
      <div className="tp-grid" role="radiogroup" aria-label={t("topicGroup.label")}>
        {f.groups.map((g, i) => {
          const open = i < opened;
          return <GroupCard key={g.id} g={g} on={g.id === f.group} locked={!open} onPick={() => { if (open) { setAskedIdx(null); f.setGroup(g.id); } else setAskedIdx(i); }} />;
        })}
      </div>
      {pair && <TopicLockNotice prev={pair[0]} next={pair[1]} need={gate.need} />}
      <SubTopics f={f} showAll={allowAll && !sequential} subs={subs} />
    </div>
  );
}
