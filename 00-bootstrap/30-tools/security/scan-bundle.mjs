/**
 * @file 00-bootstrap/30-tools/security/scan-bundle.mjs
 * @purpose Fail the production build when the frontend bundle leaks secrets (SEC-10, SEC-14):
 *   - any *.map file or sourceMappingURL comment in the publish directory
 *   - private keys / certificates, connection strings, JWTs, bearer tokens, password/secret/api-key assignments, live API keys, AWS keys
 *   - values of server secret variables named in SCAN_SECRET_VARS (comma list, set by CI; never reads .env*; warns when one is unset)
 *   - any import.meta.env.X / import.meta.env["X"] other than VITE_PUBLIC_* (and Vite built-ins) in every 05-source/frontend/<pkg>/src
 *   pnpm security:scan-bundle [dist=05-source/frontend/app-classroom/dist] [srcRoot=05-source/frontend]
 *   Prints `file: reason` (never the secret itself); exit 1 on any finding.
 * @standards SEC-10, SEC-14
 * @change openspec/changes/host-shell
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const [dist = "05-source/frontend/app-classroom/dist", srcRoot = "05-source/frontend"] = process.argv.slice(2);
const TEXT = /\.(js|mjs|css|html|json|webmanifest|txt|svg)$/;
const PATTERNS = [
  ["private key or certificate", /-----BEGIN [A-Z ]*(PRIVATE KEY|CERTIFICATE)-----/],
  ["connection string", /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis):\/\/[^\s"'`]+/i],
  ["live API key", /\b(sk|rk)_live_[0-9a-zA-Z]{16,}/],
  ["JWT", /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{8,}/],
  ["bearer token", /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/],
  ["password/secret assignment", /\b(password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)["']?\s*[:=]\s*["'][^"'\s]{8,}["']/i],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["source map reference", /[#@] sourceMappingURL=/],
];
const VITE_BUILTINS = new Set(["MODE", "DEV", "PROD", "BASE_URL", "SSR"]);

/** All files under dir (recursive), or [] when it does not exist. */
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const rel = (base, p) => relative(base, p).replaceAll("\\", "/");

/** Secret values from the environment (only those CI names explicitly; short values ignored to avoid noise). */
function secretValues() {
  const names = (process.env.SCAN_SECRET_VARS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const pairs = names.map((name) => [name, process.env[name] ?? ""]);
  for (const [name, v] of pairs) if (v.length < 12) console.warn(`scan-bundle: ${name} not set (or < 12 chars) — value check skipped for it`);
  return pairs.filter(([, v]) => v.length >= 12);
}

function scanDist() {
  const secrets = secretValues();
  return walk(dist).flatMap((file) => {
    const name = rel(dist, file);
    if (file.endsWith(".map")) return [`${name}: source map in publish dir (SEC-14)`];
    if (!TEXT.test(file)) return [];
    const text = readFileSync(file, "utf8");
    return [
      ...PATTERNS.filter(([, re]) => re.test(text)).map(([why]) => `${name}: ${why}`),
      ...secrets.filter(([, value]) => text.includes(value)).map(([var_]) => `${name}: value of ${var_}`),
    ];
  });
}

/** Every <pkg>/src under the frontend root (all bundled workspace packages). */
const sourceDirs = () => (existsSync(srcRoot) ? readdirSync(srcRoot).map((d) => join(srcRoot, d, "src")).filter((d) => existsSync(d)) : []);

function scanSource() {
  return sourceDirs().flatMap(walk).filter((f) => /\.(ts|tsx)$/.test(f)).flatMap((file) => {
    const text = readFileSync(file, "utf8");
    const names = [...text.matchAll(/import\.meta\.env(?:\.([A-Z0-9_]+)|\[\s*["']([A-Z0-9_]+)["']\s*\])/g)].map((m) => m[1] ?? m[2]);
    return names.filter((n) => !n.startsWith("VITE_PUBLIC_") && !VITE_BUILTINS.has(n)).map((n) => `${rel(".", file)}: import.meta.env.${n} is not VITE_PUBLIC_* (SEC-10)`);
  });
}

if (!existsSync(dist)) {
  console.error(`scan-bundle: ${dist} not found — run pnpm build first`);
  process.exit(1);
}
const findings = [...scanDist(), ...scanSource()];
for (const f of findings) console.error(f);
if (findings.length) {
  console.error(`scan-bundle — ${findings.length} finding(s)`);
  process.exit(1);
}
console.log(`scan-bundle: ${walk(dist).length} files clean`);
