// THE WORLD IN ONE DAY — Sunday 29 November 2026.
// Entry program for make.fun news-image-20261129 (program/v1).
//
// The poster beside this file (entry.png) is the entry: a one-image summary of
// Sunday 29 November 2026's world news — Spain's snap election (PP + Vox win an
// absolute majority, Sánchez concedes), the M7.4 Alaska earthquake, the
// Ukraine–Russia drone exchanges, Gaza stabilisation-force approval, OPEC+
// holding output, the Qatar Grand Prix, Márquez's farewell race, and more,
// with claims labelled as claims. This program validates the picture against
// the gate's limits, copies it to the output directory as entry.png, and
// prints a small deterministic manifest. It reads nothing from the network,
// the clock, or the environment beyond MAKEFUN_OUTPUT_DIR, so two runs write
// exactly the same bytes.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, 'entry.png');
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const OUT = join(OUT_DIR, 'entry.png');

const LIMITS = { maxBytes: 1_048_576, maxWidth: 1024, maxHeight: 1024 };
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const bytes = readFileSync(SOURCE);

// The gate takes a whole PNG or JPEG; this entry ships a PNG, so check its
// signature and read the pixel size from its IHDR chunk before copying.
if (bytes.length < 24 || !PNG_SIGNATURE.every((v, i) => bytes[i] === v)) {
  fail('entry.png is not a PNG (bad signature)');
}
if (bytes.toString('ascii', 12, 16) !== 'IHDR') {
  fail('entry.png has no IHDR chunk where a PNG keeps it');
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (bytes.length > LIMITS.maxBytes) fail(`entry.png is ${bytes.length} bytes (max ${LIMITS.maxBytes})`);
if (width > LIMITS.maxWidth || height > LIMITS.maxHeight) {
  fail(`entry.png is ${width}x${height} pixels (max ${LIMITS.maxWidth}x${LIMITS.maxHeight})`);
}
// The gate also wants a whole image: a PNG must end with its IEND chunk
// (length 0, type "IEND", CRC 0xAE426082) as the file's last 12 bytes.
const iend = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
if (!bytes.subarray(bytes.length - 12).equals(iend)) {
  fail('entry.png does not end with a complete IEND chunk (truncated PNG)');
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, bytes);

console.log('THE WORLD IN ONE DAY — Sunday 29 November 2026');
console.log(`entry.png: ${bytes.length} bytes, ${width}x${height} pixels`);
console.log(`written to ${OUT}`);
