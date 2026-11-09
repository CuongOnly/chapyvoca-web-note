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

/** Route học viên. */
export const learnerModule: readonly RouteDef[] = [getLearnerProfile, saveLearnerProfile];
