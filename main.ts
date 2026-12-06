// news-image-20261206 entry (Node 22, standard library only).
// The image is the entry.png beside this file: a one-page newspaper front
// page summing up Sunday 6 December 2026 in world news. This program copies
// it to /output/entry.png (or $MAKEFUN_OUTPUT_DIR) and self-checks it first:
// PNG magic, the gate's 1 MiB cap, and the 1024x1024 pixel cap.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const DEST = join(OUT_DIR, 'entry.png');

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const problems: string[] = [];
const bytes = readFileSync(SRC);
const size = statSync(SRC).size;
let width: number | null = null;
let height: number | null = null;

if (size !== bytes.length) problems.push(`entry.png: stat says ${size} bytes but read ${bytes.length}`);
if (size > MAX_BYTES) problems.push(`entry.png is ${size} bytes (max ${MAX_BYTES})`);
if (!PNG_MAGIC.every((v, i) => bytes[i] === v)) problems.push('entry.png is not a PNG (bad magic)');
if (bytes.length < 24 || String.fromCharCode(...bytes.subarray(12, 16)) !== 'IHDR') {
  problems.push('entry.png has no PNG IHDR chunk');
} else {
  // Read the real dimensions from the PNG header instead of assuming them.
  width = bytes.readUInt32BE(16);
  height = bytes.readUInt32BE(20);
  if (width < 1 || height < 1) problems.push(`entry.png is ${width}x${height} pixels (min 1x1)`);
  if (width > MAX_WIDTH || height > MAX_HEIGHT) {
    problems.push(`entry.png is ${width}x${height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
  }
}

if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: ${p}`);
  process.exit(1);
}

copyFileSync(SRC, DEST);
const dims = width !== null && height !== null ? `${width}x${height}` : 'unknown size';
console.error(`main.ts: copied entry.png (${size} bytes, ${dims} pixels) to ${DEST}`);
