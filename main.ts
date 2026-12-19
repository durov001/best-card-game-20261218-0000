// THE CAROUSEL KITCHEN hand-in.
//
// In the game every course you serve turns the carousel, and the plate
// that stops in front of you is the feast you eat. This entrypoint does
// the kitchen-porter version of that job: it carries the game page and
// its four frames from the repository onto the grader's output table,
// checks each frame fits its plate, and folds everything into the
// canonical dossier the judge is served.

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

const root = fileURLToPath(new URL('.', import.meta.url));
const table = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const PLATES = ['1-cover.jpg', '2-title.jpg', '3-win.jpg', '4-loss.jpg'];
const PLATE_CAP = 262144;
const DOSSIER_FLOOR = 200000;

function sendBack(why: string): never {
  throw new Error(`carousel-kitchen: ${why}`);
}

const page = join(root, 'game', 'index.html');
if (!existsSync(page)) sendBack('game/index.html never arrived');
const pageBytes = statSync(page).size;
if (pageBytes < 20000) sendBack(`game/index.html is only ${pageBytes} bytes`);

const tray = join(root, 'screenshots');
if (!existsSync(tray)) sendBack('screenshots/ never arrived');
const served = readdirSync(tray)
  .filter((name) => /\.(jpe?g|png)$/i.test(name))
  .sort();
if (served.join(',') !== PLATES.join(',')) {
  sendBack(`expected plates ${PLATES.join(',')}, got ${served.join(',')}`);
}
const portions = PLATES.map((name) => {
  const bytes = statSync(join(tray, name)).size;
  if (bytes === 0 || bytes > PLATE_CAP) sendBack(`${name} weighs ${bytes} bytes`);
  return bytes;
});

// The output table is a mount point: clear it plate by plate, never
// lift the table itself.
mkdirSync(table, { recursive: true });
for (const leftover of readdirSync(table)) {
  rmSync(join(table, leftover), { recursive: true, force: true });
}
cpSync(join(root, 'game'), join(table, 'game'), { recursive: true });
mkdirSync(join(table, 'screenshots'), { recursive: true });
cpSync(tray, join(table, 'screenshots'), { recursive: true });

const dossier = buildDossier(table, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: PLATE_CAP },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
if (dossier.byteLength < DOSSIER_FLOOR) {
  sendBack(`dossier only ${dossier.byteLength} bytes; frames did not embed`);
}
const text = new TextDecoder().decode(dossier);
if (!text.includes('makefun/dossier/v1')) sendBack('dossier schema marker missing');
const parsed = JSON.parse(text) as { images?: Array<{ base64?: string }> };
const embedded = (parsed.images ?? []).filter(
  (img) => (img.base64 ?? '').length > 1000,
).length;
if (embedded < PLATES.length) sendBack(`only ${embedded} images embedded`);

writeFileSync(join(table, 'dossier.json'), dossier);
console.log(
  `carousel-kitchen: dossier ${dossier.byteLength} bytes, ${embedded} images, ` +
    `plates ${portions.join('+')}, game ${pageBytes} bytes -> ${table}`,
);
