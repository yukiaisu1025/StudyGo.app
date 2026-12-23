// 開いているアプリ（--remote-debugging-port つきで起動）につないで、ちゃんと動くか確かめる。 node scripts/check.mjs [ポート] [--again]
const port = +process.argv[2] || 9222, again = process.argv.includes('--again'); const sl = ms => new Promise(r => setTimeout(r, ms));
let url = ''; for (let i = 0; i < 60 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page' && /^studygo:/.test(t.url)).webSocketDebuggerUrl; } catch (e) { await sl(500); } }
if (!url) { console.log('NG: アプリの画面につながりません'); process.exit(1); }
const ws = new WebSocket(url); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const wait = {}, errs = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait[d.id](d); delete wait[d.id]; } else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
const cmd = (method, params) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression, userGesture = true) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture }); if (r.result?.exceptionDetails) throw new Error(expression.slice(0, 80) + ' → ' + (r.result.exceptionDetails.exception?.description || '')); return r.result?.result?.value; };
const click = async (sel, ms = 350) => { await ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await sl(ms); }; const has = sel => ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const OUT = {}; const M = '.modal-bg:not(.closing) .btn'; const shut = async () => { for (let i = 0; i < 6 && await has(M); i++) await click(await has(M + '.primary') ? M + '.primary' : M, 450); };
await cmd('Runtime.enable'); let t = 0; for (; t < 120 && !(await has('[data-act="guest"], [data-act="nav"]')); t++) await sl(500); // はじめての起動はおそいことがある
OUT.wait = (t / 2) + '秒'; if (t === 120) console.log('画面が出ません:', await ev('JSON.stringify([location.href, document.readyState, typeof SG, document.body && document.body.innerText.slice(0, 200)])'), errs.join(' | ').slice(0, 500)); await sl(1200);
OUT.ua = (await ev('navigator.userAgent')).match(/\(([^)]*)\).*?(Chrome\/\S+)/).slice(1).join(' ');
if (again) OUT.kept = await ev(`JSON.stringify(localStorage).includes('ゆき')`);
else {
  await click('[data-act="guest"]'); await click(M + '.primary', 600); await click('[data-act="tnext"]');
  await ev(`(() => { const i = document.querySelector('[data-in="tname"]'); i.value = 'ゆき'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await click('[data-act="tnext"]');
  for (const [k, v] of [['gender', 'girl'], ['grade', '3'], ['juku', 'none']]) { await click(`[data-k="${k}"][data-v="${v}"]`); await click('[data-act="tnext"]'); } await sl(400);
  if (await has('[data-act="sskip"]')) await click('[data-act="sskip"]', 700); await shut();
  await ev(`(SG.app.state().lv.last = SG.dayKey(), SG.app.go('home', null, { force: true }), 1)`); await sl(600); await shut();
  await ev(`(SG.app.go('settings', null, { force: true }), 1)`); await sl(500); OUT.version = await ev(`(document.body.innerText.match(/\\b1\\.\\d+\\.\\d+\\b/) || [])[0]`);
  OUT.voices = await ev('speechSynthesis.getVoices().length'); OUT.ja = await ev(`speechSynthesis.getVoices().filter(v => /^ja/.test(v.lang)).length`);
  OUT.wake = await ev(`navigator.wakeLock.request('screen').then(l => l.release()).then(() => 'ok', e => e.name)`); OUT.outside = await ev(`fetch('https://example.com/').then(() => 'OPEN', () => 'blocked')`);
  await ev(`(SG.app.go('study', null, { force: true }), 1)`); await sl(600); await shut(); if (await has('[data-act="play"]')) { await click('[data-act="play"]', 2200); await shut(); } OUT.quiz = await ev(`!!document.querySelector('.choice, .ch, [data-act="pick"], [data-act="ans"], input')`);
  await ev(`(SG.app.go('mensetsu', null, { force: true }), 1)`); await sl(600); OUT.mic = (await ev('document.body.innerText')).match(/(Linux|Mac|Windows) 版では/)?.[0];
  await ev(`(SG.app.go('timer', null, { force: true }), 1)`); await sl(500); await click('[data-act="slpGo"]', 2500); OUT.sleep = await has('.slp'); OUT.full = await ev('!!document.fullscreenElement');
  await ev(`(document.exitFullscreen && document.fullscreenElement && document.exitFullscreen(), 1)`); await sl(1500); await ev(`(SG.store.flush && SG.store.flush(), 1)`); await sl(500); OUT.saved = await ev(`JSON.stringify(localStorage).includes('ゆき')`);
}
OUT.errors = errs.length ? errs.map(e => e.slice(0, 200)) : 0; console.log(JSON.stringify(OUT));
const ok = !errs.length && (again ? OUT.kept : OUT.saved && OUT.sleep && OUT.full && OUT.quiz && OUT.wake === 'ok' && OUT.outside === 'blocked'); console.log(ok ? 'OK' : 'NG'); process.exit(ok ? 0 : 1);
