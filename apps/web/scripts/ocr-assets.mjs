// Copies what the OCR tool (/tools/ocr) loads at runtime into public/ocr/, so
// the site serves it itself instead of a CDN: the tesseract.js worker, the
// WebAssembly core (LSTM builds, with and without SIMD) and the language data.
// Runs before `dev` and `build`; public/ocr/ is git-ignored.
/* global console */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../public/ocr');
const require = createRequire(join(here, '../package.json'));

const pkgDir = (name, from = require) => dirname(from.resolve(`${name}/package.json`));
const tess = pkgDir('tesseract.js');
const core = pkgDir('tesseract.js-core', createRequire(join(tess, 'package.json')));

const files = [
  [join(tess, 'dist/worker.min.js'), 'worker.min.js'],
  [join(core, 'tesseract-core-lstm.wasm.js'), 'core/tesseract-core-lstm.wasm.js'],
  [join(core, 'tesseract-core-simd-lstm.wasm.js'), 'core/tesseract-core-simd-lstm.wasm.js'],
  ...['eng', 'chi_sim', 'chi_tra'].map((lang) => [
    join(pkgDir(`@tesseract.js-data/${lang}`), `4.0.0_best_int/${lang}.traineddata.gz`),
    `lang/${lang}.traineddata.gz`,
  ]),
];

for (const [from, to] of files) {
  const dest = join(out, to);
  if (!existsSync(from)) throw new Error(`ocr-assets: missing ${from}`);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(from, dest);
}
console.log(`ocr-assets: ${files.length} files → public/ocr`);
