#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/content/apply-career-dialogues.mjs
 * @purpose Áp các hội thoại A/B biên soạn trong careers-dialogues.json vào các gói public/packs/zh/careers/*.json (không làm thay đổi từ vựng hay mẫu câu đã dựng từ ĐSDS/Workbook2)
 * @exports -
 * @reuses node:fs, node:path
 * @standards CC-01, ADR-0015
 * @change openspec/changes/enrich-career-lessons
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../../..");
const CAREERS_DIR = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh/careers");
const DIALOGUES = JSON.parse(readFileSync(join(import.meta.dirname, "careers-dialogues.json"), "utf8"));

let updated = 0;
for (const [careerId, lessonsMap] of Object.entries(DIALOGUES)) {
  const file = join(CAREERS_DIR, `${careerId}.json`);
  const pack = JSON.parse(readFileSync(file, "utf8"));
  for (const lesson of pack.lessons) {
    const dlg = lessonsMap[lesson.id];
    if (Array.isArray(dlg) && dlg.length > 0) {
      lesson.dialogue = dlg;
      updated += 1;
    }
  }
  writeFileSync(file, `${JSON.stringify(pack)}\n`, "utf8");
}
console.log(`apply-career-dialogues OK — updated ${updated} lessons across ${Object.keys(DIALOGUES).length} careers`);
