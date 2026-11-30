/**
 * @file 00-bootstrap/30-tools/release/make-release.d.mts
 * @purpose Khai báo kiểu cho công cụ dựng bản chạy web (để test cổng repo gọi được mà không cần ép kiểu)
 * @exports inRelease, makeRelease
 * @reuses -
 * @standards TS-01
 * @change openspec/changes/add-release-repo
 */
/** File đã commit có thuộc bản chạy web không. */
export function inRelease(path: string): boolean;
/** Dựng bản chạy web từ `source` vào `target`; trả số file. */
export function makeRelease(source: string, target: string): number;
