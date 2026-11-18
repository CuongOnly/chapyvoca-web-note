/**
 * GamePlugin contract — the ONLY surface a game may depend on.
 *
 * FROZEN: change requires an ADR and a CONTRACT_VERSION bump.
 * This file imports nothing. Games receive everything through `GameContext`.
 */

export const CONTRACT_VERSION = 2 as const; // 2: GameContext.assets + settings.confetti (ADR-0020)

/* ───────────── ids ───────────── */

type Brand<T, B extends string> = T & { readonly __brand: B };
export type StudentId = Brand<string, 'StudentId'>;
export type TeamId = Brand<string, 'TeamId'>;
export type QuestionId = Brand<string, 'QuestionId'>;

/* ───────────── curriculum & presentation ───────────── */

/** Vietnamese school grade bands (not ages). `preschool` is reserved for later phases. */
export type GradeBand = 'preschool' | 'g1-2' | 'g3-5' | 'g6-9' | 'g10-11';
export type Subject = 'chinese' | 'math' | 'literature' | 'english' | 'history' | 'physics' | 'chemistry';
export type QualityTier = 'high' | 'medium' | 'low';
export type Intensity = 'calm' | 'normal' | 'hype';

/* ───────────── content ───────────── */

/** `tex` means the text may contain KaTeX segments ($...$, \ce{...}). Never render as raw HTML. */
export interface RichText {
  readonly text: string;
  readonly format: 'plain' | 'tex';
}

export interface MediaRef {
  readonly kind: 'image' | 'audio';
  readonly assetId: string;
  /** Required: accessibility text / transcript. */
  readonly alt: string;
}

interface QuestionBase {
  readonly id: QuestionId;
  readonly subject: Subject;
  /** Second-level label, e.g. 'acids-bases' (needed for integrated subjects). */
  readonly topic?: string;
  readonly gradeBand: GradeBand;
  readonly difficulty: 1 | 2 | 3 | 4 | 5;
  readonly bloom: 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create';
  readonly prompt: RichText;
  readonly media?: readonly MediaRef[];
  /** Required. Shown after the answer is judged; teachers read it aloud. */
  readonly explanation: RichText;
  /** Suggested thinking time in seconds (host may scale by theme). */
  readonly expectedSeconds?: number;
  /** `ai-draft` questions must never reach a game until a teacher approves them. */
  readonly source: 'teacher' | 'ai-approved' | 'sample';
}

export interface McqQuestion extends QuestionBase {
  readonly kind: 'mcq';
  readonly options: readonly { readonly id: string; readonly text: RichText }[];
  readonly correctOptionIds: readonly string[];
}
export interface ShortAnswerQuestion extends QuestionBase {
  readonly kind: 'short';
  readonly accepted: readonly string[];
  readonly normalize: 'numeric' | 'text' | 'chem';
}
export interface TrueFalseQuestion extends QuestionBase {
  readonly kind: 'truefalse';
  readonly answer: boolean;
}
export interface PairsQuestion extends QuestionBase {
  readonly kind: 'pairs';
  readonly pairs: readonly { readonly left: RichText; readonly right: RichText }[];
}
export interface SortingQuestion extends QuestionBase {
  readonly kind: 'sorting';
  readonly categories: readonly { readonly id: string; readonly label: RichText }[];
  readonly items: readonly {
    readonly id: string;
    readonly content: RichText;
    readonly categoryId: string;
  }[];
}
export interface OrderingQuestion extends QuestionBase {
  readonly kind: 'ordering';
  readonly items: readonly { readonly id: string; readonly content: RichText }[];
  readonly correctOrder: readonly string[];
}

export type Question =
  | McqQuestion
  | ShortAnswerQuestion
  | TrueFalseQuestion
  | PairsQuestion
  | SortingQuestion
  | OrderingQuestion;
export type QuestionKind = Question['kind'];

/* ───────────── people (what a game may see) ───────────── */

/** Stage-safe view. Never contains notes, score history or account data. `displayName` is the short name, or the full name when the teacher enables it (ADR-0004/0011). */
export interface StudentPublic {
  readonly id: StudentId;
  /** Nickname or given name chosen for display. */
  readonly displayName: string;
  readonly avatarId: string;
  readonly teamId?: TeamId;
}
export interface TeamPublic {
  readonly id: TeamId;
  readonly name: string;
  readonly colorToken: string;
}

/* ───────────── host services ───────────── */

export type SelectionMode = 'uniform' | 'cycle' | 'balanced';
/** Visual hint chip: green=recent, yellow=neutral, red=due. Always pair with a shape (see DESIGN-SYSTEM §3). */
export type HeatState = 'recent' | 'neutral' | 'due';

export interface DrawResult {
  readonly drawId: string;
  readonly studentId: StudentId;
  readonly mode: SelectionMode;
  /** Probability this student had at draw time (for UI and audit). */
  readonly probability: number;
}

export interface SelectionService {
  /**
   * Decides IMMEDIATELY and logs the decision. Renderers animate toward the result afterwards;
   * they must never alter it. Absent students are never returned.
   */
  draw(options?: {
    readonly count?: number;
    readonly exclude?: readonly StudentId[];
    readonly mode?: SelectionMode;
  }): readonly DrawResult[];
  heat(): ReadonlyMap<StudentId, HeatState>;
}

