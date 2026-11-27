// Verdict Friday — Black Friday deal finder, make.fun program/v1 entry.
//
// The site lives in app/ as plain static files (HTML, CSS and ES modules,
// no build step) and its screenshots live in screenshots/. This program
// hands both in: it copies them into the grader's output directory and
// writes dossier.json there with the vendored make.fun library, which is
// the summary the judge reads — the screenshots, the first load's files
// and bytes, and the site's source.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (without MAKEFUN_OUTPUT_DIR it writes to /output, the grader's path.)
// Node 22 runs this TypeScript file as it is; standard library only, so
// nothing needs installing first. vendor/makefun-frontend.ts is the kit's
// copy, unchanged — the scorer rebuilds the dossier with its own copy
// and the two must match byte for byte.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyTree(source, target) {
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, "app"), join(outputDir, "app"));
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

// The caps mirror the gate's own limits: at most 4 screenshots of at
// most 256 KiB each, app/ at most 993 files and 16 MiB, and the dossier
// text at most 160 KiB. An entry past any of them is refused by the
// scorer, so the build refuses it here first, in the same words.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
