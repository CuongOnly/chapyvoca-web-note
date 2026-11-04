#!/usr/bin/env node
// Render ZzFX sound definitions to WAV files at author time (no synth code or AudioContext shipped to the browser).
// Usage: node 00-bootstrap/30-tools/media/zzfx-to-wav.mjs [05-source/frontend/media-src/audio/sfx.zzfx.json] [05-source/frontend/media-src/audio/sfx]
// JSON: { "cue-name": [zzfx params…] }  — design sounds at https://killedbyapixel.github.io/ZzFX/ and paste the array.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [defs = "05-source/frontend/media-src/audio/sfx.zzfx.json", outDir = "05-source/frontend/media-src/audio/sfx"] = process.argv.slice(2);

// ZzFX creates an AudioContext at import time; Node has none, and we only need its pure sample generator.
globalThis.AudioContext ??= class { createBuffer() { return null; } };
const { ZZFX } = await import("zzfx");
ZZFX.sampleRate = 48000;

/** Mono float samples -> 16-bit PCM WAV bytes. */
function toWav(samples, rate) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return buf;
}

const sounds = JSON.parse(readFileSync(defs, "utf8"));
mkdirSync(outDir, { recursive: true });
for (const [name, params] of Object.entries(sounds)) {
  if (!/^[a-z0-9-]+$/.test(name) || !Array.isArray(params)) throw new Error(`bad entry: ${name}`);
  const p = [...params]; p[1] = 0; // randomness off: same sound every build
  const samples = ZZFX.buildSamples(...p);
  writeFileSync(join(outDir, `${name}.wav`), toWav(samples, ZZFX.sampleRate));
  console.log(`zzfx ${name}: ${(samples.length / ZZFX.sampleRate).toFixed(2)}s`);
}
