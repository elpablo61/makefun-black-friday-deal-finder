// Deal Patrol's hand-in program (Node 22, standard library only). The site
// lives in app/ next to this file as plain static files — no build step, no
// network at run time — and the screenshots live in screenshots/. This
// program hands both over: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there, the summary the judge reads
// (screenshots, first-load sizes, and the site's source), built with the
// vendored make.fun library. vendor/makefun-frontend.ts is the kit's copy,
// left exactly as it came: the scorer rebuilds the dossier with its own
// copy and the two must match byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site while you work on it with `node serve.ts`, then open
// http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("app/index.html is missing: nothing to hand in");
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps, from the kit's reference/gate.json: only
// text_max_bytes shapes the bytes; the rest refuse an entry the scorer
// would refuse anyway (more than 4 screenshots or one over 256 KiB; more
// than 993 files and directories in app/, or 16 MiB of app files — app/
// shares /output's own 1,000-entry cap with screenshots/ and dossier.json,
// so the board is kept well inside it).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
