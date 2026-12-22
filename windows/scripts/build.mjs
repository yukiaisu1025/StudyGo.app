// Windows アプリ（StudyGo-Setup-x.y.z.exe）を作る。Linux・macOS・Windows のどれでも動く（NSIS の makensis が必要）。
//   node scripts/build.mjs        … dist/StudyGo-Setup-<version>.exe を作る
//   node scripts/build.mjs --web  … 画面のファイルを www/ にコピーするだけ
// Electron は 22.3.27（Windows 7・8・8.1 で動く最後の版）の 32bit 版を使う。32bit 版は 64bit の Windows でも動く。
import { cpSync, mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync, existsSync, renameSync, readdirSync, statSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const renameOrCopy = (a, b) => { copyFileSync(a, b); rmSync(a); };
const win = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(win, '..');
const { version } = JSON.parse(readFileSync(join(win, 'package.json'), 'utf8'));
const ELECTRON = '22.3.27', ARCH = 'ia32';
const ZIP = `electron-v${ELECTRON}-win32-${ARCH}.zip`;
const SHA = { 'electron-v22.3.27-win32-ia32.zip': '1119ac7112590cb9c10a8c9b0bb5be65c0e11648a4f1311e6b7a5a00e497c2ce' };
const appVer = /const VERSION = '([^']+)'/.exec(readFileSync(join(root, 'js/app.js'), 'utf8'))[1];
if (appVer !== version) throw new Error(`version がちがいます: js/app.js ${appVer} / windows/package.json ${version}`);

// 1. 画面のファイル（sw.js はブラウザ版だけで使うのでコピーしない）
const www = join(win, 'www');
rmSync(www, { recursive: true, force: true }); mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest']) copyFileSync(join(root, f), join(www, f));
for (const d of ['css', 'js', 'img']) cpSync(join(root, d), join(www, d), { recursive: true });
console.log('copied web files to', www);
if (process.argv.includes('--web')) process.exit(0);

// 2. Electron をダウンロードして、中身が正しいか確かめる
const build = join(win, 'build'), dist = join(win, 'dist'), out = join(build, 'StudyGo');
mkdirSync(build, { recursive: true }); mkdirSync(dist, { recursive: true });
const zip = process.env.ELECTRON_ZIP || join(build, ZIP);
if (!existsSync(zip)) {
  const r = await fetch(`https://github.com/electron/electron/releases/download/v${ELECTRON}/${ZIP}`);
  if (!r.ok) throw new Error('Electron をダウンロードできません: ' + r.status);
  writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
}
const sha = createHash('sha256').update(readFileSync(zip)).digest('hex');
if (sha !== SHA[ZIP]) throw new Error('Electron のファイルが正しくありません: ' + sha);
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
execFileSync('unzip', ['-q', zip, '-d', out]);
rmSync(join(out, 'resources', 'default_app.asar'), { force: true });
for (const f of readdirSync(join(out, 'locales'))) if (!['ja.pak', 'en-US.pak'].includes(f)) rmSync(join(out, 'locales', f));

// 3. アプリの中身を app.asar にまとめる
const { createPackage } = await import('@electron/asar');
const stage = join(build, 'app'); rmSync(stage, { recursive: true, force: true }); mkdirSync(stage);
for (const f of ['main.js', 'icon.png']) copyFileSync(join(win, f), join(stage, f));
writeFileSync(join(stage, 'package.json'), JSON.stringify({ name: 'studygo', productName: 'Study Go', version, main: 'main.js' }));
cpSync(www, join(stage, 'www'), { recursive: true });
await createPackage(stage, join(out, 'resources', 'app.asar'));

// 4. exe の名前・アイコン・バージョン、使わない機能を切る設定
const exe = join(out, 'StudyGo.exe'); renameSync(join(out, 'electron.exe'), exe);
const { flipFuses, FuseVersion, FuseV1Options } = await import('@electron/fuses');
// @electron/fuses は、パスに「.app」があると Mac 用と思いこむので（このリポジトリの名前が StudyGo.app）、一時フォルダで書きかえる
const tmp = mkdtempSync(join(tmpdir(), 'studygo-')), texe = join(tmp, 'StudyGo.exe'); renameOrCopy(exe, texe);
await flipFuses(texe, { version: FuseVersion.V1, [FuseV1Options.RunAsNode]: false, [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false, [FuseV1Options.EnableNodeCliInspectArguments]: false, [FuseV1Options.OnlyLoadAppFromAsar]: true });
renameOrCopy(texe, exe); rmSync(tmp, { recursive: true, force: true });
const { NtExecutable, NtExecutableResource, Resource, Data } = await import('resedit');
const pe = NtExecutable.from(readFileSync(exe)); const res = NtExecutableResource.from(pe);
const ico = Data.IconFile.from(readFileSync(join(win, 'icon.ico')));
Resource.IconGroupEntry.replaceIconsForResource(res.entries, 1, 1033, ico.icons.map(i => i.data));
const vi = Resource.VersionInfo.fromEntries(res.entries)[0]; const [a, b, c] = version.split('.').map(Number);
vi.setFileVersion(a, b, c, 0); vi.setProductVersion(a, b, c, 0);
for (const l of vi.getAllLanguagesForStringValues()) vi.setStringValues(l, { FileDescription: 'Study Go', ProductName: 'Study Go', InternalName: 'StudyGo', OriginalFilename: 'StudyGo.exe', CompanyName: 'Study Go', LegalCopyright: 'Study Go', FileVersion: version, ProductVersion: version });
vi.outputToResourceEntries(res.entries); res.outputResource(pe);
writeFileSync(exe, Buffer.from(pe.generate()));

// 5. インストーラー
const size = d => readdirSync(d).reduce((n, f) => { const p = join(d, f), s = statSync(p); return n + (s.isDirectory() ? size(p) : s.size); }, 0);
const setup = join(dist, `StudyGo-Setup-${version}.exe`);
// FAST=1：動作の確認用に、圧縮をかるくして早く作る（配る exe には使わない）
execFileSync('makensis', ['-V2', ...(process.env.FAST ? ['-DFAST'] : []), '-INPUTCHARSET', 'UTF8', `-DVERSION=${version}`, `-DSRC=${out}`, `-DOUT=${setup}`, `-DICON=${join(win, 'icon.ico')}`, `-DSIDE=${join(win, 'side.bmp')}`, `-DSIZE_KB=${Math.round(size(out) / 1024)}`, join(win, 'installer.nsi')], { stdio: 'inherit' });
console.log(setup, statSync(setup).size, 'bytes'); console.log('sha256', createHash('sha256').update(readFileSync(setup)).digest('hex'));
