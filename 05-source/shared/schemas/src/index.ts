/**
 * @file 05-source/shared/schemas/src/index.ts
 * @purpose Barrel for every Zod schema and the shared Result / parse helpers
 * @exports Result, ok, err, parseWith (THE entry point: always parse untrusted input through it, never schema.parse directly),, practiceSettingsSchema, PracticeSettings, PRACTICE_TIME_LIMITS, zhGapsSchema, ZhGaps, ZhGapRow, progressSyncRowSchema, ProgressSyncRow, PROGRESS_SYNC_BATCH, PROGRESS_PULL_PAGE
 *          ValidationError, ValidationIssue, id schemas, richTextSchema, questionSchema,
 *          rosterRowSchema, RosterRow, hlcSchema, eventSchema, ClassEvent, EventType, PayloadOf, HTTP contracts (api/*: ApiContract, ERROR_KEYS, *Contract), zh content packs (ZH_*, zh*Schema)
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/schemas-v1
 */
export { err, ok } from "./result";
export type { Result } from "./result";
export { parseWith } from "./parse";
export type { ValidationError, ValidationIssue } from "./parse";
export { idTextSchema, questionIdSchema, studentIdSchema, teamIdSchema } from "./ids";
export { questionSchema, richTextSchema } from "./question.schema";
export { rosterRowSchema } from "./roster.schema";
export type { RosterRow } from "./roster.schema";
export { eventSchema, hlcSchema } from "./event.schema";
export type { ClassEvent, EventType, PayloadOf } from "./event.schema";
export { classBackupSchema, classRecordSchema, MAX_STUDENTS, MAX_TEAMS, storedStudentSchema } from "./class.schema";
export type { ClassRecord, ClassSummary, StoredStudent } from "./class.schema";
export * from "./api";
export { HARD_LIMITS, parseSettingValue, resolveSettings, SETTING_GROUPS, SETTINGS, settingDef } from "./settings/registry";
export type { SettingDef, SettingGroup, SiteSettings } from "./settings/registry";
export { checkTranslation, paramsOf } from "./i18n/message-check";
export type { TranslationProblem } from "./i18n/message-check";
export { REMOTE_CODE, remoteCommandSchema, remoteStateSchema } from "./remote/messages";
export type { RemoteCommand, RemoteState } from "./remote/messages";
export {
  ZH_ADDED_PART, ZH_DECKS, ZH_DETAIL_CHUNK, ZH_LEVELS, ZH_PRACTICE_CHUNK, zhGrammarPackSchema, zhLexiconSchema, zhLevelOf, zhManifestSchema, zhPracticePackSchema, zhReadingPackSchema, zhSentencePackSchema, zhVocabDetailSchema, zhVocabExamplesSchema, zhVocabIndexSchema,
} from "./zh/zh-pack.schema";
export type { ZhDeck, ZhLexiconPack, ZhGrammarPack, ZhLevel, ZhManifest, ZhPackEntry, ZhPracticePack, ZhReadingPack, ZhSentencePack, ZhVocabDetailPack, ZhVocabExamplesPack, ZhVocabIndexPack } from "./zh/zh-pack.schema";
export { activitySchema, LEARN_KINDS, learnProgressSchema, MAX_ACTIVITY_XP, scheduleSchema, srsProgressSchema } from "./zh/learner.schema";
export type { ActivityRow, LearnKind, LearnProgressRow, ScheduleRow } from "./zh/learner.schema";
export { PROGRESS_PULL_PAGE, PROGRESS_SYNC_BATCH, progressSyncRowSchema } from "./zh/progress-sync.schema";
export type { ProgressSyncRow } from "./zh/progress-sync.schema";
export { ZH_WORD_MAX, zhWordListSchema, zhWordSchema } from "./zh/zh-word.schema";
export type { ZhWordInput } from "./zh/zh-word.schema";
export { LEARNER_GOALS, LEARNER_LEVELS, LEARNER_PERSONAS, learnerProfileSchema } from "./zh/learner-profile.schema";
export type { LearnerProfile } from "./zh/learner-profile.schema";
export { assistantSettingsSchema, helpArticleSchema, SUPPORT_STATUSES, supportMessageSchema, supportSourceSchema, supportThreadSchema, uuidSchema } from "./zh/support.schema";
export type { AssistantSettings, HelpArticle, SupportMessage, SupportThread } from "./zh/support.schema";
export { CAREER_BLANK, CAREER_COLORS, CAREER_MAX_PHRASES, CAREER_SLUG, careerDocSchema, careerDrillSchema, careerEntrySchema, careerIndexSchema, careerPackSchema } from "./zh/career-pack.schema";
export type { CareerDoc, CareerDrill, CareerIndex, CareerLesson, CareerPack, CareerSummary } from "./zh/career-pack.schema";
export { LEAGUE_PERIODS, LEAGUE_TOP, leagueRowSchema, TOPIC_GROUP_IDS, xpEventSchema } from "./zh/league.schema";
export type { LeagueRow, TopicGroupKey, XpEvent } from "./zh/league.schema";
export { PRACTICE_TIME_LIMITS, practiceProgressSchema, practiceSettingsSchema } from "./zh/practice-settings.schema";
export type { PracticeSettings } from "./zh/practice-settings.schema";
export { zhGapsSchema } from "./zh/zh-gaps.schema";
export type { ZhGapRow, ZhGaps } from "./zh/zh-gaps.schema";
export { isGrammarPackKey, ZH_PACK_KEY_RE, zhPackEditRowSchema, zhPackGrammarPayloadSchema, zhPackItemSchema, zhPackKeySchema, zhPackPayloadSchema, zhPackVocabPayloadSchema } from "./zh/zh-pack-edit.schema";
export type { ZhPackEditRow, ZhPackGrammarPayload, ZhPackItem, ZhPackPayload, ZhPackVocabPayload } from "./zh/zh-pack-edit.schema";
export { zhStarterPackSchema } from "./zh/zh-starter.schema";
export type { ZhStarterPack, ZhStarterPhoneme, ZhStarterRadical, ZhStarterStroke } from "./zh/zh-starter.schema";
