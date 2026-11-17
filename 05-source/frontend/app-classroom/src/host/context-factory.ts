/**
 * @file 05-source/frontend/app-classroom/src/host/context-factory.ts
 * @purpose Dựng GameContext ở MỘT nơi: selection + checkAward + nhật ký sự kiện (domain), quality/localizer (engine-kit), theme; âm thanh im lặng tới khi có engine-audio
 * @exports HostDeps, createGameContext
 * @reuses domain (createSelectionService, checkAward, EventLog), contracts
 * @standards rule 1 (quyết định + ghi sự kiện trước khi game diễn hoạt), rule 6 (chỉ cộng), SEC-03 (game chỉ nhận StudentPublic), CC-12
 * @change openspec/changes/turn-flow
 */
import type {
  AssetPort, AudioPort, AwardInput, Clock, DrawResult, SelectionService, GameContext, GameEvent, Localizer, QualityPort, QuestionProvider, Rng, ScoreSink, StudentId, StudentPublic, TeamId, TeamPublic,
} from "@classplay/contracts";
import { checkAward, createSelectionService, type EventLog } from "@classplay/domain";

/** Mọi thứ host cần để dựng ngữ cảnh cho một game. */
export interface HostDeps {
  readonly container: HTMLElement;
  readonly signal: AbortSignal;
  readonly students: readonly StudentPublic[];
  readonly teams: readonly TeamPublic[];
  readonly rng: Rng;
  readonly clock: Clock;
  readonly log: EventLog;
  readonly i18n: Localizer;
  readonly quality: QualityPort;
  readonly theme: GameContext["theme"];
  readonly onEvent: (event: GameEvent) => void;
  /** Âm thanh của phiên (mặc định im lặng). */
  readonly audio?: AudioPort;
  /** Báo host mỗi lần game bốc thăm (bắt đầu một lượt — turn-flow). */
  readonly onDraw?: (result: DrawResult) => void;
  /** Câu hỏi từ ngân hàng (không có = game chạy không cần câu hỏi). */
  readonly questions?: QuestionProvider;
  /** Ảnh của câu hỏi đã nạp sẵn (ADR-0020; không có = không ảnh). */
  readonly assets?: AssetPort;
  /** Cài đặt "Pháo hoa khi trả lời đúng" (mặc định bật). */
  readonly confetti?: boolean;
}

/** Âm thanh im lặng (engine-audio sẽ thay); mỗi cue vẫn có tín hiệu hình ảnh trong game (rule 13). */
const silentAudio: AudioPort = { play: () => undefined, stopAll: () => undefined };
const noAssets: AssetPort = { url: () => null };

/** Chưa có ngân hàng câu hỏi (content-import sẽ thay). */
const noQuestions: QuestionProvider = { next: () => null, byId: () => undefined };

/** Chỉ chép các trường StudentPublic (SEC-03): host có thể nhận object có thêm trường riêng tư. */
function toPublic(s: StudentPublic): StudentPublic {
  const base = { id: s.id, displayName: s.displayName, avatarId: s.avatarId };
  return Object.freeze(s.teamId === undefined ? base : { ...base, teamId: s.teamId });
}

/** Học sinh/tổ phải thuộc danh sách lớp đang chơi. */
function rosterError(input: AwardInput, teamOf: ReadonlyMap<StudentId, TeamId | undefined>, teams: ReadonlySet<TeamId>): string | null {
  if (input.studentId !== undefined && !teamOf.has(input.studentId)) return "unknown_student";
  if (input.teamId !== undefined && !teams.has(input.teamId)) return "unknown_team";
  return null;
}

/** Điểm số: kiểm tra danh sách + chính sách rồi mới ghi sự kiện; vi phạm → game.error có thể phục hồi, không ghi gì. */
function createScores(deps: HostDeps): ScoreSink {
  const teamOf = new Map<StudentId, TeamId | undefined>(deps.students.map((s) => [s.id, s.teamId]));
  const teams = new Set(deps.teams.map((t) => t.id));
  return {
    award(input) {
      const bad = rosterError(input, teamOf, teams);
      if (bad) { deps.onEvent({ type: "game.error", code: `award.${bad}`, recoverable: true }); return; }
      const checked = checkAward(input, (id) => teamOf.get(id));
      if (checked.ok) deps.log.append("points.awarded", checked.value);
      else deps.onEvent({ type: "game.error", code: `award.${checked.error}`, recoverable: true });
    },
  };
}

/** Bọc selection: sau khi domain đã quyết định + ghi sự kiện, báo host để mở lượt mới. */
function withDrawHook(selection: SelectionService, onDraw: HostDeps["onDraw"]): SelectionService {
  if (!onDraw) return selection;
  return {
    draw(options) { const results = selection.draw(options); for (const r of results) onDraw(r); return results; },
    heat: () => selection.heat(),
  };
}

/** GameContext cho một lần gắn game. */
export function createGameContext(deps: HostDeps): GameContext {
  const students = Object.freeze(deps.students.map(toPublic));
  const present = students.map((s) => s.id);
  return {
    container: deps.container,
    signal: deps.signal,
    students,
    teams: deps.teams,
    questions: deps.questions ?? noQuestions,
    selection: withDrawHook(createSelectionService({ rng: deps.rng, log: deps.log, present: () => present }), deps.onDraw),
    scores: createScores(deps),
    rng: deps.rng,
    clock: deps.clock,
    audio: deps.audio ?? silentAudio,
    i18n: deps.i18n,
    quality: deps.quality,
    assets: deps.assets ?? noAssets,
    theme: deps.theme,
    settings: { confetti: deps.confetti ?? true },
    emit: deps.onEvent,
  };
}
