// @purpose Khai báo kiểu cho apply-plan.mjs (test server dùng để dựng lược đồ thật trên PGlite).
/** Bộ thực thi SQL tối thiểu. */
export interface SqlExecutor { exec(sql: string): Promise<void>; query(sql: string, params?: unknown[]): Promise<{ rows: unknown[] }> }
/** Thứ tự áp dụng (apply-order.json). */
export interface ApplyOrder { roles: string[]; apply: string[]; seeds: string[]; tests: string[] }
export const DB_ROOT: string;
export function readOrder(): ApplyOrder;
export function listMissing(order: ApplyOrder): string[];
export function applyRoles(db: SqlExecutor, order: ApplyOrder): Promise<void>;
export function applyAll(db: SqlExecutor, order: ApplyOrder, opts?: { seed?: boolean }): Promise<{ file: string; action: string }[]>;
