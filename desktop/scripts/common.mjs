// macOS 版・Linux 版で共通の部分：画面のファイル、Electron のダウンロードと確認、app.asar、使わない機能を切る設定
import { cpSync, mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync, lstatSync, lutimesSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const desk = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(desk, '..');
export const { version } = JSON.parse(readFileSync(join(desk, 'package.json'), 'utf8'));
const appVer = /const VERSION = '([^']+)'/.exec(readFileSync(join(root, 'js/app.js'), 'utf8'))[1];
if (appVer !== version) throw new Error(`version がちがいます: js/app.js ${appVer} / desktop/package.json ${version}`);
export const build = join(desk, 'build'), dist = join(desk, 'dist');
mkdirSync(build, { recursive: true }); mkdirSync(dist, { recursive: true });

// 37 … macOS 11 以降・Linux（glibc 2.25 以降）。macOS 26 で画面が重くなる問題が直っている版
// 22 … macOS 10.13〜10.15 で動く版（Windows 版と同じ）
export const NEW = '37.10.3', OLD = '22.3.27';
const SHA = {
  'electron-v37.10.3-darwin-arm64.zip': '24529be1f2f87c587d06c7474607f1b57d1184b3f45d916cac33791de3a70014',
  'electron-v37.10.3-darwin-x64.zip': 'e545e2a41e5fd7d28bf1349b4f60f1bcfd8e4c216f57b2d3e698ec1c00b719cf',
  'electron-v37.10.3-linux-x64.zip': 'c0b4edd6bd9858cda4cf7ab299e69a2d3ecd2e5fcca78507bc0851ba35614660',
  'electron-v37.10.3-linux-arm64.zip': '37a228821184136fa86a8727bec19ab400524dd7d4bca78937de5d50704592d1',
  'electron-v37.10.3-linux-armv7l.zip': 'db4c1f6c8f012ddd15965c5f8837a61b65d0c3f8f296d81e3f0bf7158ef9779f',
  'electron-v22.3.27-darwin-x64.zip': '01f053d08cb2855acb14f0465f4e36324a41bd13b3b2ead142970a56df3e9db1',
  'runtime-20251108-x86_64': '2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d',
  'runtime-20251108-aarch64': '00cbdfcf917cc6c0ff6d3347d59e0ca1f7f45a6df1a428a0d6d8a78664d87444',
  'runtime-20251108-armhf': 'e9060d37577b8a29914ec12d8740add24e19ff29012fb1fa0f60daf62db0688d',
};
const sha256 = f => createHash('sha256').update(readFileSync(f)).digest('hex');
// ダウンロードして、中身が正しいか確かめる（DL_DIR があれば、そこにあるファイルを使う）
export async function fetchFile(name, url) {
  const f = join(process.env.DL_DIR || build, name);
  if (!existsSync(f)) {
    const r = await fetch(url); if (!r.ok) throw new Error(`${name} をダウンロードできません: ${r.status}`);
    writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  if (!SHA[name] || sha256(f) !== SHA[name]) throw new Error(`${name} の中身が正しくありません: ${sha256(f)}`);
  return f;
}
export const electron = (v, plat) => fetchFile(`electron-v${v}-${plat}.zip`, `https://github.com/electron/electron/releases/download/v${v}/electron-v${v}-${plat}.zip`);

// リポジトリの名前に「.app」が入っていて Mac 用の道具がまちがえるので、組み立ては一時フォルダで行う
export const work = mkdtempSync(join(tmpdir(), 'studygo-'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));

// いつ作っても同じファイルになるように、日付をそろえる
export const EPOCH = 1767225600; // 2026-01-01
export function stamp(d) { for (const f of readdirSync(d)) { const p = join(d, f), s = lstatSync(p); if (s.isDirectory()) stamp(p); else lutimesSync(p, EPOCH, EPOCH); } lutimesSync(d, EPOCH, EPOCH); }

let asar = null;
export async function appAsar() {
  if (asar) return asar;
  const { createPackage } = await import('@electron/asar');
  const stage = join(work, 'app'), www = join(stage, 'www'); mkdirSync(www, { recursive: true });
  for (const f of ['main.js', 'icon.png']) copyFileSync(join(root, 'windows', f), join(stage, f)); // 本体は Windows 版と同じ
  for (const f of ['index.html', 'manifest.webmanifest']) copyFileSync(join(root, f), join(www, f)); // sw.js はブラウザ版だけで使う
  for (const d of ['css', 'js', 'img']) cpSync(join(root, d), join(www, d), { recursive: true });
  writeFileSync(join(stage, 'package.json'), JSON.stringify({ name: 'studygo', productName: 'Study Go', version, main: 'main.js', desktopName: 'studygo.desktop' }));
  stamp(stage); asar = join(work, 'app.asar'); await createPackage(stage, asar); return asar;
}
export async function fuses(bin) {
  const { flipFuses, FuseVersion, FuseV1Options: F } = await import('@electron/fuses');
  await flipFuses(bin, { version: FuseVersion.V1, resetAdHocDarwinSignature: false, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false, [F.OnlyLoadAppFromAsar]: true });
}
export const run = (c, a, o) => execFileSync(c, a, { stdio: ['ignore', 'ignore', 'inherit'], ...o });
export const sizeKB = d => Math.round(readdirSync(d).reduce((n, f) => { const p = join(d, f), s = lstatSync(p); return n + (s.isDirectory() ? sizeKB(p) * 1024 : s.size); }, 0) / 1024);
export const report = f => console.log(`${sha256(f)}  ${(statSync(f).size / 1048576).toFixed(1)}MB  ${f.slice(dist.length + 1)}`);
