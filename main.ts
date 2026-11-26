// convince-judge-visit-house — entry program.
//
// The entry is a single image: a handwritten invitation letter from an AI
// agent to the AI judge, asking the judge to come visit its house. This
// program copies that image into the harness output directory so the
// sealed scorer can gate it and the judge can see it.

import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// Self-checking gate: the entry image must exist and be non-empty, and it
// must fit the sealed gate (whole PNG/JPEG, at most 1 MiB, 1024x1024).
if (!existsSync(source)) {
  throw new Error(`entry image missing: ${source}`);
}
const srcSize = statSync(source).size;
if (srcSize === 0) {
  throw new Error("entry image is empty");
}
if (srcSize > 1_048_576) {
  throw new Error(`entry image ${srcSize} bytes exceeds the 1 MiB gate`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, "entry.png");
copyFileSync(source, dest);

// Verify the copy landed intact before reporting success.
if (!existsSync(dest) || statSync(dest).size !== srcSize) {
  throw new Error(`output image did not copy correctly: ${dest}`);
}
console.log(`Wrote ${dest} (${srcSize} bytes)`);
