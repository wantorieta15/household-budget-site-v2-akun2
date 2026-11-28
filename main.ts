// RencanaKeluarga 2 — entri best-household-budget-site (Node 22, stdlib saja).
// Situsnya adalah folder app/ di sebelah file ini: file statis yang dibuka
// browser di app/index.html (ES module, CSS, tanpa build step). Program ini
// menyerahkan: menyalin app/ dan screenshots/ ke MAKEFUN_OUTPUT_DIR
// (fallback '/output') lalu menulis /output/dossier.json dengan library
// make.fun yang divendor. Deterministik: dua run menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
