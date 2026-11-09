/**
 * @file 05-source/shared/schemas/src/zh/learner-profile.schema.ts
 * @purpose Hồ sơ học viên (đăng ký phụ sau Google): tên hiển thị 2–40 ký tự không chứa link/@/thẻ, trình độ HSK hiện tại ("0" = chưa học), bạn là ai, mục tiêu, phút mỗi ngày, ẩn tên trên bảng thi đua — dùng chung client, server, CSDL (CHECK cùng luật)
 * @exports learnerProfileSchema, LearnerProfile, LEARNER_LEVELS, LEARNER_PERSONAS, LEARNER_GOALS
 * @reuses -
 * @standards SEC-07 (kiểm đầu vào), TS-02, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { z } from "zod";

/** Trình độ HSK hiện tại ("0" = chưa học). */
export const LEARNER_LEVELS = ["0", "1", "2", "3", "4", "5", "6", "7-9"] as const;
/** Bạn là ai: học sinh, sinh viên, giáo viên, người đi làm, khác. */
export const LEARNER_PERSONAS = ["pupil", "student", "teacher", "worker", "other"] as const;
/** Mục tiêu học. */
export const LEARNER_GOALS = ["talk", "exam", "work", "travel", "culture"] as const;

const MIN_NAME = 2;
const MAX_NAME = 40;
const MIN_MINUTES = 5;
const MAX_MINUTES = 180;
const NO_LINKS = /^(?!.*(?:https?:|www\.|@|<|>)).*$/iu;

/** Hồ sơ học viên. */
export const learnerProfileSchema = z.object({
  displayName: z.string().trim().min(MIN_NAME).max(MAX_NAME).regex(NO_LINKS),
  hskLevel: z.enum(LEARNER_LEVELS),
  persona: z.enum(LEARNER_PERSONAS),
  goal: z.enum(LEARNER_GOALS),
  dailyMinutes: z.number().int().min(MIN_MINUTES).max(MAX_MINUTES),
  hideName: z.boolean(),
}).strict();

/** Hồ sơ đã kiểm. */
export type LearnerProfile = z.output<typeof learnerProfileSchema>;
