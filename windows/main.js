// Study Go — Windows アプリ（Electron）。画面はブラウザ版と同じもの（www/）をアプリの中に入れて表示する。
// Windows 7 でも動く最後の版（Electron 22）を使うので、開くのはアプリの中の画面だけにして、外のページは開かない。
const { app, BrowserWindow, protocol, session, shell, Menu } = require('electron');
const fs = require('fs');
const path = require('path');

const SCHEME = 'studygo';
const HOME = `${SCHEME}://app/index.html`;
const WWW = path.join(__dirname, 'www');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
// アプリの中のファイルと、文字のフォント（Google Fonts）だけを読みこむ
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";

app.setAppUserModelId('app.studygo');
protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let win = null;
const boundsFile = () => path.join(app.getPath('userData'), 'window.json');
function loadBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(boundsFile(), 'utf8'));
    if (b.width >= 360 && b.height >= 480 && b.width < 10000 && b.height < 10000) return { width: Math.round(b.width), height: Math.round(b.height), max: !!b.max };
  } catch (e) { /* はじめて開いたとき */ }
  return { width: 560, height: 860, max: false };
}

function serve(req, cb) {
  let p = '';
  try { const u = new URL(req.url); if (u.host === 'app') p = decodeURIComponent(u.pathname); } catch (e) { /* 読めない URL */ }
  if (!p || p === '/') p = '/index.html';
  const f = path.normalize(path.join(WWW, p));
  const type = TYPES[path.extname(f).toLowerCase()];
  if (!f.startsWith(WWW + path.sep) || !type) { cb({ statusCode: 404, data: Buffer.from('not found') }); return; }
  fs.readFile(f, (err, data) => {
    if (err) cb({ statusCode: 404, data: Buffer.from('not found') });
    else cb({ statusCode: 200, headers: { 'Content-Type': type, 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }, data });
  });
}

function open() {
  const b = loadBounds();
  win = new BrowserWindow({
    width: b.width, height: b.height, minWidth: 360, minHeight: 480, show: false,
    title: 'Study Go', backgroundColor: '#080c15', autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: false, devTools: false }
  });
  if (b.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.on('close', () => {
    try { const n = win.getNormalBounds(); fs.writeFileSync(boundsFile(), JSON.stringify({ width: n.width, height: n.height, max: win.isMaximized() })); } catch (e) { /* 保存できなくても問題ない */ }
  });
  win.on('closed', () => { win = null; });
  // F11：全画面　Ctrl と ＋・−・0：文字の大きさ
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); return; }
    if (!k.control || k.alt) return;
    const z = win.webContents.getZoomLevel();
    if (k.key === '+' || k.key === ';' || k.key === '=') win.webContents.setZoomLevel(Math.min(3, z + 0.5));
    else if (k.key === '-') win.webContents.setZoomLevel(Math.max(-2, z - 0.5));
    else if (k.key === '0') win.webContents.setZoomLevel(0);
    else return;
    e.preventDefault();
  });
  win.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('web-contents-created', (_, wc) => {
    // アプリの画面以外には移らない。外へのリンク（https）は、ふだんのブラウザで開く
    wc.on('will-navigate', (e, url) => { if (!url.startsWith(`${SCHEME}://app/`)) e.preventDefault(); });
    wc.on('will-attach-webview', e => e.preventDefault());
    wc.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.registerBufferProtocol(SCHEME, serve);
    // 使うのは「コピー」とデータの保存だけ。マイク・カメラ・位置情報などは使わない
    session.defaultSession.setSpellCheckerEnabled(false); // 辞書のダウンロードもしない
    const OK = ['clipboard-sanitized-write', 'persistent-storage'];
    session.defaultSession.setPermissionRequestHandler((_, name, cb) => cb(OK.includes(name)));
    session.defaultSession.setPermissionCheckHandler((_, name) => OK.includes(name));
    open();
  });
  app.on('window-all-closed', () => app.quit());
}
