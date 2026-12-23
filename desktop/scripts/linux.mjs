// Linux アプリを作る（Linux で動かす）。 node scripts/linux.mjs [x64|arm64|armv7l …]
//   AppImage … どの Linux でも、入れずにそのまま開ける
//   deb … Ubuntu・Debian・Linux Mint・Raspberry Pi OS・Chromebook など
//   rpm … Fedora・openSUSE・RHEL・AlmaLinux など
//   tar.xz … Arch・Manjaro・Slackware・Gentoo など、そのほかすべて（install.sh つき）
// 必要なもの：unzip・squashfs-tools（mksquashfs）・dpkg-deb・rpm（rpmbuild）・xz
import { mkdirSync, rmSync, cpSync, readdirSync, writeFileSync, copyFileSync, renameSync, chmodSync, readFileSync, appendFileSync, symlinkSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { NEW, EPOCH, desk, dist, work, version, electron, fetchFile, appAsar, fuses, stamp, run, sizeKB, report } from './common.mjs';

const A = { x64: { deb: 'amd64', rpm: 'x86_64', ai: 'x86_64', b64: true }, arm64: { deb: 'arm64', rpm: 'aarch64', ai: 'aarch64', b64: true }, armv7l: { deb: 'armhf', rpm: null, ai: 'armhf', b64: false } };
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(A);
const only = (process.env.ONLY || 'appimage,deb,rpm,tar').split(','), env = { ...process.env, SOURCE_DATE_EPOCH: String(EPOCH), TZ: 'UTC' };
// FAST=1：動作の確認用に、圧縮をかるくして早く作る（配るファイルには使わない）
const FAST = !!process.env.FAST; const src = join(desk, 'linux'), SIZES = [48, 128, 256, 512];

// Ubuntu 24.04 以降の新しい名前（t64）を先に書く。古い名前を先に書くと、libasound2 が別の部品（OSS 用）に入れかわって開けなくなる
const deps = 'libc6 (>= 2.25), libgtk-3-0t64 | libgtk-3-0, libnss3, libnspr4, libasound2t64 | libasound2, libatk1.0-0t64 | libatk1.0-0, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libatspi2.0-0t64 | libatspi2.0-0, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libpango-1.0-0, libudev1, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2, xdg-utils';
const sonames = ['libgtk-3.so.0', 'libnss3.so', 'libnspr4.so', 'libasound.so.2', 'libatk-1.0.so.0', 'libatk-bridge-2.0.so.0', 'libatspi.so.0', 'libcairo.so.2', 'libcups.so.2', 'libdbus-1.so.3', 'libexpat.so.1', 'libgbm.so.1', 'libglib-2.0.so.0', 'libpango-1.0.so.0', 'libudev.so.1', 'libX11.so.6', 'libxcb.so.1', 'libXcomposite.so.1', 'libXdamage.so.1', 'libXext.so.6', 'libXfixes.so.3', 'libxkbcommon.so.0', 'libXrandr.so.2'];
const about = '小学生・中学生・高校生の勉強アプリ。問題、タイマー、入試対策、面接の練習などができます。';

// パッケージ（deb・rpm）で入れる場所
function tree(app, to) {
  const lib = join(to, 'usr/lib/studygo'), share = join(to, 'usr/share'); mkdirSync(join(to, 'usr/bin'), { recursive: true }); mkdirSync(join(share, 'applications'), { recursive: true });
  cpSync(app, lib, { recursive: true, verbatimSymlinks: true }); symlinkSync('../lib/studygo/studygo', join(to, 'usr/bin/studygo'));
  copyFileSync(join(src, 'studygo.desktop'), join(share, 'applications/studygo.desktop'));
  for (const n of SIZES) { const d = join(share, `icons/hicolor/${n}x${n}/apps`); mkdirSync(d, { recursive: true }); copyFileSync(join(src, `icon-${n}.png`), join(d, 'studygo.png')); }
  chmodSync(join(lib, 'chrome-sandbox'), 0o4755); return lib;
}

for (const t of want) {
  const a = A[t], dir = join(work, t), app = join(dir, 'StudyGo'); mkdirSync(app, { recursive: true });
  run('unzip', ['-q', await electron(NEW, `linux-${t}`), '-d', app]);
  renameSync(join(app, 'electron'), join(app, 'studygo-bin')); rmSync(join(app, 'resources', 'default_app.asar'), { force: true });
  for (const f of readdirSync(join(app, 'locales'))) if (!['ja.pak', 'en-US.pak'].includes(f)) rmSync(join(app, 'locales', f));
  copyFileSync(await appAsar(), join(app, 'resources', 'app.asar')); await fuses(join(app, 'studygo-bin'));
  copyFileSync(join(src, 'studygo'), join(app, 'studygo')); chmodSync(join(app, 'studygo'), 0o755); chmodSync(join(app, 'chrome-sandbox'), 0o755);
  stamp(app); const name = `StudyGo-${version}-linux-${t}`;

  if (only.includes('appimage')) {
    const ad = join(dir, 'AppDir'), out = join(dist, `${name}.AppImage`), sq = join(dir, 'app.squashfs');
    cpSync(app, ad, { recursive: true, verbatimSymlinks: true }); renameSync(join(ad, 'studygo'), join(ad, 'AppRun'));
    writeFileSync(join(ad, 'studygo.desktop'), readFileSync(join(src, 'studygo.desktop'), 'utf8').replace(/^Exec=.*$/m, 'Exec=AppRun %U') + `X-AppImage-Version=${version}\n`);
    copyFileSync(join(src, 'icon-256.png'), join(ad, 'studygo.png')); symlinkSync('studygo.png', join(ad, '.DirIcon')); stamp(ad);
    rmSync(sq, { force: true }); run('mksquashfs', [ad, sq, '-root-owned', '-noappend', '-quiet', '-no-progress', '-comp', 'zstd', '-Xcompression-level', FAST ? '3' : '22', '-b', '1M', '-no-xattrs'], { env });
    copyFileSync(await fetchFile(`runtime-20251108-${a.ai}`, `https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-${a.ai}`), out); appendFileSync(out, readFileSync(sq)); chmodSync(out, 0o755); report(out);
  }
  if (only.includes('tar')) {
    const td = join(dir, 'tar'), top = join(td, `StudyGo-${version}`), out = join(dist, `${name}.tar.xz`); mkdirSync(td); cpSync(app, top, { recursive: true, verbatimSymlinks: true }); mkdirSync(join(top, 'icons'));
    for (const f of ['install.sh', 'README.txt', 'studygo.desktop']) copyFileSync(join(src, f), join(top, f)); chmodSync(join(top, 'install.sh'), 0o755);
    for (const n of SIZES) copyFileSync(join(src, `icon-${n}.png`), join(top, 'icons', `icon-${n}.png`)); stamp(td); rmSync(out, { force: true });
    run('tar', ['--sort=name', '--owner=0', '--group=0', '--numeric-owner', '-C', td, '-I', FAST ? 'xz -0 -T2' : 'xz -6 -T2', '-cf', out, `StudyGo-${version}`], { env }); report(out);
  }
  if (only.includes('deb')) {
    const d = join(dir, 'deb'), out = join(dist, `${name}.deb`); mkdirSync(join(d, 'DEBIAN'), { recursive: true }); tree(app, d);
    writeFileSync(join(d, 'DEBIAN/control'), `Package: studygo\nVersion: ${version}\nArchitecture: ${a.deb}\nMaintainer: Study Go <noreply@users.noreply.github.com>\nSection: education\nPriority: optional\nInstalled-Size: ${sizeKB(join(d, 'usr'))}\nDepends: ${deps}\nRecommends: fonts-noto-cjk | fonts-ipafont | fonts-vlgothic\nSuggests: speech-dispatcher\nDescription: Study Go\n ${about}\n`);
    stamp(d); chmodSync(join(d, 'usr/lib/studygo/chrome-sandbox'), 0o4755); run('dpkg-deb', ['--root-owner-group', '-Zxz', FAST ? '-z0' : '-z6', '--build', d, out], { env }); report(out);
  }
  if (only.includes('rpm') && a.rpm) {
    const top = join(dir, 'rpm'), bd = join(top, 'root'), out = join(dist, `${name}.rpm`), sfx = a.b64 ? '()(64bit)' : ''; mkdirSync(bd, { recursive: true }); tree(app, bd); stamp(bd); chmodSync(join(bd, 'usr/lib/studygo/chrome-sandbox'), 0o4755);
    const spec = join(top, 'studygo.spec');
    writeFileSync(spec, `Name: studygo\nVersion: ${version}\nRelease: 1\nSummary: Study Go\nLicense: Proprietary\nGroup: Education\nAutoReqProv: no\n${sonames.map(s => `Requires: ${s}${sfx}`).join('\n')}\nRequires: xdg-utils\nRecommends: google-noto-sans-cjk-fonts\n\n%description\n${about}\n\n%install\nmkdir -p %{buildroot}\ncp -a ${bd}/. %{buildroot}/\n\n%files\n%defattr(-,root,root)\n%dir /usr/lib/studygo\n/usr/lib/studygo/[!c]*\n/usr/lib/studygo/chrome_*\n%attr(4755,root,root) /usr/lib/studygo/chrome-sandbox\n/usr/bin/studygo\n/usr/share/applications/studygo.desktop\n/usr/share/icons/hicolor/*/apps/studygo.png\n`);
    run('rpmbuild', ['-bb', '--quiet', '--target', a.rpm, '--define', `_topdir ${top}`, '--define', `_binary_payload ${FAST ? 'w0' : 'w6'}T2.xzdio`, '--define', '_build_id_links none', '--define', 'debug_package %{nil}', '--define', '__os_install_post %{nil}', '--define', '__brp_mangle_shebangs %{nil}', '--define', '_buildhost studygo', '--define', 'use_source_date_epoch_as_buildtime 1', '--define', 'clamp_mtime_to_source_date_epoch 1', '--define', `_rpmfilename out.rpm`, spec], { env, cwd: top });
    copyFileSync(join(top, 'RPMS', 'out.rpm'), out); report(out);
  }
  rmSync(dir, { recursive: true, force: true });
}
