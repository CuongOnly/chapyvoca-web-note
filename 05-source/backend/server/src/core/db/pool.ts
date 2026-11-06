/**
 * @file 05-source/backend/server/src/core/db/pool.ts
 * @purpose Vòng đời pg Pool (mở với giới hạn thời gian câu lệnh, đóng) + kiểu tối thiểu PoolLike để test tiêm bản giả/PGlite
 * @exports Queryable, PoolClientLike, PoolLike, PoolConfig, createPool, ping
 * @reuses pg
 * @standards CC-04, CC-08, SEC-11 (bí mật chỉ qua cấu hình môi trường), SEC-22 (vai trò classplay_app), SEC-23
 * @change openspec/changes/db-data-layer
 */
import pg from "pg";

/** Thứ chạy được câu lệnh có tham số bind. */
export interface Queryable {
  query(text: string, values?: readonly unknown[]): Promise<{ readonly rows: readonly Record<string, unknown>[] }>;
}

/** Một kết nối mượn từ pool. */
export interface PoolClientLike extends Queryable { release(destroy?: boolean): void }

/** Pool tối thiểu mà withRequest cần. */
export interface PoolLike { connect(): Promise<PoolClientLike>; end(): Promise<void> }

/** CSDL còn trả lời `select 1`? (health) — lỗi = false, không ném. */
export async function ping(pool: PoolLike): Promise<boolean> {
  try {
    const c = await pool.connect();
    try { await c.query("select 1"); return true; } finally { c.release(); }
  } catch { return false; }
}

/** Cấu hình pool (chuỗi kết nối lấy từ môi trường, không bao giờ log). */
export interface PoolConfig {
  readonly connectionString: string;
  readonly max?: number;
  readonly statementTimeoutMs?: number;
}

const DEFAULT_MAX = 10;
const DEFAULT_STATEMENT_TIMEOUT_MS = 5000;
const IDLE_MS = 30_000;

/** Tạo pool PostgreSQL cho vai trò của server. */
export function createPool(cfg: PoolConfig): PoolLike {
  const pool = new pg.Pool({
    connectionString: cfg.connectionString,
    max: cfg.max ?? DEFAULT_MAX,
    statement_timeout: cfg.statementTimeoutMs ?? DEFAULT_STATEMENT_TIMEOUT_MS,
    idleTimeoutMillis: IDLE_MS,
    application_name: "chapyvoca-server",
  });
  return {
    async connect() {
      const c = await pool.connect();
      return { query: (text, values) => c.query(text, values ? [...values] : undefined), release: (destroy) => { c.release(destroy); } };
    },
    end: () => pool.end(),
  };
}
