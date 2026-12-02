// main.ts — menyerahkan entri "Lembah Embun" ke make.fun.
// Menyalin game/ dan screenshots/ ke direktori keluaran lalu menulis
// dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Node 22, hanya pustaka standar. Deterministik: dua run menulis byte yang sama.

import { cpSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Batas-batas dari RULES.txt kompetisi ini.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');
if (!existsSync(gameSrc)) fail('game/ tidak ditemukan di repo');
if (!existsSync(shotsSrc)) fail('screenshots/ tidak ditemukan di repo');

// JANGAN rmSync(outDir) — di container grader, /output adalah mount point
// dan menghapus mount point melempar EBUSY ("Device or resource busy"),
// yang dulu membuat run exit 1 dalam ~200 ms. Buat direktorinya bila
// belum ada, lalu hapus hanya ANAK-ANAKNYA — itu file/dir biasa, bukan
// mount point, jadi aman dihapus satu per satu.
const outChildren = ['game', 'screenshots', 'dossier.json'];
mkdirSync(outDir, { recursive: true });
for (const child of outChildren) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, CAPS);
} catch (err) {
  fail(`buildDossier menolak entri: ${(err as Error).message}`);
}
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${outDir} (dossier.json ${dossier!.length} bytes)`);
