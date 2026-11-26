// Meridia Statistics Office — the entry program (Node 22, standard library only).
//
// What it does: hand the site in. It copies this repository's app/ (the static
// site: index.html, style.css and the JavaScript modules) and screenshots/ (four
// real renders of the site running) into the output directory, then writes
// dossier.json there with buildDossier from the vendored make.fun library —
// the summary the judge reads (screenshots, first-load files and bytes, source).
//
// It is deterministic on purpose: the same repository always produces the same
// bytes, so the grader's two runs agree. No network, no clock, no randomness:
// just copies and the library's dossier builder.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// The gate's own caps, as the kit documents them: at most 4 screenshots, each at
// most 256 KiB; app/ at most 993 files and directories and 16 MiB; the dossier
// text at most 160 KiB (163,840 bytes). buildDossier refuses anything past them,
// so a bad hand-in fails loudly here instead of silently at the gate.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
