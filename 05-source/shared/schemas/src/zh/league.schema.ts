/**
 * @file 05-source/shared/schemas/src/zh/league.schema.ts
 * @purpose Hình dạng dùng chung cho thi đua học viên: mã nhóm chủ đề, sự kiện XP gửi lên (id client, ngày YYYY-MM-DD, loại, XP 0–1000), một dòng bảng thi đua (hạng, tên hoặc null khi ẩn, cấp, bạn là ai, XP, số phần xong)
 * @exports TOPIC_GROUP_IDS, TopicGroupKey, xpEventSchema, XpEvent, leagueRowSchema, LeagueRow, LEAGUE_PERIODS, LEAGUE_TOP
 * @reuses zh/learner-profile.schema, zh/zh-pack.schema
 * @standards SEC-07, SEC-01 (không id/email), rule 6, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { LEARNER_PERSONAS } from "./learner-profile.schema";
import { ZH_LEVELS } from "./zh-pack.schema";

/** Mã 8 nhóm chủ đề (trùng content/zh/topic-groups). */
export const TOPIC_GROUP_IDS = ["giao-tiep", "doi-song", "an-uong", "di-lai", "hoc-tap", "kinh-doanh", "khoa-hoc", "van-hoa"] as const;
/** Một mã nhóm. */
export type TopicGroupKey = (typeof TOPIC_GROUP_IDS)[number];
/** Kỳ thi đua. */
export const LEAGUE_PERIODS = ["week", "all"] as const;
/** Số dòng đầu bảng. */
export const LEAGUE_TOP = 20;

const MAX_XP = 1000;

/** Một hoạt động có XP gửi lên tài khoản. */
export const xpEventSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kind: z.enum(["review", "game", "schedule", "reading", "speaking"]),
  xp: z.number().int().min(0).max(MAX_XP),
}).strict();
/** Sự kiện đã kiểm. */
export type XpEvent = z.output<typeof xpEventSchema>;

/** Một dòng bảng thi đua. */
export const leagueRowSchema = z.object({
  rank: z.number().int().min(1),
  name: z.string().max(40).nullable(),
  level: z.enum(ZH_LEVELS).or(z.literal("0")),
  persona: z.enum(LEARNER_PERSONAS),
  xp: z.number().int().min(0),
  sections: z.number().int().min(0),
  me: z.boolean(),
}).strict();
/** Dòng đã kiểm. */
export type LeagueRow = z.output<typeof leagueRowSchema>;
