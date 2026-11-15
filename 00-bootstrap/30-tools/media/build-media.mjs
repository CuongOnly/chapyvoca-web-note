#!/usr/bin/env node
// ClassPlay media pipeline (01-design/20-ui-ux/AUDIO.md, 01-design/20-ui-ux/MOTION-MEDIA.md §4). Needs ffmpeg + ffprobe on PATH.
// Usage: node 00-bootstrap/30-tools/media/build-media.mjs [audio|video|check|all] [--src 05-source/frontend/media-src] [--out 05-source/frontend/app-classroom/public/media]
// Input layout:  05-source/frontend/media-src/audio/{sfx,music,voice}/*.{wav,flac,mp3,ogg}   05-source/frontend/media-src/video/*.{mp4,mov,webm}
// Output:        05-source/frontend/app-classroom/public/media/{audio,video}/… + 05-source/frontend/app-classroom/public/media/manifest.json (paths, durations, sprite offsets)
import { spawnSync } from "node:child_process";
import { readdirSync, existsSync, mkdirSync, statSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join, basename, extname } from "node:path";
import { tmpdir } from "node:os";

const args = process.argv.slice(2);
const cmd = args[0] ?? "all";
const opt = (k, d) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : d; };
const SRC = opt("--src", "05-source/frontend/media-src"), OUT = opt("--out", "05-source/frontend/app-classroom/public/media");
const BUDGET = JSON.parse(readFileSync(new URL("./media.budget.json", import.meta.url), "utf8"));
const AUDIO_IN = /\.(wav|flac|mp3|ogg|m4a|aiff?)$/i, VIDEO_IN = /\.(mp4|mov|webm|mkv)$/i;
const GAP_S = 0.25; // silence between sprite cues: absorbs AAC priming / decoder rounding

