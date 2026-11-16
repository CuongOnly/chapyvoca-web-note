// @purpose CLI: `pnpm content:zh <thư mục bản xuất>` → ghi gói vào app-classroom/public/packs/zh (xoá gói cũ trước, ghi manifest.json cuối cùng, rồi dựng gói luyện tập theo cấp). Bản xuất lấy bằng zh-export.py chạy trong dự án OfficeSync+.
// @standards ADR-0015
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildPacks } from "./zh-packs-lib.mjs";

const OUT = resolve(import.meta.dirname, "../../../05-source/frontend/app-classroom/public/packs/zh");
const src = process.argv[2];
if (!src) {
  process.stderr.write("usage: pnpm content:zh <export-dir>\n");
  process.exit(2);
}
const read = (name) => JSON.parse(readFileSync(join(src, `${name}.json`), "utf8"));
const { files, manifest } = buildPacks({ vocabulary: read("vocabulary"), sentences: read("sentences"), grammar: read("grammar"), readings: read("readings") });
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith(".json")) rmSync(join(OUT, f));
for (const f of files) writeFileSync(join(OUT, f.file), f.json);
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest));
process.stdout.write(`zh packs: ${files.length} files · vocab ${manifest.totals.vocab} · sentences ${manifest.totals.sentences} · grammar ${manifest.totals.grammar} · readings ${manifest.totals.readings}\n`);
await import("./zh-practice.mjs"); // gói luyện tập theo cấp dựng lại từ gói vừa ghi (add-practice-progression)
