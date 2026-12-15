// main.ts — THE FORGER'S TWELVE BRUSHSTROKES, handed in.
// Node 22, standard library only. The game is the static game/ folder beside
// this file (36 galleries, 432 betrayals, 8 kinds of lie, no network, no
// build step); this program copies game/ and screenshots/ to the output
// directory and writes dossier.json there with the vendored make.fun library,
// byte-for-byte deterministic for the same inputs.
//
//   node serve.ts                                  play it on localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: 4 screenshots of at most 256 KiB, the dossier text
// capped at 160 KiB, game/ bounded well inside the grader's file budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Fail loudly here, not at the gate, if the cover set is incomplete:
  // the judge reads one contact sheet of exactly these four renders.
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((name) => /\.(?:jpe?g|png)$/i.test(name))
    : [];
  if (shots.length !== 4) {
    throw new Error(`expected 4 screenshots (cover, map, x-ray, verdict), found ${shots.length}`);
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
}

try {
  handIn();
  console.log('dossier.json written: 36 galleries, 432 betrayals, 8 kinds of lie.');
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
