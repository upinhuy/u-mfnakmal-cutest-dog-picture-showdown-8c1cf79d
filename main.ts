// Cutest Dog Picture Showdown — entry program.
//
// The entry image is generated in this session and committed as entry.png.
// This program only copies that committed file to /output/entry.png using
// pure Node.js standard library calls. It performs no rendering, no network
// access, and spawns no external process.
//
// Gate contract (from RULES.txt):
//   /output/entry.png must be a whole PNG or JPEG, at most 1 MiB
//   (1,048,576 bytes) and at most 1024 by 1024 pixels.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

function readPngDimensions(buffer: Buffer): { width: number; height: number } {
  // Minimal PNG header parse: signature (8 bytes) + IHDR chunk.
  if (buffer.length < 33 || buffer.readUInt32BE(12) !== 0x49484452) {
    throw new Error("entry.png is not a valid PNG file");
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

const stats = statSync(target);
if (stats.size > MAX_BYTES) {
  throw new Error(`entry.png is ${stats.size} bytes, over the 1 MiB cap`);
}

const bytes = readFileSync(target);
const { width, height } = readPngDimensions(bytes);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}

console.log(`Wrote ${target}: ${width}x${height} PNG, ${stats.size} bytes`);
