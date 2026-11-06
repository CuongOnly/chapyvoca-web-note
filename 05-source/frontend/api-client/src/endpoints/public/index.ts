/**
 * @file 05-source/frontend/api-client/src/endpoints/public/index.ts
 * @purpose Barrel lời gọi nhóm public
 * @exports getI18n, getPublicVersion, getSiteSettings
 * @reuses -
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
export { getI18n } from "./get-i18n.api";
export { getPublicVersion } from "./get-public-version.api";
export { getSiteSettings } from "./get-site-settings.api";
