// アプリの画面（index.html・css・js・img）を native/www にコピーする。
// Android アプリにはこの www が入る。sw.js は使わないのでコピーしない。
import { cpSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const native = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(native, '..');
const www = join(native, 'www');
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest']) copyFileSync(join(root, f), join(www, f));
for (const d of ['css', 'js', 'img']) cpSync(join(root, d), join(www, d), { recursive: true });
console.log('copied web files to', www);
