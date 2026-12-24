// macOS アプリを作る（Linux でも Mac でも動く）。 node scripts/mac.mjs [arm64|x64|old …]
//   arm64 … Apple シリコン（M1 以降）・macOS 11 以降   x64 … Intel・macOS 11 以降   old … Intel・macOS 10.13〜10.15
// App Store には出さないので、署名は「アドホック署名」（お金のかからない署名）。rcodesign が必要（cargo install apple-codesign）。
import { mkdirSync, rmSync, cpSync, readFileSync, writeFileSync, readdirSync, renameSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { NEW, OLD, desk, dist, work, version, electron, appAsar, fuses, stamp, run, report } from './common.mjs';

const T = { arm64: [NEW, 'arm64', 'mac-AppleSilicon'], x64: [NEW, 'x64', 'mac-Intel'], old: [OLD, 'x64', 'mac-Intel-old'] };
const NAME = 'Study Go', ID = 'app.studygo.desktop', RC = process.env.RCODESIGN || 'rcodesign';
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(T);

// Info.plist の <key>…</key> の次の値を書きかえる（なければ足す。null なら消す）
function plist(f, o) {
  let s = readFileSync(f, 'utf8');
  for (const [k, v] of Object.entries(o)) {
    const re = new RegExp(`\\s*<key>${k}</key>\\s*(<string>[^<]*</string>|<dict>(?:(?!<dict>)[\\s\\S])*?(?:<dict>[\\s\\S]*?</dict>\\s*)*</dict>|<true/>|<false/>)`);
    s = s.replace(re, ''); if (v !== null) s = s.replace(/<\/dict>\s*<\/plist>\s*$/, `<key>${k}</key>\n<string>${v}</string>\n</dict>\n</plist>\n`);
  }
  writeFileSync(f, s);
}

for (const t of want) {
  const [ver, arch, tag] = T[t]; const zip = await electron(ver, `darwin-${arch}`), dir = join(work, t), app = join(dir, `${NAME}.app`), C = join(app, 'Contents'), FW = join(C, 'Frameworks');
  mkdirSync(dir); run('unzip', ['-q', zip, '-d', dir]); renameSync(join(dir, 'Electron.app'), app);
  for (const f of readdirSync(dir)) if (f !== `${NAME}.app`) rmSync(join(dir, f), { recursive: true, force: true });
  // 1. 名前・アイコン・バージョン
  renameSync(join(C, 'MacOS', 'Electron'), join(C, 'MacOS', NAME));
  rmSync(join(C, 'Resources', 'electron.icns')); copyFileSync(join(desk, 'icon.icns'), join(C, 'Resources', 'icon.icns')); rmSync(join(C, 'Resources', 'default_app.asar'), { force: true });
  plist(join(C, 'Info.plist'), { ElectronAsarIntegrity: null, NSCameraUsageDescription: null, NSMicrophoneUsageDescription: null, NSBluetoothAlwaysUsageDescription: null, NSBluetoothPeripheralUsageDescription: null, NSAudioCaptureUsageDescription: null, CFBundleName: NAME, CFBundleDisplayName: NAME, CFBundleExecutable: NAME, CFBundleIdentifier: ID, CFBundleIconFile: 'icon.icns', CFBundleVersion: version, CFBundleShortVersionString: version, LSApplicationCategoryType: 'public.app-category.education', NSHumanReadableCopyright: 'Study Go' });
  for (const h of readdirSync(FW).filter(f => /^Electron Helper.*\.app$/.test(f))) {
    const old = h.slice(0, -4), nw = old.replace('Electron', NAME), H = join(FW, nw + '.app'); renameSync(join(FW, h), H); renameSync(join(H, 'Contents', 'MacOS', old), join(H, 'Contents', 'MacOS', nw));
    const kind = (/\((\w+)\)/.exec(old) || [])[1];
    plist(join(H, 'Contents', 'Info.plist'), { CFBundleName: nw, CFBundleDisplayName: nw, CFBundleExecutable: nw, CFBundleIdentifier: `${ID}.helper${kind ? '.' + kind : ''}`, CFBundleVersion: version, CFBundleShortVersionString: version });
  }
  // 2. 使わない言語のファイルを消す（日本語と英語だけ残す）
  const keep = /^(ja|en|en_US|en_GB)\.lproj$/; const fr = join(FW, 'Electron Framework.framework', 'Versions', 'A', 'Resources');
  for (const d of [fr, join(C, 'Resources')]) for (const f of readdirSync(d)) if (f.endsWith('.lproj') && !keep.test(f)) rmSync(join(d, f), { recursive: true });
  // 3. アプリの中身
  copyFileSync(await appAsar(), join(C, 'Resources', 'app.asar'));
  // @electron/fuses は、パスに「.app」があると自分で場所を決めてしまうので、本体を外に出してから書きかえる
  const fw = join(FW, 'Electron Framework.framework', 'Versions', 'A', 'Electron Framework'), tmp = join(work, t + '-fw'); renameSync(fw, tmp); await fuses(tmp); renameSync(tmp, fw);
  // 4. 署名（中のアプリ・部品から順に。ファイルを1つでも変えると開けなくなるので、いちばん最後にする）
  for (const p of execFileSync('find', [app, '-name', '_CodeSignature', '-type', 'd']).toString().split('\n').filter(Boolean)) rmSync(p, { recursive: true, force: true });
  execFileSync(RC, ['sign', app], { stdio: ['ignore', 'pipe', 'pipe'] });
  stamp(dir);
  // 5. zip（リンクはリンクのまま入れる）
  const out = join(dist, `StudyGo-${version}-${tag}.zip`); rmSync(out, { force: true });
  const list = execFileSync('find', [`${NAME}.app`], { cwd: dir }).toString().split('\n').filter(Boolean).sort().join('\n') + '\n';
  execFileSync('zip', ['-9', '-q', '-X', '-y', out, '-@'], { cwd: dir, input: list, env: { ...process.env, TZ: 'UTC' } });
  // GitHub に置けるのは1つ 100MB まで。こえたときは、中身はそのままで、もっと強く圧縮し直す（advancecomp が必要。2〜3分かかる）
  if (statSync(out).size > 100 * 1024 * 1024) execFileSync('advzip', ['-z', '-3', '-q', out], { stdio: 'inherit' });
  report(out); if (process.env.KEEP) { rmSync(join(process.env.KEEP, t), { recursive: true, force: true }); cpSync(dir, join(process.env.KEEP, t), { recursive: true, verbatimSymlinks: true }); }
}
