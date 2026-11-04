/**
 * @file 00-bootstrap/30-tools/new.mjs
 * @purpose Generator so boilerplate costs zero tokens: copies a template and renames ids.
 *   pnpm new game <id>          ← 05-source/frontend/games/_template
 *   pnpm new feature <name>     ← 05-source/frontend/app-classroom/src/features/_template
 *   pnpm new module <name>      ← 05-source/backend/server/src/modules/_template (index only; add actions with `new action`)
 *   pnpm new action <feature>/<action>  ← contract + .api.ts + modules/<f>/<a>/{route,service,db} + SQL file + 3 test stubs
 *                                         + a row in 01-design/60-api-design/API-CATALOG.md
 *   Never overwrites: refuses when any target already exists. New files keep the "STATUS: skeleton" marker.
 * @change openspec/changes/scaffold-monorepo
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const SRC = "05-source";
const CATALOG = "01-design/60-api-design/API-CATALOG.md";

/** Stop with a message (CLI only). */
function fail(msg) {
  console.error(`new: ${msg}`);
  process.exit(1);
}

/** Validate a kebab-case id. */
function checkId(kind, id) {
  if (!id || !ID.test(id) || id.length > 40) fail(`${kind} must be kebab-case (a-z, 0-9, -), got "${id ?? ""}"`);
}

/** Refuse when any path exists. */
function refuseExisting(paths) {
  const taken = paths.filter((p) => existsSync(p));
  if (taken.length) fail(`already exists, nothing written:\n  ${taken.join("\n  ")}`);
}

/** Recursively rewrite text files: replace every `from` with `to`. */
function renameIn(dir, from, to) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) renameIn(p, from, to);
    else writeFileSync(p, readFileSync(p, "utf8").replaceAll(from, to));
  }
}

/** Copy a template folder (skipping build caches) and rename its id. */
function copyTemplate(from, to, id) {
  refuseExisting([to]);
  cpSync(from, to, { recursive: true, filter: (s) => !/[\\/](\.turbo|node_modules|dist)([\\/]|$)/.test(s) });
  renameIn(to, "_template", id);
  console.log(`created ${to}`);
}

function newGame(id) {
  checkId("game id", id);
  const dir = `${SRC}/frontend/games/${id}`;
  refuseExisting([dir]);
  copyTemplate(`${SRC}/frontend/games/_template`, dir, id);
  const pkgFile = `${dir}/package.json`;
  writeFileSync(pkgFile, readFileSync(pkgFile, "utf8").replace('"@classplay/game-template"', `"@classplay/game-${id}"`));
  const budgets = JSON.parse(readFileSync(".size-limit.json", "utf8"));
  const engine = ["@classplay/contracts", "@classplay/engine-kit", "@classplay/ui"];
  budgets.push({ name: `game ${id} (without engine)`, path: `${dir}/src/index.ts`, limit: "150 KB", gzip: true, ignore: engine });
  writeFileSync(".size-limit.json", `${JSON.stringify(budgets, null, 2)}\n`);
  console.log("added size budget to .size-limit.json\nnext: pnpm install && pnpm test:conformance");
}

function newFeature(name) {
  checkId("feature", name);
  copyTemplate(`${SRC}/frontend/app-classroom/src/features/_template`, `${SRC}/frontend/app-classroom/src/features/${name}`, name);
}

function newModule(name) {
  checkId("module", name);
  const dir = `${SRC}/backend/server/src/modules/${name}`;
  refuseExisting([dir]);
  mkdirSync(dir, { recursive: true });
  const index = readFileSync(`${SRC}/backend/server/src/modules/_template/index.ts`, "utf8");
  writeFileSync(`${dir}/index.ts`, index.replaceAll("_template", name));
  console.log(`created ${dir}`);
}

/** TS skeleton header in the repo's standard format. */
function tsHeader(file, purpose, standards) {
  return `/**\n * @file ${file}\n * @purpose ${purpose}\n * @exports -\n * @reuses -\n * @standards ${standards}\n` +
    ` * @change openspec/changes/<fill in>  (implement there; keep this header up to date)\n * STATUS: skeleton — no implementation yet.\n */\nexport {};\n`;
}

