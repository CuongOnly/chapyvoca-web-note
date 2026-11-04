# 70-migrations
Versioned migrations `V0001__<name>.sql` for tables, policies, roles (applied once, in order).
Functions (40) and views (50) are *repeatable*: `CREATE OR REPLACE`, re-applied on every deploy when their file changes.
Runner: `pnpm db:apply` (00-bootstrap/30-tools/db/, planned in change db-data-layer).
