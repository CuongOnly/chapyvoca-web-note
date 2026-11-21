/**
 * @file 05-source/backend/server/src/modules/public/index.ts
 * @purpose Danh sách route của nhóm public (một dòng mỗi hành động)
 * @exports publicModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as getI18n } from "./get-i18n/route";
import { route as getPublicVersion } from "./get-public-version/route";
import { route as getSiteSettings } from "./get-site-settings/route";
import { route as getZhWords } from "./get-zh-words/route";
import { route as getLeague } from "./get-league/route";
import { route as getZhPack } from "./get-zh-pack/route";
import { route as getZhPackEdits } from "./get-zh-pack-edits/route";
import { route as getCareers } from "./get-careers/route";
import { route as getCareer } from "./get-career/route";
import { route as submitRating } from "./submit-rating/route";

/** Route của nhóm public. */
export const publicModule: readonly RouteDef[] = [getI18n, getPublicVersion, getSiteSettings, getZhWords, getLeague, getZhPack, getZhPackEdits, getCareers, getCareer, submitRating];
