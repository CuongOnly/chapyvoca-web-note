/**
 * @file 05-source/frontend/app-classroom/src/build-info.d.ts
 * @purpose Khai báo hằng mã bản build do vite define lúc build (fresh-data dọn bộ đệm khi bản build đổi); dev/test không có → undefined
 * @exports __APP_BUILD__ (toàn cục, chỉ khai báo kiểu)
 * @reuses -
 * @standards TS-01
 * @change openspec/changes/fix-app-update
 */
declare const __APP_BUILD__: string | undefined;