export interface QuestionFilter {
  readonly kinds?: readonly QuestionKind[];
  readonly minDifficulty?: 1 | 2 | 3 | 4 | 5;
  readonly maxDifficulty?: 1 | 2 | 3 | 4 | 5;
  readonly excludeIds?: readonly QuestionId[];
}
export interface QuestionProvider {
  next(filter?: QuestionFilter): Question | null;
  byId(id: QuestionId): Question | undefined;
}

export type Verdict = 'correct' | 'partial' | 'incorrect' | 'skipped' | 'timeout';
export interface AwardInput {
  readonly studentId?: StudentId;
  readonly teamId?: TeamId;
  readonly questionId: QuestionId;
  readonly verdict: Verdict;
  /** MUST be >= 0. Negative points are rejected by the host (positive-only scoring policy). */
  readonly points: number;
  readonly role: 'primary' | 'assist' | 'rebound';
  readonly responseMs?: number;
}
export interface ScoreSink {
  award(input: AwardInput): void;
}

export interface Rng {
  /** Uniform in [0, 1). */
  next(): number;
  /** Uniform integer in [0, maxExclusive). */
  int(maxExclusive: number): number;
}
export interface Clock {
  /** Monotonic milliseconds. */
  now(): number;
}

export type AudioCue =
  | 'tick'
  | 'tick-fast'
  | 'drumroll'
  | 'silence-drop'
  | 'correct'
  | 'incorrect'
  | 'whoosh'
  | 'celebrate'
  | 'ui-tap';
export interface AudioPort {
  play(cue: AudioCue, options?: { readonly volume?: number }): void;
  stopAll(): void;
}

/** Media of the questions (MediaRef.assetId), loaded by the host BEFORE mount: a read-only URL (blob: or same origin) or null. Games never fetch (ADR-0020). */
export interface AssetPort {
  url(assetId: string): string | null;
}

export interface Localizer {
  readonly locale: 'vi' | 'en';
  t(key: string, params?: Readonly<Record<string, string | number>>): string;
}

export interface QualityPort {
  readonly tier: QualityTier;
  /** Returns an unsubscribe function. Games must adapt within ~1 second of a change. */
  onChange(listener: (tier: QualityTier) => void): () => void;
}

/* ───────────── events a game emits ───────────── */

export type GameEvent =
  | { readonly type: 'game.ready' }
  | { readonly type: 'question.shown'; readonly questionId: QuestionId }
  | {
      readonly type: 'answer.submitted';
      readonly questionId: QuestionId;
      readonly by: StudentId | TeamId;
      readonly responseMs: number;
    }
  | { readonly type: 'game.finished'; readonly summary?: Readonly<Record<string, number>> }
  | { readonly type: 'game.error'; readonly code: string; readonly recoverable: boolean };

/* ───────────── context given to a game ───────────── */

export interface GameContext {
  /** Mount target. The game owns everything inside it and nothing outside. */
  readonly container: HTMLElement;
  /** Aborted on destroy(); stop all work when it fires. */
  readonly signal: AbortSignal;
  /** Present students only. */
  readonly students: readonly StudentPublic[];
  readonly teams: readonly TeamPublic[];
  readonly questions: QuestionProvider;
  readonly selection: SelectionService;
  readonly scores: ScoreSink;
  readonly rng: Rng;
  readonly clock: Clock;
  readonly audio: AudioPort;
  readonly i18n: Localizer;
  readonly quality: QualityPort;
  /** Question media resolved by the host (ADR-0020). */
  readonly assets: AssetPort;
  readonly theme: {
    readonly gradeBand: GradeBand;
    readonly intensity: Intensity;
    readonly reducedMotion: boolean;
  };
  /** Validated by the host against the game's own settings schema. The host always sets `confetti: boolean` (teacher option "confetti on a correct answer"); games burst confetti only when it is true (ADR-0020). */
  readonly settings: Readonly<Record<string, unknown>>;
  emit(event: GameEvent): void;
}

/* ───────────── plugin shape ───────────── */

export interface GameManifest {
  /** kebab-case, unique. */
  readonly id: string;
  /** semver of the game. */
  readonly version: string;
  readonly contractVersion: typeof CONTRACT_VERSION;
  readonly titleKey: string;
  readonly gradeBands: readonly GradeBand[];
  readonly subjects: readonly Subject[] | 'any';
  /** Host hides the game when the loaded question set cannot supply these kinds. */
  readonly requiresKinds: readonly QuestionKind[];
  readonly render: 'dom' | 'canvas';
  /** Lowest tier at which the game is acceptable; below it the host warns the teacher. */
  readonly minTier: QualityTier;
  readonly budgets: {
    readonly codeKbGzip: number;
    readonly assetsKb: Readonly<Record<QualityTier, number>>;
  };
  /** How much "suspense" mechanics the game uses (host may disable for young grades). */
  readonly suspense: 'none' | 'light' | 'full';
  readonly players: { readonly min: number; readonly max: number };
}

export interface GameInstance {
  start(): Promise<void>;
  pause(): void;
  resume(): void;
  /** Idempotent. Must free listeners, timers, rAF, textures and audio. */
  destroy(): void;
}

export interface GamePlugin {
  readonly manifest: GameManifest;
  mount(context: GameContext): Promise<GameInstance>;
}

/** Entry in the host's registry. `load` is a dynamic import so games stay lazy. */
export interface GameRegistryEntry {
  readonly manifest: GameManifest;
  load(): Promise<{ readonly default: GamePlugin }>;
}