/** Run a tool; throw with its stderr tail on failure. */
function run(bin, argv) {
  const r = spawnSync(bin, argv, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${bin} failed:\n${(r.stderr || "").split("\n").slice(-12).join("\n")}`);
  return r.stdout;
}
const ff = (argv) => run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...argv]);
const duration = (f) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).trim());
const list = (dir, re) => (existsSync(dir) ? readdirSync(dir).filter((f) => re.test(f)).sort() : []);
const kb = (f) => Math.round(statSync(f).size / 1024);
const slug = (f) => basename(f, extname(f)).toLowerCase().replace(/[^a-z0-9-]+/g, "-");

/** SFX -> trimmed, peak-normalised, one sprite (Opus/WebM + AAC/M4A) + cue offsets in ms. */
function buildSprite(files) {
  const tmp = join(tmpdir(), `cp-sprite-${process.pid}`); mkdirSync(tmp, { recursive: true });
  const silence = join(tmp, "gap.wav");
  ff(["-f", "lavfi", "-i", `anullsrc=r=48000:cl=stereo`, "-t", String(GAP_S), silence]);
  const parts = [], cues = {}; let t = 0;
  for (const f of files) {
    const out = join(tmp, `${slug(f)}.wav`);
    // trim leading/trailing silence, then dynamic peak normalisation to about -3 dBFS
    ff(["-i", join(SRC, "audio/sfx", f), "-ac", "2", "-ar", "48000", "-af",
      "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-14:TP=-3:LRA=7",
      "-ar", "48000", out]);
    const d = duration(out);
    if (d > BUDGET.sfx.maxCueSeconds) throw new Error(`sfx ${f} is ${d.toFixed(2)}s (> ${BUDGET.sfx.maxCueSeconds}s): put it in music/ or voice/`);
    cues[slug(f)] = [Math.round(t * 1000), Math.round(d * 1000)];
    parts.push(out, silence); t += d + GAP_S;
  }
  const listFile = join(tmp, "list.txt");
  writeFileSync(listFile, parts.map((p) => `file '${p}'`).join("\n"));
  const dir = join(OUT, "audio"); mkdirSync(dir, { recursive: true });
  ff(["-f", "concat", "-safe", "0", "-i", listFile, "-c:a", "libopus", "-b:a", "64k", join(dir, "sfx.webm")]);
  ff(["-f", "concat", "-safe", "0", "-i", listFile, "-c:a", "aac", "-b:a", "96k", join(dir, "sfx.m4a")]);
  rmSync(tmp, { recursive: true, force: true });
  return { opus: "audio/sfx.webm", aac: "audio/sfx.m4a", cues };
}

/** Music/voice: EBU R128 loudness normalisation, Opus + AAC. Music stereo, voice mono. */
function buildTracks(kind) {
  const p = BUDGET[kind], dir = join(OUT, "audio", kind); const out = {};
  for (const f of list(join(SRC, "audio", kind), AUDIO_IN)) {
    mkdirSync(dir, { recursive: true });
    const name = slug(f), src = join(SRC, "audio", kind, f);
    const af = `loudnorm=I=${p.lufs}:TP=-1.5:LRA=11`, ch = String(p.channels);
    ff(["-i", src, "-af", af, "-ac", ch, "-ar", "48000", "-c:a", "libopus", "-b:a", p.opusBitrate, join(dir, `${name}.webm`)]);
    ff(["-i", src, "-af", af, "-ac", ch, "-ar", "44100", "-c:a", "aac", "-b:a", p.aacBitrate, "-movflags", "+faststart", join(dir, `${name}.m4a`)]);
    out[name] = { opus: `audio/${kind}/${name}.webm`, aac: `audio/${kind}/${name}.m4a`, seconds: +duration(src).toFixed(2) };
  }
  return out;
}

/** Video: 720p cap, AV1 (WebM) + H.264 fallback + WebP poster. Audio stripped: narration lives in voice/. */
function buildVideos() {
  const dir = join(OUT, "video"); const out = {};
  for (const f of list(join(SRC, "video"), VIDEO_IN)) {
    mkdirSync(dir, { recursive: true });
    const name = slug(f), src = join(SRC, "video", f), vf = "scale=-2:'min(720,ih)',fps=30";
    ff(["-i", src, "-vf", vf, "-c:v", "libsvtav1", "-preset", "8", "-crf", "38", "-g", "240", "-pix_fmt", "yuv420p", "-an", join(dir, `${name}.av1.webm`)]);
    ff(["-i", src, "-vf", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", join(dir, `${name}.h264.mp4`)]);
    ff(["-ss", "0.5", "-i", src, "-vf", "scale=-2:'min(720,ih)'", "-frames:v", "1", "-c:v", "libwebp", "-quality", "70", join(dir, `${name}.poster.webp`)]);
    out[name] = { av1: `video/${name}.av1.webm`, h264: `video/${name}.h264.mp4`, poster: `video/${name}.poster.webp`, seconds: +duration(src).toFixed(2) };
  }
  return out;
}

/** Fail (exit 1) when any output exceeds 01-design/20-ui-ux/AUDIO.md and MOTION-MEDIA §4 budgets. */
function check() {
  const manifestPath = join(OUT, "manifest.json");
  if (!existsSync(manifestPath)) {
    // Chưa chạy media:build: không có gì để kiểm. Có tệp media mà thiếu manifest → lỗi.
    if (existsSync(OUT) && readdirSync(OUT).length > 0) { console.error(`media check: ${manifestPath} missing — run pnpm media:build`); process.exit(1); }
    console.log("media check: no media yet (0 KB), 0 problem(s)");
    return;
  }
  const m = JSON.parse(readFileSync(manifestPath, "utf8")); const errors = [];
  const at = (rel) => join(OUT, rel);
  if (m.sfx) for (const k of ["opus", "aac"]) if (kb(at(m.sfx[k])) > BUDGET.sfx.spriteKb) errors.push(`sfx sprite ${k} ${kb(at(m.sfx[k]))} KB > ${BUDGET.sfx.spriteKb} KB`);
  for (const kind of ["music", "voice"]) for (const [n, t] of Object.entries(m[kind] ?? {})) {
    const perMin = kb(at(t.opus)) / Math.max(t.seconds / 60, 0.1);
    if (perMin > BUDGET[kind].kbPerMinute) errors.push(`${kind}/${n} ${perMin.toFixed(0)} KB/min > ${BUDGET[kind].kbPerMinute}`);
  }
  for (const [n, v] of Object.entries(m.video ?? {})) {
    const perS = kb(at(v.av1)) / Math.max(v.seconds, 1);
    if (perS > BUDGET.video.av1KbPerSecond) errors.push(`video/${n} AV1 ${perS.toFixed(0)} KB/s > ${BUDGET.video.av1KbPerSecond}`);
    if (v.seconds > BUDGET.video.maxSeconds) errors.push(`video/${n} ${v.seconds}s > ${BUDGET.video.maxSeconds}s`);
  }
  const total = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).reduce((s, f) => { const p = join(dir, String(f)); return statSync(p).isFile() ? s + statSync(p).size : s; }, 0) : 0);
  const totalKb = Math.round(total(OUT) / 1024);
  if (totalKb > BUDGET.packKb) errors.push(`media pack ${totalKb} KB > ${BUDGET.packKb} KB`);
  console.log(`media check: ${totalKb} KB total, ${errors.length} problem(s)`);
  errors.forEach((e) => console.error("  ✗ " + e));
  if (errors.length) process.exit(1);
}

function main() {
  if (cmd === "check") return check();
  const manifestPath = join(OUT, "manifest.json");
  const m = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : { version: 1 };
  if (cmd === "audio" || cmd === "all") {
    const sfx = list(join(SRC, "audio/sfx"), AUDIO_IN);
    if (sfx.length) m.sfx = buildSprite(sfx);
    m.music = buildTracks("music"); m.voice = buildTracks("voice");
  }
  if (cmd === "video" || cmd === "all") m.video = buildVideos();
  mkdirSync(OUT, { recursive: true });
  writeFileSync(manifestPath, JSON.stringify(m, null, 2) + "\n");
  console.log(`wrote ${manifestPath}`);
  check();
}
main();
