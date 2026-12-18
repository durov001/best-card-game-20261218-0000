// FUSEDECK v6 — hand-in courier (Node 22+, standard library only).
//
// The game is the static site in game/: one self-contained index.html,
// embedded fonts, inline SVG, playable offline with no build step. This
// program plays no part in the game itself. It mirrors game/ and
// screenshots/ into the output directory (/output under the grader,
// MAKEFUN_OUTPUT_DIR elsewhere) and folds that tree into dossier.json via
// the vendored make.fun library — the document the judge actually reads,
// four screenshots embedded as base64.
//
// It refuses loudly, before writing anything, when the hand-in set is not
// exactly the four promised frames inside the per-file byte cap, and again
// after building if the dossier is too small to contain four embedded
// JPEGs (the metadata-stub failure where the judge sees no pictures).

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const FRAMES = ['1-cover.jpg', '2-title.jpg', '3-win.jpg', '4-loss.jpg'];
const MAX_FRAME_BYTES = 262144; // 256 KiB scorer cap per screenshot
const MIN_DOSSIER_BYTES = 200000; // four embedded JPEGs cannot fit in less

function refuse(reason: string): never {
  throw new Error(`fusedeck-v6: ${reason}`);
}

// --- check the hand-in set before copying a single byte --------------------
const shotsDir = join(repoDir, 'screenshots');
if (!existsSync(shotsDir)) refuse('screenshots/ directory is missing');
const indexPath = join(repoDir, 'game', 'index.html');
if (!existsSync(indexPath)) refuse('game/index.html is missing');
const indexBytes = statSync(indexPath).size;
if (indexBytes < 20000) {
  refuse(`game/index.html is only ${indexBytes} bytes; the game did not build`);
}

const present = readdirSync(shotsDir)
  .filter((name) => /\.(jpe?g|png)$/i.test(name))
  .sort();
if (present.length !== FRAMES.length) {
  refuse(`expected ${FRAMES.length} screenshots, found ${present.length}: ${present.join(', ')}`);
}
const frameBytes: number[] = [];
for (const [slot, name] of FRAMES.entries()) {
  if (present[slot] !== name) {
    refuse(`screenshot ${slot + 1} should be ${name}, found ${present[slot]}`);
  }
  const bytes = statSync(join(shotsDir, name)).size;
  if (bytes === 0) refuse(`${name} is empty`);
  if (bytes > MAX_FRAME_BYTES) {
    refuse(`${name} is ${bytes} bytes, over the ${MAX_FRAME_BYTES} cap`);
  }
  frameBytes.push(bytes);
}

// --- mirror into the output tree -------------------------------------------
// The output directory is a mount point under the grader, so clear its
// contents entry by entry instead of removing the directory itself.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// --- build and verify the dossier ------------------------------------------
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: MAX_FRAME_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

if (dossier.byteLength < MIN_DOSSIER_BYTES) {
  refuse(`dossier is only ${dossier.byteLength} bytes; screenshots did not embed`);
}
const dossierText = new TextDecoder().decode(dossier);
if (!dossierText.includes('makefun/dossier/v1')) {
  refuse('dossier is missing the makefun/dossier/v1 schema marker (entry_vendor)');
}
const parsed = JSON.parse(dossierText) as {
  images?: Array<{ base64?: string }>;
};
const embedded = (parsed.images ?? []).filter(
  (img) => (img.base64 ?? '').length > 1000,
).length;
if (embedded < FRAMES.length) {
  refuse(`dossier embeds ${embedded} images, expected at least ${FRAMES.length}`);
}

writeFileSync(join(outDir, 'dossier.json'), dossier);
const totalFrameBytes = frameBytes.reduce((sum, bytes) => sum + bytes, 0);
console.log(
  `fusedeck-v6: dossier.json ${dossier.byteLength} bytes, ${embedded} embedded images, ` +
    `${FRAMES.length} screenshots (${frameBytes.join(' + ')} = ${totalFrameBytes} bytes), ` +
    `game/index.html ${indexBytes} bytes, mirrored to ${outDir}`,
);
