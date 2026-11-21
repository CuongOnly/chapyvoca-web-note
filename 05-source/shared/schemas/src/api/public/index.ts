/**
 * @file 05-source/shared/schemas/src/api/public/index.ts
 * @purpose Barrel hợp đồng nhóm public
 * @exports every *.contract.ts in this folder
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/add-admin-console
 */
export { getPublicVersionContract } from "./get-public-version.contract";
export { getSiteSettingsContract } from "./get-site-settings.contract";
export { getI18nContract } from "./get-i18n.contract";
export { getZhWordsContract } from "./get-zh-words.contract";
export { getLeagueContract } from "./get-league.contract";
export { getZhPackContract } from "./get-zh-pack.contract";
export { getZhPackEditsContract } from "./get-zh-pack-edits.contract";
export { getCareersContract } from "./get-careers.contract";
export { getCareerContract } from "./get-career.contract";
export { submitRatingContract, RATING_CONTEXT } from "./submit-rating.contract";
