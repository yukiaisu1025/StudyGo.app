/* Study Go — application (router, screens, timer, charts) */
(function (SG) {
  'use strict';
  const esc = SG.esc, fmt = SG.fmt, R = SG.rnd;
  const app = document.getElementById('app');
  const VERSION = '1.0.0';

  // ================= icons =================
  const sv = (d, cls) => `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    home: sv('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h5v-6h4v6h5V9"/>'),
    book: sv('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
    timer: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>'),
    cal: sv('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    chart: sv('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    back: sv('<path d="m15 18-6-6 6-6"/>'),
    chev: sv('<path d="m9 18 6-6-6-6"/>', 'chev'),
    play: sv('<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>'),
    stop: sv('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    bulb: sv('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'),
    school: sv('<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
    music: sv('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    flame: sv('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    target: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    x: sv('<path d="M18 6 6 18M6 6l12 12"/>'),
    trash: sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    refresh: sv('<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    pen: sv('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    table: sv('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>'),
    check: sv('<path d="M20 6 9 17l-5-5"/>')
  };

  // ================= state =================
  const DEF = () => ({
    v: 1, profile: null, tutorialDone: false,
    settings: { theme: 'blue', sound: true },
    ui: { sub: 'ma', grade: null, weakSub: 'all' },
    study: { wrong: {}, seen: {}, sessions: [], tagStats: {} },
    timer: { log: {}, active: null, target: 60, loc: 'home', sessions: [] },
    schedule: { slots: [] }
  });
  function fill(t, d) { Object.keys(d).forEach(k => { if (t[k] === undefined || t[k] === null && d[k] !== null) t[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && typeof t[k] === 'object') fill(t[k], d[k]); }); return t; }
  let S = fill(SG.store.load() || {}, DEF());

  // ================= save (local + backup + IndexedDB + cloud) =================
  const validState = o => !!(o && typeof o === 'object' && o.study && o.timer && o.settings);
  // 古い記録を間引いて小さくする（容量がいっぱいのとき・クラウドの上限用）
  function compact(o, hard) {
    const k = hard ? 0.5 : 1;
    o.study.sessions = (o.study.sessions || []).slice(-Math.round(400 * k));
    o.timer.sessions = (o.timer.sessions || []).slice(-Math.round(150 * k));
    Object.keys(o.study.seen || {}).forEach(u => { o.study.seen[u] = o.study.seen[u].slice(-Math.round(60 * k)); });
    Object.keys(o.study.wrong || {}).forEach(u => { o.study.wrong[u] = o.study.wrong[u].slice(-40); });
    return o;
  }
  const cloud = { st: 'off', doc: null, busy: false, dirty: false, again: false, last: 0, lastStr: null, timer: null };
  function save() {
    let ok = SG.store.save(S);
    if (!ok && /quota/i.test(SG.store.status.err || '')) { compact(S); ok = SG.store.save(S); if (!ok) { compact(S, true); SG.store.save(S); } }
    cloudQueue();
  }
  function flushAll() { save(); SG.store.flush(); if (cloud.doc && cloud.dirty) cloudQueue(true); }
  // より新しいセーブデータが見つかったら取りこむ
  function adopt(o, src) {
    if (!validState(o)) return false;
    const newer = (o._saved || 0) > (S._saved || 0);
    if (!newer && !(!S.profile && o.profile)) return false;
    const localActive = S.timer && S.timer.active;
    S = fill(o, DEF());
    if (!S.timer.active && localActive) S.timer.active = localActive;
    SG.store.save(S);
    if (cur.name === 'tutorial' && S.tutorialDone && S.profile) { tut = null; hist = []; cur = { name: 'home', p: {} }; }
    if (cur.name !== 'quiz') render();
    toast(src === 'cloud' ? 'クラウドのセーブデータを読みこんだよ' : 'バックアップからデータを復元したよ');
    return true;
  }
  const errCode = e => String((e && (e.code || e.name)) || e || '').toLowerCase();
  const bytes = s => { try { return new Blob([s]).size; } catch (e) { return s.length * 3; } };
  function cloudQueue(now) {
    if (!cloud.doc || cloud.st === 'denied') return;
    cloud.dirty = true;
    clearTimeout(cloud.timer);
    const wait = now ? 0 : Math.max(2500, 15000 - (Date.now() - cloud.last));
    cloud.timer = setTimeout(() => cloudWrite(false), wait);
  }
  async function cloudWrite(retry) {
    if (!cloud.doc) return;
    if (cloud.busy) { cloud.again = true; return; }
    if (!cloud.dirty) return;
    let s = JSON.stringify(S);
    if (bytes(s) > 230000) { s = JSON.stringify(compact(JSON.parse(s), true)); }
    if (s === cloud.lastStr) { cloud.dirty = false; return; }
    cloud.busy = true; cloud.dirty = false; cloud.st = 'saving'; updateSaveDom();
    try {
      await cloud.doc.set({ data: s, t: S._saved || Date.now(), v: 1 });
      cloud.lastStr = s; cloud.last = Date.now(); cloud.st = 'ok';
    } catch (e) {
      const c = errCode(e);
      cloud.busy = false;
      if (c.includes('unavailable') && !retry) { cloud.dirty = true; cloud.st = 'ok'; setTimeout(() => cloudWrite(true), 3000); return; }
      cloud.st = /revoked|not_granted|capability_disabled/.test(c) ? 'denied' : 'error';
      if (cloud.st === 'error') cloud.dirty = true;
    }
    cloud.busy = false;
    updateSaveDom();
    if (cloud.again) { cloud.again = false; cloudQueue(); }
  }
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  let cloudTried = false;
  async function cloudInit() {
    if (cloudTried) return;
    const C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    cloudTried = true; cloud.st = 'connecting';
    try {
      const pair = await withTimeout(Promise.all([C.use('db'), C.use('user')]), 10000);
      const db = pair && pair[0], user = pair && pair[1];
      if (!db || !user) { cloud.st = 'off'; return; }
      const uid = await withTimeout(user.id(), 10000);
      if (!uid) { cloud.st = 'off'; return; }
      cloud.doc = db.doc('data/users/' + uid + '/save');
      const snap = await withTimeout(cloud.doc.get(), 10000);
      if (snap && snap.exists) {
        const d = snap.data() || {};
        let o = null; try { o = JSON.parse(d.data); } catch (e) { o = null; }
        if (validState(o)) { cloud.lastStr = d.data; adopt(o, 'cloud'); }
      }
      cloud.st = 'ok';
      cloudQueue();
    } catch (e) {
      const c = errCode(e);
      cloud.st = /revoked|not_granted|capability_disabled/.test(c) ? 'denied' : 'error';
    }
    updateSaveDom();
  }
  function saveStatus() {
    const st = SG.store.status;
    const rows = [
      ['この端末（ブラウザ）', st.local ? 'ok' : 'ng', st.local ? '保存できています' : '保存できません'],
      ['予備の保存（IndexedDB）', st.idb ? 'ok' : 'na', st.idb ? '保存できています' : 'この環境では使えません']
    ];
    if (cloud.st !== 'off') {
      const m = { ok: cloud.last ? `保存ずみ（${new Date(cloud.last).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}）` : 'つながりました', saving: '保存中…', connecting: '接続中…', error: '保存に失敗（あとで再試行）', denied: '使えません' }[cloud.st] || '';
      rows.push(['クラウド（あなた専用）', cloud.st === 'ok' || cloud.st === 'saving' ? 'ok' : cloud.st === 'connecting' ? 'na' : 'ng', m]);
    }
    return rows;
  }
  function updateSaveDom() {
    const el = document.querySelector('[data-save-status]'); if (!el) return;
    el.innerHTML = saveStatusHtml();
  }
  function saveStatusHtml() {
    return saveStatus().map(([k, c, m]) => `<div class="kv"><span>${esc(k)}</span><span class="tag ${c === 'ok' ? 'ok' : c === 'ng' ? 'ng' : ''}">${esc(m)}</span></div>`).join('');
  }

  // ================= helpers =================
  const uniq = a => [...new Set(a)];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const pct = (c, n) => (n ? Math.round(c / n * 100) : 0);
  const today = () => SG.dayKey();
  const md = k => { const d = SG.parseDay(k); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const subColor = s => `var(--c-${s})`;
  // 理科の黄色は白文字だと読みにくいので、文字を濃い色にする
  const subInk = s => (s === 'sc' ? '#2a1d00' : '#fff');
  const LOCS = [{ id: 'home', name: '家', icon: 'home' }, { id: 'juku', name: '塾', icon: 'school' }, { id: 'other', name: '習い事', icon: 'music' }];
  const LOC = {}; LOCS.forEach(l => { LOC[l.id] = l; });

  // ふわりん
  const FACE = ['normal', 'smile', 'grin', 'sparkle', 'surprise', 'question', 'sad', 'cry', 'angry', 'shy', 'sleepy', 'wink', 'panic', 'love', 'smug', 'fight'];
  const faceSrc = f => `img/fuwarin/${FACE.includes(f) ? f : 'normal'}.webp`;
  const say = t => { t = String(t); return /^ふぁ/.test(t) ? t : 'ふぁ...' + t; };
  const fuwa = (text, face, cls) => `<div class="fuwa ${cls || ''}"><img src="${faceSrc(face)}" alt="ふわりん" width="78" height="78"><div class="bubble">${fmt(say(text))}</div></div>`;

  // sound
  let actx = null;
  function beep(type) {
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { ok: [[660, 0, .09], [990, .09, .14]], ng: [[260, 0, .12], [200, .12, .2]], done: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .25]], tap: [[520, 0, .04]], start: [[440, 0, .08], [660, .09, .12]] }[type] || [];
      const t0 = actx.currentTime;
      seq.forEach(([f, t, d]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type === 'ng' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + t); g.gain.exponentialRampToValueAtTime(0.16, t0 + t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + d);
        o.connect(g); g.connect(actx.destination); o.start(t0 + t); o.stop(t0 + t + d + 0.03);
      });
    } catch (e) { /* audio unavailable */ }
  }

  // modal / toast
  function modal(o) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title || '')}">${o.title ? `<h3>${esc(o.title)}</h3>` : ''}<div class="mbody">${o.body || ''}</div><div class="btns">${(o.buttons || []).map((b, i) => `<button class="btn ${b.cls || ''}" data-mb="${i}">${b.label}</button>`).join('')}</div></div>`;
    document.body.appendChild(bg);
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape' && o.dismiss !== false) close(); };
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', e => {
      if (e.target === bg && o.dismiss !== false) { close(); if (o.onDismiss) o.onDismiss(); return; }
      const b = e.target.closest('[data-mb]');
      if (b) { const def = o.buttons[+b.dataset.mb]; const keep = def.act ? def.act(bg) : false; if (keep !== true) close(); }
    });
    if (o.onOpen) o.onOpen(bg);
    const f = bg.querySelector('input,select,textarea'); if (f && o.focus !== false) setTimeout(() => f.focus(), 60);
    return close;
  }
  let toastT = null;
  function toast(msg) {
    let t = document.querySelector('.toast'); if (t) t.remove();
    t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2600);
  }

  // theme
  const THEMES = [
    { id: 'blue', name: '黒×青', c: ['#080c15', '#18223a', '#3d8bff'] },
    { id: 'purple', name: '黒×紫', c: ['#0c0915', '#211a37', '#9b6bff'] },
    { id: 'green', name: '黒×緑', c: ['#07110e', '#152822', '#22c07e'] },
    { id: 'red', name: '黒×赤', c: ['#120809', '#2a161b', '#ff5a6e'] },
    { id: 'light', name: '白×青', c: ['#eef2f9', '#ffffff', '#2468e0'] },
    { id: 'pink', name: '白×ピンク', c: ['#fcf1f6', '#ffffff', '#d9457f'] }
  ];
  function applyTheme() {
    const t = THEMES.find(x => x.id === S.settings.theme) || THEMES[0];
    document.documentElement.dataset.sgt = t.id;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.c[0];
  }

  // ================= timer engine =================
  const T = {
    get a() { return S.timer.active; },
    elapsed() { const a = this.a; if (!a) return 0; return a.acc + (a.running ? Math.max(0, Date.now() - a.start) : 0); },
    dayTotal(k, withRun) { const l = S.timer.log[k]; let t = l ? l.total : 0; if (withRun !== false && this.a && this.a.day === k) t += this.elapsed(); return t; },
    dayLoc(k, loc) { const l = S.timer.log[k]; let t = l && l.loc ? (l.loc[loc] || 0) : 0; if (this.a && this.a.day === k && this.a.loc === loc) t += this.elapsed(); return t; },
    start(loc) {
      const a = this.a;
      if (a) { if (!a.running) { a.start = Date.now(); a.running = true; a.auto = false; } }
      else S.timer.active = { day: today(), loc, acc: 0, start: Date.now(), began: Date.now(), running: true, auto: false, tick: Date.now() };
      save();
    },
    pause(auto) { const a = this.a; if (!a || !a.running) return; a.acc += Math.max(0, Date.now() - a.start); a.running = false; a.auto = !!auto; a.tick = Date.now(); save(); },
    resume() { const a = this.a; if (!a || a.running) return; a.start = Date.now(); a.running = true; a.auto = false; a.tick = Date.now(); save(); },
    finish() {
      const a = this.a; if (!a) return 0;
      const ms = this.elapsed();
      if (ms >= 1000) {
        const l = S.timer.log[a.day] || (S.timer.log[a.day] = { total: 0, loc: {} });
        l.total += ms; l.loc[a.loc] = (l.loc[a.loc] || 0) + ms;
        S.timer.sessions.push({ d: a.day, loc: a.loc, ms, s: a.began, e: Date.now() });
        if (S.timer.sessions.length > 300) S.timer.sessions = S.timer.sessions.slice(-300);
      }
      S.timer.active = null; save();
      return ms;
    },
    firstDay() { const ks = Object.keys(S.timer.log).filter(k => S.timer.log[k].total > 0).sort(); const a = this.a; if (a && (!ks.length || a.day < ks[0])) return a.day; return ks[0] || null; },
    // 直近5日（今日をのぞく・記録のない日は0分）の平均。記録開始から1日以上たつと計算される
    avg(nDays) {
      const fd = this.firstDay(); if (!fd) return null;
      const t = today(); const days = [];
      for (let k = 1; k <= (nDays || 5); k++) { const d = SG.addDays(t, -k); if (d < fd) break; days.push(d); }
      if (!days.length) return null;
      return sum(days.map(d => this.dayTotal(d, false))) / days.length;
    },
    avgAll() {
      const fd = this.firstDay(); if (!fd) return null;
      const n = SG.daysBetween(fd, today()); if (n < 1) return null;
      let s = 0; for (let k = 1; k <= n; k++) s += this.dayTotal(SG.addDays(today(), -k), false);
      return s / n;
    },
    avgDays() { const fd = this.firstDay(); if (!fd) return 0; return Math.min(5, SG.daysBetween(fd, today())); },
    streak() {
      let d = today(); if (this.dayTotal(d) <= 0) d = SG.addDays(d, -1);
      let n = 0; while (this.dayTotal(d) > 0 && n < 3650) { n++; d = SG.addDays(d, -1); }
      return n;
    }
  };
  let lastSave = 0;
  function onHide() { if (T.a && T.a.running) T.pause(true); }
  function onShow() {
    const a = T.a; if (!a || a.running || !a.auto) return;
    if (a.day !== today()) {
      const ms = T.finish();
      toast(`日付が変わったので ${SG.fmtDur(ms)} を ${md(a.day)} の記録にしたよ`);
    } else { T.resume(); toast('おかえり！タイマーを再開したよ'); }
    render();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { onHide(); flushAll(); } else onShow(); });
  window.addEventListener('pagehide', () => { onHide(); flushAll(); });
  window.addEventListener('beforeunload', () => { flushAll(); });
  window.addEventListener('focus', () => { if (!document.hidden) onShow(); });
  // 前回アプリが閉じられたときに計測中だった場合（最後の記録時刻で一時停止あつかい）
  (function recover() {
    const a = T.a; if (!a || !a.running) return;
    a.acc += Math.max(0, (a.tick || a.start) - a.start); a.running = false; a.auto = true; save();
  })();
  setInterval(() => {
    const a = T.a; if (!a || !a.running) return;
    a.tick = Date.now();
    if (Date.now() - lastSave > 5000) { lastSave = Date.now(); save(); }
    updateTimerDom();
  }, 1000);

  function updateTimerDom() {
    const el = T.elapsed();
    document.querySelectorAll('[data-t="el"]').forEach(n => { n.textContent = SG.fmtClock(el); });
    document.querySelectorAll('[data-t="today"]').forEach(n => { n.textContent = SG.fmtDur(T.dayTotal(today())); });
    const ring = document.querySelector('[data-t="ring"]');
    if (ring) { const p = ringPct(); ring.style.strokeDashoffset = String(RING_C * (1 - p)); ring.classList.toggle('done', isTargetDone()); }
    const tp = document.querySelector('[data-t="tpct"]'); if (tp) tp.textContent = targetLine();
  }

  // ================= router =================
  let cur = { name: 'home', p: {} }; let hist = [];
  const TABS = ['home', 'study', 'timer', 'schedule', 'weak'];
  function go(name, p, opt) {
    opt = opt || {};
    if (quiz && !quiz.done && cur.name === 'quiz' && name !== 'quiz' && name !== 'result' && !opt.force) { confirmQuit(() => go(name, p, Object.assign({}, opt, { force: true }))); return; }
    if (name !== 'quiz' && cur.name === 'quiz' && quiz && !quiz.done) quiz = null;
    if (TABS.includes(name) && !opt.keep) hist = [];
    else if (!opt.replace) hist.push(cur);
    cur = { name, p: p || {} };
    render(); window.scrollTo(0, 0);
  }
  function back() { const prev = hist.pop(); if (!prev) { go('home'); return; } if (cur.name === 'quiz' && quiz && !quiz.done) { hist.push(prev); confirmQuit(() => { quiz = null; hist.pop(); cur = prev; render(); }); return; } cur = prev; render(); window.scrollTo(0, 0); }

  const NAV = [['home', 'ホーム', 'home'], ['study', '勉強', 'book'], ['timer', 'タイマー', 'timer'], ['schedule', 'スケジュール', 'cal'], ['weak', '苦手', 'chart']];
  const tabOf = n => ({ understand: 'study', quiz: 'study', result: 'study', weakUnit: 'weak' }[n] || n);
  function navHtml() {
    const t = tabOf(cur.name);
    return `<nav class="nav" aria-label="メインメニュー">${NAV.map(([id, l, ic]) => `<button data-act="nav" data-to="${id}" class="${t === id ? 'on' : ''}" aria-label="${l}"${t === id ? ' aria-current="page"' : ''}>${ICON[ic]}<span>${l}</span>${id === 'timer' && T.a ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
  }
  function pillHtml() {
    const a = T.a; if (!a || cur.name === 'timer' || cur.name === 'home') return '';
    return `<button class="pill ${a.running ? '' : 'paused'}" data-act="nav" data-to="timer" aria-label="タイマーを開く"><span class="pulse"></span>${LOC[a.loc].name} <span data-t="el">${SG.fmtClock(T.elapsed())}</span></button>`;
  }
  function layout(o) {
    const nav = o.nav !== false;
    const head = o.head || `${o.back ? `<button class="icon-btn" data-act="back" aria-label="もどる">${ICON.back}</button>` : ''}<h1>${o.title}</h1>${o.right !== undefined ? o.right : `<button class="icon-btn" data-act="nav" data-to="settings" aria-label="設定">${ICON.gear}</button>`}`;
    const pill = pillHtml();
    return `<header class="topbar">${head}</header><main class="${nav ? '' : 'no-nav'}${pill ? ' has-pill' : ''}">${o.body}</main>${nav ? navHtml() : ''}${pill}`;
  }

  let H = {}; // handlers of the current screen
  function render() {
    applyTheme();
    if (!S.tutorialDone || !S.profile) { if (cur.name !== 'tutorial') cur = { name: 'tutorial', p: {} }; }
    const scr = SCREENS[cur.name] || SCREENS.home;
    H = {};
    Object.keys(CH).forEach(k => { delete CH[k]; });
    const out = scr(cur.p);
    app.innerHTML = out.html;
    H = out.h || {};
    if (out.after) out.after();
    document.title = (out.docTitle ? out.docTitle + ' | ' : '') + 'Study Go';
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || !app.contains(b)) return;
    const act = b.dataset.act;
    if (act === 'nav') { go(b.dataset.to); return; }
    if (act === 'back') { back(); return; }
    if (H[act]) H[act](b, e);
  });
  app.addEventListener('input', e => { const b = e.target.closest('[data-in]'); if (b && H[b.dataset.in]) H[b.dataset.in](b, e); });
  app.addEventListener('keydown', e => { const b = e.target.closest('[data-key]'); if (b && H[b.dataset.key]) H[b.dataset.key](b, e); });
  window.addEventListener('scroll', () => { const t = document.querySelector('.topbar'); if (t) t.classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });

  // ================= study stats =================
  const sessionsOf = (filter) => S.study.sessions.filter(filter);
  function weakRate(list, last) { const l = list.slice(-(last || 5)); const n = sum(l.map(s => s.n)); if (!n) return null; return 100 - Math.round(sum(l.map(s => s.c)) / n * 100); }
  const unitWeak = uid => weakRate(sessionsOf(s => s.u === uid), 5);
  const subjWeak = sub => weakRate(sessionsOf(s => s.s === sub), 10);
  const wrongOf = uid => (S.study.wrong[uid] || []).filter(id => SG.byId(id));
  const pcCls = v => (v >= 50 ? 'hi' : v >= 25 ? 'mid' : 'lo');

  // ================= tutorial =================
  let tut = null;
  const GENDERS = [['boy', '男子'], ['girl', '女子'], ['none', '答えない']];
  const JUKU = [['juku', '塾に通っている'], ['tutor', '家庭教師がいる'], ['both', '塾も家庭教師も'], ['none', 'どちらもない']];
  // ショート式の説明カード（短い言葉だけ・自動で次へ）
  const FEATS = [
    { ic: 'book', t: '勉強', d: '解説を読んで、問題をとく！', f: 'ヒントはぼくにまかせて…', face: 'smile', hue: 'var(--c-ma)' },
    { ic: 'timer', t: 'タイマー', d: 'ホームの大きなボタンでスタート', f: 'アプリを離れると自動で一時停止…', face: 'fight', hue: 'var(--ok)' },
    { ic: 'cal', t: 'スケジュール', d: '1日の予定を5つまで', f: '勉強のリズムを作ろう…', face: 'wink', hue: 'var(--c-ja)' },
    { ic: 'chart', t: '苦手率', d: '苦手をグラフでチェック', f: 'まちがえた問題は次に復習…', face: 'smug', hue: 'var(--c-en)' },
    { ic: 'gear', t: '設定', d: '色やサウンドは右上の歯車から', f: '好きな色にしてね…', face: 'love', hue: 'var(--ac)' }
  ];
  const SHORT_MS = 4200;
  const SEL0 = 1, FEAT0 = 5; // 選択ステップ 1〜4、ショート 5〜
  function finishTutorial() {
    const p = tut.p; clearTimeout(tut.timer); if (tut.offKey) tut.offKey();
    p.name = p.name.trim();
    S.profile = Object.assign({}, p); S.tutorialDone = true;
    if (!S.ui.grade) S.ui.grade = p.grade;
    save(); tut = null; beep('done'); hist = []; cur = { name: 'home', p: {} }; render();
  }
  function shortsHtml(st, p) {
    const idx = st - FEAT0; const total = FEATS.length + 1; const last = idx >= FEATS.length;
    const f = last ? { ic: 'check', t: '準備OK！', d: `${p.name}、さっそく始めよう`, f: 'いっしょにがんばろうね…！', face: 'sparkle', hue: 'var(--ac)' } : FEATS[idx];
    const bars = Array.from({ length: total }, (_, k) => `<i class="${k < idx ? 'done' : k === idx ? (last ? 'done' : 'cur') : ''}"><b style="animation-duration:${SHORT_MS}ms"></b></i>`).join('');
    return `<div class="shorts" style="--sh:${f.hue}" data-last="${last ? 1 : 0}">
      <div class="sh-top"><div class="sh-bars" aria-hidden="true">${bars}</div><div class="sh-head"><span class="sh-count">${idx + 1} / ${total}</span>${last ? '' : '<button class="sh-skip" data-act="sskip">スキップ</button>'}</div></div>
      <div class="sh-stage" aria-live="polite">
        <div class="sh-ic">${ICON[f.ic]}</div>
        <h2 class="sh-t">${esc(f.t)}</h2>
        <p class="sh-d">${esc(f.d)}</p>
        <div class="sh-fuwa"><img src="${faceSrc(f.face)}" alt="ふわりん" width="150" height="150"><div class="bubble">${fmt(say(f.f))}</div></div>
      </div>
      <div class="sh-foot">
        <button class="btn sh-nav" data-act="sprev" aria-label="前へ">${ICON.back}</button>
        ${last ? `<button class="btn primary sh-go" data-act="sdone">${ICON.play}スタート！</button>` : `<button class="btn sh-go" data-act="snext">つぎへ${ICON.chev}</button>`}
      </div>
      <p class="sh-help">タップで次へ・長押しで一時停止</p>
    </div>`;
  }
  function tutorial() {
    if (!tut) tut = { step: 0, p: Object.assign({ name: '', gender: null, grade: null, juku: null }, S.profile || {}) };
    clearTimeout(tut.timer);
    if (tut.offKey) { tut.offKey(); tut.offKey = null; }
    const st = tut.step, p = tut.p;
    const isShort = st >= FEAT0;
    let body = '', next = 'つぎへ', canNext = true;
    if (st === 0) {
      return {
        html: `<div class="shorts welcome" style="--sh:var(--ac)"><div class="sh-stage"><div class="sh-fuwa big"><img src="${faceSrc('smile')}" alt="ふわりん" width="190" height="190"><div class="bubble">${fmt(say('はじめまして…ぼくは「ふわりん」…'))}</div></div><h2 class="sh-t">Study Go</h2><p class="sh-d">中学生のための勉強アプリ</p></div><div class="sh-foot"><button class="btn primary sh-go" data-act="tnext">${ICON.play}はじめる</button></div></div>`,
        docTitle: 'はじめに',
        h: { tnext() { tut.step = SEL0; beep('tap'); render(); const i = app.querySelector('input'); if (i) i.focus(); } }
      };
    }
    if (isShort) {
      const last = st >= FEAT0 + FEATS.length;
      const goStep = d => { const n = Math.max(FEAT0 - 1, Math.min(FEAT0 + FEATS.length, tut.step + d)); tut.step = n; render(); };
      const h = { snext() { if (!last) { beep('tap'); goStep(1); } }, sprev() { goStep(-1); }, sskip() { finishTutorial(); }, sdone() { finishTutorial(); } };
      return {
        html: shortsHtml(st, p), docTitle: 'はじめに', h,
        after() {
          const el = app.querySelector('.shorts'); if (!el) return;
          let remain = SHORT_MS, t0 = 0, down = 0, sx = 0, sy = 0;
          const arm = () => { if (last) return; t0 = Date.now(); clearTimeout(tut.timer); tut.timer = setTimeout(() => { if (tut && cur.name === 'tutorial' && tut.step === st) goStep(1); }, remain); };
          const pause = () => { clearTimeout(tut.timer); if (t0) remain = Math.max(300, remain - (Date.now() - t0)); t0 = 0; el.classList.add('paused'); };
          const resume = () => { el.classList.remove('paused'); arm(); };
          arm();
          const stage = el.querySelector('.sh-stage');
          stage.addEventListener('pointerdown', e => { down = Date.now(); sx = e.clientX; sy = e.clientY; pause(); });
          stage.addEventListener('pointerup', e => {
            if (!down) return; const held = Date.now() - down; down = 0;
            const dx = e.clientX - sx, dy = e.clientY - sy;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) h.snext(); else h.sprev(); return; }
            if (held < 280) { const r = el.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) h.sprev(); else if (!last) h.snext(); else resume(); return; }
            resume();
          });
          stage.addEventListener('pointercancel', () => { down = 0; resume(); });
          stage.addEventListener('contextmenu', e => e.preventDefault());
          const onKey = e => { if (cur.name !== 'tutorial') { document.removeEventListener('keydown', onKey); return; } if (e.key === 'ArrowRight') { document.removeEventListener('keydown', onKey); h.snext(); } else if (e.key === 'ArrowLeft') { document.removeEventListener('keydown', onKey); h.sprev(); } };
          document.addEventListener('keydown', onKey);
          tut.offKey = () => document.removeEventListener('keydown', onKey);
        }
      };
    }
    const NSEL = 4;
    if (st === 1) {
      body = `${fuwa('きみのことを、なんて呼べばいいかな…？', 'question')}<h2>ニックネーム</h2><p class="lead">本名ではなく、ニックネームを入れてね</p><input class="input" data-in="tname" data-key="tkey" maxlength="12" placeholder="例：ゆう" value="${esc(p.name)}" aria-label="ニックネーム" autocomplete="off">`;
      canNext = !!p.name.trim();
    } else if (st === 2) {
      body = `${fuwa(`${p.name}…すてきな名前だね…`, 'shy')}<h2>性別</h2><p class="lead">あてはまるものを選んでね</p><div class="opts">${GENDERS.map(([v, l]) => `<button class="opt ${p.gender === v ? 'on' : ''}" data-act="tset" data-k="gender" data-v="${v}">${l}</button>`).join('')}</div>`;
      canNext = !!p.gender;
    } else if (st === 3) {
      body = `${fuwa('いま、中学何年生…？', 'question')}<h2>学年</h2><p class="lead">学年に合った単元が最初に表示されるよ</p><div class="opts">${[1, 2, 3].map(g => `<button class="opt ${p.grade === g ? 'on' : ''}" data-act="tset" data-k="grade" data-v="${g}">中学${g}年生</button>`).join('')}</div>`;
      canNext = !!p.grade;
    } else {
      body = `${fuwa('塾や家庭教師で勉強してる…？', 'normal')}<h2>塾・家庭教師</h2><p class="lead">タイマーの場所選びに使うよ</p><div class="opts">${JUKU.map(([v, l]) => `<button class="opt ${p.juku === v ? 'on' : ''}" data-act="tset" data-k="juku" data-v="${v}">${l}</button>`).join('')}</div>`;
      canNext = !!p.juku;
    }
    const html = `<div class="tut"><div class="tut-steps" aria-hidden="true">${Array.from({ length: NSEL }, (_, i) => `<i class="${i <= st - 1 ? 'on' : ''}"></i>`).join('')}</div><p class="sub" style="text-align:center;margin:0">設定 ${st} / ${NSEL}</p><div class="tut-body">${body}</div><div class="row" style="margin-top:20px"><button class="btn" data-act="tprev" style="flex:1">もどる</button><button class="btn primary" data-act="tnext" style="flex:2" ${canNext ? '' : 'disabled'}>${next}</button></div></div>`;
    return {
      html, docTitle: 'はじめに',
      h: {
        tname(el) { p.name = el.value.slice(0, 12); const b = app.querySelector('[data-act="tnext"]'); if (b) b.disabled = !p.name.trim(); },
        tkey(el, e) { if (e.key === 'Enter' && !e.isComposing && p.name.trim()) { tut.step++; render(); } },
        tset(el) { p[el.dataset.k] = el.dataset.k === 'grade' ? +el.dataset.v : el.dataset.v; beep('tap'); render(); },
        tprev() { tut.step = Math.max(0, tut.step - 1); render(); },
        tnext() { tut.step++; render(); }
      },
      after() { if (st === 1) { const i = app.querySelector('input'); if (i && !p.name) i.focus(); } }
    };
  }

  // ================= home =================
  function greet() {
    const h = new Date().getHours();
    if (h < 5) return ['夜ふかしはほどほどにね…', 'sleepy'];
    if (h < 11) return ['おはよう…今日もいっしょにがんばろう…', 'smile'];
    if (h < 17) return ['こんにちは…ちょっとずつ進めよう…', 'normal'];
    return ['おつかれさま…もうひとがんばりする…？', 'wink'];
  }
  function slotNowNext() {
    const now = new Date(); const m = now.getHours() * 60 + now.getMinutes();
    const sl = S.schedule.slots.slice().sort((a, b) => a.start - b.start);
    const c = sl.find(s => s.start <= m && m < s.end); if (c) return { s: c, now: true };
    const n = sl.find(s => s.start > m); return n ? { s: n, now: false } : null;
  }
  const hm = m => `${Math.floor(m / 60)}:${SG.pad(m % 60)}`;
  function home() {
    const p = S.profile; const [g, face] = greet();
    const tt = T.dayTotal(today()); const av = T.avg(); const st = T.streak();
    const weakUnits = SG.UNITS.map(u => ({ u, w: unitWeak(u.id) })).filter(x => x.w !== null && x.w > 0).sort((a, b) => b.w - a.w).slice(0, 3);
    const recent = S.study.sessions.slice(-3).reverse();
    const nn = slotNowNext();
    const tgt = S.timer.target;
    const homeT = T.dayLoc(today(), 'home');
    const a = T.a;
    const bigStart = a
      ? `<button class="big-btn on ${a.running ? '' : 'paused'}" data-act="nav" data-to="timer" aria-label="タイマーを開く"><span class="big-ring" aria-hidden="true"></span>${ICON.timer}<b class="big-time" data-t="el">${SG.fmtClock(T.elapsed())}</b><span>${LOC[a.loc].name}で${a.running ? '勉強中' : '一時停止中'}</span><small>タップでタイマーを開く</small></button>`
      : `<button class="big-btn" data-act="bigStart"><span class="big-ring" aria-hidden="true"></span>${ICON.play}<b>勉強タイマーを<br>始める</b><span>${LOC[S.timer.loc].name}で勉強する</span></button>`;
    const locSeg = a ? '' : `<div class="seg loc-seg mini" role="radiogroup" aria-label="勉強する場所">${LOCS.map(l => `<button role="radio" aria-checked="${S.timer.loc === l.id}" class="${S.timer.loc === l.id ? 'on ac' : ''}" data-act="hloc" data-v="${l.id}">${ICON[l.icon]}${l.name}</button>`).join('')}</div>`;
    const body = `
      <div class="home-greet">${fuwa(`${p.name}、${g}`, face, 'sm')}</div>
      <section class="big-start" aria-label="勉強タイマー">
        ${bigStart}
        ${locSeg}
      </section>
      <section class="card hero">
        <div class="stat-row" style="margin-top:0">
          <div class="stat"><b data-t="today">${SG.fmtDur(tt)}</b><span>今日の勉強</span></div>
          <div class="stat"><b>${av === null ? '—' : SG.fmtDur(av)}</b><span>${T.avgDays() > 1 ? T.avgDays() + '日平均' : '平均'}</span></div>
          <div class="stat"><b>${st}<small style="font-size:12px">日</small></b><span>連続記録</span></div>
        </div>
        ${tgt ? `<div style="margin-top:12px"><div class="row between sub"><span>家での目標 ${SG.fmtDur(tgt * 60000)}</span><span>${Math.min(100, pct(homeT, tgt * 60000))}%</span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.min(100, pct(homeT, tgt * 60000))}%"></i></div></div>` : ''}
      </section>
      <div class="quick q3">
        <button data-act="nav" data-to="study"><span class="qi">${ICON.book}</span><b>勉強する</b><span>解説と問題</span></button>
        <button data-act="nav" data-to="weak"><span class="qi">${ICON.chart}</span><b>苦手を見る</b><span>苦手率</span></button>
        <button data-act="nav" data-to="schedule"><span class="qi">${ICON.cal}</span><b>予定</b><span>${nn ? `${nn.now ? 'いま' : 'つぎ'}：${esc(nn.s.name)}` : '1日の予定'}</span></button>
      </div>
      ${nn ? `<section class="card tight"><div class="row"><span class="sdot" style="background:${nn.s.color};width:12px;height:36px;border-radius:6px"></span><div class="grow"><div class="sub">${nn.now ? 'いまの予定' : 'つぎの予定'}</div><b>${esc(nn.s.name)}</b></div><span class="tag ${nn.now ? 'ac' : ''}">${hm(nn.s.start)}〜${hm(nn.s.end)}</span></div></section>` : ''}
      <div class="sec-title">苦手な単元</div>
      ${weakUnits.length ? weakUnits.map(({ u, w }) => `<button class="list-btn" data-act="weakUnit" data-u="${u.id}"><span class="unit-ico" style="background:${subColor(u.sub)};color:${subInk(u.sub)};width:36px;height:36px;font-size:14px">${SG.SUBJ[u.sub].short}</span><span class="grow"><b style="display:block">${esc(SG.UNIT_NAMES[u.id])}</b><span class="sub">${SG.SUBJ[u.sub].name}・${SG.gradeLabel(u)}${wrongOf(u.id).length ? `・復習 ${wrongOf(u.id).length}問` : ''}</span></span><span class="pc ${pcCls(w)}" style="font-weight:900">${w}%</span>${ICON.chev}</button>`).join('') : `<div class="card empty">${fuwa('スタディーズをプレイすると、苦手な単元がここに出るよ…', 'question', 'sm')}</div>`}
      ${recent.length ? `<div class="sec-title">さいきんの結果</div><section class="card tight">${recent.map(s => `<div class="kv"><span class="row" style="gap:8px"><span class="sdot" style="background:${subColor(s.s)}"></span><span>${esc(SG.UNIT_NAMES[s.u] || s.u)}${s.rv ? ' <span class="tag">復習</span>' : ''}</span></span><span class="row" style="gap:8px"><span class="sub">${s.c}/${s.n}</span><b style="width:22px;text-align:center">${s.rank}</b></span></div>`).join('')}</section>` : ''}`;
    return {
      html: layout({ head: `<div class="brand grow"><img src="img/icon-192.png" alt="" width="30" height="30"><h1>Study <b>Go</b></h1></div><button class="icon-btn" data-act="nav" data-to="settings" aria-label="設定">${ICON.gear}</button>`, body }),
      h: {
        weakUnit(b) { go('weakUnit', { u: b.dataset.u }); },
        hloc(b) { S.timer.loc = b.dataset.v; save(); beep('tap'); render(); },
        bigStart() { T.start(S.timer.loc); beep('start'); toast(`${LOC[S.timer.loc].name}での勉強をスタート！`); go('timer'); }
      }
    };
  }

  // ================= study (unit list) =================
  function study() {
    const sub = S.ui.sub || 'ma';
    const grade = S.ui.grade || (S.profile && S.profile.grade) || 1;
    const G = [[1, '1年'], [2, '2年'], [3, '3年'], [9, sub === 'en' || sub === 'sc' ? '特別（入試）' : '入試'], ['all', 'すべて']];
    const units = SG.UNITS.filter(u => u.sub === sub && (grade === 'all' || u.grade === grade || (u.grade === 0 && grade !== 9)));
    const body = `
      <div class="seg subj-tabs" role="tablist">${SG.SUBJECTS.map(s => `<button role="tab" aria-selected="${s.id === sub}" class="${s.id === sub ? 'on ac' : ''}" data-act="sub" data-v="${s.id}">${s.name}</button>`).join('')}</div>
      <div class="chips" role="tablist">${G.map(([v, l]) => `<button class="chip ${String(grade) === String(v) ? 'on' : ''}" data-act="grade" data-v="${v}">${l}</button>`).join('')}</div>
      ${sub === 'ja' && grade !== 9 && grade !== 'all' ? '<p class="sub" style="margin:4px 2px 10px">国語の単元は全学年共通だよ</p>' : ''}
      ${units.length ? units.map(unitCard).join('') : '<div class="empty">この学年の単元はないよ</div>'}`;
    return {
      html: layout({ title: '勉強', body }), docTitle: '勉強',
      h: {
        sub(b) { S.ui.sub = b.dataset.v; save(); render(); },
        grade(b) { const v = b.dataset.v; S.ui.grade = v === 'all' ? 'all' : +v; save(); render(); },
        und(b) { go('understand', { u: b.dataset.u, i: 0 }); },
        play(b) { startQuiz(b.dataset.u, false); },
        review(b) { startQuiz(b.dataset.u, true); },
        essay(b) { startQuiz(b.dataset.u, false, { essay: true }); }
      }
    };
  }
  function unitCard(u) {
    const w = unitWeak(u.id); const wr = wrongOf(u.id).length; const ss = sessionsOf(s => s.u === u.id);
    const best = ss.length ? Math.max(...ss.map(s => s.sc || pct(s.c, s.n))) : null;
    return `<article class="unit">
      <div class="unit-head"><span class="unit-ico" style="background:${subColor(u.sub)};color:${subInk(u.sub)}">${SG.SUBJ[u.sub].short}</span><div class="grow"><h3>${esc(u.name)}</h3><div class="meta"><span class="tag">${SG.gradeLabel(u)}</span>${u.field ? `<span class="tag">${u.field}</span>` : ''}<span class="tag">${u.n}問</span>${u.nyushi ? '<span class="tag warn">毎回20問</span>' : ''}${w !== null ? `<span class="tag ${w >= 50 ? 'ng' : w >= 25 ? 'warn' : 'ok'}">苦手率 ${w}%</span>` : ''}${wr ? `<span class="tag ac">復習 ${wr}問</span>` : ''}</div></div></div>
      ${ss.length ? `<div class="prog"><span>ベスト</span><div class="bar"><i style="width:${best}%"></i></div><span>${best}点</span></div>` : ''}
      <div class="acts">
        <button class="btn" data-act="und" data-u="${u.id}" ${u.und ? '' : 'disabled'}>${ICON.eye}${u.und ? 'アンダースタンド' : '解説は非対応'}</button>
        <button class="btn primary" data-act="play" data-u="${u.id}">${ICON.pen}スタディーズ</button>
      </div>
      ${u.essay ? `<button class="btn sm ghost block" style="margin-top:8px" data-act="essay" data-u="${u.id}">${ICON.pen}自由英作文だけ練習（3問）</button>` : ''}
      ${wr ? `<button class="btn sm ghost block" style="margin-top:8px" data-act="review" data-u="${u.id}">${ICON.refresh}まちがえた問題だけ復習（${wr}問）</button>` : ''}
    </article>`;
  }

  // ================= understand =================
  const UFACES = ['smile', 'wink', 'grin', 'normal', 'smug', 'love', 'sparkle'];
  function understand(p) {
    const u = SG.UNIT[p.u]; const sl = SG.LESSONS[p.u] || [];
    const i = Math.max(0, Math.min(p.i || 0, sl.length - 1)); const s = sl[i];
    if (!s) return { html: layout({ title: 'アンダースタンド', back: true, body: '<div class="empty">解説がありません</div>' }) };
    const last = i === sl.length - 1;
    const body = `<div class="slides-wrap">
      <div class="row" style="gap:8px;margin-top:4px"><span class="sdot" style="background:${subColor(u.sub)}"></span><span class="sub">${SG.SUBJ[u.sub].name}・${esc(u.name)}</span></div>
      <article class="card slide" style="margin-top:10px">
        <span class="tag ac">${i + 1} / ${sl.length}</span>
        <h2>${esc(s[0])}</h2>
        <div class="body">${fmt(s[1])}</div>
        ${s[4] ? `<div class="fig">${SG.fig.render(s[4])}</div>` : ''}
        ${s[2] ? `<div class="example">${fmt(s[2])}</div>` : ''}
      </article>
      ${fuwa(s[3], UFACES[i % UFACES.length], 'sm')}
      <div class="dots" aria-hidden="true">${sl.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">
        <button class="btn" data-act="prev" style="flex:1" ${i === 0 ? 'disabled' : ''}>${ICON.back}前へ</button>
        ${last ? `<button class="btn primary" data-act="toQuiz" style="flex:2">${ICON.pen}スタディーズで練習</button>` : `<button class="btn primary" data-act="next" style="flex:2">次へ</button>`}
      </div>
    </div>`;
    let sx = null;
    return {
      html: layout({ title: 'アンダースタンド', back: true, body }), docTitle: 'アンダースタンド',
      h: {
        prev() { if (i > 0) { cur.p.i = i - 1; render(); } },
        next() { cur.p.i = i + 1; render(); window.scrollTo(0, 0); },
        toQuiz() { startQuiz(p.u, false); }
      },
      after() {
        const w = app.querySelector('.slide');
        w.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
        w.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (dx < -60 && !last) { cur.p.i = i + 1; render(); } else if (dx > 60 && i > 0) { cur.p.i = i - 1; render(); } });
      }
    };
  }

  // ================= quiz =================
  let quiz = null;
  const KEYS = { ja: 'アイウエオ', other: 'ABCDE' };
  // 理科の計算問題は単位をつけて表示する
  const withUn = (q, v) => String(v) + (q.inp === 'num' && q.un && /^[−-]?\d/.test(String(v)) ? q.un : '');
  function ensureChoices(q) {
    const inp = q.inp || 'math';
    const nz = c => SG.norm(SG.ascii(String(c)), inp);
    const nA = nz(q.a); const seen = new Set([nA]); const ch = [];
    (q.ch || []).forEach(c => { if (c === null || c === undefined || !String(c).trim()) return; const k = nz(c); if (!k || seen.has(k)) return; seen.add(k); ch.push(String(c)); });
    if (ch.length < 3) {
      const m = String(q.a).match(/^([−-])?(\d+(?:\.\d+)?)([^\d.].*)?$/);
      if (m) {
        const v = (m[1] ? -1 : 1) * parseFloat(m[2]); const suf = m[3] || '';
        const cands = R.shuffle([v + 1, v - 1, v * 2, v + 2, v - 2, -v, v + 10, Math.round(v / 2)]).filter(x => x !== v && Number.isFinite(x));
        for (const c of cands) { if (ch.length >= 3) break; const s = SG.N(+(+c).toFixed(4)) + suf; const k = nz(s); if (!seen.has(k)) { seen.add(k); ch.push(s); } }
      }
    }
    return ch.slice(0, 3);
  }
  function decideMode(q) {
    if (q.w === 'essay') return { q, mode: 'essay' };
    const ch = ensureChoices(q);
    let mode;
    if (q.mode === 'choice') mode = 'choice';
    else if (q.w === 'order') mode = ch.length >= 2 && R.chance(0.5) ? 'choice' : 'order';
    else mode = R.chance(0.5) ? 'choice' : 'input';
    if (mode === 'choice' && ch.length < 1) mode = q.w === 'order' ? 'order' : 'input';
    const it = { q, mode };
    if (mode === 'choice') it.opts = R.shuffle([String(q.a)].concat(ch));
    if (mode === 'order') { let t = R.shuffle(q.order); for (let k = 0; k < 5 && t.join(' ') === q.order.join(' '); k++) t = R.shuffle(q.order); it.tiles = t; it.picked = []; }
    return it;
  }
  function startQuiz(uid, reviewOnly, opt) {
    opt = opt || {};
    const u = SG.UNIT[uid]; const bank = SG.bank(uid);
    const wrong = wrongOf(uid);
    let main = [], rev = [];
    const keys = new Set();
    const seenIds = new Set(S.study.seen[uid] || []);
    const fresh = list => R.shuffle(list).sort((a, b) => (seenIds.has(a.id) ? 1 : 0) - (seenIds.has(b.id) ? 1 : 0));
    if (opt.essay) {
      main = fresh(bank.filter(q => q.w === 'essay')).slice(0, 3);
      if (!main.length) return;
    } else if (reviewOnly) {
      main = R.shuffle(wrong).slice(0, 20).map(id => SG.byId(id)).filter(Boolean);
      if (!main.length) { toast('復習する問題はないよ'); return; }
    } else {
      const n = u.nyushi ? 20 : R.int(10, 20);
      const nr = wrong.length ? Math.min(wrong.length, R.int(1, 3)) : 0;
      rev = R.shuffle(wrong).slice(0, nr).map(id => SG.byId(id)).filter(Boolean);
      rev.forEach(q => keys.add(SG.qKey(q)));
      const revIds = new Set(rev.map(q => q.id));
      const seen = new Set(S.study.seen[uid] || []);
      const pool = R.shuffle(bank.filter(q => !revIds.has(q.id))).sort((a, b) => (seen.has(a.id) ? 1 : 0) - (seen.has(b.id) ? 1 : 0));
      let ne = 0; const EMAX = 2;
      for (const q of pool) { if (main.length >= n) break; if (q.w === 'essay' && ne >= EMAX) continue; const k = SG.qKey(q); if (keys.has(k)) continue; keys.add(k); main.push(q); if (q.w === 'essay') ne++; }
      // 入試に英作文があるときは毎回1問は入れる
      if (!ne && main.length) { const e = fresh(bank.filter(q => q.w === 'essay' && !revIds.has(q.id)))[0]; if (e) main[main.length - 1] = e; }
    }
    const items = main.map(q => Object.assign(decideMode(q), { rv: !!reviewOnly })).concat(rev.map(q => Object.assign(decideMode(q), { rv: true })));
    quiz = { uid, review: !!reviewOnly, essayOnly: !!opt.essay, items, i: 0, start: Date.now(), done: false, nMain: main.length };
    beep('start');
    go('quiz', {}, { replace: cur.name === 'result' || cur.name === 'quiz' });
  }
  function confirmQuit(yes) {
    modal({ title: '問題をやめる？', body: fuwa('いまやめると、この回の結果は記録されないよ…', 'sad', 'sm'), buttons: [{ label: '続ける', cls: 'primary' }, { label: 'やめる', cls: 'danger', act: () => { quiz = null; yes(); } }] });
  }
  function quizScreen() {
    if (!quiz) return { html: layout({ title: 'スタディーズ', back: true, body: '<div class="empty">問題がありません</div>' }) };
    const u = SG.UNIT[quiz.uid]; const it = quiz.items[quiz.i]; const q = it.q; const N = quiz.items.length;
    const keyset = u.sub === 'ja' ? KEYS.ja : KEYS.other;
    const isEn = u.sub === 'en';
    const modeLbl = { choice: '選択式', input: '記述式', order: '並べかえ', essay: '自由英作文' }[it.mode];
    let area = '';
    if (it.mode === 'essay') {
      const cnt = SG.essay.counts(it.user || '');
      area = `<div class="essay-box">
        <textarea id="ans" class="input essay-in" data-in="ein" rows="8" placeholder="ここに英語で書いてね（例：I like summer the best. ...）" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="英作文" ${it.answered ? 'disabled' : ''}>${esc(it.user || '')}</textarea>
        <div class="essay-count" aria-live="polite"><span data-ec="w">${cnt.w}</span> 語・<span data-ec="s">${cnt.s}</span> 文</div></div>`;
    } else if (it.mode === 'choice') {
      area = `<div class="choices">${it.opts.map((c, k) => `<button class="choice" data-act="pick" data-k="${keyset[k]}" data-i="${k}" ${it.answered ? 'disabled' : ''}>${fmt(withUn(q, c))}</button>`).join('')}</div>`;
    } else if (it.mode === 'order') {
      area = `<div class="order-ans" id="oa">${it.picked.map((ti, k) => `<button class="tile" data-act="unpick" data-k="${k}">${esc(it.tiles[ti])}</button>`).join('')}</div><div class="order-pool">${it.tiles.map((t, k) => `<button class="tile ${it.picked.includes(k) ? 'used' : ''}" data-act="tpick" data-k="${k}">${esc(t)}</button>`).join('')}</div>`;
    } else {
      const inp = q.inp || 'math';
      const ph = { math: '答えを入力（例：3/4、x = 2）', en: '英語で入力', kana: 'ひらがなで入力', ja: '答えを入力', num: '数字で入力' }[inp];
      const un = inp === 'num' && q.un ? `<span class="un" aria-hidden="true">${esc(q.un)}</span>` : '';
      area = `<div class="answer-in${un ? ' has-un' : ''}"><input id="ans" class="input" data-key="akey" placeholder="${ph}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${inp === 'math' ? 'inputmode="text"' : inp === 'num' ? 'inputmode="decimal"' : ''} aria-label="答え${q.un && inp === 'num' ? '（単位：' + esc(q.un) + '）' : ''}" value="${esc(it.user || '')}" ${it.answered ? 'disabled' : ''}>${un}</div>
        ${inp === 'math' && !it.answered ? keypadHtml(q) : ''}
        ${inp === 'kana' ? '<p class="sub" style="margin:6px 2px 0">カタカナで入力しても大丈夫だよ</p>' : ''}
        ${inp === 'num' ? '<p class="sub" style="margin:6px 2px 0">数字だけでOK（単位をつけても大丈夫）</p>' : ''}`;
    }
    const fb = it.answered ? feedbackHtml(it) : '';
    const body = `
      <div class="qtop"><button class="icon-btn" data-act="quit" aria-label="やめる">${ICON.x}</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${quiz.i + 1}"><i style="width:${(quiz.i + (it.answered ? 1 : 0)) / N * 100}%"></i></div><span class="qnum">${quiz.i + 1}/${N}</span></div>
      <div class="mode-tag"><span class="tag" style="background:${subColor(u.sub)};color:${subInk(u.sub)}">${SG.SUBJ[u.sub].name}</span><span class="tag">${esc(q.tag || u.name)}</span><span class="tag ac">${modeLbl}</span>${it.rv ? '<span class="tag warn">復習</span>' : ''}</div>
      <section class="qcard">
        ${q.passage ? `<div class="passage-h">本文</div><div class="passage ${isEn ? 'en' : ''}">${fmt(q.passage)}</div>` : ''}
        <div class="qtext">${fmt(q.q)}</div>
        ${q.fig ? `<div class="fig">${SG.fig.render(q.fig)}</div>` : ''}
      </section>
      ${area}
      ${it.hint && !it.answered ? `<div class="hint-box">${fuwa(q.hint || 'まずは問題文をゆっくり読んでみよう…', 'question', 'sm')}</div>` : ''}
      ${fb}
      <div class="qfoot">
        ${it.answered ? `<button class="btn primary" data-act="nextQ" id="nextQ">${quiz.i + 1 >= N ? '結果を見る' : '次の問題へ'}</button>` : `
          <button class="btn" data-act="hint" ${it.hint ? 'disabled' : ''}>${ICON.bulb}ヒント</button>
          ${it.mode !== 'choice' ? `<button class="btn primary" data-act="submit">${it.mode === 'essay' ? '採点する' : '答える'}</button>` : ''}`}
      </div>`;
    return {
      html: layout({ head: `<h1>${esc(SG.UNIT_NAMES[u.id])}</h1>`, nav: false, body }), docTitle: 'スタディーズ',
      h: {
        quit() { confirmQuit(() => { const prev = hist.pop(); cur = prev || { name: 'study', p: {} }; render(); window.scrollTo(0, 0); }); },
        pick(b) { if (it.answered) return; const c = it.opts[+b.dataset.i]; answer(it, c, c === String(q.a)); },
        tpick(b) { if (it.answered) return; const k = +b.dataset.k; if (!it.picked.includes(k)) it.picked.push(k); beep('tap'); render(); },
        unpick(b) { if (it.answered) return; it.picked.splice(+b.dataset.k, 1); render(); },
        hint() { it.hint = true; beep('tap'); const v = app.querySelector('#ans'); if (v) it.user = v.value; render(); const hb = app.querySelector('.hint-box'); if (hb) hb.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
        key(b) { const v = app.querySelector('#ans'); if (!v) return; const k = b.dataset.k; const s = v.selectionStart ?? v.value.length, e = v.selectionEnd ?? v.value.length; if (k === 'BS') { if (s === e && s > 0) { v.value = v.value.slice(0, s - 1) + v.value.slice(e); v.setSelectionRange(s - 1, s - 1); } else { v.value = v.value.slice(0, s) + v.value.slice(e); v.setSelectionRange(s, s); } } else { v.value = v.value.slice(0, s) + k + v.value.slice(e); v.setSelectionRange(s + k.length, s + k.length); } v.focus(); },
        akey(b, e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); H.submit(); } },
        ein(el) { it.user = el.value; const c = SG.essay.counts(el.value); const w = app.querySelector('[data-ec="w"]'), sN = app.querySelector('[data-ec="s"]'); if (w) w.textContent = c.w; if (sN) sN.textContent = c.s; },
        submit() {
          if (it.answered) return;
          if (it.mode === 'essay') {
            const v = app.querySelector('#ans'); const val = v ? v.value : '';
            if (SG.essay.counts(val).w < 3) { toast('英語で文章を書いてね'); if (v) v.focus(); return; }
            it.essay = SG.essay.grade(q, val);
            answer(it, val, it.essay.ok);
            return;
          }
          if (it.mode === 'order') {
            if (it.picked.length < it.tiles.length) { toast('すべての単語をならべてね'); return; }
            const end = /[?？]$/.test(q.a) ? '?' : '.';
            const s = it.picked.map(k => it.tiles[k]).join(' ') + end;
            answer(it, s, SG.normEn(s) === SG.normEn(q.a));
          } else {
            const v = app.querySelector('#ans'); const val = v ? v.value : '';
            if (!val.trim()) { toast('答えを入力してね'); if (v) v.focus(); return; }
            answer(it, val, SG.check(q, val));
          }
        },
        nextQ() { if (quiz.i + 1 >= quiz.items.length) finishQuiz(); else { quiz.i++; render(); window.scrollTo(0, 0); focusAns(); } }
      },
      after() { if (!it.answered) focusAns(true); else { const n = app.querySelector('#nextQ'); if (n) n.focus({ preventScroll: true }); } }
    };
  }
  function focusAns(soft) { const v = app.querySelector('#ans'); if (v && !(soft && 'ontouchstart' in window)) v.focus({ preventScroll: true }); }
  function keypadHtml(q) {
    const vars = uniq((SG.plain(q.a).match(/[a-z]/g) || []).filter(c => 'xyabnmp'.includes(c))).slice(0, 3);
    const keys = ['−', '+', '×', '÷', '/', '=', '(', ')', ',', '²', '√', '±', '.', ':', '≦', '≧', '°'].concat(vars.length ? vars : ['x', 'y']);
    return `<div class="keypad" aria-label="記号の入力補助">${keys.map(k => `<button type="button" data-act="key" data-k="${esc(k)}" aria-label="${esc(k)}">${esc(k)}</button>`).join('')}<button type="button" class="wide" data-act="key" data-k="BS" aria-label="1文字消す">⌫ 消す</button></div><p class="sub" style="margin:6px 2px 0">分数は 3/4、累乗は x²、ルートは √2 のように入力してね</p>`;
  }
  function answer(it, user, ok) {
    it.answered = true; it.user = user; it.ok = !!ok;
    beep(ok ? 'ok' : 'ng');
    render();
    const f = app.querySelector('.feedback'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  const OKMSG = [['正解！', 'sparkle'], ['すごい！', 'grin'], ['その調子！', 'smile'], ['ばっちり！', 'wink']];
  const NGMSG = [['おしい…', 'sad'], ['ドンマイ…', 'panic'], ['次はいけるよ…', 'fight']];
  function essayFeedback(it, m) {
    const q = it.q, g = it.essay;
    const accCls = g.acc >= 80 ? 'ok' : g.acc >= 60 ? 'warn' : 'ng';
    return `<div class="feedback ${it.ok ? 'ok' : 'ng'}" role="status"><h3>${it.ok ? ICON.check + '合格！' : ICON.x + 'もう少し'}</h3>
      <div class="acc-row"><span>正確度</span><div class="bar acc-bar"><i class="${accCls}" style="width:${Math.max(2, g.acc)}%"></i><em style="left:80%" aria-hidden="true"></em></div><b>${g.acc}%</b></div>
      <p class="sub" style="margin:2px 0 8px">${g.nWords}語のうち ${g.nWords - g.wrongWords}語が正確（合格ライン80%）</p>
      <ul class="cond-res">${g.conds.map(c => `<li class="${c.ok ? 'ok' : 'ng'}">${c.ok ? ICON.check : ICON.x}<span>${esc(c.label)}<small>（${esc(c.detail)}）</small></span></li>`).join('')}</ul>
      ${g.issues.length ? `<div class="sub" style="margin-top:10px">直したいところ${g.nIssues > g.issues.length ? `（ほか${g.nIssues - g.issues.length}か所）` : ''}</div><ul class="issues">${g.issues.map(x => `<li>${x.s ? `<b class="en">${esc(x.s)}</b>` : ''}<span>${esc(x.m)}</span></li>`).join('')}</ul>` : '<p class="sub" style="margin:10px 0 0">文法やつづりのまちがいは見つからなかったよ。</p>'}
      <div class="sub" style="margin-top:10px">解答例</div><div class="passage en model">${fmt(q.a)}</div>
      ${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}
      ${it.ok ? '' : `<div style="margin-top:10px">${fuwa(m[0] + (g.okConds ? 'まちがいを直せば合格だよ…' : 'まずは条件をぜんぶ満たそう…') + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div>`}</div>`;
  }
  function feedbackHtml(it) {
    const q = it.q; const m = it.ok ? OKMSG[(quiz.i) % OKMSG.length] : NGMSG[(quiz.i) % NGMSG.length];
    if (it.mode === 'essay' && it.essay) return essayFeedback(it, m);
    if (it.ok) return `<div class="feedback ok" role="status"><h3>${ICON.check}${m[0]}</h3>${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}</div>`;
    return `<div class="feedback ng" role="status"><h3>${ICON.x}不正解</h3><div class="sub">正しい答え</div><div class="ans">${fmt(withUn(q, q.a))}</div>${it.mode !== 'choice' && it.user ? `<div class="sub" style="margin-top:4px">あなたの答え：${esc(it.user)}</div>` : ''}${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}<div style="margin-top:10px">${fuwa(m[0] + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div></div>`;
  }
  function finishQuiz() {
    const z = quiz; z.done = true;
    const items = z.items; const n = items.length; const c = items.filter(x => x.ok).length; const h = items.filter(x => x.hint).length;
    const raw = n ? c / n * 100 : 0; const score = Math.max(0, Math.round(raw - h * 1.5));
    const rank = score >= 95 ? 'S' : score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : score >= 40 ? 'D' : 'E';
    const tags = {};
    items.forEach(x => { const t = x.q.tag || '問題'; tags[t] = tags[t] || [0, 0]; tags[t][1]++; if (x.ok) tags[t][0]++; });
    const u = SG.UNIT[z.uid];
    // 苦手リスト（まちがえた問題）
    let wl = (S.study.wrong[z.uid] || []).slice();
    items.forEach(x => { const id = x.q.id; if (x.ok) wl = wl.filter(w => w !== id); else { wl = wl.filter(w => w !== id); wl.push(id); } });
    S.study.wrong[z.uid] = wl.slice(-60);
    // 出題ずみ
    const bankN = SG.bank(z.uid).length;
    S.study.seen[z.uid] = (S.study.seen[z.uid] || []).concat(items.map(x => x.q.id)).slice(-Math.max(10, Math.floor(bankN * 0.7)));
    // 観点別
    const ts = S.study.tagStats[z.uid] || (S.study.tagStats[z.uid] = {});
    Object.entries(tags).forEach(([t, [cc, nn]]) => { ts[t] = ts[t] || [0, 0]; ts[t][0] += cc; ts[t][1] += nn; });
    const ses = { t: Date.now(), d: today(), u: z.uid, s: u.sub, n, c, h, sc: score, rank, tags, dur: Date.now() - z.start, rv: z.review ? 1 : 0 };
    if (z.essayOnly) ses.es = 1;
    S.study.sessions.push(ses); if (S.study.sessions.length > 800) S.study.sessions = S.study.sessions.slice(-800);
    save(); beep('done');
    go('result', { ses, items: items.map(x => ({ q: x.q, ok: x.ok, user: x.user })) }, { replace: true });
  }

  // ================= result =================
  const RANK_FACE = { S: 'sparkle', A: 'smile', B: 'grin', C: 'fight', D: 'panic', E: 'cry' };
  const RANK_MSG = { S: 'すごすぎる…！ほとんどパーフェクトだよ…！', A: 'とってもよくできたね…このまま続けよう…', B: 'いい感じ…あと少しでAランクだよ…', C: 'まずまず…苦手なところを復習しよう…', D: 'くやしいね…アンダースタンドで確認してみよう…', E: 'だいじょうぶ…ここから伸びるよ…いっしょにがんばろう…' };
  function result(p) {
    const s = p.ses; const u = SG.UNIT[s.u];
    const tagList = Object.entries(s.tags).map(([t, [c, n]]) => ({ t, c, n, a: pct(c, n) })).sort((a, b) => a.a - b.a || b.n - a.n);
    const weakest = tagList.find(x => x.a < 100);
    const miss = p.items.filter(x => !x.ok);
    const nextRev = wrongOf(s.u).length;
    const body = `
      <section class="card" style="text-align:center">
        <div class="rank-label">RANK</div>
        <div class="rank-wrap"><span class="rank ${s.rank}">${s.rank}</span></div>
        <p class="score-line"><b style="font-size:22px">${s.sc}</b> 点　<span class="sub">正解 ${s.c} / ${s.n}${s.h ? `・ヒント ${s.h}回` : ''}・${SG.fmtDur(s.dur, true)}</span></p>
        <div style="margin-top:12px;text-align:left">${fuwa(RANK_MSG[s.rank], RANK_FACE[s.rank])}</div>
      </section>
      <section class="card">
        <h2>${ICON.chart}苦手分析</h2>
        ${weakest ? `<p class="sub" style="margin:0 0 8px">いちばん苦手なのは「<b style="color:var(--tx)">${esc(weakest.t)}</b>」（正答率 ${weakest.a}%）</p>` : '<p class="sub" style="margin:0 0 8px">苦手な分野は見つからなかったよ。全問正解！</p>'}
        ${tagList.map(x => `<div class="wa"><span class="nm" title="${esc(x.t)}">${esc(x.t)}</span><div class="bar"><i style="width:${Math.max(x.a, 2)}%;background:${x.a < 50 ? 'var(--ng)' : x.a < 80 ? 'var(--warn)' : 'var(--ok)'}"></i></div><span class="pc">${x.a}%</span></div>`).join('')}
        <p class="sub" style="margin:10px 0 0">${nextRev ? `まちがえた問題は、次にこの単元をプレイするとき最後に<b>復習</b>として1〜3問出るよ（いま ${nextRev}問）。` : '復習が必要な問題はないよ。'}</p>
      </section>
      ${miss.length ? `<section class="card"><h2>${ICON.refresh}まちがえた問題</h2>${miss.map(x => `<div class="miss"><div class="q">${esc(SG.plain(x.q.q).replace(/\n/g, ' ').slice(0, 80))}${SG.plain(x.q.q).length > 80 ? '…' : ''}</div><div class="a">${x.q.w === 'essay' ? '解答例' : '答え'}：${fmt(withUn(x.q, x.q.a))}</div></div>`).join('')}</section>` : ''}
      <div class="grid2">
        <button class="btn primary" data-act="again">${ICON.refresh}もう一度</button>
        ${u.und ? `<button class="btn" data-act="und">${ICON.eye}解説を見る</button>` : `<button class="btn" data-act="toWeak">${ICON.chart}苦手を見る</button>`}
      </div>
      <button class="btn block ghost" style="margin-top:10px" data-act="toStudy">単元一覧へ</button>`;
    return {
      html: layout({ title: 'リザルト', body }), docTitle: 'リザルト',
      h: {
        again() { startQuiz(s.u, false, { essay: !!s.es }); },
        und() { go('understand', { u: s.u, i: 0 }); },
        toWeak() { go('weakUnit', { u: s.u }); },
        toStudy() { go('study'); }
      }
    };
  }

  // ================= charts =================
  const CH = {}; let chN = 0;
  function lineChart(o) {
    // o: {labels:[], series:[{name,color,values:[]}], yMax, unit, title}
    const id = 'c' + (++chN); CH[id] = o;
    const W = 340, Hh = 190, pl = 34, pr = 64, pt = 12, pb = 26; const iw = W - pl - pr, ih = Hh - pt - pb;
    const n = o.labels.length; const yMax = o.yMax || 100;
    const X = i => pl + (n <= 1 ? iw / 2 : i * iw / (n - 1)); const Y = v => pt + ih - v / yMax * ih;
    o._X = X; o._Y = Y; o._W = W; o._H = Hh; o._pl = pl; o._iw = iw;
    let g = '';
    [0, 25, 50, 75, 100].filter(v => v <= yMax).forEach(v => { g += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="axis-t" x="${pl - 6}" y="${Y(v) + 3.5}" text-anchor="end">${v}${o.unit || ''}</text>`; });
    const step = Math.max(1, Math.ceil(n / 6));
    o.labels.forEach((l, i) => { if ((i % step === 0 && (i === n - 1 || n - 1 - i >= step)) || i === n - 1) g += `<text class="axis-t" x="${X(i)}" y="${Hh - 6}" text-anchor="middle">${esc(l)}</text>`; });
    let lines = '', pts = ''; const ends = [];
    o.series.forEach(s => {
      let d = ''; let started = false;
      s.values.forEach((v, i) => { if (v === null || v === undefined) { started = false; return; } d += (started ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1); started = true; pts += `<circle class="pt" cx="${X(i)}" cy="${Y(v)}" r="4" style="fill:${s.color}"/>`; });
      lines += `<path class="ln" d="${d}" style="stroke:${s.color}"/>`;
      const li = s.values.map((v, i) => (v === null || v === undefined ? -1 : i)).filter(i => i >= 0).pop();
      if (li !== undefined) ends.push({ y: Y(s.values[li]), x: X(li), t: `${s.name} ${s.values[li]}${o.unit || ''}`, c: s.color });
    });
    // direct labels: 重ならないように少しずらす
    ends.sort((a, b) => a.y - b.y); for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 13) ends[k].y = ends[k - 1].y + 13;
    const dl = ends.map(e => `<text class="dl" x="${Math.min(e.x + 8, W - pr + 6)}" y="${e.y + 4}">${esc(e.t)}</text>`).join('');
    const legend = o.series.length > 1 ? `<div class="legend">${o.series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
    const table = `<table class="tbl hidden" data-tbl="${id}"><thead><tr><th>${esc(o.xName || '日付')}</th>${o.series.map(s => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${o.labels.map((l, i) => `<tr><td>${esc(l)}</td>${o.series.map(s => `<td>${s.values[i] === null || s.values[i] === undefined ? '—' : s.values[i] + (o.unit || '')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    return `${legend}<div class="chart" data-chart="${id}"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.title || '折れ線グラフ')}">${g}${lines}<line class="xh hidden" x1="0" x2="0" y1="${pt}" y2="${pt + ih}"/>${pts}${dl}<rect class="hit" x="${pl - 10}" y="0" width="${iw + 20}" height="${Hh}"/></svg><div class="tip hidden"></div></div>${table}<div style="text-align:right;margin-top:4px"><button class="btn sm ghost" data-act="tbl" data-id="${id}">${ICON.table}表で見る</button></div>`;
  }
  function barChart(o) {
    // o: {labels:[], values:[ms], avg:ms|null, tips:[html]}
    const id = 'c' + (++chN); CH[id] = o;
    const W = 340, Hh = 170, pl = 8, pr = 8, pt = 22, pb = 24; const iw = W - pl - pr, ih = Hh - pt - pb; o._W = W;
    const n = o.values.length; const maxV = Math.max(30 * 60000, ...o.values, o.avg || 0) * 1.1;
    const bw = iw / n; const Y = v => pt + ih - v / maxV * ih;
    let b = `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${pt + ih}" y2="${pt + ih}"/>`;
    o.values.forEach((v, i) => {
      const x = pl + i * bw + 5, w = bw - 10, y = Y(v), h = pt + ih - y;
      if (h > 0.5) b += `<path class="barr" d="M${x},${pt + ih}V${y + Math.min(4, h)}Q${x},${y} ${x + 4},${y}H${x + w - 4}Q${x + w},${y} ${x + w},${y + Math.min(4, h)}V${pt + ih}Z" style="fill:${i === n - 1 ? 'var(--ac)' : 'color-mix(in srgb, var(--ac) 55%, var(--bg4))'}"/>`;
      b += `<text class="axis-t" x="${x + w / 2}" y="${Hh - 7}" text-anchor="middle">${esc(o.labels[i])}</text>`;
      if (i === n - 1 && v > 0) b += `<text class="dl" x="${x + w / 2}" y="${y - 6}" text-anchor="middle">${esc(SG.fmtDur(v))}</text>`;
    });
    if (o.avg) b += `<line x1="${pl}" x2="${W - pr}" y1="${Y(o.avg)}" y2="${Y(o.avg)}" style="stroke:var(--warn);stroke-width:1.5;stroke-dasharray:5 4"/><text class="axis-t" x="${pl + 2}" y="${Y(o.avg) - 5}" style="fill:var(--warn);font-weight:700">平均 ${esc(SG.fmtDur(o.avg))}</text>`;
    o.values.forEach((v, i) => { b += `<rect class="hit" data-bi="${i}" x="${pl + i * bw}" y="0" width="${bw}" height="${Hh}"/>`; });
    return `<div class="chart" data-chart="${id}" data-bar="1"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.title || '棒グラフ')}">${b}</svg><div class="tip hidden"></div></div>`;
  }
  function bindCharts() {
    app.querySelectorAll('[data-chart]').forEach(el => {
      const o = CH[el.dataset.chart]; if (!o) return;
      const svg = el.querySelector('svg'); const tip = el.querySelector('.tip');
      const show = (ev) => {
        const r = svg.getBoundingClientRect(); const sx = (ev.clientX - r.left) / r.width * o._W;
        if (el.dataset.bar) {
          const t = ev.target.closest('[data-bi]'); if (!t) return; const i = +t.dataset.bi;
          tip.innerHTML = o.tips[i]; tip.classList.remove('hidden');
          tip.style.left = Math.max(60, Math.min(r.width - 60, (+t.getAttribute('x') + +t.getAttribute('width') / 2) / o._W * r.width)) + 'px'; tip.style.top = '4px';
          return;
        }
        const n = o.labels.length; if (!n) return;
        let i = n <= 1 ? 0 : Math.round((sx - o._pl) / o._iw * (n - 1)); i = Math.max(0, Math.min(n - 1, i));
        const x = o._X(i); const xh = svg.querySelector('.xh'); xh.setAttribute('x1', x); xh.setAttribute('x2', x); xh.classList.remove('hidden');
        tip.innerHTML = `<b>${esc(o.labels[i])}</b>` + o.series.map(s => `<div class="r"><span class="sdot" style="background:${s.color};border-radius:50%"></span>${esc(s.name)}：${s.values[i] === null || s.values[i] === undefined ? '—' : s.values[i] + (o.unit || '')}</div>`).join('');
        tip.classList.remove('hidden');
        const left = x / o._W * r.width; tip.style.left = Math.max(60, Math.min(r.width - 60, left)) + 'px'; tip.style.top = '4px';
      };
      const hide = () => { tip.classList.add('hidden'); const xh = svg.querySelector('.xh'); if (xh) xh.classList.add('hidden'); };
      svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
    });
  }
  function toggleTable(b) { const t = app.querySelector(`[data-tbl="${b.dataset.id}"]`); const c = app.querySelector(`[data-chart="${b.dataset.id}"]`); if (!t) return; const show = t.classList.contains('hidden'); t.classList.toggle('hidden', !show); c.classList.toggle('hidden', show); b.innerHTML = show ? `${ICON.chart}グラフで見る` : `${ICON.table}表で見る`; }

  // ================= weakness =================
  function weakTrend() {
    const ss = S.study.sessions; if (!ss.length) return null;
    const days = uniq(ss.map(s => s.d)).sort().slice(-12);
    const series = SG.SUBJECTS.map(sb => {
      const list = ss.filter(s => s.s === sb.id);
      return { name: sb.name, color: subColor(sb.id), values: days.map(d => { const upto = list.filter(s => s.d <= d); return upto.length ? weakRate(upto, 5) : null; }) };
    }).filter(s => s.values.some(v => v !== null));
    return { labels: days.map(md), series, unit: '%', yMax: 100, title: '教科ごとの苦手率の推移' };
  }
  function weak() {
    const fs = S.ui.weakSub || 'all';
    const tr = weakTrend();
    const units = SG.UNITS.filter(u => fs === 'all' || u.sub === fs).map(u => ({ u, w: unitWeak(u.id), n: sessionsOf(s => s.u === u.id).length })).filter(x => x.w !== null).sort((a, b) => b.w - a.w);
    const subRates = SG.SUBJECTS.map(s => ({ s, w: subjWeak(s.id) }));
    const worst = subRates.filter(x => x.w !== null).sort((a, b) => b.w - a.w)[0];
    const body = !tr ? `<div class="card" style="margin-top:10px">${fuwa('まだデータがないよ…スタディーズをプレイすると、苦手率がグラフで見られるようになるよ…', 'question')}<button class="btn primary block" data-act="nav" data-to="study">${ICON.pen}勉強をはじめる</button></div>` : `
      <section class="card">
        <h2>教科別の苦手率</h2>
        <div class="weak-subj">${subRates.map(x => `<div class="ws" style="border-top-color:${subColor(x.s.id)}"><b class="${x.w === null ? '' : 'pc ' + pcCls(x.w)}">${x.w === null ? '—' : x.w + '%'}</b><span>${x.s.name}</span></div>`).join('')}</div>
        ${worst && worst.w > 0 ? `<div style="margin-top:12px">${fuwa(`いちばん苦手なのは${worst.s.name}みたい…苦手率 ${worst.w}%…`, 'smug', 'sm')}</div>` : ''}
      </section>
      <section class="card">
        <h2>${ICON.chart}苦手率の推移</h2>
        <p class="sub" style="margin:-4px 0 8px">各日までの直近5回の結果から計算（低いほど得意）</p>
        ${lineChart(tr)}
      </section>
      <div class="sec-title">単元ごとの苦手率</div>
      <div class="chips">${[['all', 'すべて']].concat(SG.SUBJECTS.map(s => [s.id, s.name])).map(([v, l]) => `<button class="chip ${fs === v ? 'on' : ''}" data-act="wsub" data-v="${v}">${l}</button>`).join('')}</div>
      ${units.length ? units.map(({ u, w, n }) => `<button class="list-btn" data-act="wu" data-u="${u.id}"><span class="sdot" style="background:${subColor(u.sub)};height:34px;width:6px;border-radius:3px"></span><span class="wu grow"><span class="nm"><b>${esc(SG.UNIT_NAMES[u.id])}</b><span class="sub">${SG.SUBJ[u.sub].name}・${SG.gradeLabel(u)}・${n}回</span><div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.max(w, 1)}%;background:${w >= 50 ? 'var(--ng)' : w >= 25 ? 'var(--warn)' : 'var(--ok)'}"></i></div></span><span class="pc ${pcCls(w)}">${w}%</span></span>${ICON.chev}</button>`).join('') : '<div class="empty">この教科はまだプレイしていないよ</div>'}`;
    return {
      html: layout({ title: '苦手率', body }), docTitle: '苦手率',
      h: { wsub(b) { S.ui.weakSub = b.dataset.v; save(); render(); }, wu(b) { go('weakUnit', { u: b.dataset.u }); }, tbl: toggleTable },
      after: bindCharts
    };
  }
  function weakUnit(p) {
    const u = SG.UNIT[p.u]; const ss = sessionsOf(s => s.u === p.u).slice(-10);
    const ts = S.study.tagStats[p.u] || {};
    const tags = Object.entries(ts).map(([t, [c, n]]) => ({ t, w: 100 - pct(c, n), n })).sort((a, b) => b.w - a.w);
    const wr = wrongOf(p.u).length; const w = unitWeak(p.u);
    const chart = ss.length ? lineChart({ labels: ss.map(s => md(s.d)), series: [{ name: '苦手率', color: subColor(u.sub), values: ss.map(s => 100 - pct(s.c, s.n)) }], unit: '%', yMax: 100, title: '苦手率の推移', xName: '日付' }) : '';
    const body = `
      <div class="row" style="gap:8px;margin:4px 0 10px"><span class="sdot" style="background:${subColor(u.sub)}"></span><span class="sub">${SG.SUBJ[u.sub].name}・${SG.gradeLabel(u)}</span></div>
      <section class="card">
        <div class="row between"><h2 style="margin:0">${esc(u.name)}</h2>${w !== null ? `<span class="pc ${pcCls(w)}" style="font-size:24px;font-weight:900">${w}%</span>` : ''}</div>
        <p class="sub" style="margin:4px 0 10px">苦手率（直近5回）</p>
        ${chart || '<div class="empty">まだプレイしていないよ</div>'}
      </section>
      ${tags.length ? `<section class="card"><h2>分野別の苦手率</h2>${tags.map(x => `<div class="wa"><span class="nm" title="${esc(x.t)}">${esc(x.t)}</span><div class="bar"><i style="width:${Math.max(x.w, 2)}%;background:${x.w >= 50 ? 'var(--ng)' : x.w >= 25 ? 'var(--warn)' : 'var(--ok)'}"></i></div><span class="pc">${x.w}%</span></div>`).join('')}</section>` : ''}
      <div class="grid2">
        <button class="btn primary" data-act="rev" ${wr ? '' : 'disabled'}>${ICON.refresh}苦手を復習${wr ? `（${wr}問）` : ''}</button>
        <button class="btn" data-act="play">${ICON.pen}スタディーズ</button>
      </div>
      ${u.und ? `<button class="btn block ghost" style="margin-top:10px" data-act="und">${ICON.eye}アンダースタンドで確認</button>` : ''}`;
    return {
      html: layout({ title: '単元の苦手分析', back: true, body }), docTitle: '苦手分析',
      h: { rev() { startQuiz(p.u, true); }, play() { startQuiz(p.u, false); }, und() { go('understand', { u: p.u, i: 0 }); }, tbl: toggleTable },
      after: bindCharts
    };
  }

  // ================= timer screen =================
  const RING_C = 2 * Math.PI * 108;
  function ringPct() {
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    if (loc === 'home' && S.timer.target) return Math.min(1, T.dayLoc(today(), 'home') / (S.timer.target * 60000));
    return (T.elapsed() % 3600000) / 3600000;
  }
  const isTargetDone = () => { const a = T.a; const loc = a ? a.loc : S.timer.loc; return loc === 'home' && S.timer.target && T.dayLoc(today(), 'home') >= S.timer.target * 60000; };
  function targetLine() {
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    if (loc !== 'home' || !S.timer.target) return '';
    const left = S.timer.target * 60000 - T.dayLoc(today(), 'home');
    return left > 0 ? `目標まであと ${SG.fmtDur(left + 59999)}` : '今日の目標を達成！';
  }
  function timer() {
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    const running = a && a.running;
    const av = T.avg(), avA = T.avgAll();
    const days = Array.from({ length: 7 }, (_, k) => SG.addDays(today(), k - 6));
    const vals = days.map(d => T.dayTotal(d));
    const tips = days.map(d => `<b>${md(d)}（${WD[SG.parseDay(d).getDay()]}）</b>` + `<div class="r">合計 ${SG.fmtDur(T.dayTotal(d))}</div>` + LOCS.map(l => { const v = T.dayLoc(d, l.id); return v ? `<div class="r">${l.name} ${SG.fmtDur(v)}</div>` : ''; }).join(''));
    const logs = S.timer.sessions.slice(-6).reverse();
    const p = S.profile || {};
    const jukuHint = (p.juku === 'tutor') ? '（家庭教師の時間は「家」か「習い事」で記録してね）' : '';
    const body = `
      <section class="card">
        <div class="seg loc-seg" role="radiogroup" aria-label="勉強する場所">${LOCS.map(l => `<button role="radio" aria-checked="${loc === l.id}" class="${loc === l.id ? 'on ac' : ''}" data-act="loc" data-v="${l.id}" ${a ? 'disabled' : ''}>${ICON[l.icon]}${l.name}</button>`).join('')}</div>
        ${a ? '<p class="sub" style="text-align:center;margin:8px 0 0">計測中は場所を変えられないよ</p>' : jukuHint ? `<p class="sub" style="text-align:center;margin:8px 0 0">${jukuHint}</p>` : ''}
        <div class="clock">
          <svg viewBox="0 0 240 240" aria-hidden="true"><circle class="trk" cx="120" cy="120" r="108"/><circle class="prg ${isTargetDone() ? 'done' : ''}" data-t="ring" cx="120" cy="120" r="108" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * (1 - ringPct())}"/></svg>
          <div class="in"><span class="lbl">${a ? `${LOC[a.loc].name}で勉強中` : 'この回の時間'}</span><span class="big" data-t="el">${SG.fmtClock(T.elapsed())}</span><span class="lbl">今日の合計 <b data-t="today">${SG.fmtDur(T.dayTotal(today()))}</b></span><span class="st">${a ? (running ? '<span class="tag ok">● 計測中</span>' : '<span class="tag warn">一時停止中</span>') : '<span class="tag">停止中</span>'}</span></div>
        </div>
        ${loc === 'home' ? `<div class="target"><button class="icon-btn" data-act="tgt" data-d="-15" aria-label="目標を15分へらす">−</button><div style="text-align:center"><div class="sub">家での目標時間</div><b>${S.timer.target ? SG.fmtDur(S.timer.target * 60000) : 'なし'}</b></div><button class="icon-btn" data-act="tgt" data-d="15" aria-label="目標を15分ふやす">＋</button></div><p class="sub" style="text-align:center;margin:-4px 0 12px" data-t="tpct">${targetLine()}</p>` : `<p class="sub" style="text-align:center;margin:0 0 12px">目標時間は「家」を選んだときだけ設定できるよ</p>`}
        <div class="timer-btns">
          <button class="btn primary" data-act="tstart" ${running ? 'disabled' : ''}>${ICON.play}スタート</button>
          <button class="btn danger" data-act="tstop" ${a ? '' : 'disabled'}>${ICON.stop}ストップ</button>
        </div>
        <p class="sub" style="text-align:center;margin:10px 0 0">アプリを離れると自動で一時停止、もどると再開するよ</p>
      </section>
      <section class="card">
        <div class="grid3">
          <div class="stat"><b>${av === null ? '—' : SG.fmtDur(av)}</b><span>${T.avgDays() > 1 ? '直近' + T.avgDays() + '日平均' : '平均'}</span></div>
          <div class="stat"><b>${avA === null ? '—' : SG.fmtDur(avA)}</b><span>全期間の平均</span></div>
          <div class="stat"><b>${T.streak()}日</b><span>連続記録</span></div>
        </div>
        ${av === null ? '<p class="sub" style="margin:10px 0 0">平均は、記録をはじめた次の日から自動で計算されるよ（記録がない日は0分）。</p>' : ''}
      </section>
      <section class="card">
        <h2>${ICON.chart}この7日間</h2>
        ${barChart({ labels: days.map(d => (d === today() ? '今日' : WD[SG.parseDay(d).getDay()])), values: vals, avg: av, tips, title: 'この7日間の勉強時間' })}
      </section>
      ${logs.length ? `<section class="card"><h2>さいきんの記録</h2>${logs.map(l => `<div class="log-row"><span class="qi" style="color:var(--ac);width:22px;height:22px">${ICON[LOC[l.loc].icon]}</span><span class="grow">${md(l.d)}　${LOC[l.loc].name}</span><b>${SG.fmtDur(l.ms)}</b></div>`).join('')}</section>` : ''}`;
    return {
      html: layout({ title: '勉強タイマー', body }), docTitle: 'タイマー',
      h: {
        loc(b) { if (T.a) return; S.timer.loc = b.dataset.v; save(); render(); },
        tgt(b) { let v = (S.timer.target || 0) + (+b.dataset.d); v = Math.max(0, Math.min(600, v)); S.timer.target = v; save(); render(); },
        tstart() { T.start(S.timer.loc); beep('start'); toast(`${LOC[S.timer.loc].name}での勉強をスタート！`); render(); },
        tstop() { tryStop(); }
      },
      after: bindCharts
    };
  }
  function tryStop() {
    const a = T.a; if (!a) return;
    const av = T.avg(); const tot = T.dayTotal(a.day);
    const doStop = () => { const ms = T.finish(); beep('done'); toast(ms >= 1000 ? `${SG.fmtDur(ms)} 記録したよ！おつかれさま` : '記録する時間がなかったよ'); render(); };
    if (av !== null && tot < av && a.day === today()) {
      modal({
        title: 'もう少しがんばる？',
        body: `${fuwa(`今日はまだ平均（${SG.fmtDur(av)}）より少ないよ…あと ${SG.fmtDur(av - tot + 59999)} で平均に届くよ…`, 'panic')}`,
        buttons: [{ label: '続ける', cls: 'primary', act: () => { toast('その意気だよ！'); } }, { label: 'やめる', cls: 'danger', act: doStop }]
      });
    } else doStop();
  }

  // ================= schedule =================
  const SLOT_COLORS = ['#3d8bff', '#e76624', '#00a888', '#9b6bff', '#e24d8b', '#d28e05'];
  const PXH = 46;
  function schedule() {
    const sl = S.schedule.slots.slice().sort((a, b) => a.start - b.start);
    const now = new Date(); const nm = now.getHours() * 60 + now.getMinutes();
    let tl = '';
    for (let h = 0; h <= 24; h++) { tl += `<div class="hr" style="top:${h * PXH}px"><span>${h}:00</span></div>`; if (h < 24) tl += `<div class="hr sub" style="top:${h * PXH + PXH / 2}px"></div>`; }
    sl.forEach(s => { const top = s.start / 60 * PXH, h = Math.max(24, (s.end - s.start) / 60 * PXH - 3); tl += `<button class="slot" data-act="edit" data-id="${s.id}" style="top:${top + 1.5}px;height:${h}px;background:${s.color}"><span>${esc(s.name)}</span><small>${hm(s.start)}〜${hm(s.end)}</small></button>`; });
    tl += `<div class="now" style="top:${nm / 60 * PXH}px" aria-hidden="true"></div>`;
    const nn = slotNowNext();
    const body = `
      ${fuwa(sl.length ? (nn ? `${nn.now ? 'いまは' : 'つぎは'}「${nn.s.name}」の時間だよ…` : '今日の予定はおわりだよ…おつかれさま…') : '夜の0時から始まる1日の予定を作ろう…スロットは5つまでだよ…', sl.length ? 'smile' : 'normal', 'sm')}
      <div class="row between" style="margin:6px 0 10px"><span class="sub">スロット ${sl.length} / 5</span><button class="btn sm primary" data-act="add" ${sl.length >= 5 ? 'disabled' : ''}>${ICON.plus}スロットを追加</button></div>
      ${sl.length ? `<section class="card tight">${sl.map(s => `<button class="list-btn" data-act="edit" data-id="${s.id}" style="margin-bottom:6px"><span class="sdot" style="background:${s.color};width:8px;height:30px;border-radius:4px"></span><span class="grow"><b>${esc(s.name)}</b><span class="sub" style="display:block">${hm(s.start)} 〜 ${hm(s.end)}（${SG.fmtDur((s.end - s.start) * 60000)}）</span></span>${ICON.chev}</button>`).join('')}</section>` : ''}
      <section class="card" style="padding:16px 12px 16px 8px"><h2 style="padding-left:8px">${ICON.cal}1日のタイムライン（0:00〜24:00）</h2><div id="tlwrap" style="max-height:440px;overflow:auto;padding:10px 0"><div class="tl" style="height:${24 * PXH}px">${tl}</div></div></section>`;
    return {
      html: layout({ title: 'スケジュール', body }), docTitle: 'スケジュール',
      h: { add() { slotForm(null); }, edit(b) { slotForm(S.schedule.slots.find(s => s.id === b.dataset.id)); } },
      after() { const w = app.querySelector('#tlwrap'); if (w) w.scrollTop = Math.max(0, nm / 60 * PXH - 140); }
    };
  }
  function timeSel(name, val, allow24) {
    const h = Math.floor(val / 60), m = val % 60;
    return `<div class="time-pick"><select class="input" name="${name}h" aria-label="時">${Array.from({ length: allow24 ? 25 : 24 }, (_, i) => `<option value="${i}" ${i === h ? 'selected' : ''}>${i}時</option>`).join('')}</select><select class="input" name="${name}m" aria-label="分">${[0, 15, 30, 45].map(x => `<option value="${x}" ${x === m ? 'selected' : ''}>${SG.pad(x)}分</option>`).join('')}</select></div>`;
  }
  function slotForm(s) {
    const isNew = !s;
    const used = S.schedule.slots.map(x => x.color);
    const d = s || { id: 'sl' + Date.now().toString(36), name: '', start: 19 * 60, end: 20 * 60, color: SLOT_COLORS.find(c => !used.includes(c)) || SLOT_COLORS[0] };
    let color = d.color;
    const btns = [{ label: isNew ? '追加する' : '保存する', cls: 'primary', act: (bg) => {
      const f = n => bg.querySelector(`[name="${n}"]`).value;
      const name = f('nm').trim().slice(0, 16);
      const st = +f('sh') * 60 + +f('sm'), en = Math.min(1440, +f('eh') * 60 + +f('em'));
      const err = bg.querySelector('.err');
      if (!name) { err.textContent = '名前を入れてね'; return true; }
      if (en <= st) { err.textContent = '終わりの時間は、はじまりより後にしてね'; return true; }
      const clash = S.schedule.slots.find(x => x.id !== d.id && st < x.end && x.start < en);
      if (clash) { err.textContent = `「${clash.name}」と時間が重なっているよ`; return true; }
      const obj = { id: d.id, name, start: st, end: en, color };
      if (isNew) { if (S.schedule.slots.length >= 5) { err.textContent = 'スロットは5つまでだよ'; return true; } S.schedule.slots.push(obj); } else Object.assign(s, obj);
      save(); beep('tap'); toast(isNew ? 'スロットを追加したよ' : '保存したよ'); render(); return false;
    } }];
    if (!isNew) btns.push({ label: '削除', cls: 'danger', act: () => { S.schedule.slots = S.schedule.slots.filter(x => x.id !== d.id); save(); toast('削除したよ'); render(); } });
    modal({
      title: isNew ? 'スロットを追加' : 'スロットを編集',
      body: `<label class="field"><span>名前（16文字まで）</span><input class="input" name="nm" maxlength="16" placeholder="例：数学の宿題" value="${esc(d.name)}"></label>
        <div class="grid2"><label class="field"><span>はじまり</span>${timeSel('s', d.start)}</label><label class="field"><span>おわり</span>${timeSel('e', d.end, true)}</label></div>
        <div class="field"><span>色</span><div class="swatches">${SLOT_COLORS.map(c => `<button type="button" class="swatch ${c === color ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="色 ${c}"></button>`).join('')}</div></div>
        <p class="err" style="color:var(--ng);font-weight:700;min-height:1.4em;margin:0" role="alert"></p>`,
      buttons: btns,
      onOpen(bg) { bg.querySelectorAll('.swatch').forEach(sw => sw.addEventListener('click', () => { color = sw.dataset.c; bg.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === sw)); })); }
    });
  }

  // ================= settings =================
  function settings() {
    const p = S.profile || {};
    const gl = (GENDERS.find(g => g[0] === p.gender) || [0, '—'])[1];
    const jl = (JUKU.find(g => g[0] === p.juku) || [0, '—'])[1];
    const body = `
      <section class="card">
        <div class="row"><img src="${faceSrc('smile')}" alt="" width="56" height="56" style="width:56px;height:56px"><div class="grow"><b style="font-size:17px">${esc(p.name || '')}</b><div class="sub">中学${p.grade || '—'}年生・${gl}・${jl}</div></div><button class="btn sm" data-act="prof">${ICON.user}編集</button></div>
      </section>
      <div class="sec-title">アプリの色</div>
      <section class="card"><div class="theme-grid">${THEMES.map(t => `<button class="theme-op ${S.settings.theme === t.id ? 'on' : ''}" data-act="theme" data-v="${t.id}" aria-pressed="${S.settings.theme === t.id}"><span class="sw">${t.c.map(c => `<i style="background:${c}"></i>`).join('')}</span>${t.name}</button>`).join('')}</div></section>
      <div class="sec-title">セーブデータ</div>
      <section class="card tight">
        <div data-save-status>${saveStatusHtml()}</div>
        <p class="sub" style="margin:8px 4px 4px">${SG.store.ok || cloud.doc ? '記録は変更のたびに自動で保存されるよ。機種変更のときや念のために、ときどきバックアップを書き出しておくと安心だよ。' : '※ この環境ではデータを保存できないため、ページを閉じると記録が消えます。バックアップを書き出しておいてね。'}</p>
        <div class="kv"><span>バックアップを書き出す</span><button class="btn sm" data-act="exp">書き出す</button></div>
        <div class="kv"><span>バックアップから復元</span><button class="btn sm" data-act="imp">読みこむ</button></div>
      </section>
      <div class="sec-title">そのほか</div>
      <section class="card tight">
        <div class="kv"><span>効果音</span><label class="switch"><input type="checkbox" data-in="snd" ${S.settings.sound ? 'checked' : ''} aria-label="効果音"><span></span></label></div>
        <div class="kv"><span>チュートリアルをもう一度見る</span><button class="btn sm" data-act="tut">見る</button></div>
        <div class="kv"><span style="color:var(--ng)">すべてのデータを削除</span><button class="btn sm danger" data-act="reset">削除</button></div>
      </section>
      <section class="card" style="text-align:center"><img src="img/icon-192.png" alt="Study Go のアイコン" width="72" height="72" style="width:72px;border-radius:18px"><div style="font-weight:800;margin-top:6px">Study Go</div><div class="sub">バージョン ${VERSION}・問題数 ${SG.UNITS.reduce((a, u) => a + u.n, 0).toLocaleString()}問</div></section>`;
    return {
      html: layout({ title: '設定', back: true, right: '', body }), docTitle: '設定',
      h: {
        theme(b) { S.settings.theme = b.dataset.v; save(); render(); },
        snd(el) { S.settings.sound = el.checked; save(); if (el.checked) beep('ok'); },
        tut() { tut = { step: 0, p: Object.assign({}, S.profile) }; S.tutorialDone = false; save(); render(); },
        prof() { profileForm(); },
        exp() {
          const data = JSON.stringify(S);
          const fname = `studygo-backup-${today()}.json`;
          modal({ title: 'バックアップ', body: `<p class="sub" style="margin-top:0">「ファイルに保存」でバックアップファイルを保存できるよ。うまくいかないときは、下の文字をすべてコピーしてメモなどに保存してね。</p><textarea class="input" readonly>${esc(data)}</textarea>`, buttons: [
            { label: 'ファイルに保存', cls: 'primary', act: () => { try { const url = URL.createObjectURL(new Blob([data], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); toast('ファイルを保存したよ'); } catch (e) { toast('この環境ではファイル保存ができないみたい…コピーしてね'); } return true; } },
            { label: 'コピー', act: (bg) => { const t = bg.querySelector('textarea'); t.select(); let ok = false; try { if (navigator.clipboard) { navigator.clipboard.writeText(data); ok = true; } else ok = document.execCommand('copy'); } catch (e) { ok = false; } toast(ok ? 'コピーしたよ' : '手動でコピーしてね'); return true; } },
            { label: 'とじる' }], focus: false });
        },
        imp() {
          const restore = (txt, bg) => { try { const o = JSON.parse(txt); if (!validState(o)) throw new Error('bad'); S = fill(o, DEF()); save(); toast('復元したよ'); tut = null; hist = []; cur = { name: S.tutorialDone && S.profile ? 'home' : 'tutorial', p: {} }; render(); return false; } catch (e) { bg.querySelector('.err').textContent = 'データが正しくないみたい…'; return true; } };
          modal({ title: '復元', body: `<p class="sub" style="margin-top:0">バックアップファイルを選ぶか、バックアップした文字をはりつけてね。いまのデータは上書きされるよ。</p><label class="btn sm block" style="margin-bottom:8px">ファイルを選ぶ<input type="file" accept=".json,application/json,text/plain" hidden></label><textarea class="input" placeholder="{&quot;v&quot;:1, ...}"></textarea><p class="err" style="color:var(--ng);font-weight:700;margin:6px 0 0" role="alert"></p>`, buttons: [{ label: '復元する', cls: 'primary', act: (bg) => restore(bg.querySelector('textarea').value, bg) }, { label: 'やめる' }],
            focus: false,
            onOpen(bg) { const f = bg.querySelector('input[type=file]'); f.addEventListener('change', () => { const file = f.files && f.files[0]; if (!file) return; const rd = new FileReader(); rd.onload = () => { bg.querySelector('textarea').value = String(rd.result || ''); }; rd.readAsText(file); }); } });
        },
        reset() {
          modal({ title: '本当に削除する？', body: fuwa('勉強の記録もタイマーもスケジュールも、ぜんぶ消えちゃうよ…', 'cry', 'sm'), buttons: [{ label: 'やめる', cls: 'primary' }, { label: '削除する', cls: 'danger', act: () => { SG.store.clear(); S = DEF(); save(); tut = null; quiz = null; hist = []; cur = { name: 'tutorial', p: {} }; render(); } }] });
        }
      }
    };
  }
  function profileForm() {
    const p = Object.assign({}, S.profile);
    const opt = (k, list) => `<div class="opts c2">${list.map(([v, l]) => `<button type="button" class="opt ${String(p[k]) === String(v) ? 'on' : ''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
    modal({
      title: 'プロフィール',
      body: `<label class="field"><span>ニックネーム（本名は入れないでね）</span><input class="input" name="nm" maxlength="12" value="${esc(p.name)}"></label>
        <div class="field"><span>学年</span>${opt('grade', [[1, '1年生'], [2, '2年生'], [3, '3年生']])}</div>
        <div class="field"><span>性別</span>${opt('gender', GENDERS)}</div>
        <div class="field"><span>塾・家庭教師</span>${opt('juku', JUKU)}</div>
        <p class="err" style="color:var(--ng);font-weight:700;margin:0" role="alert"></p>`,
      buttons: [{ label: '保存', cls: 'primary', act: (bg) => { const nm = bg.querySelector('[name="nm"]').value.trim(); if (!nm) { bg.querySelector('.err').textContent = 'ニックネームを入れてね'; return true; } p.name = nm; const gradeChanged = p.grade !== S.profile.grade; S.profile = p; if (gradeChanged) S.ui.grade = p.grade; save(); toast('保存したよ'); render(); } }, { label: 'やめる' }],
      focus: false,
      onOpen(bg) { bg.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; p[k] = k === 'grade' ? +b.dataset.v : b.dataset.v; bg.querySelectorAll(`.opt[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b)); })); }
    });
  }

  // ================= boot =================
  const SCREENS = { tutorial, home, study, understand, quiz: quizScreen, result, weak, weakUnit, timer, schedule, settings };
  if (S.profile && !S.ui.grade) S.ui.grade = S.profile.grade;
  render();
  if (T.a && T.a.auto && !document.hidden) onShow();
  if (SG.store.status.restored === 'backup') { save(); toast('セーブデータをバックアップから復元したよ'); }
  // 端末の予備（IndexedDB）に、より新しいデータがあれば使う（localStorage が消されたとき用）
  SG.store.loadIdb().then(o => { if (o) adopt(o, 'idb'); }).catch(() => {});
  SG.store.persist();
  cloudInit();
  window.addEventListener('load', () => { setTimeout(cloudInit, 0); });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window.self) {
    window.addEventListener('load', () => { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* ignore */ } });
  }
  SG.app = { go, state: () => S, T };
})(SG);