/** SQL skeleton header in the repo's standard format. */
function sqlHeader(file, purpose, object, standards) {
  return `-- @file ${file}\n-- @purpose ${purpose}\n-- @sql-object ${object}\n-- @standards ${standards}\n` +
    `-- @change openspec/changes/<fill in>\n-- STATUS: skeleton — write the definition in the change that builds it.\n`;
}

/** Every file of one action across the layers (symmetric names, rule 14). */
function actionFiles(f, a) {
  const isRead = a.startsWith("get-");
  const obj = isRead ? `report.${a.slice(4).replaceAll("-", "_")}` : `api.${a.replaceAll("-", "_")}`;
  const sql = isRead ? `${SRC}/database/50-views/report/${a.slice(4)}.sql` : `${SRC}/database/40-functions/api/${a}.sql`;
  const mod = `${SRC}/backend/server/src/modules/${f}/${a}`;
  const tpl = (n) => readFileSync(`${SRC}/backend/server/src/modules/_template/_action/${n}.ts`, "utf8")
    .replaceAll("modules/_template/_action", `modules/${f}/${a}`);
  const files = {
    [`${SRC}/shared/schemas/src/api/${f}/${a}.contract.ts`]: (p) => tsHeader(p, `Zod request/response contract for action \`${a}\``, "TS-01, SEC-01 (output allow-list)"),
    [`${SRC}/frontend/api-client/src/endpoints/${f}/${a}.api.ts`]: (p) => tsHeader(p, `Typed client call for action \`${a}\``, "TS-01, SEC-05"),
    [`${mod}/route.ts`]: () => tpl("route"),
    [`${mod}/service.ts`]: () => tpl("service"),
    [`${mod}/db.ts`]: () => tpl("db"),
    [sql]: (p) => sqlHeader(p, isRead ? `Read view for action \`${a}\`` : `Write function for action \`${a}\` (SECURITY DEFINER, assert_teacher, ≤40 lines)`, obj, "SQL-01..09, SQL-12"),
    [`${SRC}/shared/schemas/test/api/${f}/${a}.contract.test.ts`]: (p) => tsHeader(p, `Contract tests for action \`${a}\``, "CC-13, TS-03 (synthetic data only)"),
    [`${SRC}/backend/server/test/${f}/${a}.int.test.ts`]: (p) => tsHeader(p, `Server integration tests for action \`${a}\``, "CC-13, TS-03 (synthetic data only)"),
  };
  if (!isRead) files[`${SRC}/database/90-tests/api/${a}.test.sql`] = (p) => sqlHeader(p, `SQL checks for ${obj}`, obj, "SQL-10");
  return { files, obj, mod };
}

/** Insert a row right after the last row of the catalog table. */
function addCatalogRow(row) {
  const lines = readFileSync(CATALOG, "utf8").split("\n");
  const last = lines.findLastIndex((l) => l.startsWith("| `"));
  lines.splice(last + 1, 0, row);
  writeFileSync(CATALOG, lines.join("\n"));
}

function newAction(spec) {
  const [f, a, extra] = (spec ?? "").split("/");
  if (extra !== undefined) fail("use <feature>/<action>");
  checkId("feature", f);
  checkId("action", a);
  const { files, obj, mod } = actionFiles(f, a);
  refuseExisting([...Object.keys(files), mod]);
  for (const [p, make] of Object.entries(files)) {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, make(p));
    console.log(`created ${p}`);
  }
  const strip = (p) => p.replace(`${SRC}/`, "");
  const [contract, client] = Object.keys(files).map(strip);
  addCatalogRow(`| \`${a}\` | (fill in) | \`${contract}\` | \`${client}\` | \`${strip(mod)}/\` | \`${obj}\` |`);
  console.log(`added row to ${CATALOG} (fill in the HTTP column)`);
}

const COMMANDS = { game: newGame, feature: newFeature, module: newModule, action: newAction };
const [kind, arg] = process.argv.slice(2);
const run = COMMANDS[kind ?? ""];
if (!run) fail(`usage: pnpm new <${Object.keys(COMMANDS).join("|")}> <name>`);
run(arg);
