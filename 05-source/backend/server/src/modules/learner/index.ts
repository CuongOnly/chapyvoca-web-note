/**
 * @file 05-source/backend/server/src/modules/learner/index.ts
 * @purpose Các route của học viên (đăng nhập Google)
 * @exports learnerModule
 * @reuses modules/learner/*
 * @standards CC-01, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as getLearnerProfile } from "./get-learner-profile/route";
import { route as saveLearnerProfile } from "./save-learner-profile/route";
import { route as syncLearnerXp } from "./sync-learner-xp/route";
import { route as syncLearnerProgress } from "./sync-learner-progress/route";
import { route as getLearnerProgress } from "./get-learner-progress/route";
import { route as completeSection } from "./complete-section/route";
import { route as keepLevel } from "./keep-level/route";
import { route as getMyLeague } from "./get-my-league/route";

/** Route học viên. */
import { route as getSupportThreads } from "./get-support-threads/route";
import { route as getSupportThread } from "./get-support-thread/route";
import { route as askChapy } from "./ask-chapy/route";
import { route as requestHuman } from "./request-human/route";
import { route as sendSupportMessage } from "./send-support-message/route";

import { route as sessionHeartbeat } from "./session-heartbeat/route";

import { route as rateSupportMessage } from "./rate-support-message/route";
import { route as recordConsent } from "./record-consent/route";
import { route as deleteAccount } from "./delete-account/route";

export const learnerModule: readonly RouteDef[] = [getLearnerProfile, saveLearnerProfile, syncLearnerXp, completeSection, keepLevel, getMyLeague, getSupportThreads, getSupportThread, askChapy, requestHuman, sessionHeartbeat, rateSupportMessage, syncLearnerProgress, getLearnerProgress, sendSupportMessage, recordConsent, deleteAccount];
