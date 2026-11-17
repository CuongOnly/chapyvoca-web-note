/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/classroom-page.tsx
 * @purpose Trang lớp học một trang (ADR-0014): thanh trên + vùng game trong trang + bảng thiết lập; "Trình chiếu" = toàn màn hình ngay trong tab
 * @exports ClassroomPage
 * @reuses stage-area, setup-panel, presentation, shared/locale-switch, shell-context, features/class-roster, app/repos
 * @standards UX-01..03, MOB-01..05, SEC-03, ADR-0014
 * @change openspec/changes/roster-editor
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import type { RosterView } from "../../features/class-roster";
import { LocaleSwitch } from "../shared/locale-switch";
import { UpdateChip } from "../shared/update-chip";
import "./classroom.css";
import { AttendanceCard, presentRoster, toggleAbsent } from "../../features/attendance";
import { VolunteerCard } from "../../features/lesson-run";
import { findGame } from "../../host/registry";
import { usePresentation } from "./presentation";
import { SetupPanel } from "./setup-panel";
import { StageArea } from "./stage-area";
import { useGame, type Roster } from "./use-game";

/** Thẻ lớp học + kho Dexie/zod nạp lười: vùng game và bảng thiết lập hiện ngay, không chờ ~30 KB. */
const RosterCard = lazy(async () => {
  const [{ ClassRosterCard }, { appRepos }] = await Promise.all([import("../../features/class-roster"), import("../../app/repos")]);
  return { default: (p: { readonly onRoster: (r: RosterView) => void }) => <ClassRosterCard repos={appRepos()} onRoster={p.onRoster} /> };
});

/** Thẻ câu hỏi + bộ nhập (content, read-excel-file chạy trong Worker) nạp lười. */
const QuestionCard = lazy(async () => {
  const [{ QuestionBankCard }, { appRepos, appAssets }] = await Promise.all([import("../../features/question-bank"), import("../../app/repos")]);
  return { default: () => <QuestionBankCard repos={appRepos()} assets={appAssets()} /> };
});

/** Thẻ đồng bộ lên máy chủ (api-client + zod) nạp lười. */
const SyncCard = lazy(async () => {
  const [{ CloudSyncCard }, { appRepos }] = await Promise.all([import("../../features/cloud-sync"), import("../../app/repos")]);
  return { default: (p: { readonly busy: boolean }) => <CloudSyncCard repos={appRepos()} busy={p.busy} /> };
});

/** Thẻ điều khiển bằng điện thoại (api-client + zod) nạp lười. */
const DriveCard = lazy(async () => ({ default: (await import("../../features/drive-backup/view")).DriveBackupCard })); // sao lưu ảnh lên Drive (ADR-0020 §5)
const RemoteCard = lazy(async () => {
  const { RemoteHostCard } = await import("../../features/remote-host");
  return { default: RemoteHostCard };
});

/** Chưa chọn lớp. */
const NO_ROSTER: Roster = { students: [], teams: [] };

/** Trang lớp học. */
export function ClassroomPage(): ReactNode {
  const t = useT();
  const area = useRef<HTMLElement>(null);
  const gameBox = useRef<HTMLDivElement>(null);
  const [gameId, setGameId] = useState<string | null>(null);
  const [roster, setRoster] = useState<Roster>(NO_ROSTER);
  const [absent, setAbsent] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => { setAbsent(new Set()); }, [roster.classId]); // đổi lớp → điểm danh lại
  const present = useMemo(() => presentRoster(roster, absent), [roster, absent]);
  const { status, lesson } = useGame(gameBox, gameId, present);
  const { active, toggle } = usePresentation(area);
  return (
    <div className="cr" data-testid="classroom-ready">
      <header className="cr-bar">
        <a href="/" className="lp-brand" aria-label={t("app.name")}>
          <img src="/brand/chapyvoca-logo-480.webp" width="192" height="96" alt={t("app.name")} decoding="async" />
        </a>
        <span className="cp-spacer" />
        <UpdateChip />
        <LocaleSwitch />
        <button type="button" className="cp-button cp-button--primary" data-testid="present-toggle" aria-pressed={active}
          aria-keyshortcuts="F" title={t("classroom.presentHint")} onClick={toggle}>
          {active ? t("classroom.exitPresent") : t("classroom.present")}
        </button>
      </header>
      <main className="cr-main">
        <StageArea ref={area} gameBox={gameBox} status={status} lesson={lesson} presenting={active} onExit={toggle} />
        <SetupPanel gameId={gameId} onPickGame={setGameId} roster={<Suspense fallback={null}><RosterCard onRoster={setRoster} /></Suspense>}
          questions={<Suspense fallback={null}><QuestionCard /></Suspense>} sync={<Suspense fallback={null}><SyncCard busy={active || gameId !== null} /><DriveCard busy={active || gameId !== null} /></Suspense>}
          attendance={<AttendanceCard roster={roster} absent={absent} onToggle={(id) => { setAbsent((a) => toggleAbsent(a, id)); }} />}
          volunteers={lesson ? <VolunteerCard lesson={lesson} /> : null}
          remote={<Suspense fallback={null}><RemoteCard lesson={lesson} game={gameId ? t(findGame(gameId)?.titleKey ?? "") : null} /></Suspense>} />
      </main>
    </div>
  );
}
