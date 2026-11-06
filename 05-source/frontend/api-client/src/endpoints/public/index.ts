/**
 * @file 05-source/frontend/api-client/src/endpoints/public/index.ts
 * @purpose Barrel lời gọi nhóm public
 * @exports getPublicVersion, getSiteSettings
 * @reuses -
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
export { getPublicVersion } from "./get-public-version.api";
export { getSiteSettings } from "./get-site-settings.api";
