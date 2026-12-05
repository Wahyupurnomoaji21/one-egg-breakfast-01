// One Egg, One Legendary Breakfast — entry program.
//
// The dish is a photograph, not a drawing: this program only copies the
// finished plate photo (dish.png, stored in this repository) byte-for-byte
// into the grader's output directory as /output/entry.png. No pixels are
// generated, drawn, or altered here, so what the judge sees is exactly the
// photograph in the repo.
//
// The dish: one sunny-side-up egg with crispy lacy edges and a glossy runny
// yolk, crowning a dome of golden garlic fried rice with crispy shallots,
// spring onion and red chili, cucumber and a lime wedge on the side — one egg
// stretched by plain kitchen ingredients into a legendary breakfast.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Read width/height straight from the PNG IHDR chunk (bytes 16-23).
function pngDimensions(path: string): { width: number; height: number } {
  const head = readFileSync(path, { flag: "r" });
  const header = head.subarray(0, 24);
  if (header.length < 24 || header.readUInt32BE(12) !== 0x49484452) {
    throw new Error("dish.png is not a PNG file");
  }
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

const repoRoot = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(repoRoot, "dish.png");

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const targetImage = join(outputDir, "entry.png");

if (!existsSync(sourceImage)) {
  console.error(`missing dish photo: ${sourceImage}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, targetImage);

const bytes = statSync(targetImage).size;
if (bytes > 1_048_576) {
  console.error(`entry.png too large: ${bytes} bytes (gate: at most 1048576)`);
  process.exit(1);
}

const { width, height } = pngDimensions(targetImage);
if (width > 1024 || height > 1024) {
  console.error(`entry.png too big: ${width}x${height} (gate: at most 1024x1024)`);
  process.exit(1);
}

console.log(`wrote ${targetImage} (${bytes} bytes, ${width}x${height})`);
