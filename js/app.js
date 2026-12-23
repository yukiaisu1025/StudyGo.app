/* Study Go — application (router, screens, timer, charts) */
(function (SG) {
  'use strict';
  const esc = SG.esc, fmt = SG.fmt, R = SG.rnd;
  const app = document.getElementById('app');
  const VERSION = '1.5.0';
  // Android アプリ（Capacitor）の中で動いているとき。アプリ専用の機能は nat() で呼ぶ
  const NATIVE = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform() && typeof window.Capacitor.nativePromise === 'function');
  const nat = (plugin, method, opt) => window.Capacitor.nativePromise(plugin, method, opt || {});
  // パソコンのアプリ（Windows・Mac・Linux。windows/ と desktop/ の Electron）の中で動いているとき
  const DESK = / Electron\//.test(navigator.userAgent), LINAPP = DESK && /Linux/.test(navigator.userAgent), MACAPP = DESK && /Mac OS X/.test(navigator.userAgent);
  // インターネットにつながっているか（アプリでは端末の知らせ、ブラウザでは navigator.onLine）
  let netOn = navigator.onLine !== false, netNat = false;
  function online() { return netOn; }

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
    check: sv('<path d="M20 6 9 17l-5-5"/>'),
    lock: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    copy: sv('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
    medal: sv('<circle cx="12" cy="15" r="6"/><path d="m8 3 2.5 6M16 3l-2.5 6"/><path d="M12 12.5v5"/>'),
    spark: sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'),
    gift: sv('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13"/><path d="M12 8c-2-4-6-4-6-1.5S9 8 12 8zM12 8c2-4 6-4 6-1.5S15 8 12 8z"/>'),
    exam: sv('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="m8.5 15 2.5 2.5 4.5-5"/>'),
    bat: sv('<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M9.5 10v4M13 10v4"/>'),
    mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>'),
    vol: sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    alert: sv('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
    moon: sv('<path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.6 6.6 0 0 0 9.7 9.7z"/>'),
    heart: sv('<path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.7 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.4 0 5.5 3.4 4.3 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/>'),
    share: sv('<path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="m16 7-4-4-4 4M12 3v12"/>'),
    down: sv('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
    bell: sv('<path d="M18 8.5a6 6 0 0 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
    mute: sv('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>'),
    wifiOff: sv('<path d="m3 3 18 18"/><path d="M8.6 16.4a5 5 0 0 1 6.8 0"/><path d="M5 12.6a10 10 0 0 1 4.6-2.4M14.8 10.3A10 10 0 0 1 19 12.6"/><path d="M1.8 8.8a15 15 0 0 1 4.1-2.5M10.6 4.6A15 15 0 0 1 22.2 8.8"/><path d="M12 20h.01"/>')
  };

  // ================= state =================
  const DEF = () => ({
    v: 1, profile: null, tutorialDone: false,
    settings: { theme: 'blue', sound: true },
    ui: { sub: 'ma', grade: null, weakSub: 'all' },
    study: { wrong: {}, seen: {}, sessions: [], tagStats: {} },
    timer: { log: {}, active: null, target: 60, loc: 'home', sessions: [], night: false, cp: false, mode: 'sw', cdMin: 25 },
    couple: { intro: false, p: null },
    schedule: { slots: [] },
    lv: { exp: 0, days: 0, last: '', plays: {}, adv: {} },
    prof: { icon: 'f:normal', img: '', ring: 'none', deco: 'none', phrase: 'よろしくね！', emb: [], cover: 'none', cvImg: '' },
    exam: { cur: null, res: [], goal: null, introDone: false, schools: [null, null, null], go: {}, custom: [] },
    story: { y: 0, seen: [], voice: false }, miku: { d: '', r: null },
    sleep: SG.sleep.def(), valley: SG.valley.def()
  });
  function fill(t, d) { Object.keys(d).forEach(k => { if (t[k] === undefined || t[k] === null && d[k] !== null) t[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && typeof t[k] === 'object') fill(t[k], d[k]); }); return t; }
  let S = DEF();

  // ================= accounts（この端末のアカウント） =================
  // 一覧は studygo.accounts（＋IndexedDB・クラウド）に保存。パスワードはソルトつきハッシュだけを保存する
  const regFix = o => {
    o = o && typeof o === 'object' ? o : {};
    if (!Array.isArray(o.list)) o.list = []; if (!Array.isArray(o.del)) o.del = [];
    o.list = o.list.filter(a => a && typeof a.id === 'string' && typeof a.name === 'string' && a.h && a.salt);
    return o;
  };
  let ACC = regFix(SG.store.regLoad());
  let me = null;
  const accById = id => ACC.list.find(a => a.id === id) || null;
  // ゲスト：パスワードなしで使えるアカウント（記録はこの端末に保存。あとからアカウントに引きつげる）
  const GUEST = { id: 'guest', name: 'ゲスト', guest: true };
  const accFind = id => (id === GUEST.id ? GUEST : accById(id));
  const isGuest = () => !!(me && me.guest);
  const newId = () => Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36);
  function regSave() { SG.store.regSave(ACC); cloudRegQueue(); }
  // ほかの保存先の一覧と合わせる（変わったら true）
  function regMerge(o) {
    o = regFix(o); let ch = false;
    const del = new Set(ACC.del.concat(o.del));
    if (del.size !== ACC.del.length) { ACC.del = [...del]; ch = true; }
    o.list.forEach(a => {
      if (del.has(a.id)) return;
      const b = accById(a.id);
      if (!b) { ACC.list.push(a); ch = true; } else if ((a.u || 0) > (b.u || 0)) { Object.assign(b, a); ch = true; }
    });
    const n = ACC.list.length; ACC.list = ACC.list.filter(a => !del.has(a.id)); if (ACC.list.length !== n) ch = true;
    if (o.mig && !ACC.mig) { ACC.mig = true; ch = true; }
    return ch;
  }
  const SES = 'studygo.session';
  const sesGet = () => { try { return sessionStorage.getItem(SES); } catch (e) { return null; } };
  const sesSet = id => { try { if (id) sessionStorage.setItem(SES, id); else sessionStorage.removeItem(SES); } catch (e) { /* ignore */ } };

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
  const cloud = { st: 'off', db: null, base: '', reg: null, regTimer: null, legacy: null, doc: null, busy: false, dirty: false, again: false, last: 0, lastStr: null, timer: null };
  function save() {
    if (!me) return;
    let ok = SG.store.save(S);
    if (!ok && /quota/i.test(SG.store.status.err || '')) { compact(S); ok = SG.store.save(S); if (!ok) { compact(S, true); SG.store.save(S); } }
    cloudQueue();
  }
  function flushAll() { if (!me) return; save(); SG.store.flush(); if (cloud.doc && cloud.dirty) cloudQueue(true); }
  // より新しいセーブデータが見つかったら取りこむ
  function adopt(o, src) {
    if (!me || !validState(o)) return false;
    const newer = (o._saved || 0) > (S._saved || 0);
    if (!newer && !(!S.profile && o.profile)) return false;
    const localActive = S.timer && S.timer.active; const localExam = S.exam && S.exam.cur;
    S = fill(o, DEF()); migrateLv();
    if (!S.timer.active && localActive) S.timer.active = localActive;
    S.exam.cur = localExam || null; // テスト中のデータはこの端末のものを使う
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
    if (!cloud.doc || !me) return;
    if (cloud.busy) { cloud.again = true; return; }
    if (!cloud.dirty) return;
    let s = JSON.stringify(S);
    if (bytes(s) > 230000) { s = JSON.stringify(compact(JSON.parse(s), true)); }
    if (bytes(s) > 230000) { const o = JSON.parse(s); if (o.prof) o.prof.cvImg = ''; s = JSON.stringify(o); } // それでも大きいときは、カバーの画像をクラウドに送らない
    if (s === cloud.lastStr) { cloud.dirty = false; return; }
    cloud.busy = true; cloud.dirty = false; cloud.st = 'saving'; updateSaveDom();
    const doc = cloud.doc;
    try {
      await doc.set({ data: s, t: S._saved || Date.now(), v: 1 });
      if (doc !== cloud.doc) { cloud.busy = false; return; }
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
      cloud.db = db; cloud.base = 'data/users/' + uid + '/';
      // アカウント一覧（ほかの端末で作ったアカウントもここから読める）
      cloud.reg = db.doc(cloud.base + 'accounts');
      const rs = await withTimeout(cloud.reg.get(), 10000);
      if (rs && rs.exists) {
        let o = null; try { o = JSON.parse((rs.data() || {}).data); } catch (e) { o = null; }
        if (o && regMerge(o)) { SG.store.regSave(ACC); if (!me && ['title', 'login', 'signup'].includes(cur.name)) render(); }
      }
      // アカウント機能より前のクラウドのセーブデータ（引きつぎ用）
      if (!ACC.mig) {
        const ls = await withTimeout(db.doc(cloud.base + 'save').get(), 10000);
        if (ls && ls.exists) { let o = null; try { o = JSON.parse((ls.data() || {}).data); } catch (e) { o = null; } if (validState(o)) cloud.legacy = o; }
      }
      cloud.st = 'ok';
      cloudRegQueue();
      if (me) { await maybeMigrate(); cloudOpen(); }
    } catch (e) {
      const c = errCode(e);
      cloud.st = /revoked|not_granted|capability_disabled/.test(c) ? 'denied' : 'error';
    }
    updateSaveDom();
  }
  // ログイン中のアカウントのクラウド保存先を開く
  async function cloudOpen() {
    if (!cloud.db || !me || cloud.st === 'denied') return;
    const id = me.id;
    const doc = cloud.db.doc(cloud.base + 'save-' + id);
    cloud.doc = doc; cloud.lastStr = null; cloud.last = 0; cloud.dirty = false;
    try {
      const snap = await withTimeout(doc.get(), 10000);
      if (!me || me.id !== id || cloud.doc !== doc) return;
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
  function cloudRegQueue() {
    if (!cloud.reg || cloud.st === 'denied') return;
    clearTimeout(cloud.regTimer);
    cloud.regTimer = setTimeout(() => {
      const o = Object.assign({}, ACC); delete o.keep;
      cloud.reg.set({ data: JSON.stringify(o), t: Date.now(), v: 1 }).catch(() => {});
    }, 1500);
  }
  // アカウント機能より前のデータを、最初に入ったまだ空のアカウントに引きつぐ
  async function maybeMigrate() {
    if (ACC.mig || !me) return;
    const id = me.id;
    let idbO = null; try { idbO = await SG.store.legacyIdb(); } catch (e) { idbO = null; }
    if (!me || me.id !== id) return;
    const cands = [SG.store.legacy(), idbO, cloud.legacy].filter(validState).sort((a, b) => (b._saved || 0) - (a._saved || 0));
    if (!cands.length) return;
    const fresh = !S.profile && !S.study.sessions.length && !Object.keys(S.timer.log).length;
    if (!fresh) return;
    S = fill(JSON.parse(JSON.stringify(cands[0])), DEF());
    if (S.profile && !S.ui.grade) S.ui.grade = S.profile.grade;
    save(); SG.store.flush();
    ACC.mig = true; regSave(); SG.store.dropLegacy(); cloud.legacy = null;
    toast('これまでのセーブデータを、このアカウントに引きついだよ');
    if (cur.name === 'tutorial' && S.tutorialDone && S.profile) { tut = null; hist = []; cur = { name: 'home', p: {} }; }
    if (cur.name !== 'quiz') render();
  }
  // ログイン／ログアウト
  function enterAccount(acc, keep) {
    if (me) leaveAccount();
    me = acc; SG.store.use(acc.id);
    S = fill(SG.store.load() || {}, DEF());
    if (S.profile && !S.ui.grade) S.ui.grade = S.profile.grade;
    migrateLv();
    // 入試テストのとちゅうでアプリが閉じられていたら、そこで終了（失格）にする
    if (S.exam.cur) exRecord('left');
    acc.last = Date.now();
    if (keep) ACC.keep = acc.id; else if (ACC.keep === acc.id) ACC.keep = null;
    regSave(); sesSet(acc.id);
    quiz = null; tut = null; hist = [];
    recoverTimer();
    if (SG.store.status.restored === 'backup') { save(); toast('セーブデータをバックアップから復元したよ'); }
    const id = acc.id;
    SG.store.loadIdb().then(o => { if (o && me && me.id === id) adopt(o, 'idb'); }).catch(() => {});
    maybeMigrate().then(() => { if (me && me.id === id) cloudOpen(); });
  }
  function leaveAccount() {
    if (!me) return;
    ncHide(); SG.sleep.close(true);
    if (T.a && T.a.running) T.pause(false);
    save(); SG.store.flush();
    // クラウドへの未保存分は、いまのデータのまま送る
    if (cloud.doc && cloud.st !== 'denied') { const s = JSON.stringify(S); if (s !== cloud.lastStr) cloud.doc.set({ data: s, t: S._saved || Date.now(), v: 1 }).catch(() => {}); }
    clearTimeout(cloud.timer); cloud.doc = null; cloud.lastStr = null; cloud.dirty = false; cloud.busy = false; cloud.last = 0;
    me = null; S = DEF(); quiz = null; tut = null; hist = [];
    sesSet(null);
  }
  function logout() {
    if (me && ACC.keep === me.id) ACC.keep = null;
    leaveAccount(); regSave();
    auth = authInit(); cur = { name: 'title', p: {} }; render(); window.scrollTo(0, 0);
  }
  // ゲストではじめる（はじめてのときだけ、説明と利用規約の確認を出す）
  function guestStart() {
    const enter = () => { auth = authInit(); enterAccount(GUEST, true); beep('done'); toast('ゲストではじめたよ'); goIn(); };
    if (ACC.gOk) { enter(); return; }
    let closeM = null;
    closeM = modal({
      title: 'ゲストで使う',
      body: `${fuwa('アカウントを作らなくても、すぐに使えるよ…', 'smile', 'sm')}
        <ul class="g-list"><li>パスワードはいりません</li><li>記録は、この端末（ブラウザ）に保存されます</li><li>この端末を使う人なら、だれでも開けます</li><li>あとから「設定」で、アカウントを作って記録を引きつげます</li></ul>
        <p class="sub g-terms">はじめると、<button type="button" class="linkish" data-g="terms">利用規約</button>に同意したことになります。</p>`,
      buttons: [{ label: '同意してはじめる', cls: 'primary', act: () => { ACC.gOk = true; enter(); } }, { label: 'やめる' }],
      onOpen(bg) { const t = bg.querySelector('[data-g="terms"]'); if (t) t.addEventListener('click', () => { if (closeM) closeM(); go('terms'); }); }
    });
  }
  // ゲストの記録を、新しく作ったアカウントに引きつぐ（ゲストの記録は消して、次のゲストは最初から）
  function guestToAccount(acc, keep) {
    if (!isGuest()) return;
    if (T.a && T.a.running) T.pause(false);
    const data = JSON.parse(JSON.stringify(S));
    const gd = cloud.doc;
    clearTimeout(cloud.timer); cloud.doc = null; cloud.lastStr = null; cloud.dirty = false; cloud.busy = false; cloud.last = 0;
    me = null; S = DEF(); quiz = null; tut = null; hist = []; sesSet(null);
    SG.store.removeAccount(GUEST.id);
    if (gd && typeof gd.delete === 'function') gd.delete().catch(() => {});
    if (ACC.keep === GUEST.id) ACC.keep = null;
    enterAccount(acc, keep); SG.sleep.move(GUEST.id, acc.id);
    S = fill(data, DEF()); S.exam.cur = null; migrateLv();
    save(); SG.store.flush();
  }
  // タイトル画面などから勉強画面へ
  function goIn() {
    hist = []; cur = { name: S.tutorialDone && S.profile ? 'home' : 'tutorial', p: {} }; render(); window.scrollTo(0, 0);
    const nr = S.exam.res.slice().reverse().find(r => r.nb);
    const ga = Object.values(S.exam.go || {}).find(x => x && x.nb && goById(x.mid));
    if (ga) {
      delete ga.nb; save();
      const lr = ga.subs[ga.subs.length - 1]; const lex = lr && examById(lr.id);
      modal({ title: 'Go模試の教科が終わりました', body: fuwa(`前回はGo模試のとちゅうでアプリが閉じられたから、${lex ? subName(lex.sub) : 'その教科'}はそこで終わりになったよ…。${ga.fin ? '結果は「入試」タブで見られるよ…' : '続きは「入試」タブから受けられるよ…'}`, 'sad', 'sm'), buttons: [{ label: ga.fin ? '結果を見る' : '続きへ', act: () => { go(ga.fin ? 'goResult' : 'goNext', { mid: ga.mid }); } }, { label: 'OK', cls: 'primary', act: () => { checkLogin(); } }], dismiss: false });
      return;
    }
    if (nr) { const rid = nr.rid; S.exam.res.forEach(r => { delete r.nb; }); save(); modal({ title: '入試テストは終了しました', body: fuwa('前回はテストのとちゅうでアプリが閉じられたから、そこで試験は終わり（失格）になったよ…。結果は「入試」タブで見られるよ…', 'sad', 'sm'), buttons: [{ label: '結果を見る', act: () => { go('examResult', { rid }); } }, { label: 'OK', cls: 'primary', act: () => { checkLogin(); } }], dismiss: false }); return; }
    checkLogin();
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

  // ================= 経験値・レベル・ごほうび =================
  const LV_MAX = 99;
  const needOf = L => 100 + 50 * (L - 1); // Lv.L → L+1 に必要な経験値
  function lvInfo(exp) { let L = 1, rest = Math.max(0, exp || 0); while (L < LV_MAX && rest >= needOf(L)) { rest -= needOf(L); L++; } return { L, cur: rest, need: L >= LV_MAX ? 0 : needOf(L), max: L >= LV_MAX }; }
  const myLv = () => lvInfo(S.lv.exp).L;
  const RANK_XP = { S: 100, A: 75, B: 50, C: 25, D: 15, E: 15 };
  const loginXp = d => (d <= 15 ? 10 : d <= 99 ? 50 : 60);
  const ADV_OK = ['S', 'A', 'B'];
  // ふわりんのアイコン（f:顔）・勉強しているふわりん（s:種類）・自分の画像（c）
  const ICON_FACES = [['normal', 1], ['smile', 1], ['grin', 1], ['wink', 1], ['shy', 2], ['love', 2], ['sparkle', 4], ['surprise', 4], ['sleepy', 6], ['question', 6], ['smug', 9], ['fight', 9], ['angry', 12], ['panic', 12], ['sad', 15], ['cry', 15]];
  const STUDY = {
    glasses: { name: 'メガネで勉強', lv: 1, face: 'normal' },
    pencil: { name: 'えんぴつを持って', lv: 2, face: 'fight' },
    book: { name: '読書中', lv: 6, face: 'smile' },
    hachi: { name: '必勝はちまき', lv: 8, face: 'fight' },
    phones: { name: 'リスニング中', lv: 11, face: 'wink' },
    night: { name: '夜まで勉強', lv: 14, face: 'sleepy' },
    cap: { name: '合格の帽子', lv: 18, face: 'sparkle' },
    crown: { name: '勉強の王さま', lv: 30, face: 'smug' },
    ribbon: { name: 'リボン', lv: 3, face: 'smile' },
    scarf: { name: 'マフラー', lv: 5, face: 'shy' },
    lab: { name: '実験中', lv: 9, face: 'surprise' },
    calc: { name: '計算中', lv: 12, face: 'question' },
    beret: { name: '美術の時間', lv: 16, face: 'smug' },
    sakura: { name: '桜のかみかざり', lv: 22, face: 'love' },
    wizard: { name: '魔法使い', lv: 26, face: 'sparkle' },
    angel: { name: '天使', lv: 40, face: 'smile' },
    astro: { name: '宇宙飛行士', lv: 50, face: 'surprise' }
  };
  const RINGS = {
    none: { name: 'なし', lv: 1 }, blue: { name: '青', lv: 3, c: '#3d8bff' }, green: { name: '緑', lv: 7, c: '#22c07e' }, pink: { name: 'ピンク', lv: 10, c: '#ff6fae' },
    orange: { name: 'オレンジ', lv: 13, c: '#ff9a3d' }, purple: { name: 'むらさき', lv: 16, c: '#9b6bff' }, gold: { name: 'ゴールド', lv: 20, g: 'conic-gradient(#ffd75e,#e8a317,#fff0a8,#d99a10,#ffd75e)' },
    rainbow: { name: 'にじ色', lv: 30, g: 'conic-gradient(#ff5a6e,#ffb23d,#ffe14d,#22c07e,#3d8bff,#9b6bff,#ff5a6e)' }, star: { name: 'スター', lv: 50, g: 'conic-gradient(#fff6c8,#ffd75e,#fff,#ffcf3d,#fff6c8,#ffd75e,#fff,#ffcf3d,#fff6c8)' },
    red: { name: '赤', lv: 5, c: '#ff5a6e' }, sky: { name: '水色', lv: 9, c: '#3dbbff' },
    silver: { name: 'シルバー', lv: 12, g: 'conic-gradient(#f4f7fb,#aab4c4,#ffffff,#8f9aab,#f4f7fb)' },
    sakura: { name: 'さくら', lv: 23, g: 'conic-gradient(#ffd1e1,#ff8fb8,#fff0f5,#ff6fa0,#ffd1e1)' },
    ocean: { name: 'オーシャン', lv: 27, g: 'conic-gradient(#3dd6ff,#1e6fd8,#7fe7ff,#2a5bd0,#3dd6ff)' },
    fire: { name: 'ほのお', lv: 33, g: 'conic-gradient(#ff3d3d,#ff9a3d,#ffe14d,#ff7a2d,#ff3d3d)' },
    galaxy: { name: 'ギャラクシー', lv: 45, g: 'conic-gradient(#2a1a6b,#9b6bff,#ff6fae,#3d3dd8,#1a0d3d,#2a1a6b)' },
    diamond: { name: 'ダイヤ', lv: 70, g: 'conic-gradient(#e9fbff,#8fe0ff,#ffffff,#b9c8ff,#e9fbff,#7fd8ff,#ffffff,#e9fbff)' }
  };
  // 表示はレベルの順にする
  const RING_IDS = Object.keys(RINGS).sort((a, b) => RINGS[a].lv - RINGS[b].lv);
  const DECOS = { none: { name: 'なし', lv: 1 }, pen: { name: 'シャーペン', lv: 5 }, eraser: { name: '消しゴム', lv: 8 }, ruler: { name: '定規', lv: 11 }, flask: { name: 'フラスコ', lv: 15 }, globe: { name: '地球儀', lv: 19 }, star: { name: 'スター', lv: 22 }, sakura: { name: '合格さくら', lv: 25 }, crown: { name: '王冠', lv: 35 }, trophy: { name: 'トロフィー', lv: 40 },
    book: { name: '本', lv: 3 }, abc: { name: 'ABC', lv: 6 }, pi: { name: 'π', lv: 10 }, clover: { name: '四つ葉', lv: 13 }, heart: { name: 'ハート', lv: 17 }, note: { name: '音符', lv: 21 }, moon: { name: '月', lv: 28 }, rocket: { name: 'ロケット', lv: 32 }, medal: { name: '金メダル', lv: 45 }, gem: { name: '宝石', lv: 60 } };
  const DECO_IDS = Object.keys(DECOS).sort((a, b) => DECOS[a].lv - DECOS[b].lv);
  // プロフィールのカバー（上の背景）。c = 自分の画像
  const COVERS = {
    none: { name: 'テーマの色', lv: 1 }, sky: { name: '青空', lv: 1 }, note: { name: 'ノート', lv: 1 }, sunset: { name: '夕やけ', lv: 4 },
    chalk: { name: '黒板', lv: 7 }, ocean: { name: '海', lv: 10 }, forest: { name: '森', lv: 13 }, sakura: { name: '桜', lv: 17 },
    night: { name: '星空', lv: 21 }, aurora: { name: 'オーロラ', lv: 28 }, galaxy: { name: '宇宙', lv: 36 }, gold: { name: 'ゴールド', lv: 45 }, rainbow: { name: 'にじ', lv: 60 }
  };
  const PHRASES = [['よろしくね！', 1], ['コツコツ勉強中', 1], ['今日もがんばる！', 1], ['数学が得意！', 4], ['英語が好き！', 4], ['理科マスターめざす', 4], ['社会はまかせて', 4], ['国語で勝負！', 4], ['毎日10分から', 6], ['苦手を克服中！', 6], ['テスト前は本気モード', 9], ['朝勉派です', 9], ['夜勉派です', 9], ['ふわりんと勉強中', 12], ['応用問題に挑戦中', 12], ['目指せ志望校合格！', 15], ['努力は裏切らない', 20], ['勉強の達人', 30]];
  // ごほうび一覧（レベルが上がると使えるもの）
  const REWARDS = [];
  ICON_FACES.forEach(([f, lv]) => { if (lv > 1) REWARDS.push({ lv, k: 'icon', id: 'f:' + f, name: 'ふわりんアイコン' }); });
  Object.entries(STUDY).forEach(([id, s]) => { if (s.lv > 1) REWARDS.push({ lv: s.lv, k: 'icon', id: 's:' + id, name: `勉強ふわりん（${s.name}）` }); });
  Object.entries(RINGS).forEach(([id, r]) => { if (r.lv > 1) REWARDS.push({ lv: r.lv, k: 'ring', id, name: `アイコンリング（${r.name}）` }); });
  Object.entries(DECOS).forEach(([id, d]) => { if (d.lv > 1) REWARDS.push({ lv: d.lv, k: 'deco', id, name: `アイコンデコ（${d.name}）` }); });
  Object.entries(COVERS).forEach(([id, c]) => { if (c.lv > 1) REWARDS.push({ lv: c.lv, k: 'cover', id, name: `プロフィールのカバー（${c.name}）` }); });
  const phLv = {}; PHRASES.forEach(([p, lv]) => { if (lv > 1) (phLv[lv] = phLv[lv] || []).push(p); });
  Object.entries(phLv).forEach(([lv, ps]) => REWARDS.push({ lv: +lv, k: 'phrase', id: ps[0], name: `ひとこと（「${ps[0]}」など${ps.length}種類）` }));
  REWARDS.sort((a, b) => a.lv - b.lv || a.k.localeCompare(b.k));
  const rewardsAt = (a, b) => REWARDS.filter(r => r.lv > a && r.lv <= b);
  const nextReward = L => REWARDS.find(r => r.lv > L) || null;
  const iconLv = id => { const [k, v] = String(id).split(':'); if (k === 'f') { const f = ICON_FACES.find(x => x[0] === v); return f ? f[1] : 99; } if (k === 's') return STUDY[v] ? STUDY[v].lv : 99; return 1; };

  // 勉強ふわりんの小物（100×100 の座標・顔の画像の上に重ねる）
  const ACCS = {
    glasses: '<g fill="none" stroke="#1d2a44" stroke-width="2.4"><circle cx="33.5" cy="61" r="8.2" fill="rgba(200,230,255,.28)"/><circle cx="50.2" cy="62" r="8.2" fill="rgba(200,230,255,.28)"/><path d="M41.7 61.3q0.8-1.6 0.3 0M25.4 59l-6-2.2M58.3 60.4l6-2.6"/></g>',
    pencil: '<g transform="rotate(-35 76 74)"><rect x="70" y="52" width="10" height="34" rx="2" fill="#ffc83d" stroke="#a8740c" stroke-width="1.4"/><rect x="70" y="52" width="10" height="6" fill="#ff8fa3" stroke="#a8740c" stroke-width="1.4"/><path d="M70 86h10l-5 10z" fill="#f5d3a0" stroke="#a8740c" stroke-width="1.4"/><path d="M73.4 92.8h3.2L75 96z" fill="#333"/></g>',
    book: '<g><path d="M18 74q16-6 32 2v20q-16-8-32-2z" fill="#3d8bff" stroke="#1e4fa8" stroke-width="1.5"/><path d="M82 74q-16-6-32 2v20q16-8 32-2z" fill="#4b98ff" stroke="#1e4fa8" stroke-width="1.5"/><path d="M22 77q12-4 24 1M22 82q12-4 24 1M54 78q12-5 24-1M54 83q12-5 24-1" stroke="#fff" stroke-width="1.3" fill="none" opacity=".8"/></g>',
    hachi: '<g><path d="M14 44q36-14 72 0l-2 9q-34-12-68 0z" fill="#fff" stroke="#c9324a" stroke-width="1.6"/><circle cx="45" cy="44.5" r="5.5" fill="#e23a55"/><path d="M84 46l9-6M84 50l10 3" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M84 46l9-6M84 50l10 3" stroke="#c9324a" stroke-width="1.4" fill="none"/><text x="30" y="50.5" font-size="7" font-weight="900" fill="#c9324a" text-anchor="middle">必</text><text x="60" y="50.5" font-size="7" font-weight="900" fill="#c9324a" text-anchor="middle">勝</text></g>',
    phones: '<g><path d="M17 62q0-40 34-40t34 40" fill="none" stroke="#3a3f55" stroke-width="5" stroke-linecap="round"/><rect x="9" y="54" width="13" height="20" rx="6" fill="#ff6fae" stroke="#3a3f55" stroke-width="2"/><rect x="80" y="54" width="13" height="20" rx="6" fill="#ff6fae" stroke="#3a3f55" stroke-width="2"/><path d="M90 30q5 3 2 9M95 26q8 6 3 15" stroke="#9b6bff" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
    night: '<g><path d="M30 30q12-24 34-8l8 4q-22-2-30 8z" fill="#3d5bd8" stroke="#22307a" stroke-width="1.5"/><circle cx="73" cy="27" r="4" fill="#fff" stroke="#22307a" stroke-width="1.2"/><path d="M83 12a8 8 0 1 0 7 11a6.5 6.5 0 1 1-7-11z" fill="#ffd75e"/><path d="M14 22l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.5z" fill="#ffe680"/></g>',
    cap: '<g><path d="M18 30l32-12 32 12-32 12z" fill="#1d2a44" stroke="#0c1222" stroke-width="1.2"/><path d="M32 35v9q18 8 36 0v-9l-18 7z" fill="#26365a"/><path d="M80 31v15" stroke="#ffd75e" stroke-width="1.8"/><circle cx="80" cy="47.5" r="2.6" fill="#ffd75e"/></g>',
    crown: '<g><path d="M28 34l4-18 10 10 8-14 8 14 10-10 4 18z" fill="#ffd75e" stroke="#b9860a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="50" cy="26" r="2.6" fill="#ff5a6e"/><circle cx="38" cy="29" r="2" fill="#3d8bff"/><circle cx="62" cy="29" r="2" fill="#22c07e"/></g>',
    ribbon: '<g transform="translate(26 33) rotate(-18)"><path d="M0 0L-13-9v18z" fill="#ff6fae" stroke="#c43c7a" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 0l13-9v18z" fill="#ff6fae" stroke="#c43c7a" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9-3l5 2M9-3l-5 2" stroke="#fff" stroke-width="1.2" opacity=".7"/><circle r="4" fill="#ff8fc0" stroke="#c43c7a" stroke-width="1.5"/></g>',
    scarf: '<g><path d="M20 69q30 11 60 0l2 9q-32 12-64 0z" fill="#e23a55" stroke="#9e1f35" stroke-width="1.5" stroke-linejoin="round"/><path d="M59 76l2 11 9-1.6-2-11z" fill="#e23a55" stroke="#9e1f35" stroke-width="1.5" stroke-linejoin="round"/><path d="M22 73q29 10 58 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".6"/></g>',
    lab: '<g><path d="M14 38q36-12 72 0" stroke="#3a3f55" stroke-width="3" fill="none"/><rect x="25" y="30" width="21" height="13" rx="6" fill="rgba(120,220,255,.6)" stroke="#3a3f55" stroke-width="2.2"/><rect x="51" y="30" width="21" height="13" rx="6" fill="rgba(120,220,255,.6)" stroke="#3a3f55" stroke-width="2.2"/><path d="M46 36h5" stroke="#3a3f55" stroke-width="2.2"/><path d="M29 33h4M55 33h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g><g transform="translate(58 56) scale(.8)"><circle cx="12" cy="-5" r="2.2" fill="#bdf2d8"/><circle cx="16" cy="-10" r="1.5" fill="#bdf2d8"/><path d="M7 0h10M9 0v9L2 22a3 3 0 0 0 3 4h14a3 3 0 0 0 3-4L15 9V0" fill="#e8f6ff" stroke="#3a6ea8" stroke-width="2" stroke-linejoin="round"/><path d="M4.4 17.5h15.2l2 4.2a1.5 1.5 0 0 1-1.4 2.2H3.8a1.5 1.5 0 0 1-1.4-2.2z" fill="#22c07e"/></g>',
    calc: '<g transform="translate(57 51) rotate(12) scale(.82)"><rect width="23" height="31" rx="3.5" fill="#4a5470" stroke="#262c3d" stroke-width="1.6"/><rect x="3" y="3" width="17" height="7.5" rx="1.2" fill="#c4ecc8"/><text x="18" y="9.2" font-size="6" font-weight="900" text-anchor="end" fill="#1d4a24" font-family="Arial,sans-serif">3.14</text>' + [0, 1, 2].map(r => [0, 1, 2].map(c => `<circle cx="${5.5 + c * 6}" cy="${15.5 + r * 5.6}" r="2" fill="${c === 2 ? '#ff9a3d' : '#e9eef6'}"/>`).join('')).join('') + '</g>',
    beret: '<g><path d="M21 34q1-21 31-21t29 17q-3 6-15 6H30q-10 0-9-2z" fill="#d93a4a" stroke="#8e1e2a" stroke-width="1.6" stroke-linejoin="round"/><path d="M51 13.5V8" stroke="#8e1e2a" stroke-width="2.6" stroke-linecap="round"/><path d="M28 30q20-6 46-3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".35"/></g><g transform="translate(79 47) rotate(14)"><path d="M-2.6 8.5q-.4-6 2.6-8.5 3 2.5 2.6 8.5z" fill="#3d8bff" stroke="#1e4fa8" stroke-width=".8"/><rect x="-3" y="8.5" width="6" height="4" fill="#cfd8e6" stroke="#8a93a6" stroke-width=".6"/><rect x="-2.4" y="12.5" width="4.8" height="17" rx="2" fill="#c98b4a" stroke="#7a4f22" stroke-width="1"/></g>',
    sakura: [[29, 34, 1], [41, 26, .75], [22, 44, .6]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#ffb3cf" stroke="#e2709a" stroke-width="1">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5.6" rx="3.6" ry="5.2" transform="rotate(${a})"/>`).join('')}<circle r="2.4" fill="#ffe07a" stroke="#d9a520"/></g>`).join(''),
    wizard: '<g><path d="M33 41L52 5q5 5 2 10l12 25q-17-5-33 1z" fill="#6b4ad8" stroke="#2e1d70" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 42q28-10 56 0l-4 5q-24-8-48 0z" fill="#5b3dbf" stroke="#2e1d70" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 21l1.5 3 3.2.4-2.3 2.2.6 3.2-3-1.6-3 1.6.6-3.2-2.3-2.2 3.2-.4z" fill="#ffd75e"/><circle cx="58" cy="33" r="1.7" fill="#ffd75e"/><circle cx="42" cy="33" r="1.2" fill="#ffd75e"/></g><g><path d="M64 84l12-17" stroke="#3a2a1a" stroke-width="3.2" stroke-linecap="round"/><path d="M78 56l1.9 3.8 4.2.6-3 3 .7 4.1-3.8-2-3.8 2 .7-4.1-3-3 4.2-.6z" fill="#ffe14d" stroke="#c99a12" stroke-width=".9"/></g>',
    angel: '<g fill="#eef5ff" stroke="#8fa6c8" stroke-width="1.5" stroke-linejoin="round"><path d="M22 62q-11-6-8-20 6 4 11 3-6 5-3 17z"/><path d="M78 62q11-6 8-20-6 4-11 3 6 5 3 17z"/><path d="M17 50q4 1 7 0M83 50q-4 1-7 0" fill="none"/></g><g><ellipse cx="49" cy="19" rx="16" ry="5" fill="none" stroke="#e8a317" stroke-width="4"/><ellipse cx="49" cy="19" rx="16" ry="5" fill="none" stroke="#ffe680" stroke-width="2"/></g>',
    astro: '<g><circle cx="50" cy="50" r="36" fill="rgba(170,220,255,.16)" stroke="#eef3fa" stroke-width="4.5"/><circle cx="50" cy="50" r="36" fill="none" stroke="#7d8ca8" stroke-width="1.2"/><path d="M27 32q8-11 21-14" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/><path d="M71 22l5-7" stroke="#7d8ca8" stroke-width="1.8"/><circle cx="77" cy="14" r="3" fill="#ff5a6e" stroke="#9e1f35" stroke-width="1"/></g>'
  };
  // アイコンデコ（右下の丸いバッジ・24×24）
  const DECO_SVG = {
    pen: '<g transform="rotate(40 12 12)"><rect x="9.5" y="2" width="5" height="15" rx="1" fill="#3d8bff"/><rect x="9.5" y="2" width="5" height="3" fill="#cfd8e6"/><rect x="11.2" y="0.6" width="1.6" height="2" fill="#cfd8e6"/><path d="M9.5 17h5l-2.5 4z" fill="#e9eef6"/><path d="M11.4 19.8h1.2L12 21.2z" fill="#333"/><rect x="10.6" y="7" width="2.8" height="1.4" fill="#fff" opacity=".7"/></g>',
    eraser: '<g transform="rotate(-25 12 12)"><rect x="4" y="8" width="16" height="9" rx="1.5" fill="#fff" stroke="#8a93a6" stroke-width="1"/><rect x="11" y="8" width="9" height="9" fill="#3d8bff"/><rect x="13" y="10.5" width="5" height="4" fill="#fff" opacity=".85"/></g>',
    ruler: '<g transform="rotate(-35 12 12)"><rect x="2" y="9" width="20" height="7" rx="1" fill="#ffd75e" stroke="#b9860a" stroke-width=".8"/><path d="M5 9v3M8 9v2M11 9v3M14 9v2M17 9v3M20 9v2" stroke="#7a5a08" stroke-width=".9"/></g>',
    flask: '<g><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" fill="#e8f6ff" stroke="#3a6ea8" stroke-width="1.3"/><path d="M7 16h10l1.4 2.6a1 1 0 0 1-1 1.4H6.6a1 1 0 0 1-1-1.4z" fill="#22c07e"/><circle cx="11" cy="13" r="1" fill="#22c07e"/></g>',
    globe: '<g><circle cx="12" cy="11" r="7.5" fill="#3d8bff" stroke="#1e4fa8" stroke-width="1"/><path d="M8 7q3 1 2 4t3 3M14 5q2 2 1 4M10 16q2-2 5-1" stroke="#22c07e" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M12 18.5v3M8 22h8" stroke="#8a6b3d" stroke-width="1.6"/></g>',
    star: '<path d="M12 2.5l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 16.9l-5.6 3 1.1-6.3L2.9 9.2l6.3-.9z" fill="#ffd75e" stroke="#c99a12" stroke-width="1"/>',
    sakura: '<g fill="#ffb3cf" stroke="#e2709a" stroke-width=".8">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="12" cy="6.4" rx="3.3" ry="4.6" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="2.2" fill="#ffe07a" stroke="#d9a520"/></g>',
    crown: '<path d="M3.5 17.5l1.5-10 4.5 4.5L12 5l2.5 7 4.5-4.5 1.5 10z" fill="#ffd75e" stroke="#b9860a" stroke-width="1.1" stroke-linejoin="round"/><rect x="3.5" y="17.5" width="17" height="2.6" rx=".8" fill="#e8a317"/>',
    trophy: '<g><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffd75e" stroke="#b9860a" stroke-width="1"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4" stroke="#b9860a" stroke-width="1.2" fill="none"/><path d="M12 13v4M8.5 21h7l-1-4h-5z" fill="#e8a317" stroke="#b9860a" stroke-width="1"/></g>',
    book: '<g><path d="M2.5 6q4.7-2.2 9.5 0v13.5q-4.8-2.2-9.5 0z" fill="#ff8f3d" stroke="#b85a12" stroke-width="1" stroke-linejoin="round"/><path d="M21.5 6q-4.7-2.2-9.5 0v13.5q4.8-2.2 9.5 0z" fill="#ffa95e" stroke="#b85a12" stroke-width="1" stroke-linejoin="round"/><path d="M4.5 9.5q3-1.2 5.5 0M4.5 12.5q3-1.2 5.5 0M14 9.5q2.5-1.2 5.5 0M14 12.5q2.5-1.2 5.5 0" stroke="#fff" stroke-width=".9" fill="none"/></g>',
    abc: '<g><rect x="2" y="5" width="20" height="14" rx="3.5" fill="#3d8bff" stroke="#1e4fa8" stroke-width=".8"/><text x="12" y="15.4" text-anchor="middle" font-size="8.4" font-weight="900" fill="#fff" font-family="Arial,sans-serif">ABC</text></g>',
    pi: '<g><circle cx="12" cy="12" r="9.5" fill="#9b6bff" stroke="#5b33b8" stroke-width=".8"/><text x="12" y="16.6" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fff" font-family="Georgia,serif">π</text></g>',
    clover: '<path d="M12 12q2.5 5 7 9" stroke="#138a55" stroke-width="1.7" fill="none" stroke-linecap="round"/><g fill="#22c07e" stroke="#138a55" stroke-width=".8"><circle cx="8.8" cy="8.8" r="3.9"/><circle cx="15.2" cy="8.8" r="3.9"/><circle cx="8.8" cy="15.2" r="3.9"/><circle cx="15.2" cy="15.2" r="3.9"/></g><circle cx="12" cy="12" r="1.3" fill="#9ff0c8"/>',
    heart: '<path d="M12 20.5l-1.3-1.2C5.8 15 3 12.4 3 9.1 3 6.5 5 4.5 7.6 4.5c1.5 0 3 .7 4.4 2 1.4-1.3 2.9-2 4.4-2C19 4.5 21 6.5 21 9.1c0 3.3-2.8 5.9-7.7 10.2z" fill="#ff5a8a" stroke="#c9325f" stroke-width="1"/><path d="M6.8 8.2q1-1.6 2.6-1.4" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".85"/>',
    note: '<g stroke="#2b6fd8" stroke-width="1.9" fill="none"><path d="M8.6 17.2V5.6l11-2.6v12"/><path d="M8.6 8.6l11-2.6"/></g><g fill="#2b6fd8"><ellipse cx="6" cy="17.6" rx="3.1" ry="2.3" transform="rotate(-20 6 17.6)"/><ellipse cx="17" cy="15.2" rx="3.1" ry="2.3" transform="rotate(-20 17 15.2)"/></g>',
    moon: '<path d="M14.5 3a9 9 0 1 0 6.5 14.2A7.4 7.4 0 1 1 14.5 3z" fill="#ffd75e" stroke="#c99a12" stroke-width="1"/><circle cx="8.6" cy="12.5" r="1.1" fill="#e8b830"/><circle cx="11.2" cy="17" r="1.5" fill="#e8b830"/><path d="M18.5 4.5l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z" fill="#ffe680"/>',
    rocket: '<g transform="rotate(40 12 12)"><path d="M10 15.5h4l-2 6z" fill="#ffb23d"/><path d="M12 1.8c3 2.6 4 6 4 10v4H8v-4c0-4 1-7.4 4-10z" fill="#e9eef6" stroke="#6b7a96" stroke-width="1"/><circle cx="12" cy="8.8" r="2" fill="#3d8bff" stroke="#6b7a96" stroke-width=".8"/><path d="M8 12.5l-3 4.2h3zM16 12.5l3 4.2h-3z" fill="#ff5a6e"/></g>',
    medal: '<g><path d="M6.5 1.5h4.2l2.3 6.3H8.8zM17.5 1.5h-4.2L11 7.8h4.2z" fill="#3d8bff"/><path d="M10.7 1.5h2.6l1 6.3h-4.6z" fill="#ff5a6e"/><circle cx="12" cy="14.6" r="6.6" fill="#ffd75e" stroke="#b9860a" stroke-width="1.1"/><circle cx="12" cy="14.6" r="4.6" fill="none" stroke="#e8a317" stroke-width=".8"/><text x="12" y="17.5" text-anchor="middle" font-size="7.6" font-weight="900" fill="#9a6a06" font-family="Arial,sans-serif">1</text></g>',
    gem: '<g><path d="M6 4h12l4 5-10 12L2 9z" fill="#8fe6ff" stroke="#2a8db8" stroke-width="1" stroke-linejoin="round"/><path d="M2 9h20M7 9l5 12 5-12M7 9l2-5M17 9l-2-5M9 4l3 5 3-5" stroke="#2a8db8" stroke-width=".75" fill="none" stroke-linejoin="round"/><path d="M5 8.4l2-3" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/></g>'
  };
  // カバーの絵（400×150・はみ出したぶんは切る）
  const cvRnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cvStars = (n, seed, h, big) => { const r = cvRnd(seed); let o = ''; for (let k = 0; k < n; k++) { const x = (r() * 400).toFixed(1), y = (r() * h).toFixed(1), z = (r() * (big || 1.4) + 0.5).toFixed(2); o += `<circle cx="${x}" cy="${y}" r="${z}" fill="#fff" opacity="${(0.45 + r() * 0.55).toFixed(2)}"/>`; } return o; };
  const cvSpark = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-8Q1-1 8 0Q1 1 0 8Q-1 1-8 0Q-1-1 0-8z" fill="${c || '#fff'}"/>`;
  const cvCloud = (x, y, k, o) => `<g fill="#fff" opacity="${o || 0.92}" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="4" rx="26" ry="13"/><ellipse cx="22" cy="-6" rx="20" ry="16"/><ellipse cx="44" cy="4" rx="22" ry="12"/><rect x="-4" y="4" width="50" height="12" rx="6"/></g>`;
  const cvTree = (x, b, h, c) => `<g fill="${c}"><path d="M${x} ${b - h}l${h * 0.32} ${h * 0.5}h-${h * 0.64}z"/><path d="M${x} ${b - h * 0.72}l${h * 0.4} ${h * 0.6}h-${h * 0.8}z"/><rect x="${x - h * 0.05}" y="${b - h * 0.14}" width="${h * 0.1}" height="${h * 0.14}" fill="#6b4a2a"/></g>`;
  const cvFlower = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#ffc2d8" stroke="#e98bb0" stroke-width="1">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#ffe07a" stroke="#d9a520"/></g>`;
  const COVER_ART = {
    sky: { bg: 'linear-gradient(180deg,#3f9cff 0%,#8fcbff 65%,#d6edff 100%)', svg: '<circle cx="368" cy="18" r="46" fill="#fff7c2" opacity=".55"/><circle cx="368" cy="18" r="22" fill="#fff6b0"/>' + cvCloud(30, 40, 1) + cvCloud(235, 28, 0.8) + cvCloud(300, 100, 1.15) + cvCloud(110, 112, 0.7, 0.8) },
    note: { bg: '#fbfaf3', svg: Array.from({ length: 8 }, (_, k) => `<path d="M0 ${22 + k * 18}h400" stroke="#a9c8f0" stroke-width="1"/>`).join('') + '<path d="M46 0v150" stroke="#f19aa6" stroke-width="1.6"/><text x="300" y="70" font-size="24" font-weight="900" font-style="italic" fill="#5b84d6" opacity=".85" text-anchor="middle" transform="rotate(-6 300 70)" font-family="Arial,sans-serif">Study Go!</text>' + cvSpark(372, 40, 1.1, '#ffc83d') + cvSpark(230, 112, 0.8, '#ff8fb8') + '<path d="M90 118q20-14 40 0t40 0" stroke="#22c07e" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>' },
    sunset: { bg: 'linear-gradient(180deg,#ff6f5a 0%,#ffa15e 50%,#ffd79a 100%)', svg: '<circle cx="285" cy="112" r="40" fill="#fff1c4" opacity=".95"/><path d="M0 118Q80 94 160 116T320 110T400 112V150H0z" fill="#8a3a55" opacity=".85"/><path d="M0 134Q100 116 200 132T400 128V150H0z" fill="#55213f"/><path d="M70 40q5-5 10 0q5-5 10 0M110 56q4-4 8 0q4-4 8 0M150 34q4-4 8 0q4-4 8 0" stroke="#6b2a42" stroke-width="2" fill="none" stroke-linecap="round"/>' },
    chalk: { bg: 'linear-gradient(180deg,#1f4d3c,#173c2f)', svg: '<g fill="#fff" opacity=".8" font-family="Comic Sans MS,Segoe Print,cursive,sans-serif" font-weight="700"><text x="44" y="42" font-size="20">y = ax²</text><text x="186" y="34" font-size="18">a² + b² = c²</text><text x="48" y="96" font-size="16">2H₂ + O₂ → 2H₂O</text><text x="232" y="84" font-size="18">I can do it!</text><text x="290" y="126" font-size="16">S = πr²</text><text x="140" y="128" font-size="14">x = 3</text></g><path d="M20 60q40-6 80 0M180 48q60 4 130-2" stroke="#fff" stroke-width="1.4" opacity=".25" fill="none"/><rect x="0" y="142" width="400" height="8" fill="#8a5a2e"/><rect x="62" y="137" width="16" height="5" rx="2" fill="#fff"/><rect x="88" y="137.5" width="12" height="4.5" rx="2" fill="#ffd75e"/>' },
    ocean: { bg: 'linear-gradient(180deg,#9be6ff 0%,#3bb4f0 45%,#1d6fd0 100%)', svg: '<circle cx="80" cy="30" r="20" fill="#fff6c8" opacity=".9"/><path d="M300 64l14-32v32z" fill="#fff"/><path d="M316 64l12-24v24z" fill="#ffd75e"/><path d="M292 66h44l-6 8h-32z" fill="#ff5a6e"/><path d="M0 76Q25 66 50 76T100 76T150 76T200 76T250 76T300 76T350 76T400 76V150H0z" fill="#fff" opacity=".22"/><path d="M0 100Q25 90 50 100T100 100T150 100T200 100T250 100T300 100T350 100T400 100V150H0z" fill="#fff" opacity=".2"/><path d="M0 124Q25 114 50 124T100 124T150 124T200 124T250 124T300 124T350 124T400 124V150H0z" fill="#fff" opacity=".18"/>' },
    forest: { bg: 'linear-gradient(180deg,#d4f5da 0%,#9fe0ad 55%,#5cba76 100%)', svg: '<circle cx="330" cy="34" r="22" fill="#fff8c8"/>' + [[30, 150, 90, '#3f9a5d'], [80, 150, 120, '#2f8a4e'], [140, 150, 80, '#4aa86a'], [200, 150, 110, '#2a7d47'], [255, 150, 86, '#3f9a5d'], [310, 150, 124, '#23703f'], [370, 150, 96, '#2f8a4e']].map(t => cvTree(...t)).join('') + '<path d="M0 138Q100 128 200 138T400 136V150H0z" fill="#3b8a50"/>' },
    sakura: { bg: 'linear-gradient(180deg,#fff2f7 0%,#ffd0e1 100%)', svg: '<path d="M-6 18Q60 30 110 20T210 34" stroke="#7a4a3a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 26q14 14 10 34M150 24q8-12 26-14" stroke="#7a4a3a" stroke-width="3" fill="none" stroke-linecap="round"/>' + [[30, 20, 1.2], [76, 34, 1], [70, 60, 1.1], [120, 18, 1.3], [178, 12, 1], [196, 34, 1.15], [100, 36, 0.8]].map(f => cvFlower(...f)).join('') + (() => { const r = cvRnd(7); let o = ''; for (let k = 0; k < 26; k++) { const x = (130 + r() * 270).toFixed(1), y = (r() * 150).toFixed(1); o += `<ellipse cx="${x}" cy="${y}" rx="${(3.5 + r() * 3).toFixed(1)}" ry="${(2.2 + r() * 1.5).toFixed(1)}" transform="rotate(${Math.round(r() * 180)} ${x} ${y})" fill="#ff9dbf" opacity="${(0.55 + r() * 0.4).toFixed(2)}"/>`; } return o; })() },
    night: { bg: 'linear-gradient(180deg,#0a0f33 0%,#1d2a6b 72%,#3a3f8f 100%)', svg: cvStars(60, 11, 150) + '<path d="M332 18a22 22 0 1 0 22 32a17 17 0 1 1-22-32z" fill="#ffe680"/>' + cvSpark(80, 34, 0.9) + cvSpark(250, 60, 0.6) + cvSpark(170, 24, 0.5) + '<path d="M210 30l-60 26" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M0 136l30-10 20 6 30-14 26 10 40-8 30 12 40-6 34 8 40-10 30 6 40-8 40 10V150H0z" fill="#0b1030"/>' },
    aurora: { bg: 'linear-gradient(180deg,#04122a 0%,#0b2a4a 70%,#123b5c 100%)', svg: '<defs><linearGradient id="sg-au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ef0b0" stop-opacity="0"/><stop offset=".55" stop-color="#3ef0b0" stop-opacity=".8"/><stop offset="1" stop-color="#3ef0b0" stop-opacity="0"/></linearGradient><linearGradient id="sg-au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b06bff" stop-opacity="0"/><stop offset=".5" stop-color="#b06bff" stop-opacity=".7"/><stop offset="1" stop-color="#b06bff" stop-opacity="0"/></linearGradient></defs>' + cvStars(40, 23, 110) + '<path d="M-10 60Q60 10 130 52T270 40T410 30L410 100Q330 112 270 94T130 104T-10 112z" fill="url(#sg-au1)"/><path d="M-10 40Q80 0 170 36T410 20L410 70Q300 86 200 66T-10 80z" fill="url(#sg-au2)" opacity=".8"/><path d="M0 150V118l40-26 30 18 40-30 44 34 30-16 46 28 40-34 50 30 36-20 44 26V150z" fill="#06142a"/>' },
    galaxy: { bg: 'radial-gradient(ellipse at 28% 50%,#8a4be0 0%,#3a1a7a 32%,#120a33 68%,#05030f 100%)', svg: cvStars(80, 5, 150, 1.6) + '<circle cx="318" cy="70" r="26" fill="#ffb86b"/><path d="M296 62q22-6 44 16" stroke="#e8893a" stroke-width="3" fill="none" opacity=".6"/><ellipse cx="318" cy="70" rx="46" ry="11" fill="none" stroke="#ffe3b3" stroke-width="3" transform="rotate(-14 318 70)"/><circle cx="66" cy="112" r="9" fill="#6bd0ff"/><circle cx="150" cy="30" r="5" fill="#ff8fb8"/>' + cvSpark(210, 110, 0.9) + cvSpark(40, 36, 0.7) },
    gold: { bg: 'linear-gradient(135deg,#fff2b8 0%,#ffd75e 28%,#e8a317 52%,#fff0a8 74%,#d99a10 100%)', svg: '<path d="M60 0h40L20 150h-40zM170 0h18L108 150H90zM300 0h50L270 150h-50z" fill="#fff" opacity=".22"/>' + cvSpark(80, 40, 1.4) + cvSpark(340, 30, 1) + cvSpark(250, 110, 1.2) + cvSpark(150, 120, 0.7) },
    rainbow: { bg: 'linear-gradient(180deg,#9fd8ff 0%,#e6f6ff 100%)', svg: ['#ff5a6e', '#ff9a3d', '#ffe14d', '#22c07e', '#3dbbff', '#3d6bff', '#9b6bff'].map((c, k) => `<circle cx="200" cy="200" r="${170 - k * 12}" fill="none" stroke="${c}" stroke-width="12.5" opacity=".85"/>`).join('') + cvCloud(10, 120, 1.2) + cvCloud(320, 118, 1.2) }
  };
  // カバー（el: 要素のクラス）。o: {cover, cvImg}
  function coverHtml(o, cls) {
    o = o || S.prof; const id = o.cover || 'none';
    if (id === 'c' && o.cvImg) return `<div class="cover ${cls || ''}"><img src="${esc(o.cvImg)}" alt="" class="cover-img"></div>`;
    const a = COVER_ART[id];
    if (!a) return `<div class="cover theme ${cls || ''}"></div>`;
    return `<div class="cover ${cls || ''}" style="background:${a.bg}"><svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a.svg}</svg></div>`;
  }
  const hasCover = o => { o = o || S.prof; return (o.cover === 'c' && !!o.cvImg) || !!COVER_ART[o.cover]; };
  const iconFace = id => { const [k, v] = String(id || 'f:normal').split(':'); if (k === 's' && STUDY[v]) return STUDY[v].face; if (k === 'f') return v; return 'normal'; };
  // アイコン（リング・デコつき）。o: {size, ring, deco, icon, img}
  function avatarHtml(o) {
    o = Object.assign({}, S.prof, o || {});
    const size = o.size || 40; const id = o.icon || 'f:normal'; const k = id.split(':')[0];
    const rg = RINGS[o.ring] || RINGS.none; const ringBg = rg.g || rg.c || '';
    const inner = k === 'c' && o.img ? `<img src="${esc(o.img)}" alt="" class="av-img">` : `<img src="${faceSrc(iconFace(id))}" alt="" class="av-face">${k === 's' && ACCS[id.slice(2)] ? `<svg class="av-acc" viewBox="0 0 100 100" aria-hidden="true">${ACCS[id.slice(2)]}</svg>` : ''}`;
    const deco = o.deco && DECO_SVG[o.deco] && o.noDeco !== true ? `<span class="av-deco"><svg viewBox="0 0 24 24" aria-hidden="true">${DECO_SVG[o.deco]}</svg></span>` : '';
    return `<span class="av${ringBg ? ' has-ring' : ''}${o.cls ? ' ' + o.cls : ''}" style="--s:${size}px${ringBg ? `;--ring:${ringBg}` : ''}" role="img" aria-label="${esc(o.label || 'アイコン')}"><span class="av-in">${inner}</span>${deco}</span>`;
  }
  // エンブレム（実績）
  const totalStudyMs = () => sum(Object.values(S.timer.log || {}).map(l => (l && +l.total) || 0));
  const EMBLEMS = [
    { id: 'first', name: 'はじめの一歩', d: 'スタディーズを1回プレイ', c: '#3d8bff', g: '1', ok: () => S.study.sessions.length >= 1 },
    { id: 'login7', name: '7日ログイン', d: 'ログイン日数が7日', c: '#22c07e', g: '7', ok: () => S.lv.days >= 7 },
    { id: 'login30', name: '30日ログイン', d: 'ログイン日数が30日', c: '#22a0c0', g: '30', ok: () => S.lv.days >= 30 },
    { id: 'login100', name: '100日ログイン', d: 'ログイン日数が100日', c: '#e8a317', g: '100', ok: () => S.lv.days >= 100 },
    { id: 'rankS', name: 'はじめてのS', d: 'Sランクをとる', c: '#ff5a6e', g: 'S', ok: () => S.study.sessions.some(s => s.rank === 'S') },
    { id: 's10', name: 'Sランク10回', d: 'Sランクを10回とる', c: '#d9457f', g: 'S10', ok: () => S.study.sessions.filter(s => s.rank === 'S').length >= 10 },
    { id: 'adv', name: '応用モード解放', d: 'どれかの単元の応用モードを解放', c: '#9b6bff', g: '応', ok: () => Object.keys(S.lv.adv).length >= 1 },
    { id: 'advS', name: '応用マスター', d: '応用モードでSランクをとる', c: '#6b3dd8', g: '極', ok: () => S.study.sessions.some(s => s.adv && s.rank === 'S') },
    { id: 'all5', name: '5教科コンプ', d: '5教科すべてでスタディーズをプレイ', c: '#ff9a3d', g: '5', ok: () => new Set(S.study.sessions.map(s => s.s)).size >= 5 },
    { id: 'q100', name: '正解100問', d: '合計100問正解する', c: '#2bb39a', g: '100', ok: () => sum(S.study.sessions.map(s => s.c || 0)) >= 100 },
    { id: 'q1000', name: '正解1000問', d: '合計1000問正解する', c: '#178a74', g: '千', ok: () => sum(S.study.sessions.map(s => s.c || 0)) >= 1000 },
    { id: 'time10', name: '10時間勉強', d: 'タイマーの合計が10時間', c: '#5a7dff', g: '10h', ok: () => totalStudyMs() >= 36e6 },
    { id: 'lv10', name: 'レベル10', d: 'Lv.10になる', c: '#3dbbff', g: 'Lv10', ok: () => myLv() >= 10 },
    { id: 'lv20', name: 'レベル20', d: 'Lv.20になる', c: '#e8a317', g: 'Lv20', ok: () => myLv() >= 20 }
  ];
  const EMB = {}; EMBLEMS.forEach(e => { EMB[e.id] = e; });
  const embSvg = (e, on) => `<svg viewBox="0 0 48 48" class="emb${on ? '' : ' off'}" aria-hidden="true"><path d="M24 3l17 8v13c0 10-7.5 17.5-17 21C14.5 41.5 7 34 7 24V11z" fill="${on ? e.c : '#8a93a6'}" opacity="${on ? 1 : 0.35}"/><path d="M24 7l13.5 6.4V24c0 8-5.8 14-13.5 17-7.7-3-13.5-9-13.5-17V13.4z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/><text x="24" y="${e.g.length > 2 ? 29 : 30.5}" text-anchor="middle" font-size="${e.g.length > 3 ? 9.5 : e.g.length > 2 ? 11 : 15}" font-weight="900" fill="#fff">${esc(e.g)}</text></svg>`;
  // プレイヤーID（アカウントから決まる10けた）
  const playerId = () => { const h = SG.hashStr((me && me.id) || 'guest'); const h2 = SG.hashStr('sg' + ((me && me.id) || 'guest')); const s = String(h % 100000).padStart(5, '0') + String(h2 % 100000).padStart(5, '0'); return s.replace(/(\d{4})(\d{4})(\d{2})/, '$1 $2 $3'); };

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

  // ================= motion（iPhone のアプリのような、やわらかい動き） =================
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); // 「視差効果を減らす」設定のときは動かさない
  const EASE = 'cubic-bezier(.32, .72, 0, 1)'; // 画面の切りかえ・シート（iOS とおなじ曲線）
  const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)'; // すっと出て、ゆっくり止まる
  const SPRING = 'cubic-bezier(.34, 1.4, .64, 1)'; // 少しだけはずむ
  function anim(el, kf, dur, ease, opt) {
    if (RM || !el || typeof el.animate !== 'function') return null;
    try { return el.animate(kf, Object.assign({ duration: dur, easing: ease || EASE, fill: 'backwards' }, opt || {})); } catch (e) { return null; }
  }
  const MO_DUR = { push: 480, pop: 480, tab: 560, fade: 600, q: 520 };
  let navHint = null; // go()／back() からのヒント：'push' | 'pop' | 'tab' | 'fade'
  let mo = null; // いま動いている画面の切りかえ
  let lastScr = null, lastQi = null, lastQd = false;
  const mainEl = () => app.querySelector(':scope > main');
  // 前の画面のコピー（押し出される・上に乗って消えていく画面）
  function moGhost(kind) {
    const m = mainEl(); if (!m || RM) return null;
    const ar = app.getBoundingClientRect(), mr = m.getBoundingClientRect();
    const wrap = document.createElement('div'); wrap.className = 'mo-ghost ' + kind; wrap.setAttribute('aria-hidden', 'true');
    wrap.style.left = ar.left + 'px'; wrap.style.width = ar.width + 'px';
    const g = m.cloneNode(true);
    g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    g.querySelectorAll('.xfoot, .xkb').forEach(e => e.remove());
    g.style.top = mr.top + 'px'; g.style.minHeight = Math.max(0, window.innerHeight - mr.top) + 'px';
    wrap.appendChild(g);
    if (kind === 'push') { const d = document.createElement('i'); d.className = 'mo-dim'; wrap.appendChild(d); }
    return wrap;
  }
  function moEnd() {
    if (!mo) return;
    clearTimeout(mo.timer);
    [mo.ghost, mo.bar].forEach(e => { if (e) e.remove(); });
    const m = mainEl(); if (m) { m.classList.remove('mo-top'); m.querySelectorAll(':scope > .mo-dim').forEach(e => e.remove()); }
    const nav = app.querySelector('.nav'); if (nav) nav.classList.remove('mo-ind');
    mo = null;
  }
  // いまの画面に動きをつける（とちゅうで画面が書きかわったら、つづきの時間から動かす）
  function moApply(t) {
    const k = mo.kind, D = MO_DUR[k];
    const m = mainEl(), h1 = app.querySelector('.topbar h1');
    const run = (el, kf, dur, ease, opt) => { const a = anim(el, kf, dur, ease, opt); if (a && t) a.currentTime = t; return a; };
    if (mo.bar) { const nav = app.querySelector('.nav'); if (nav) nav.classList.add('mo-ind'); }
    if (k === 'push' || k === 'pop') {
      if (!m) return;
      m.classList.add('mo-top');
      if (k === 'push') {
        run(m, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], D, EASE);
        if (mo.ghost && !t) { run(mo.ghost.firstChild, [{ transform: 'translateX(0)' }, { transform: 'translateX(-30%)' }], D, EASE, { fill: 'forwards' }); run(mo.ghost.lastChild, [{ opacity: 0 }, { opacity: 1 }], D, EASE, { fill: 'forwards' }); }
      } else {
        run(m, [{ transform: 'translateX(-30%)' }, { transform: 'translateX(0)' }], D, EASE);
        const dim = document.createElement('i'); dim.className = 'mo-dim'; m.appendChild(dim);
        run(dim, [{ opacity: 1 }, { opacity: 0 }], D, EASE, { fill: 'forwards' });
        if (mo.ghost && !t) run(mo.ghost.firstChild, [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], D, EASE, { fill: 'forwards' });
      }
      run(h1, [{ opacity: 0, transform: `translateX(${k === 'push' ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }], D * 0.9, EASE);
    } else if (k === 'q') {
      let el = m && m.querySelector('.qcard'), i = 0;
      while (el && i < 6) { run(el, [{ opacity: 0, transform: 'translateX(32px)' }, { opacity: 1, transform: 'none' }], 460, EASE, { delay: i * 35 }); el = el.nextElementSibling; i++; }
    } else {
      if (!m) { run(app.firstElementChild, [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], 420, EASE_OUT); return; }
      [...m.children].forEach((c, i) => {
        const fixed = c.matches('.xfoot, .xkb') || c.querySelector('.xfoot, .xkb');
        if (i < 8 && !fixed) run(c, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 480, EASE_OUT, { delay: i * 30 });
        else run(c, [{ opacity: 0 }, { opacity: 1 }], 320, EASE_OUT);
      });
      run(h1, [{ opacity: 0 }, { opacity: 1 }], 300, EASE_OUT);
    }
  }
  function moStart(kind, ghost, navOld) {
    moEnd();
    if (RM) { if (ghost) ghost.remove(); return; }
    // 入れかわる画面に main がない・下に固定のボタンがある画面は、すべらせずにふわっと出す
    if (kind === 'push' || kind === 'pop') { const m = mainEl(); if (!m || m.classList.contains('xmain') || m.querySelector('.xfoot, .xkb')) { if (ghost) ghost.remove(); ghost = null; kind = 'fade'; } }
    mo = { kind, t0: performance.now(), ghost, bar: null };
    if (ghost) document.body.appendChild(ghost);
    // 下のタブの青い線を、前のタブから新しいタブへすべらせる
    const nb = app.querySelector('.nav button.on');
    if (navOld && nb) {
      const r = nb.getBoundingClientRect();
      if (Math.abs(r.left - navOld.left) > 2) {
        const bar = document.createElement('i'); bar.className = 'mo-navbar';
        bar.style.left = (navOld.left + navOld.width / 2 - 14) + 'px'; bar.style.top = r.top + 'px';
        document.body.appendChild(bar); mo.bar = bar;
        anim(bar, [{ transform: 'translateX(0)' }, { transform: `translateX(${r.left + r.width / 2 - navOld.left - navOld.width / 2}px)` }], 460, SPRING, { fill: 'forwards' });
        anim(nb.querySelector('svg'), [{ transform: 'scale(.82)' }, { transform: 'scale(1.1)', offset: 0.55 }, { transform: 'none' }], 460, EASE_OUT);
      }
    }
    moApply(0);
    mo.timer = setTimeout(moEnd, MO_DUR[kind] + (kind === 'tab' || kind === 'fade' ? 260 : 40));
  }
  // 同じ画面の中で、えらんだもの（教科・学年など）の背景をすべらせる
  function flipCapture() {
    return [...app.querySelectorAll('.seg, .chips')].map(c => { const on = c.querySelector(':scope > .on'); return { cls: c.className, idx: on ? [...c.children].indexOf(on) : -1, r: on ? on.getBoundingClientRect() : null }; });
  }
  function flipPlay(prev) {
    if (RM || !prev) return;
    const now = [...app.querySelectorAll('.seg, .chips')];
    if (now.length !== prev.length) return;
    now.forEach((c, i) => {
      const p = prev[i]; if (!p.r || p.cls !== c.className) return;
      const on = c.querySelector(':scope > .on'); if (!on) return;
      const idx = [...c.children].indexOf(on); if (idx === p.idx) return;
      const r = on.getBoundingClientRect(), cr = c.getBoundingClientRect(), cs = getComputedStyle(on);
      const off = [...c.children].find(x => x !== on && x.tagName === on.tagName);
      const offColor = off ? getComputedStyle(off).color : cs.color;
      const pill = document.createElement('i'); pill.className = 'mo-pill';
      pill.style.cssText = `left:${r.left - cr.left + c.scrollLeft - c.clientLeft}px;top:${r.top - cr.top + c.scrollTop - c.clientTop}px;width:${r.width}px;height:${r.height}px;background:${cs.backgroundColor};border-radius:${cs.borderRadius};box-shadow:${cs.boxShadow};border:${cs.borderTopWidth} solid ${cs.borderTopColor}`;
      c.appendChild(pill); on.classList.add('mo-hold');
      const a = anim(pill, [{ transform: `translate(${p.r.left - r.left}px, ${p.r.top - r.top}px)`, width: p.r.width + 'px' }, { transform: 'none', width: r.width + 'px' }], 460, EASE, { fill: 'forwards' });
      anim(on, [{ color: offColor }, { color: cs.color }], 300, EASE_OUT);
      const was = c.children[p.idx]; if (was && was !== on && was !== pill) anim(was, [{ color: cs.color }, { color: getComputedStyle(was).color }], 300, EASE_OUT);
      const fin = () => { pill.remove(); on.classList.remove('mo-hold'); };
      if (a) a.onfinish = fin; else fin();
      // えらびなおした下の中身は、ふわっと入れかえる
      const m = mainEl(); let top = c; while (top && top.parentElement !== m) top = top.parentElement;
      if (top) { let el = top.nextElementSibling, j = 0; while (el && j < 6) { if (!el.querySelector('.xfoot, .xkb')) anim(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 420, EASE_OUT, { delay: j * 30 }); el = el.nextElementSibling; j++; } }
    });
  }

  // ================= speaking（スピーキングテスト：音声の再生とマイク） =================
  // ブラウザでは Web Speech API、Android アプリでは StudyGo プラグイン（端末の読み上げ・音声認識）を使う
  const SPK = (() => {
    const syn = window.speechSynthesis;
    // パソコンのアプリの中のブラウザには音声認識のサーバーがないので、マイクは使わない（キーボードで答える）
    const SRc = DESK ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
    // Android のブラウザは、続けて聞く設定だと同じ言葉が何度も入るので、1回ずつ聞く（面接）
    const DROID = /Android/i.test(navigator.userAgent);
    let voices = [], voicesJa = [], anyV = false, tok = 0;
    const loadV = () => { try { const all = syn.getVoices() || []; anyV = all.length > 0; voices = all.filter(v => /^en[-_]/i.test(v.lang)); voicesJa = all.filter(v => /^ja/i.test(v.lang) && !/espeak/i.test(v.name)); } catch (e) { voices = []; voicesJa = []; } };
    if (syn) { loadV(); try { syn.addEventListener('voiceschanged', loadV); } catch (e) { /* 古いブラウザ */ } }
    const FEM = /female|samantha|zira|susan|karen|moira|tessa|victoria|allison|ava|serena|fiona|aria|jenny|libby|sonia|michelle/i;
    const MAL = /\bmale\b|daniel|alex|fred|david|mark|guy|ryan|george|aaron|arthur|thomas|eric/i;
    function voiceFor(who) {
      const us = voices.filter(v => /en[-_]US/i.test(v.lang)); const pool = us.length ? us : voices;
      if (!pool.length) return null;
      if (who === 'm') return pool.find(v => MAL.test(v.name)) || pool[0];
      if (who === 'f') return pool.find(v => FEM.test(v.name)) || pool[0];
      return pool[0];
    }
    // 日本語：声の一覧があるのに日本語の声がないとき（Windows 7 など）は、読み上げを使わない。eSpeak の日本語は漢字が読めないので使わない
    // Linux アプリ：声が1つも入っていないパソコンでは、音が出ないまま進んでしまうので使わない
    const canSay = lang => NATIVE || !!(syn && typeof window.SpeechSynthesisUtterance === 'function' && !(LINAPP && !anyV) && !(lang === 'ja' && anyV && !voicesJa.length));
    const jaVoice = () => voicesJa.find(v => /nanami|keita|google|natural|kyoko|o-ren/i.test(v.name)) || voicesJa[0] || null;
    const canHear = () => NATIVE || !!SRc;
    function say(text, who, lang) {
      return new Promise(res => {
        const ja = lang === 'ja-JP'; const pitch = who === 'm' ? 0.85 : who === 'f' ? 1.12 : 1;
        if (NATIVE) { nat('StudyGo', 'speak', { text, pitch, rate: ja ? 1 : 0.9, lang: lang || 'en-US' }).then(r => res(!!(r && r.ok)), () => res(false)); return; }
        try {
          const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'en-US'; u.rate = ja ? 1 : 0.9;
          const v = ja ? jaVoice() : voiceFor(who); if (v) u.voice = v;
          // 男女で同じ声しかないときは、声の高さで区別する
          if (!ja && (!v || voiceFor('m') === voiceFor('f'))) u.pitch = pitch;
          let end = false; const fin = ok => { if (!end) { end = true; clearTimeout(t); res(ok); } };
          u.onend = () => fin(true); u.onerror = e => fin(e && (e.error === 'interrupted' || e.error === 'canceled'));
          const t = setTimeout(() => fin(true), 3000 + text.length * (ja ? 330 : 110)); // onend が来ない端末のため
          syn.speak(u);
        } catch (e) { res(false); }
      });
    }
    function stopSay() { tok++; if (NATIVE) nat('StudyGo', 'stopSpeak').catch(() => {}); else if (syn) { try { syn.cancel(); } catch (e) { /* なし */ } } }
    // lines: [[話す人, 'f'|'m'|'n', 英文]]。とちゅうで止めたら false、再生できなかったら 'fail'
    async function play(lines, onLine, lang) {
      stopSay(); const my = tok;
      for (let i = 0; i < lines.length; i++) {
        if (my !== tok) return false;
        if (onLine) onLine(i);
        if (lines[i][1] === 'n' && i && !lang) await new Promise(r => setTimeout(r, 700));
        const ok = await say(lines[i][2], lines[i][1], lang);
        if (my !== tok) return false;
        if (!ok) return 'fail';
        await new Promise(r => setTimeout(r, 380));
      }
      return my === tok;
    }
    let partial = null;
    function listen(cb, o) {
      const lang = (o && o.lang) || 'en-US', ja = lang === 'ja-JP', sp = ja ? '' : ' ';
      if (NATIVE) {
        let done = false; partial = t => { if (!done) cb.onText(t); };
        nat('StudyGo', 'listen', { lang }).then(r => { if (done) return; done = true; partial = null; cb.onEnd(r || {}); }, () => { if (done) return; done = true; partial = null; cb.onEnd({ error: 'error' }); });
        return { stop() { nat('StudyGo', 'stopListen', {}).catch(() => {}); }, abort() { done = true; partial = null; nat('StudyGo', 'stopListen', { cancel: true }).catch(() => {}); } };
      }
      const r = new SRc(); r.lang = lang; r.interimResults = true; r.continuous = !(ja && DROID); r.maxAlternatives = 1;
      let fin = '', inter = '', confs = [], err = '', done = false;
      r.onresult = e => {
        fin = ''; inter = ''; confs = [];
        for (let i = 0; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) { fin += x[0].transcript + sp; if (x[0].confidence) confs.push(x[0].confidence); } else inter += x[0].transcript + sp; }
        cb.onText((fin + inter).replace(/\s+/g, ' ').trim());
      };
      r.onerror = e => { err = (e && e.error) || 'error'; };
      r.onend = () => { if (done) return; done = true; const text = (fin + inter).replace(/\s+/g, ' ').trim(); cb.onEnd({ text, conf: confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null, error: text ? '' : err }); };
      try { r.start(); } catch (e) { done = true; setTimeout(() => cb.onEnd({ error: 'error' }), 0); }
      return { stop() { try { r.stop(); } catch (e) { /* なし */ } }, abort() { done = true; try { r.abort(); } catch (e) { /* なし */ } } };
    }
    return { canSay, canHear, play, stopSay, listen, partial: t => { if (partial) partial(String(t || '')); } };
  })();
  const SPK_MAXP = 2; // 1問につき音声は2回まで（入試のリスニングと同じ）
  let spk = { mode: 'idle', it: null, who: '', t0: 0, sec: 15, iv: null, rec: null, safe: null };
  let spkNoMic = false;
  const spkMicOk = () => SPK.canHear() && !spkNoMic;
  const spkLines = q => q.speech || q.lines.concat(q.ask ? [['Question', 'n', 'Question: ' + q.ask]] : []);
  function oralU(u) { return !!(u && (u.speak || u.listen)); } // スピーキング・リスニング（決まった10題・応用なし）
  const spkOnIt = it => cur.name === 'quiz' && quiz && quiz.items[quiz.i] === it;
  function spkStop() {
    if (spk.mode === 'play') SPK.stopSay();
    if (spk.mode === 'rec' && spk.rec) spk.rec.abort();
    clearInterval(spk.iv); clearTimeout(spk.safe);
    spk = { mode: 'idle', it: null, who: '', t0: 0, sec: 15, iv: null, rec: null, safe: null };
  }
  function spkPlayItem(it) {
    if (spk.mode === 'play' && spk.it === it) { spkStop(); render(); return; }
    if (it.plays >= SPK_MAXP) return;
    spkStop();
    if (!SPK.canSay()) { it.noTts = true; render(); return; }
    it.plays++;
    const lines = spkLines(it.q);
    spk.mode = 'play'; spk.it = it; spk.who = '';
    render();
    SPK.play(lines, i => { spk.who = lines[i][0]; const w = app.querySelector('[data-spk="who"]'); if (w) w.textContent = spk.who; }).then(r => {
      if (spk.it !== it || spk.mode !== 'play') return;
      spk.mode = 'idle'; spk.it = null;
      if (r === 'fail') { it.noTts = true; it.plays = 0; toast('音声を再生できなかったので、英文を表示するね'); }
      if (spkOnIt(it)) render();
    });
  }
  // 答えたあとに放送文・解答例を聞く（回数の制限なし）
  function spkListen(it, lines) {
    if (!SPK.canSay()) return;
    spkStop(); spk.mode = 'play'; spk.it = it;
    SPK.play(lines).then(() => { if (spk.it === it && spk.mode === 'play') { spk.mode = 'idle'; spk.it = null; } });
  }
  function spkTick() {
    if (spk.mode !== 'rec') return;
    const el = (Date.now() - spk.t0) / 1000, left = Math.max(0, Math.ceil(spk.sec - el));
    const mr = app.querySelector('.mic-btn .mr'); if (mr) mr.style.strokeDashoffset = String(Math.min(100, el / spk.sec * 100));
    const st = app.querySelector('[data-spk="st"]'); if (st) st.textContent = `聞いています…話し終わったらボタンをタップ（のこり ${left}秒）`;
    if (el >= spk.sec) spkRecStop();
  }
  function spkRecStop() {
    if (spk.mode !== 'rec' || !spk.rec || spk.safe) return;
    clearInterval(spk.iv); spk.rec.stop();
    const st = app.querySelector('[data-spk="st"]'); if (st) st.textContent = '聞き取った英語をまとめています…';
    const it = spk.it; spk.safe = setTimeout(() => { if (spk.it === it && spk.mode === 'rec') spkRecEnd(it, { text: it.user || '' }); }, 4000);
  }
  function spkRecEnd(it, r) {
    if (spk.it !== it || spk.mode !== 'rec') return;
    clearInterval(spk.iv); clearTimeout(spk.safe);
    spk = { mode: 'idle', it: null, who: '', t0: 0, sec: 15, iv: null, rec: null, safe: null };
    r = r || {};
    if (r.text) { it.user = String(r.text).trim(); it.conf = typeof r.conf === 'number' && r.conf > 0 ? r.conf : null; }
    const e = r.error || '';
    if (/not-allowed|service-not-allowed|audio-capture|unavailable/.test(e)) { spkNoMic = true; toast('マイクが使えないみたい…キーボードで英語を入力して答えてね'); }
    else if (e === 'network') toast('ネットにつながっていないと音声入力が使えないよ…キーボードで答えてね');
    else if (!r.text && !it.user) toast('声が聞き取れなかったよ…もう一度マイクをタップしてね');
    if (spkOnIt(it)) render();
  }
  function spkMicToggle(it) {
    if (spk.mode === 'rec' && spk.it === it) { spkRecStop(); return; }
    if (!spkMicOk()) return;
    spkStop();
    spk.mode = 'rec'; spk.it = it; spk.t0 = Date.now(); spk.sec = it.q.sec || 15;
    it.user = ''; it.conf = null;
    render();
    spk.iv = setInterval(spkTick, 200);
    spk.rec = SPK.listen({
      onText: t => { if (spk.it !== it) return; it.user = t; const ta = app.querySelector('#ans'); if (ta) ta.value = t; },
      onEnd: r => spkRecEnd(it, r)
    });
  }
  function spkScriptHtml(q) {
    let prev = '';
    return `<div class="spk-script">${spkLines(q).map(([w, , t]) => { const nm = w && w !== prev ? `<b>${esc(w)}:</b> ` : ''; prev = w; return w === 'Question' ? `<p class="spk-q">${esc(t)}</p>` : `<p>${nm}<span class="en">${esc(t)}</span></p>`; }).join('')}</div>`;
  }
  // 音声ボタン（2回まで）。読み上げが使えない端末では英文を表示する
  function spkAudioHtml(it) {
    const q = it.q, left = SPK_MAXP - it.plays, playNow = spk.mode === 'play' && spk.it === it;
    return it.noTts ? `<div class="spk-note">${ICON.alert}<span>この端末では音声を再生できないので、英文を読んで答えてね</span></div>${spkScriptHtml(q)}` : `<div class="spk-audio">
        <button class="btn spk-play${playNow ? ' on' : ''}" data-act="spkPlay" ${!playNow && left <= 0 ? 'disabled' : ''}>${playNow ? ICON.stop + '止める' : ICON.vol + (it.plays ? (left > 0 ? `もう一度聞く（あと${left}回）` : '音声は2回まで') : '音声を聞く（2回まで）')}</button>
        <div class="spk-now" aria-live="polite">${playNow ? `<span class="spk-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span data-spk="who">${esc(spk.who || '')}</span>` : ''}</div></div>`;
  }
  function speakArea(it) {
    if (!SPK.canSay()) it.noTts = true; // 読み上げが使えない端末では、はじめから英文を見せる
    const q = it.q, left = SPK_MAXP - it.plays;
    const playNow = spk.mode === 'play' && spk.it === it, recNow = spk.mode === 'rec' && spk.it === it;
    const mic = spkMicOk(), ready = it.plays > 0 || it.noTts;
    const st = recNow ? `聞いています…話し終わったらボタンをタップ（のこり ${Math.max(0, Math.ceil(spk.sec - (Date.now() - spk.t0) / 1000))}秒）` : playNow ? '音声が終わったら、マイクで答えよう' : !ready ? 'まず音声を聞こう' : it.user ? 'もう一度話すときは、マイクをタップ' : `マイクをタップして、英語で答えよう（${q.sec || 15}秒）`;
    return `<div class="spk">
      ${spkAudioHtml(it)}
      <div class="spk-ask">${q.ask ? `<span class="tag ac">Question</span><b class="en">${esc(q.ask)}</b>` : `<span class="tag ac">あなたの番</span><b>${esc(q.task || '')}</b>`}</div>
      ${mic ? `<div class="spk-mic">
        <button class="mic-btn${recNow ? ' rec' : ''}" data-act="spkMic" aria-label="${recNow ? '話し終わった' : 'マイクで答える'}" ${!recNow && (!ready || playNow) ? 'disabled' : ''}>
          <svg class="mic-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="mr" cx="50" cy="50" r="46" pathLength="100" style="stroke-dashoffset:${recNow ? Math.min(100, (Date.now() - spk.t0) / 10 / spk.sec) : 0}"/></svg>
          ${recNow ? ICON.stop : ICON.mic}</button>
        <div class="spk-st" aria-live="polite" data-spk="st">${st}</div>
      </div>` : `<div class="spk-note">${ICON.alert}<span>${spkNoMic ? 'マイクが使えないみたい…' : 'この端末（ブラウザ）は音声入力に対応していないので、'}キーボードで英語を入力して答えてね</span></div>`}
      <textarea id="ans" class="input spk-in" data-in="sin" rows="3" placeholder="${mic ? '話した英語がここに出るよ（聞きまちがえられたところは直してもOK）' : 'ここに英語で答えを入力'}" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="答え（英語）">${esc(it.user || '')}</textarea>
    </div>`;
  }
  function speakFeedback(it, m) {
    const q = it.q, g = it.sg;
    const head = g.pts === 3 ? '満点！' : g.ok ? 'よくできました' : g.pts ? 'もう少し' : 'ざんねん…';
    return `<div class="feedback ${g.ok ? 'ok' : 'ng'}" role="status"><h3>${g.ok ? ICON.check : ICON.x}${g.pts}点 / 3点　${head}</h3>
      <div class="spk-pts" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k < g.pts ? 'on' : ''}"></i>`).join('')}</div>
      <ul class="cond-res">${g.checks.map(c => `<li class="${c.ok ? 'ok' : 'ng'}">${c.ok ? ICON.check : ICON.x}<span>${esc(c.label)}</span></li>`).join('')}</ul>
      <div class="sub" style="margin-top:10px">あなたの答え${it.conf ? `<small>（聞き取りやすさ ${Math.round(it.conf * 100)}%）</small>` : ''}</div><div class="passage en">${esc(it.user)}</div>
      <div class="sub" style="margin-top:10px">解答例</div><div class="passage en model">${esc(q.a)}${(q.alt || []).length ? `<div class="sub spk-alt">ほかの言い方：${q.alt.map(esc).join(' ／ ')}</div>` : ''}</div>
      ${SPK.canSay() ? `<div class="spk-fbtn"><button class="btn sm" data-act="spkModel">${ICON.vol}解答例を聞く</button><button class="btn sm" data-act="spkScript">${ICON.vol}放送文を聞く</button></div>` : ''}
      <details class="spk-sc"><summary>放送文（スクリプト）を見る</summary>${spkScriptHtml(q)}</details>
      ${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}
      ${g.ok ? '' : `<div style="margin-top:10px">${fuwa(m[0] + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div>`}</div>`;
  }

  function listenArea(it) {
    if (!SPK.canSay()) it.noTts = true;
    const q = it.q, ready = it.plays > 0 || it.noTts, multi = q.qs.length > 1, L = SG.listen;
    return `<div class="spk lsn${ready ? ' ready' : ''}">
      ${spkAudioHtml(it)}
      ${!it.answered && !it.noTts ? `<p class="sub lsn-pre">${ICON.vol}<span>質問（Question）は音声の最後に${multi ? q.qs.length + 'つ' : ''}読まれるよ。画面には出ないので、よく聞いてね</span></p>` : ''}
      ${q.qs.map((s, j) => `<div class="lsn-q">
        ${multi ? `<div class="lsn-qh"><span class="tag ac">Question ${j + 1}</span></div>` : ''}
        <div class="lsn-chs ${s.kind}${s.kind === 'pic' && s.pics[0][0] === 'bars' ? ' graph' : ''}">${L.K.map((kk, k) => { const on = it.sel[j] === k; const st = it.answered ? (k === s.a ? ' ok' : on ? ' ng' : '') : on ? ' on' : ''; return `<button class="lsn-ch${st}" data-act="lsnPick" data-s="${j}" data-i="${k}" aria-pressed="${on}" aria-label="${esc(L.chName(s, k))}" ${it.answered || !ready ? 'disabled' : ''}><span class="lsn-k">${kk}</span>${L.chHtml(s, k)}</button>`; }).join('')}</div>
      </div>`).join('')}
    </div>`;
  }
  function listenFeedback(it, m) {
    const q = it.q, multi = q.qs.length > 1, L = SG.listen;
    const head = it.ok ? (multi ? '全問正解！' : m[0]) : it.pts ? 'もう少し' : '不正解';
    return `<div class="feedback ${it.ok ? 'ok' : 'ng'}" role="status"><h3>${it.ok ? ICON.check : ICON.x}${multi ? `${it.pts} / ${it.max}問正解　` : ''}${head}</h3>
      <ul class="lsn-res">${q.qs.map((s, j) => `<li class="${it.res[j] ? 'ok' : 'ng'}">${it.res[j] ? ICON.check : ICON.x}<div class="grow">${s.ask ? `<div class="lsn-fq"><span>${multi ? `Question ${j + 1}` : 'Question'}</span><b class="en">${esc(s.ask)}</b></div>` : ''}<b>正解：${esc(L.chName(s, s.a))}</b>${it.res[j] ? '' : `<small>あなたの答え：${esc(L.chName(s, it.sel[j]))}</small>`}${s.exp ? `<div class="exp">${fmt(s.exp)}</div>` : ''}</div></li>`).join('')}</ul>
      ${SPK.canSay() ? `<div class="spk-fbtn"><button class="btn sm" data-act="spkScript">${ICON.vol}放送文をもう一度聞く</button></div>` : ''}
      <details class="spk-sc"><summary>放送文（スクリプト）を見る</summary>${spkScriptHtml(q)}</details>
      ${it.ok ? '' : `<div style="margin-top:10px">${fuwa(m[0] + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div>`}</div>`;
  }

  // modal / toast
  function modal(o) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(o.title || '')}">${o.title ? `<h3>${esc(o.title)}</h3>` : ''}<div class="mbody">${o.body || ''}</div><div class="btns">${(o.buttons || []).map((b, i) => `<button class="btn ${b.cls || ''}" data-mb="${i}">${b.label}</button>`).join('')}</div></div>`;
    document.body.appendChild(bg);
    const sheet = bg.querySelector('.modal');
    const wide = () => window.innerWidth >= 600;
    // 下からシートがあがってくる（広い画面では、まん中にふわっと出る）
    anim(bg, [{ opacity: 0 }, { opacity: 1 }], 340, EASE_OUT);
    anim(sheet, wide() ? [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }] : [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], wide() ? 380 : 540, wide() ? SPRING : EASE);
    let closed = false, dragY = 0;
    const close = () => {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      if (RM || !bg.isConnected || typeof sheet.animate !== 'function') { bg.remove(); return; }
      bg.classList.add('closing');
      anim(bg, [{ opacity: 1 }, { opacity: 0 }], 300, EASE_OUT, { fill: 'forwards' });
      anim(sheet, wide() ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }] : [{ transform: `translateY(${dragY}px)` }, { transform: 'translateY(100%)' }], wide() ? 240 : 340, EASE, { fill: 'forwards' });
      setTimeout(() => bg.remove(), wide() ? 250 : 350);
    };
    // 上のつまみを下へひっぱると閉じる（スマホ）
    if (o.dismiss !== false && !RM) {
      const grab = document.createElement('div'); grab.className = 'grab'; grab.setAttribute('aria-hidden', 'true'); sheet.prepend(grab);
      let y0 = 0, t0 = 0, last = [], on = false;
      const zone = e => !wide() && (e.target === grab || (e.target.closest && e.target.closest('.modal > h3')));
      sheet.addEventListener('pointerdown', e => { if (!zone(e) || closed) return; on = true; y0 = e.clientY; t0 = performance.now(); last = [[t0, 0]]; sheet.setPointerCapture(e.pointerId); sheet.getAnimations().forEach(a => a.cancel()); });
      sheet.addEventListener('pointermove', e => {
        if (!on) return; const d = e.clientY - y0; dragY = d > 0 ? d : d / 5; // 上へはすこしだけ
        sheet.style.transform = `translateY(${dragY}px)`; bg.style.backgroundColor = `rgba(0, 0, 0, ${(0.55 * Math.max(0, 1 - Math.max(0, dragY) / (sheet.offsetHeight || 400))).toFixed(3)})`;
        const now = performance.now(); last.push([now, dragY]); if (last.length > 6) last.shift();
      });
      const up = () => {
        if (!on) return; on = false;
        const [ta, ya] = last[0], [tb, yb] = last[last.length - 1]; const v = (yb - ya) / Math.max(1, tb - ta); // px/ms
        if (dragY > Math.min(140, (sheet.offsetHeight || 400) * 0.3) || (v > 0.55 && dragY > 24)) { sheet.style.transform = ''; close(); if (o.onDismiss) o.onDismiss(); return; }
        const from = dragY; dragY = 0; sheet.style.transform = ''; bg.style.backgroundColor = '';
        anim(sheet, [{ transform: `translateY(${from}px)` }, { transform: 'translateY(0)' }], 420, SPRING);
      };
      sheet.addEventListener('pointerup', up); sheet.addEventListener('pointercancel', up);
    }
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
    anim(t, [{ opacity: 0, transform: 'translate(-50%, -28px) scale(.94)' }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)' }], 520, SPRING);
    clearTimeout(toastT);
    toastT = setTimeout(() => { const a = anim(t, [{ opacity: 1, transform: 'translate(-50%, 0)' }, { opacity: 0, transform: 'translate(-50%, -16px) scale(.97)' }], 280, EASE_OUT, { fill: 'forwards' }); if (a) a.onfinish = () => t.remove(); else t.remove(); }, 2600);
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
  // 色をまぜる CSS（color-mix）が使えない古いブラウザ（Windows 7・8 の Chrome 109、パソコンのアプリ）では、計算した色に置きかえる
  const CMIX = (() => {
    let ok = true; try { ok = CSS.supports('color', 'color-mix(in srgb, red 50%, blue)'); } catch (e) { ok = false; }
    if (ok) return { css: s => s, apply() {} };
    let list = null, now = '', root = null;
    const rgba = s => {
      s = String(s).trim(); let m = /^var\((--[\w-]+)/.exec(s);
      if (m) { const v = root.getPropertyValue(m[1]).trim(); return rgba(v || root.getPropertyValue('--ac') || '#3d8bff'); }
      if (s === 'transparent') return [0, 0, 0, 0]; if (s === 'white') return [255, 255, 255, 1]; if (s === 'black') return [0, 0, 0, 1];
      m = /^#([0-9a-f]{3,8})$/i.exec(s);
      if (m) { let h = m[1]; if (h.length < 6) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1); }
      m = /^rgba?\(([^)]+)\)/.exec(s); if (m) { const a = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return [a[0], a[1], a[2], a[3] === undefined ? 1 : a[3]]; }
      return [128, 128, 128, 1];
    };
    const css = s => {
      root = getComputedStyle(document.documentElement);
      return s.replace(/color-mix\(in srgb,\s*((?:var\([^()]*\)|rgba?\([^()]*\)|[^,()]+?))\s+([\d.]+)%\s*,\s*((?:var\([^()]*\)|rgba?\([^()]*\)|[^,()]+?))\s*\)/g, (x, a, p, b) => {
        const A = rgba(a), B = rgba(b), k = p / 100, al = A[3] * k + B[3] * (1 - k);
        const c = [0, 1, 2].map(i => (al ? Math.round((A[i] * A[3] * k + B[i] * B[3] * (1 - k)) / al) : 0));
        return `rgba(${c.join(', ')}, ${Math.round(al * 1000) / 1000})`;
      });
    };
    const scan = (rules, out) => { for (const r of rules) { if (r.cssRules && r.cssRules.length && !r.selectorText) scan(r.cssRules, out); else if (r.style && r.cssText.includes('color-mix(')) out.push([r, r.cssText.slice(r.cssText.indexOf('{') + 1, r.cssText.lastIndexOf('}'))]); } return out; };
    return { css, apply(id) { if (id === now) return; if (!list) { list = []; for (const sh of document.styleSheets) { try { scan(sh.cssRules, list); } catch (e) { /* 別のサイトの CSS */ } } } if (list.length) now = id; list.forEach(([r, body]) => { r.style.cssText = css(body); }); } };
  })();
  function applyTheme() {
    const t = THEMES.find(x => x.id === S.settings.theme) || THEMES[0];
    document.documentElement.dataset.sgt = t.id; CMIX.apply(t.id);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.c[0];
    const bar = ['light', 'pink'].includes(t.id) ? 'LIGHT' : 'DARK'; // 上と下のバーの文字・アイコンの色
    if (NATIVE && bar !== barStyle) { barStyle = bar; nat('SystemBars', 'setStyle', { style: bar }).catch(() => {}); }
  }
  let barStyle = '';

  // ================= timer engine =================
  // 徹夜モード：朝5時までに始めた勉強は前の日の記録にする。1時間ごとに「起きてる？」の確認
  const NIGHT_H = 5;
  const nightDay = () => SG.dayKey(new Date(Date.now() - NIGHT_H * 3600000));
  const NC_EVERY = 3600000, NC_WAIT = 300000; // 確認は1時間ごと・5分以内に答える
  const T = {
    get a() { return S.timer.active; },
    elapsed() { const a = this.a; if (!a) return 0; return a.acc + (a.running ? Math.max(0, Date.now() - a.start) : 0); },
    dayTotal(k, withRun) { const l = S.timer.log[k]; let t = l ? l.total : 0; if (withRun !== false && this.a && this.a.day === k) t += this.elapsed(); return t; },
    dayLoc(k, loc) { const l = S.timer.log[k]; let t = l && l.loc ? (l.loc[loc] || 0) : 0; if (this.a && this.a.day === k && this.a.loc === loc) t += this.elapsed(); return t; },
    // カップルモードで測った時間（グラフのピンクの部分）
    dayCp(k) { const l = S.timer.log[k]; let t = l && l.cp ? l.cp : 0; if (this.a && this.a.day === k && this.a.cp) t += this.elapsed(); return t; },
    start(loc) {
      const a = this.a;
      if (a) { if (!a.running) { a.start = Date.now(); a.running = true; a.auto = false; } }
      else {
        const night = !!S.timer.night, cp = !!(S.timer.cp && cpReady() && online());
        const o = { day: night ? nightDay() : today(), loc, acc: 0, start: Date.now(), began: Date.now(), running: true, auto: false, tick: Date.now() };
        if (night) { o.night = 1; o.nc = NC_EVERY; }
        if (cp) { o.cp = 1; o.pn = S.couple.p.name; }
        if (S.timer.mode === 'cd') { o.cd = cdMin() * 60000; o.cdm = cdMin(); } // タイマー（カウントダウン）
        S.timer.active = o;
      }
      save(); glowSync();
    },
    pause(auto) { const a = this.a; if (!a || !a.running) return; a.acc += Math.max(0, Date.now() - a.start); a.running = false; a.auto = !!auto; a.tick = Date.now(); save(); glowSync(); },
    resume() { const a = this.a; if (!a || a.running) return; a.start = Date.now(); a.running = true; a.auto = false; a.tick = Date.now(); save(); glowSync(); },
    finish() {
      const a = this.a; if (!a) return 0;
      const ms = this.elapsed();
      let rec = null;
      if (ms >= 1000) {
        const l = S.timer.log[a.day] || (S.timer.log[a.day] = { total: 0, loc: {} });
        l.total += ms; l.loc[a.loc] = (l.loc[a.loc] || 0) + ms;
        if (a.cp) l.cp = (l.cp || 0) + ms;
        rec = { d: a.day, loc: a.loc, ms, s: a.began, e: a.endAt || Date.now() };
        if (a.night) rec.n = 1;
        if (a.cp) { rec.cp = 1; rec.pn = a.pn || (S.couple.p && S.couple.p.name) || ''; }
        S.timer.sessions.push(rec);
        if (S.timer.sessions.length > 300) S.timer.sessions = S.timer.sessions.slice(-300);
      }
      S.timer.active = null; save(); glowSync(); ncHide();
      this.last = rec;
      return ms;
    },
    last: null,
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
    if (!me) return;
    checkLogin();
    if (nightTick()) return; // 徹夜モードの確認の時間が切れていたら、そこで記録を止める
    const a = T.a; if (!a || a.running || !a.auto) return;
    if (a.day !== (a.night ? nightDay() : today())) {
      const ms = T.finish();
      toast(`日付が変わったので ${SG.fmtDur(ms)} を ${md(a.day)} の記録にしたよ`);
    } else if (a.cp && !online()) { toast('オフラインなので、カップルモードのタイマーは止めたままだよ'); }
    else { T.resume(); toast('おかえり！タイマーを再開したよ'); }
    render();
  }
  // アプリが見えなくなった／もどってきた（ブラウザの visibilitychange と、Android アプリからの知らせの両方で呼ばれる）
  let bgNow = false;
  const appBg = () => document.hidden || bgNow;
  function appHidden() { if (bgNow) return; bgNow = true; if (spk.mode === 'play') spkStop(); if (sto && sto.hold) sto.hold(true); miPause(); exLeave(); if (goCd) goCd = null; onHide(); flushAll(); }
  function appShown() {
    if (!bgNow) return; bgNow = false;
    if (me && cur.name === 'examResult') { const r = S.exam.res.find(y => y.rid === cur.p.rid); if (r && r.nb) { delete r.nb; save(); } }
    miResume(); if (sto && sto.hold) sto.hold(false);
    if (me && cur.name === 'goNext') render(); // 自動スタートのカウントダウンは止めて、自分で始めてもらう
    onShow();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) appHidden(); else appShown(); });
  const nativePause = paused => { if (paused) appHidden(); else appShown(); };
  window.addEventListener('pagehide', () => { exLeave(); onHide(); flushAll(); });
  window.addEventListener('beforeunload', () => { flushAll(); });
  window.addEventListener('focus', () => { if (!appBg()) onShow(); });
  // 前回アプリが閉じられたときに計測中だった場合（最後の記録時刻で一時停止あつかい）
  function recoverTimer() {
    const a = T.a; if (!a || !a.running) return;
    a.acc += Math.max(0, (a.tick || a.start) - a.start); a.running = false; a.auto = true; save();
  }
  setInterval(() => {
    if (me && T.a && T.a.night) nightTick();
    const a = T.a; if (!a || !a.running) return;
    if (a.cd && !a.cdDone && T.elapsed() >= a.cd && !a.ask) cdFinish();
    a.tick = Date.now();
    if (Date.now() - lastSave > 5000) { lastSave = Date.now(); save(); }
    updateTimerDom();
  }, 1000);

  // ---------- タイマー（カウントダウン） ----------
  const CD_LIST = [15, 25, 45, 60];
  const cdMin = () => Math.max(5, Math.min(180, +S.timer.cdMin || 25));
  // 時間になったら知らせる。記録は止めないで、続けるか終わるかをえらんでもらう
  function cdFinish() {
    const a = T.a; if (!a || !a.cd) return;
    a.cdDone = 1; save(); SG.sleep.close(); SG.valley.back(); beep('done'); vibrate([200, 100, 200, 100, 300]); setTimeout(() => beep('done'), 900);
    const m = a.cdm || Math.round(a.cd / 60000);
    modal({ title: `${m}分たったよ！`, dismiss: false,
      body: fuwa(`${m}分、よくがんばったね…。このまま続けると、ここからはストップウォッチになるよ…`, 'sparkle'),
      buttons: [{ label: 'ここで終わる', cls: 'primary', act: () => { setTimeout(stopNow, 120); } },
        { label: `もう${m}分`, act: () => { const b = T.a; if (!b) return; b.cd = T.elapsed() + m * 60000; delete b.cdDone; save(); toast(`もう${m}分、タイマーをセットしたよ`); render(); } },
        { label: 'このまま続ける', act: () => { render(); } }] });
    if (cur.name === 'timer') render();
  }

  // ---------- 徹夜モードの「起きてる？」確認 ----------
  let ncClose = null;
  function ncHide() { if (ncClose) { const c = ncClose; ncClose = null; c(); } }
  // 確認を出す・時間切れなら記録を止める（止めたら true）
  function nightTick() {
    const a = T.a; if (!me || !a || !a.night) return false;
    if (a.ask) {
      if (Date.now() - a.ask >= NC_WAIT) { nightFail(); return true; }
      if (!ncClose && !appBg()) ncShow();
      const left = NC_WAIT - (Date.now() - a.ask);
      document.querySelectorAll('[data-nc="left"]').forEach(n => { n.textContent = exClock(left); });
      document.querySelectorAll('[data-nc="bar"]').forEach(n => { n.style.width = (left / NC_WAIT * 100).toFixed(1) + '%'; });
      return false;
    }
    if (a.running && T.elapsed() >= a.nc) {
      // 確認は「1時間たったとき」に出たことにする（パソコンがスリープしていたときなども、そこから5分）
      a.ask = Date.now() - Math.max(0, T.elapsed() - a.nc); a.askEl = a.nc; save();
      if (Date.now() - a.ask >= NC_WAIT) { nightFail(); return true; }
      beep('start'); vibrate([200, 120, 200]); if (!appBg()) ncShow();
    }
    return false;
  }
  function ncShow() {
    const a = T.a; if (!a || !a.ask || ncClose) return;
    const left = Math.max(0, NC_WAIT - (Date.now() - a.ask));
    SG.sleep.close(true); SG.valley.back();
    ncClose = modal({
      title: '起きてる？', dismiss: false,
      body: `<div class="nc-box">${fuwa(`徹夜モードの確認だよ…${SG.fmtDur(a.askEl)}がんばったね…起きていたら、下のボタンをおしてね…`, 'sleepy', 'sm')}
        <div class="nc-left"><span>のこり</span><b data-nc="left">${exClock(left)}</b></div><div class="bar nc-bar"><i data-nc="bar" style="width:${(left / NC_WAIT * 100).toFixed(1)}%"></i></div>
        <p class="sub" style="margin:8px 0 0">5分以内におさないと、記録はここで中断されるよ（ここまでの ${SG.fmtDur(a.askEl)} は記録されます）</p></div>`,
      buttons: [{ label: `${ICON.check}起きています`, cls: 'primary', act: () => { ncClose = null; const b = T.a; if (!b || !b.ask) return; b.ask = null; b.nc = (b.askEl || b.nc) + NC_EVERY; delete b.askEl; save(); beep('ok'); toast('えらい！次の確認は1時間後だよ'); render(); } },
        { label: 'ここで終わる', act: () => { ncClose = null; const b = T.a; if (b) { b.ask = null; delete b.askEl; } stopNow(); } }]
    });
  }
  // 時間切れ：確認が出たところまでを記録して止める
  function nightFail() {
    const a = T.a; if (!a || !a.ask) return;
    a.acc = Math.min(a.askEl || 0, T.elapsed()); a.running = false; a.endAt = a.ask; a.ask = null; delete a.askEl;
    const day = a.day; const ms = T.finish(); const rec = T.last;
    beep('ng');
    modal({ title: '記録を中断したよ', dismiss: false,
      body: fuwa(`5分以内に「起きています」がおされなかったので、記録をそこで止めたよ…。${ms >= 1000 ? `${SG.fmtDur(ms)}は ${md(day)} の記録になったよ…` : ''}つかれていたら、ゆっくり休んでね…`, 'sleepy'),
      buttons: (rec ? [{ label: '記録カード', act: () => { setTimeout(() => recordCard(rec), 260); } }] : []).concat([{ label: 'OK', cls: 'primary' }]) });
    render();
  }
  const vibrate = p => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } };

  function updateTimerDom() {
    const el = T.elapsed();
    document.querySelectorAll('[data-t="el"]').forEach(n => { n.textContent = SG.fmtClock(el); });
    const cdl = document.querySelector('[data-t="cd"]'); if (cdl) cdl.textContent = SG.fmtClock(cdLeft());
    document.querySelectorAll('[data-t="today"]').forEach(n => { n.textContent = SG.fmtDur(T.dayTotal(today())); });
    const ring = document.querySelector('[data-t="ring"]');
    if (ring) { const p = ringPct(); ring.style.strokeDashoffset = String(RING_C * (1 - p)); ring.classList.toggle('done', isTargetDone()); }
    const tp = document.querySelector('[data-t="tpct"]'); if (tp) tp.textContent = targetLine();
    const rt = document.querySelector('[data-t="rtot"]'); if (rt) rt.textContent = SG.fmtDur(T.dayTotal(recDay()));
    const nc = document.querySelector('[data-t="nc"]'); if (nc) nc.textContent = ncLine();
  }

  // 以前の記録から応用モードの解放を引きつぐ
  function migrateLv() {
    (S.study.sessions || []).forEach(s => { if (!s.rv && !s.es && !s.adv && SG.UNIT[s.u] && !SG.UNIT[s.u].adv && !SG.UNIT[s.u].elem && !SG.UNIT[s.u].hs && !oralU(SG.UNIT[s.u]) && ADV_OK.includes(s.rank)) S.lv.adv[s.u] = 1; });
    if (!Array.isArray(S.prof.emb)) S.prof.emb = [];
    migrateSch();
  }
  // v1.5.0 で奈良県の高校の偏差値を見直した。第1志望の前の偏差値がそのまま「目標の偏差値」になっている人は、新しい値にする
  function migrateSch() {
    if (S.exam.nv) return; S.exam.nv = 1;
    const id = Array.isArray(S.exam.schools) ? S.exam.schools[0] : null; if (!id) return;
    const p = (SG.SCHOOL_PREFS || []).find(x => x.oldDev && x.oldDev[id] !== undefined); if (!p || S.exam.goal !== p.oldDev[id]) return;
    const s = p.list.concat(p.gone || []).find(x => x.id === id); if (s) S.exam.goal = s.v[1];
  }
  // ログインボーナス（ログインした日数で経験値がもらえる）
  function checkLogin() {
    if (!me || !S.profile || !S.tutorialDone || examOn()) return;
    const d = today(); if (S.lv.last === d) return;
    S.lv.last = d; S.lv.days = (S.lv.days || 0) + 1;
    const xp = loginXp(S.lv.days); const before = myLv(); S.lv.exp += xp; const after = myLv();
    save();
    const days = S.lv.days;
    const nextTxt = days < 15 ? `16日目からは毎日 +50 EXP になるよ…` : days < 99 ? `100日目からは +60 EXP になるよ…` : 'これからも毎日 +60 EXP だよ…';
    setTimeout(() => {
      if (!me) return;
      modal({ title: 'ログインボーナス', dismiss: false,
        body: `<div class="lb-box"><div class="lb-day">ログイン <b>${days}</b> 日目</div><div class="xp-big">+${xp} <small>EXP</small></div>${lvBarHtml()}</div>${fuwa(`きょうも来てくれてうれしい…${nextTxt}`, 'love', 'sm')}`,
        buttons: [{ label: '受けとる', cls: 'primary', act: () => { beep('ok'); if (after > before) setTimeout(() => levelUpModal(before, after), 220); if (cur.name === 'home' || cur.name === 'profile') render(); } }] });
    }, 380);
  }
  function lvBarHtml(exp) {
    const li = lvInfo(exp === undefined ? S.lv.exp : exp); const w = li.max ? 100 : Math.round(li.cur / li.need * 100);
    return `<div class="lvline"><b>Lv.${li.L}</b><div class="bar xp"><i style="width:${w}%"></i></div><span>${li.max ? 'MAX' : `${li.cur.toLocaleString()} / ${li.need.toLocaleString()}`}</span></div>`;
  }
  function rewardLi(r) {
    let pv = '';
    if (r.k === 'icon') pv = avatarHtml({ icon: r.id, size: 40, ring: 'none', deco: 'none' });
    else if (r.k === 'ring') pv = avatarHtml({ size: 40, ring: r.id, deco: 'none' });
    else if (r.k === 'deco') pv = `<span class="rw-deco"><svg viewBox="0 0 24 24" aria-hidden="true">${DECO_SVG[r.id]}</svg></span>`;
    else if (r.k === 'cover') pv = coverHtml({ cover: r.id }, 'rw-cv');
    else pv = `<span class="rw-ph">${ICON.spark}</span>`;
    return `<li>${pv}<span class="grow"><b>${esc(r.name)}</b><small>Lv.${r.lv}</small></span></li>`;
  }
  function levelUpModal(before, after) {
    const rw = rewardsAt(before, after); beep('done');
    modal({ title: 'レベルアップ！',
      body: `<div class="lvup"><div class="lvup-av">${avatarHtml({ size: 96 })}</div><div class="lvup-n">Lv.${before} <span aria-hidden="true">→</span> <b>Lv.${after}</b></div>${rw.length ? `<div class="sub" style="margin:10px 0 6px">新しく使えるようになったもの</div><ul class="rw-list">${rw.map(rewardLi).join('')}</ul>` : `<p class="sub">次のごほうびは ${(nextReward(after) || {}).lv ? 'Lv.' + nextReward(after).lv : '—'} で手に入るよ</p>`}</div>`,
      buttons: (rw.length ? [{ label: '設定する', act: () => { go('profile'); } }] : []).concat([{ label: 'OK', cls: 'primary' }]) });
  }

  // ================= router =================
  let cur = { name: 'title', p: {} }; let hist = [];
  const OPEN = ['title', 'login', 'signup', 'terms']; // ログインしていなくても開ける画面
  const TABS = ['home', 'study', 'exam', 'timer', 'schedule', 'weak'];
  // 新しい版のアプリが届いていたら、安全な画面に移るときに読みこみ直す
  let updPending = false;
  const UPD_BUSY = ['quiz', 'examRun', 'examWarn', 'examIntro', 'goWarn', 'goNext', 'mensetsuRun', 'mensetsuRes', 'login', 'signup', 'tutorial', 'story', 'mikuji', 'valleyRun'];
  function updReload(next) {
    if (!updPending || examOn() || (quiz && !quiz.done) || document.querySelector('.modal-bg:not(.closing)')) return false;
    if (UPD_BUSY.includes(cur.name) || UPD_BUSY.includes(next || cur.name)) return false;
    updPending = false; flushAll(); location.reload(); return true;
  }
  function go(name, p, opt) {
    opt = opt || {};
    if (updPending && TABS.includes(name) && updReload(name)) return;
    if (examOn() && cur.name === 'examRun' && name !== 'examResult' && !opt.force) return; // テスト中はほかの画面に移れない
    if (quiz && !quiz.done && cur.name === 'quiz' && name !== 'quiz' && name !== 'result' && !opt.force) { confirmQuit(() => go(name, p, Object.assign({}, opt, { force: true }))); return; }
    if (me && !online() && NET_SCR[name] && !TABS.includes(name)) { offlineModal(NET_SCR[name]); return; } // タブ（苦手・入試）はオフラインの画面を出す
    if (name !== 'quiz' && cur.name === 'quiz' && quiz && !quiz.done) quiz = null;
    if (TABS.includes(name) && !opt.keep) hist = [];
    else if (!opt.replace) hist.push(cur);
    navHint = opt.replace ? 'fade' : TABS.includes(name) ? 'tab' : 'push';
    cur = { name, p: p || {} };
    render(); window.scrollTo(0, 0);
  }
  // スマホの「戻る」ボタン（Android アプリ）。処理したら true。false のときはアプリを裏へ回す
  function nativeBack() {
    if (SG.sleep.close()) return true; // スリープモードからもどる
    if (qLoad) { qLoadEnd(); return true; } // 準備中のクルクルをやめる
    const bgs = document.querySelectorAll('.modal-bg:not(.closing)');
    if (bgs.length) { bgs[bgs.length - 1].click(); return true; } // まどを閉じる（閉じられないまどはそのまま）
    if (examOn() && cur.name === 'examRun') { toast('テスト中はもどれないよ'); return true; }
    if (cur.name === 'valleyRun' && SG.valley.back()) return true; // 試合中はポーズにする
    if (cur.name === 'tutorial') { if (tut && tut.step > 0) { tut.step--; render(); return true; } return false; }
    const q = cur.name === 'quiz' && app.querySelector('[data-act="quit"]'); if (q) { q.click(); return true; }
    const mq = (cur.name === 'mensetsuRun' && app.querySelector('[data-act="miQuit"]')) || (cur.name === 'mensetsuRes' && app.querySelector('[data-act="miDone"]')); if (mq) { mq.click(); return true; }
    const bb = app.querySelector('.topbar [data-act="back"]'); if (bb) { bb.click(); return true; }
    if (hist.length) { back(); return true; }
    if (me && cur.name !== 'home') { const t = tabOf(cur.name); go(TABS.includes(t) && t !== cur.name ? t : 'home'); return true; }
    return false;
  }
  function back() { const prev = hist.pop(); if (!prev) { go('home'); return; } if (cur.name === 'quiz' && quiz && !quiz.done) { hist.push(prev); confirmQuit(() => { quiz = null; hist.pop(); cur = prev; navHint = 'pop'; render(); }); return; } cur = prev; navHint = 'pop'; render(); window.scrollTo(0, 0); }

  const NAV = [['home', 'ホーム', 'home'], ['study', '勉強', 'book'], ['timer', 'タイマー', 'timer'], ['schedule', 'スケジュール', 'cal'], ['weak', '苦手', 'chart']];
  const tabOf = n => ({ valley: 'study', valleyRun: 'study', couple: 'timer', coupleIntro: 'timer', understand: 'study', quiz: 'study', result: 'study', weakUnit: 'weak', profile: 'home', story: 'home', mikuji: 'home', examIntro: 'exam', examSchool: 'exam', examWarn: 'exam', examRun: 'exam', examResult: 'exam', goWarn: 'exam', goNext: 'exam', goResult: 'exam', mensetsu: 'exam', mensetsuRun: 'exam', mensetsuRes: 'exam' }[n] || n);
  // 「入試」タブは中学3年生だけに出す
  const navList = () => (isG3() ? NAV.slice(0, 2).concat([['exam', '入試', 'exam']], NAV.slice(2)) : NAV);
  function navHtml() {
    const t = tabOf(cur.name); const L = navList();
    return `<nav class="nav" aria-label="メインメニュー" style="grid-template-columns:repeat(${L.length},1fr)">${L.map(([id, l, ic]) => `<button data-act="nav" data-to="${id}" class="${t === id ? 'on' : ''}" aria-label="${l}"${t === id ? ' aria-current="page"' : ''}>${ICON[ic]}<span>${l}</span>${id === 'timer' && T.a ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>`;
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
    if (!me) { if (!OPEN.includes(cur.name)) cur = { name: 'title', p: {} }; }
    else if ((!S.tutorialDone || !S.profile) && cur.name !== 'tutorial' && cur.name !== 'title' && cur.name !== 'terms') cur = { name: 'tutorial', p: {} };
    else if (examOn() && cur.name !== 'examRun') cur = { name: 'examRun', p: {} };
    if (spk.mode !== 'idle' && (cur.name !== 'quiz' || !quiz || quiz.items[quiz.i] !== spk.it)) spkStop();
    if (sto && cur.name !== 'story') stoStop();
    if (cur.name !== 'valleyRun') SG.valley.stop();
    if (mk && cur.name !== 'mikuji') { clearTimeout(mk.timer); mk = null; }
    if (mi && !['mensetsuRun', 'mensetsuRes'].includes(cur.name)) miClear(); // 面接の内容は残さない
    glowSync();
    const scr = me && !online() && NET_SCR[cur.name] ? offlineScr : SCREENS[cur.name] || SCREENS.home;
    H = {};
    Object.keys(CH).forEach(k => { delete CH[k]; });
    const out = scr === offlineScr ? offlineScr(cur.name) : scr(cur.p);
    // どんな動きにするか（画面がかわったとき・問題がかわったとき）
    const prevName = lastScr, hint = navHint; navHint = null;
    const qi = cur.name === 'quiz' && quiz ? quiz.i : null, qd = !!(quiz && quiz.done), prevQi = lastQi;
    let kind = null;
    if (prevName && prevName !== cur.name) kind = hint || 'fade';
    else if (prevName && (hint === 'push' || hint === 'pop')) kind = hint;
    else if (qi !== null && prevName === 'quiz' && prevQi !== null && qi !== prevQi) kind = 'q';
    else if (cur.name === 'quiz' && prevName === 'quiz' && qd && !lastQd) kind = 'fade';
    lastScr = cur.name; lastQi = qi; lastQd = qd;
    if (kind === 'tab' && !TABS.includes(prevName)) kind = 'fade';
    const ghost = kind === 'push' || kind === 'pop' ? moGhost(kind) : null;
    const nb = kind && kind !== 'q' ? app.querySelector('.nav button.on') : null; const navOld = nb ? nb.getBoundingClientRect() : null;
    const flips = !kind && !mo ? flipCapture() : null;
    if (kind) moEnd();
    app.innerHTML = out.html;
    H = out.h || {};
    if (out.after) out.after();
    document.title = (out.docTitle ? out.docTitle + ' | ' : '') + 'Study Go';
    if (kind) {
      moStart(kind, ghost, navOld);
      // 問題の進みぐあいのバーを、前の長さからのばす
      const bar = kind === 'q' && prevQi < qi && app.querySelector('.qtop .bar > i');
      if (bar) anim(bar, [{ width: ((prevQi + 1) / quiz.items.length * 100) + '%' }, { width: bar.style.width }], 520, EASE);
    } else if (mo && performance.now() - mo.t0 < MO_DUR[mo.kind]) moApply(performance.now() - mo.t0);
    else { if (mo) moEnd(); flipPlay(flips); }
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
  const subjWeak = sub => weakRate(sessionsOf(s => s.s === sub && !s.adv), 10);
  const wrongOf = uid => (S.study.wrong[uid] || []).filter(id => SG.byId(id));
  const pcCls = v => (v >= 50 ? 'hi' : v >= 25 ? 'mid' : 'lo');

  // ================= tutorial =================
  let tut = null;
  const GENDERS = [['boy', '男子'], ['girl', '女子'], ['none', '答えない']];
  // 学年（7 = 小学生、8 = 高校生）
  const GRADES = [[7, '小学生（3〜6年）'], [1, '中学1年生'], [2, '中学2年生'], [3, '中学3年生'], [8, '高校生']];
  const uSubName = u => (u.elem && u.sub === 'ma' ? '算数' : SG.SUBJ[u.sub].name);
  const gradeName = g => (+g === 7 ? '小学生' : +g === 8 ? '高校生' : g ? `中学${g}年生` : '—');
  const JUKU = [['juku', '塾に通っている'], ['tutor', '家庭教師がいる'], ['both', '塾も家庭教師も'], ['none', 'どちらもない']];
  // ショート式の説明カード（短い言葉だけ・自動で次へ）
  const FEATS = [
    { ic: 'book', t: '勉強', d: '解説を読んで、問題をとく！', f: 'ヒントはぼくにまかせて…', face: 'smile', hue: 'var(--c-ma)' },
    { ic: 'timer', t: 'タイマー', d: 'ホームの大きなボタンでスタート', f: 'アプリを離れると自動で一時停止…', face: 'fight', hue: 'var(--ok)' },
    { ic: 'cal', t: 'スケジュール', d: '1日の予定を15こまで', f: '勉強のリズムを作ろう…', face: 'wink', hue: 'var(--c-ja)' },
    { ic: 'chart', t: '苦手率', d: '苦手をグラフでチェック', f: 'まちがえた問題は次に復習…', face: 'smug', hue: 'var(--c-en)' },
    { ic: 'flame', t: 'レベル', d: '勉強とログインで経験値ゲット', f: 'Bランク以上で応用モードも…', face: 'sparkle', hue: '#ff6a5c' },
    { ic: 'gear', t: '設定', d: '色やサウンドは右上の歯車から', f: '好きな色にしてね…', face: 'love', hue: 'var(--ac)' }
  ];
  const SHORT_MS = 4200;
  const SEL0 = 1, FEAT0 = 5; // 選択ステップ 1〜4、ショート 5〜
  function finishTutorial() {
    const p = tut.p; clearTimeout(tut.timer); if (tut.offKey) tut.offKey();
    p.name = p.name.trim();
    S.profile = Object.assign({}, p); S.tutorialDone = true;
    if (!S.ui.grade) S.ui.grade = p.grade;
    save(); tut = null; beep('done'); hist = []; cur = { name: 'home', p: {} }; render(); checkLogin();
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
    if (!tut) tut = { step: 0, p: Object.assign({ name: me && !me.guest ? me.name : '', gender: null, grade: null, juku: null }, S.profile || {}) };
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
      body = `${fuwa('いま、何年生…？', 'question')}<h2>学年</h2><p class="lead">学年に合った単元が最初に表示されるよ</p><div class="opts">${GRADES.map(([g, l]) => `<button class="opt ${p.grade === g ? 'on' : ''}" data-act="tset" data-k="grade" data-v="${g}">${l}</button>`).join('')}</div>`;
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

  // ================= 期間限定（ふわりんのお届け・勉強みくじ） =================
  const mdNum = a => a[0] * 100 + a[1];
  const nowMd = () => { const d = new Date(); return mdNum([d.getMonth() + 1, d.getDate()]); };
  const mdTxt = a => `${a[0]}/${a[1]}`;
  // ---------- ふわりんのお届け（1/1〜3/31・勉強法のショート） ----------
  const STO = SG.STORIES || [];
  const storyOn = () => STO.length > 0 && nowMd() >= mdNum(SG.STORY_FROM) && nowMd() <= mdNum(SG.STORY_TO);
  const storyGot = s => storyOn() && nowMd() >= mdNum(s.at);
  function storySt() { const y = new Date().getFullYear(); if (S.story.y !== y || !Array.isArray(S.story.seen)) { S.story.y = y; S.story.seen = []; } return S.story; }
  const storyNew = s => storyGot(s) && !storySt().seen.includes(s.id);
  // ホームのいちばん上：とどいたものが丸くならぶ（まだ見ていないものが先）
  function storyTray() {
    if (!storyOn()) return '';
    const got = STO.filter(storyGot), fresh = got.filter(storyNew), old = got.filter(s => !storyNew(s)).reverse();
    const nx = STO.find(s => !storyGot(s));
    const one = (s, isNew) => `<button class="st-i${isNew ? ' new' : ''}" data-act="story" data-id="${s.id}" aria-label="${esc(s.t)}（${isNew ? 'まだ見ていない' : 'もう見た'}）"><span class="st-ring"><span class="st-av" style="--sh:${s.hue}"><img src="${faceSrc(s.face)}" alt="" width="52" height="52"></span></span><small>${esc(s.n)}</small></button>`;
    return `<section class="st-tray" aria-label="ふわりんのお届け">
      <div class="st-head"><b>ふわりんのお届け</b><span class="sub">${fresh.length ? '新しい勉強法が届いたよ' : nx ? `次は ${mdTxt(nx.at)} に届くよ` : `${mdTxt(SG.STORY_TO)} まで見られるよ`}</span>${fresh.length ? `<span class="st-new">${fresh.length}</span>` : ''}</div>
      <div class="st-row">${fresh.map(s => one(s, true)).join('')}${old.map(s => one(s, false)).join('')}${nx ? `<span class="st-i lock"><span class="st-ring"><span class="st-av">${ICON.gift}</span></span><small>${mdTxt(nx.at)} に届く</small></span>` : ''}</div>
    </section>`;
  }
  let sto = null; // いま見ているお届け { id, i, timer, tok, hold }
  function stoStop() { if (!sto) return; clearTimeout(sto.timer); if (sto.say) SPK.stopSay(); if (sto.offKey) sto.offKey(); sto = null; }
  // 声で読むときの言葉（記号を読める形にする）
  const stoPh = t => String(t).replace(/([、→])\|?/g, '$1|').split('|').filter(Boolean).map(x => `<span class="ph">${esc(x)}</span>`).join(''); // 言葉のとちゅうで改行しないように、まとまりに分ける
  const stoRead = t => String(t).replace(/\|/g, '').replace(/(\d)〜(\d)/g, '$1から$2').replace(/〜/g, 'なになに').replace(/[「」『』！？!?]*…+/g, '。').replace(/[「」『』\n]/g, ' ').replace(/→/g, '、から、');
  // 1まいごとの絵（動きは CSS）
  const STO_ART = {
    hook: s => `<div class="sx-hook">${s.big.split('\n').map((l, k) => `<span style="--k:${k}">${esc(l)}</span>`).join('')}</div>`,
    if: s => `<div class="sx-if"><div style="--k:0"><i>もし</i><b>${stoPh(s.i)}</b></div><span class="sx-ar" style="--k:1" aria-hidden="true">↓</span><div class="hi" style="--k:2"><i>そしたら</i><b>${stoPh(s.d)}</b></div></div>`,
    num: s => `<div class="sx-num"><b>${esc(s.n)}</b><span>${esc(s.u)}</span></div>`,
    bars: s => `<div class="sx-bars">${s.r.map(([l, v, hi], k) => `<div class="${hi ? 'hi' : ''}" style="--k:${k}"><span>${esc(l)}</span><b>${v}<small>${esc(s.u)}</small></b><i><u style="width:${v}%"></u></i></div>`).join('')}</div>`,
    steps: s => `<ol class="sx-steps">${s.s.map((x, k) => `<li style="--k:${k}"><i>${k + 1}</i><b>${stoPh(x)}</b></li>`).join('')}</ol>`,
    vs: s => `<div class="sx-vs"><div style="--k:0"><small>${esc(s.l[0])}</small><span class="sx-bl one"><i></i><i></i><i></i></span><b>${esc(s.l[1])}</b></div><div class="hi" style="--k:1"><small>${esc(s.r[0])}</small><span class="sx-bl"><i></i><i></i><i></i></span><b>${esc(s.r[1])}</b></div></div>`,
    days: s => `<div class="sx-days">${s.d.map(([a, b], k) => `<div style="--k:${k}"><small>${esc(a)}</small><i>${k + 1}</i><b>${esc(b)}</b></div>`).join('')}</div>`,
    mix: () => { const row = a => a.split('').map((c, k) => `<i class="m${'＋−×'.indexOf(c)}" style="--k:${k}">${c}</i>`).join(''); return `<div class="sx-mix"><div><small>まとめて</small><p>${row('＋＋−−××')}</p></div><div class="hi"><small>まぜて</small><p>${row('＋×−＋−×')}</p></div></div>`; },
    phone: () => `<div class="sx-phone"><div class="sx-ph"><span>${ICON.bell}ピコン！</span><span>${ICON.bell}ピコン！</span><span>${ICON.bell}ピコン！</span></div><div class="sx-ng" aria-hidden="true"><i>×</i><i>×</i></div></div>`,
    app: s => `<div class="sx-app"><span class="sx-ic">${ICON[s.ic]}</span>${s.b.map((x, k) => `${k ? '<span class="sx-ar" aria-hidden="true">↓</span>' : ''}<b style="--k:${k}">${esc(x)}</b>`).join('')}</div>`,
    qa: s => `<div class="sx-qa"><div style="--k:0"><i>Q</i><b>${stoPh(s.q)}</b></div><div class="hi" style="--k:2"><i>A</i><b>${stoPh(s.d)}</b></div></div>`,
    flip: () => '<div class="sx-flip" role="img" aria-label="まちがいを、正しい答えに直す"><span class="x">×</span><span class="sx-ar r" aria-hidden="true">→</span><span class="o">○</span></div>',
    ud: s => `<div class="sx-ud">${s.r.map(([l, d], k) => `<div class="${d}" style="--k:${k}"><i aria-hidden="true">${d === 'up' ? '↑' : '↓'}</i><b>${esc(l)}</b><small>${d === 'up' ? 'ふえる' : 'へる'}</small></div>`).join('')}</div>`,
    hours: s => `<div class="sx-hours">${s.r.map(([l, v], k) => `<div style="--k:${k}"><span>${esc(l)}</span><b>${esc(v)}<small>時間</small></b></div>`).join('')}</div>`,
    night: () => `<div class="sx-night"><span class="sx-ic">${ICON.moon}</span><p>${['英単語', '公式', '年号', '漢字'].map((x, k) => `<i style="--k:${k}">${x}</i>`).join('')}</p></div>`
  };
  const stoMs = s => Math.max(4600, Math.min(10000, 2600 + 95 * (s.h.length + s.f.length + (s.big || '').length + (s.s || s.b || []).join('').length + (s.i || s.q || '').length + (s.d && typeof s.d === 'string' ? s.d.length : 0))));
  function storyScr(p) {
    const s = STO.find(x => x.id === p.id);
    if (!s || !storyGot(s)) { stoStop(); cur = { name: 'home', p: {} }; return home(); }
    if (!sto || sto.id !== s.id) { stoStop(); sto = { id: s.id, i: 0, timer: 0, say: false, hold: null, offKey: null }; }
    const my = sto; clearTimeout(my.timer); if (my.offKey) { my.offKey(); my.offKey = null; }
    const n = s.s.length + 1, i = Math.min(my.i, n - 1), last = i === n - 1, sl = last ? null : s.s[i];
    if (last && storyNew(s)) { storySt().seen.push(s.id); save(); }
    const nextS = last ? STO.filter(storyNew)[0] : null;
    const voiceOk = SPK.canSay('ja'), voice = voiceOk && !!S.story.voice;
    const talk = last ? 'さいごまで見てくれて、ありがとう…やってみてね…' : sl.f;
    const read = last ? stoRead(`まとめ。${s.sum}。`) : stoRead(sl.h.replace(/[！？…]+$/, '') + '。' + sl.f);
    const ms = last ? 0 : Math.max(stoMs(sl), voice ? read.length * 170 + 900 : 0);
    const bars = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? (last ? 'done' : 'cur') : ''}"><b style="animation-duration:${ms}ms"></b></i>`).join('');
    // せりふは1文字ずつ出る（読み上げソフトには、まとめて伝える）
    const typed = say(talk).split('').map((c, k) => `<i style="--c:${k}">${esc(c)}</i>`).join('');
    const html = `<div class="shorts sto" style="--sh:${s.hue}" data-i="${i}">
      <div class="sh-top"><div class="sh-bars" aria-hidden="true">${bars}</div>
        <div class="sto-head"><span class="st-av" style="--sh:${s.hue}"><img src="${faceSrc('smile')}" alt="" width="30" height="30"></span><b>ふわりん</b><span class="sub">${mdTxt(s.at)} のお届け</span>
          ${voiceOk ? `<button class="icon-btn sto-b" data-act="stoV" aria-pressed="${voice}" aria-label="声で読む：${voice ? 'オン' : 'オフ'}">${voice ? ICON.vol : ICON.mute}</button>` : ''}<button class="icon-btn sto-b" data-act="stoX" aria-label="とじる">${ICON.x}</button></div></div>
      <div class="sh-stage">
        ${i === 0 ? `<p class="sto-t">${ICON[s.ic]}${esc(s.t)}</p>` : ''}
        ${last
          ? `<div class="sx-end"><span class="sx-ic">${ICON.check}</span><small>きょうのまとめ</small><h2 class="sh-t">${stoPh(s.sum)}</h2><p class="sx-src">参考：${esc(s.src)}</p><p class="sx-src">合う勉強法は人によってちがうよ。ためしてみてね。</p></div>`
          : `${i === 0 ? '' : `<h2 class="sh-t">${stoPh(sl.h)}</h2>`}${STO_ART[sl.a](sl)}${i === 0 ? `<h2 class="sh-t sub1">${stoPh(sl.h)}</h2>` : ''}${sl.note ? `<p class="sx-note">※${esc(sl.note)}</p>` : ''}`}
        <div class="sto-f"><img src="${faceSrc(last ? 'love' : sl.face)}" alt="ふわりん" width="104" height="104" style="--n:${Math.max(2, Math.round(talk.length / 9))}"><div class="bubble" role="text" aria-label="${esc(say(talk))}"><span aria-hidden="true">${typed}</span></div></div>
        ${i > 0 ? '<button class="sto-z l" data-act="stoP" aria-label="前へ"></button>' : ''}${last ? '' : '<button class="sto-z r" data-act="stoN" aria-label="次へ"></button>'}
      </div>
      <div class="sh-foot">${last ? `<button class="btn sh-go" data-act="stoGo">${esc(s.go[1])}</button><button class="btn primary sh-go" data-act="${nextS ? 'stoNext' : 'stoX'}">${nextS ? `次のお届け${ICON.chev}` : 'とじる'}</button>` : '<p class="sh-help">右をタップで次へ・左で前へ・長押しで一時停止</p>'}</div>
    </div>`;
    const step = d => { if (sto !== my) return; const k = i + d; if (k >= n) return; my.i = Math.max(0, k); render(); };
    const shut = () => { stoStop(); back(); };
    return {
      html, docTitle: s.t,
      h: {
        stoX() { shut(); },
        stoP(b, e) { if (e.detail === 0) step(-1); }, // キーボードで押したとき（タップは下の stage で受ける）
        stoN(b, e) { if (e.detail === 0) step(1); },
        stoV() { S.story.voice = !S.story.voice; save(); toast(S.story.voice ? '声をオンにしたよ' : '声をオフにしたよ'); render(); },
        stoGo() { const to = s.go[0]; stoStop(); beep('tap'); go(to); },
        stoNext() { beep('tap'); go('story', { id: nextS.id }, { replace: true }); }
      },
      after() {
        const el = app.querySelector('.sto'); if (!el) return;
        let left = ms, t0 = 0, held = false, spoken = !voice, down = 0, sx = 0, sy = 0;
        const fin = () => {
          if (sto !== my || cur.name !== 'story' || my.i !== i || last || held || left > 0 || !spoken) return;
          if (document.querySelector('.modal-bg:not(.closing)')) { clearTimeout(my.timer); my.timer = setTimeout(fin, 600); return; } // お知らせが出ているあいだは待つ
          step(1);
        };
        const arm = () => { if (last) return; t0 = Date.now(); clearTimeout(my.timer); my.timer = setTimeout(() => { left = 0; fin(); }, Math.max(0, left)); };
        const hold = on => {
          if (on === held) return; held = on; el.classList.toggle('paused', on);
          if (on) { clearTimeout(my.timer); if (t0 && left > 0) left = Math.max(300, left - (Date.now() - t0)); t0 = 0; } else arm();
        };
        my.hold = hold;
        if (my.say) SPK.stopSay();
        my.say = voice;
        if (voice) SPK.play([['ふわりん', 'f', read]], null, 'ja-JP').then(() => { spoken = true; fin(); });
        if (appBg()) hold(true); else arm();
        const stage = el.querySelector('.sh-stage');
        stage.addEventListener('pointerdown', e => { down = Date.now(); sx = e.clientX; sy = e.clientY; hold(true); });
        stage.addEventListener('pointerup', e => {
          if (!down) return; const t = Date.now() - down; down = 0;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (dy > 90 && dy > Math.abs(dx)) { shut(); return; } // 下へスワイプでとじる
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { hold(false); step(dx < 0 ? 1 : -1); return; }
          hold(false);
          if (t < 280) { const r = el.getBoundingClientRect(); step(e.clientX - r.left < r.width * 0.3 ? -1 : 1); }
        });
        stage.addEventListener('pointercancel', () => { down = 0; hold(false); });
        stage.addEventListener('contextmenu', e => e.preventDefault());
        const onKey = e => { if (sto !== my || document.querySelector('.modal-bg:not(.closing)')) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') shut(); };
        document.addEventListener('keydown', onKey);
        my.offKey = () => document.removeEventListener('keydown', onKey);
      }
    };
  }

  // ---------- 勉強みくじ（12/26〜1/5・1日1回） ----------
  const MK = SG.MIKUJI;
  const mikujiOn = () => { const n = nowMd(); return n >= mdNum(MK.from) || n <= mdNum(MK.to); };
  const mkToday = () => (S.miku.d === today() && S.miku.r ? S.miku.r : null);
  let mk = null; // ひいているとちゅう { ph: 'shake' | 'pop', timer }
  function mkDraw() {
    const old = S.miku.r ? JSON.stringify(S.miku.r) : ''; // きのうと同じ言葉は出さない
    const pick = a => { const b = a.filter(x => !old.includes(x)); const c = b.length ? b : a; return c[Math.floor(Math.random() * c.length)]; };
    let w = Math.random() * sum(MK.ranks.map(r => r.w)); const rank = MK.ranks.find(r => (w -= r.w) < 0) || MK.ranks[0];
    const g = +(S.profile && S.profile.grade), lv = rank.lv;
    return {
      n: rank.n, k: rank.k, face: rank.face, no: 1 + Math.floor(Math.random() * 50),
      rows: MK.rows.filter(([id]) => id !== 'juken' || g === 3 || g === 8).map(([id, l]) => [l, pick(MK.t[id][lv])]),
      sub: pick(SG.SUBJECTS.map(x => x.id)), item: pick(MK.item), time: pick(MK.time), word: pick(MK.word[lv])
    };
  }
  const mkSub = r => { const x = SG.SUBJ[r.sub] || SG.SUBJ.ma; return x.id === 'ma' && S.profile && +S.profile.grade === 7 ? '算数' : x.name; };
  const MK_BOX = '<svg class="mk-box" viewBox="0 0 120 170" aria-hidden="true"><g class="mk-stick"><rect x="56" y="6" width="9" height="62" rx="2" fill="#f3d9a4" stroke="#a9762c" stroke-width="1.5"/><rect x="56" y="6" width="9" height="13" rx="2" fill="#d8342f"/></g><path d="M22 44l18-14h40l18 14v104l-18 14H40l-18-14z" fill="#c62f2b"/><path d="M40 30h40l18 14-18 13H40L22 44z" fill="#e8584f"/><path d="M40 57h40v105H40z" fill="#d83c36"/><path d="M80 57l18-13v104l-18 14z" fill="#a82420"/><ellipse cx="60.5" cy="43" rx="8" ry="4.5" fill="#4a1210"/><path d="M22 60l18 13h40l18-13M22 138l18 13h40l18-13" fill="none" stroke="#ffd25e" stroke-width="3"/><rect x="45" y="80" width="30" height="62" rx="4" fill="#fff6e2"/><g fill="#8a1f1b" font-family="inherit" font-weight="900" font-size="15" text-anchor="middle"><text x="60" y="98">み</text><text x="60" y="116">く</text><text x="60" y="134">じ</text></g></svg>';
  function mikujiCard() {
    if (!mikujiOn()) return '';
    const r = mkToday();
    return `<button class="mk-card" data-act="nav" data-to="mikuji"><span class="mk-ci">${MK_BOX}</span><span class="grow"><small>お正月だけ・${mdTxt(MK.to)} まで</small>${r ? `<b>きょうの運勢は「${esc(r.n)}」</b><span>ラッキー教科：${esc(mkSub(r))}　タップで見る</span>` : '<b>勉強みくじ</b><span>きょうの運勢をひいてみよう</span>'}</span>${ICON.chev}</button>`;
  }
  function mikujiScr() {
    if (!mikujiOn()) { cur = { name: 'home', p: {} }; return home(); }
    const r = mk && mk.ph !== 'open' ? null : mkToday(); const opening = !!(mk && mk.ph === 'open');
    if (!r) {
      const ph = mk ? mk.ph : '';
      const body = `<div class="mk-stage ${ph}">
          <p class="mk-k">${mdTxt(MK.from)}〜${mdTxt(MK.to)} だけのお楽しみ</p><h2>勉強みくじ</h2>
          <button class="mk-tap" data-act="draw" aria-label="みくじをひく" ${mk ? 'disabled' : ''}>${MK_BOX}</button>
          ${fuwa(mk ? 'いいのが出ますように…' : 'みくじは1日1回だよ…今日の運勢は、なにかな…', mk ? 'fight' : 'sparkle')}
          <button class="btn primary block mk-go" data-act="draw" ${mk ? 'disabled' : ''}>${mk ? 'ひいています…' : 'みくじをひく'}</button>
        </div>`;
      const draw = () => {
        if (mk || mkToday()) return;
        S.miku = { d: today(), r: mkDraw() }; save(); // ひいたらすぐ保存（ひき直しはできない）
        const my = mk = { ph: 'shake', timer: 0 }; const on = () => mk === my && cur.name === 'mikuji';
        beep('start'); render();
        my.timer = setTimeout(() => {
          if (!on()) return; my.ph = 'pop'; beep('tap'); render();
          my.timer = setTimeout(() => { if (!on()) return; my.ph = 'open'; beep('done'); render(); window.scrollTo(0, 0); mk = null; }, RM ? 300 : 900);
        }, RM ? 300 : 1500);
      };
      return { html: layout({ title: '勉強みくじ', back: true, body }), docTitle: '勉強みくじ', h: { draw } };
    }
    const more = nowMd() !== mdNum(MK.to);
    const body = `<article class="mk-paper${opening ? ' open' : ''}">
        <p class="mk-no">${md(today())}　第 ${esc(r.no)} 番</p>
        <h2 class="mk-rank"><small>運勢</small>${esc(r.n)}</h2><p class="mk-kk">${esc(r.k)}</p>
        <dl>${(r.rows || []).map(([l, t]) => `<div><dt>${esc(l)}</dt><dd>${stoPh(String(t).replace(/。/g, '。|'))}</dd></div>`).join('')}</dl>
        <div class="mk-luck"><div><small>ラッキー教科</small><b>${esc(mkSub(r))}</b></div><div><small>ラッキーアイテム</small><b>${stoPh(r.item)}</b></div><div><small>はかどる時間</small><b>${stoPh(r.time)}</b></div></div>
      </article>
      ${fuwa(r.word, r.face)}
      <button class="btn primary block" data-act="luck">${ICON.pen}${esc(mkSub(r))}を勉強する</button>
      <p class="sub mk-foot">${more ? 'また明日、新しいみくじをひけるよ。' : '今年のみくじは、きょうでおしまい。'}みくじはお楽しみ。いちばんの力は、毎日の勉強だよ。</p>`;
    return { html: layout({ title: '勉強みくじ', back: true, body }), docTitle: '勉強みくじ', h: { luck() { if (SG.SUBJ[r.sub]) S.ui.sub = r.sub; save(); beep('tap'); go('study'); } } };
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
      ? `<button class="big-btn on ${a.running ? '' : 'paused'}${a.cp ? ' cp' : ''}" data-act="nav" data-to="timer" aria-label="タイマーを開く"><span class="big-ring" aria-hidden="true"></span>${ICON.timer}<b class="big-time" data-t="el">${SG.fmtClock(T.elapsed())}</b><span>${a.cp ? `${esc(a.pn || '')}さんと` : LOC[a.loc].name + 'で'}${a.running ? '勉強中' : '一時停止中'}${a.night ? '（徹夜）' : ''}</span><small>タップでタイマーを開く</small></button>`
      : `<button class="big-btn${S.timer.cp && cpReady() && online() ? ' cp' : ''}" data-act="bigStart"><span class="big-ring" aria-hidden="true"></span>${ICON.play}<b>勉強タイマーを<br>始める</b><span>${LOC[S.timer.loc].name}で勉強する${S.timer.night ? '・徹夜モード' : ''}${S.timer.cp && cpReady() && online() ? `・${esc(S.couple.p.name)}さんと` : ''}</span></button>`;
    const locSeg = a ? '' : `<div class="seg loc-seg mini" role="radiogroup" aria-label="勉強する場所">${LOCS.map(l => `<button role="radio" aria-checked="${S.timer.loc === l.id}" class="${S.timer.loc === l.id ? 'on ac' : ''}" data-act="hloc" data-v="${l.id}">${ICON[l.icon]}${l.name}</button>`).join('')}</div>`;
    const body = `
      ${storyTray()}
      <div class="home-greet">${fuwa(`${p.name}、${g}`, face, 'sm')}</div>
      ${mikujiCard()}
      <section class="big-start" aria-label="勉強タイマー">
        ${bigStart}
        ${locSeg}
        ${a ? '' : modeChips(null)}
      </section>
      <section class="card hero">
        <div class="stat-row" style="margin-top:0">
          <div class="stat"><b data-t="today">${SG.fmtDur(tt)}</b><span>今日の勉強</span></div>
          <div class="stat"><b>${av === null ? '—' : SG.fmtDur(av)}</b><span>${T.avgDays() > 1 ? T.avgDays() + '日平均' : '平均'}</span></div>
          <div class="stat"><b>${st}<small style="font-size:12px">日</small></b><span>連続記録</span></div>
        </div>
        <button class="lv-mini" data-act="nav" data-to="profile" aria-label="レベルとプロフィール">${lvBarHtml()}</button>
        ${tgt ? `<div style="margin-top:12px"><div class="row between sub"><span>家での目標 ${SG.fmtDur(tgt * 60000)}</span><span>${Math.min(100, pct(homeT, tgt * 60000))}%</span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.min(100, pct(homeT, tgt * 60000))}%"></i></div></div>` : ''}
      </section>
      <div class="quick q3">
        <button data-act="nav" data-to="study"><span class="qi">${ICON.book}</span><b>勉強する</b><span>解説と問題</span></button>
        <button data-act="nav" data-to="weak"><span class="qi">${ICON.chart}</span><b>苦手を見る</b><span>苦手率</span></button>
        <button data-act="nav" data-to="schedule"><span class="qi">${ICON.cal}</span><b>予定</b><span>${nn ? `${nn.now ? 'いま' : 'つぎ'}：${esc(nn.s.name)}` : '1日の予定'}</span></button>
      </div>
      ${SG.valley.card()}
      ${nn ? `<section class="card tight"><div class="row"><span class="sdot" style="background:${nn.s.color};width:12px;height:36px;border-radius:6px"></span><div class="grow"><div class="sub">${nn.now ? 'いまの予定' : 'つぎの予定'}</div><b>${esc(nn.s.name)}</b></div><span class="tag ${nn.now ? 'ac' : ''}">${hm(nn.s.start)}〜${hm(nn.s.end)}</span></div></section>` : ''}
      <div class="sec-title">苦手な単元</div>
      ${weakUnits.length ? weakUnits.map(({ u, w }) => `<button class="list-btn" data-act="weakUnit" data-u="${u.id}"><span class="unit-ico" style="background:${subColor(u.sub)};color:${subInk(u.sub)};width:36px;height:36px;font-size:14px">${SG.SUBJ[u.sub].short}</span><span class="grow"><b style="display:block">${esc(SG.UNIT_NAMES[u.id])}</b><span class="sub">${uSubName(u)}・${SG.gradeLabel(u)}${wrongOf(u.id).length ? `・復習 ${wrongOf(u.id).length}問` : ''}</span></span><span class="pc ${pcCls(w)}" style="font-weight:900">${w}%</span>${ICON.chev}</button>`).join('') : `<div class="card empty">${fuwa('スタディーズをプレイすると、苦手な単元がここに出るよ…', 'question', 'sm')}</div>`}
      ${recent.length ? `<div class="sec-title">さいきんの結果</div><section class="card tight">${recent.map(s => `<div class="kv"><span class="row" style="gap:8px"><span class="sdot" style="background:${subColor(s.s)}"></span><span>${esc(SG.UNIT_NAMES[s.u] || s.u)}${s.rv ? ' <span class="tag">復習</span>' : ''}</span></span><span class="row" style="gap:8px"><span class="sub">${s.c}/${s.n}</span><b style="width:22px;text-align:center">${s.rank}</b></span></div>`).join('')}</section>` : ''}`;
    return {
      html: layout({ head: `<div class="brand grow"><img src="img/icon-192.png" alt="" width="30" height="30"><h1>Study <b>Go</b></h1></div><button class="me-chip" data-act="nav" data-to="profile" aria-label="プロフィール（Lv.${myLv()}）">${avatarHtml({ size: 30, noDeco: true })}<b>Lv.${myLv()}</b></button><button class="icon-btn" data-act="nav" data-to="settings" aria-label="設定">${ICON.gear}</button>`, body }),
      h: {
        weakUnit(b) { go('weakUnit', { u: b.dataset.u }); },
        story(b) { beep('tap'); go('story', { id: b.dataset.id }); },
        hloc(b) { S.timer.loc = b.dataset.v; save(); beep('tap'); render(); },
        tnight() { if (!T.a) nightToggle(); },
        tcp() { if (!T.a) cpToggle(); },
        bigStart() { timerStart(true); }
      }
    };
  }

  // ================= study (unit list) =================
  function study() {
    const sub = S.ui.sub || 'ma';
    const grade = S.ui.grade || (S.profile && S.profile.grade) || 1;
    const G = [[7, '小学生']].concat(sub === 'so' ? [[1, '地理'], [2, '歴史'], [3, '公民'], [9, '特別（入試）']]
      : [[1, '中1'], [2, '中2'], [3, '中3'], [9, sub === 'en' || sub === 'sc' ? '特別（入試）' : '入試']]).concat([[8, '高校'], ['all', 'すべて']]);
    const units = SG.UNITS.filter(u => u.sub === sub && (grade === 'all' || u.grade === grade || (u.grade === 0 && grade !== 9 && grade !== 7 && grade !== 8)));
    // 高校は科目ごとに見出しをつける
    let lastField = null;
    const cardsHtml = units.map(u => { let h = ''; if (grade === 8 && u.field !== lastField) { lastField = u.field; h = `<h3 class="unit-grp">${esc(u.field)}</h3>`; } return h + unitCard(u); }).join('');
    const subName = s => (s.id === 'ma' && grade === 7 ? '算数' : s.name);
    const body = `
      ${online() ? '' : `<p class="off-banner">${ICON.wifiOff}<span>オフラインのため、アンダースタンドとスタディーズは使えないよ</span></p>`}
      <div class="seg subj-tabs" role="tablist">${SG.SUBJECTS.map(s => `<button role="tab" aria-selected="${s.id === sub}" class="${s.id === sub ? 'on ac' : ''}" data-act="sub" data-v="${s.id}">${subName(s)}</button>`).join('')}</div>
      <div class="chips" role="tablist">${G.map(([v, l]) => `<button class="chip ${String(grade) === String(v) ? 'on' : ''}" data-act="grade" data-v="${v}">${l}</button>`).join('')}</div>
      ${grade === 7 ? '<p class="sub" style="margin:4px 2px 10px">小学3〜6年生の基礎の問題だよ。応用モードはまだないよ。</p>' : ''}
      ${grade === 8 ? '<p class="sub" style="margin:4px 2px 10px">高校の科目ごとの、基本から入試の入り口までの問題だよ。学校で選ぶ科目だけやればOK。応用モードはまだないよ。</p>' : ''}
      ${sub === 'ja' && grade !== 9 && grade !== 7 && grade !== 8 && grade !== 'all' ? '<p class="sub" style="margin:4px 2px 10px">国語の単元は全学年共通だよ</p>' : ''}
      ${sub === 'so' && grade !== 9 && grade !== 7 && grade !== 8 && grade !== 'all' ? `<p class="sub" style="margin:4px 2px 10px">${['', '地理的分野（主に中1〜中2）', '歴史的分野（主に中1〜中3）', '公民的分野（主に中3）'][grade] || ''}</p>` : ''}
      ${units.length ? cardsHtml : '<div class="empty">この学年の単元はないよ</div>'}`;
    return {
      html: layout({ title: '勉強', body }), docTitle: '勉強',
      // 選んでいる学年のボタン（右はしの「高校」など）が画面の外にあるときは、見えるところまで横にずらす
      after() { const c = app.querySelector('.chips'), on = c && c.querySelector('.chip.on'); if (on && on.offsetLeft + on.offsetWidth > c.clientWidth) c.scrollLeft = on.offsetLeft - 16; },
      h: {
        sub(b) { S.ui.sub = b.dataset.v; save(); render(); },
        grade(b) { const v = b.dataset.v; S.ui.grade = v === 'all' ? 'all' : +v; save(); render(); },
        und(b) { go('understand', { u: b.dataset.u, i: 0 }); },
        play(b) { startQuiz(b.dataset.u, false); },
        review(b) { startQuiz(b.dataset.u, true); },
        essay(b) { startQuiz(b.dataset.u, false, { essay: true }); },
        adv(b) { startQuiz(SG.advId(b.dataset.u), false); },
        advLock(b) { const u = SG.UNIT[b.dataset.u]; modal({ title: '応用モード', body: `${fuwa(`「${u.short || u.name}」のスタディーズで B ランク以上（70点以上）をとると、むずかしい応用問題に挑戦できるようになるよ…`, 'question', 'sm')}`, buttons: [{ label: 'スタディーズをする', cls: 'primary', act: () => { startQuiz(u.id, false); } }, { label: 'とじる' }] }); }
      }
    };
  }
  function unitCard(u) {
    const w = unitWeak(u.id); const wr = wrongOf(u.id).length; const ss = sessionsOf(s => s.u === u.id);
    const best = ss.length ? Math.max(...ss.map(s => s.sc || pct(s.c, s.n))) : null;
    return `<article class="unit">
      <div class="unit-head"><span class="unit-ico" style="background:${subColor(u.sub)};color:${subInk(u.sub)}">${SG.SUBJ[u.sub].short}</span><div class="grow"><h3>${esc(u.name)}</h3><div class="meta"><span class="tag">${SG.gradeLabel(u)}</span>${u.field ? `<span class="tag">${u.field}</span>` : ''}<span class="tag">${u.nq || u.n}問</span>${u.nyushi ? '<span class="tag warn">毎回20問</span>' : ''}${u.speak ? '<span class="tag warn">話して答える</span>' : u.listen ? '<span class="tag warn">聞いて答える</span>' : ''}${w !== null ? `<span class="tag ${w >= 50 ? 'ng' : w >= 25 ? 'warn' : 'ok'}">苦手率 ${w}%</span>` : ''}${wr ? `<span class="tag ac">復習 ${wr}問</span>` : ''}</div></div></div>
      ${ss.length ? `<div class="prog"><span>ベスト</span><div class="bar"><i style="width:${best}%"></i></div><span>${best}点</span></div>` : ''}
      <div class="acts">
        <button class="btn" data-act="und" data-u="${u.id}" ${u.und ? '' : 'disabled'}>${ICON.eye}${u.und ? 'アンダースタンド' : '解説は非対応'}</button>
        <button class="btn primary" data-act="play" data-u="${u.id}">${u.speak ? ICON.mic + 'テストを受ける' : u.listen ? ICON.vol + 'テストを受ける' : ICON.pen + 'スタディーズ'}</button>
      </div>
      ${u.speak ? '<p class="sub" style="margin:8px 2px 0">音声を聞いて、マイクで英語を話して答えるよ（1問3点・10問）。マイクが使えないときはキーボードで答えてもOK。</p>' : u.listen ? '<p class="sub" style="margin:8px 2px 0">会話や放送のあとに読まれる質問（Question）を聞いて、ア〜エから答えを選ぶよ（20題・25問）。音声は1題につき2回まで聞けるよ。</p>' : ''}
      ${u.essay ? `<button class="btn sm ghost block" style="margin-top:8px" data-act="essay" data-u="${u.id}">${ICON.pen}自由英作文だけ練習（3問）</button>` : ''}
      ${wr ? `<button class="btn sm ghost block" style="margin-top:8px" data-act="review" data-u="${u.id}">${ICON.refresh}まちがえた問題だけ復習（${wr}問）</button>` : ''}
      ${advRow(u)}
    </article>`;
  }
  // 応用モード（スタディーズで B ランク以上をとると解放）
  function advRow(u) {
    if (u.elem || u.hs || oralU(u)) return ''; // 小学生・高校とスピーキング・リスニングは基礎のみ
    const aid = SG.advId(u.id);
    if (!S.lv.adv[u.id]) return `<button class="adv-btn lock" data-act="advLock" data-u="${u.id}">${ICON.lock}<span class="grow"><b>応用モード</b><small>スタディーズで B ランク以上をとると解放</small></span></button>`;
    const ss = sessionsOf(s => s.u === aid); const best = ss.length ? Math.max(...ss.map(s => s.sc || 0)) : null; const wa = wrongOf(aid).length;
    return `<button class="adv-btn" data-act="adv" data-u="${u.id}">${ICON.flame}<span class="grow"><b>応用モード</b><small>むずかしい応用問題 ${SG.ADV_N}問・毎回10問${wa ? `・復習 ${wa}問` : ''}</small></span>${best !== null ? `<span class="adv-best">${best}<small>点</small></span>` : '<span class="tag adv">NEW</span>'}</button>`;
  }

  // ================= understand =================
  const UFACES = ['smile', 'wink', 'grin', 'normal', 'smug', 'love', 'sparkle'];
  function understand(p) {
    const u = SG.UNIT[p.u]; const sl = SG.LESSONS[p.u] || [];
    const i = Math.max(0, Math.min(p.i || 0, sl.length - 1)); const s = sl[i];
    if (!s) return { html: layout({ title: 'アンダースタンド', back: true, body: '<div class="empty">解説がありません</div>' }) };
    const last = i === sl.length - 1;
    const body = `<div class="slides-wrap">
      <div class="row" style="gap:8px;margin-top:4px"><span class="sdot" style="background:${subColor(u.sub)}"></span><span class="sub">${uSubName(u)}・${esc(u.name)}</span></div>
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
    if (q.w === 'speak') return { q, mode: 'speak', plays: 0 };
    if (q.w === 'listen') return { q, mode: 'listen', plays: 0, sel: [] };
    if (q.w === 'fill') return { q, mode: 'fill', vals: {} };
    if (q.mode === 'input' && !q.w) return { q, mode: 'input' }; // 応用モード：記述式
    const ch = ensureChoices(q);
    let mode;
    if (q.mode === 'choice') mode = 'choice';
    else if (q.w === 'order' && q.mode === 'order') mode = 'order';
    else if (q.w === 'order') mode = ch.length >= 2 && R.chance(0.5) ? 'choice' : 'order';
    else mode = R.chance(0.5) ? 'choice' : 'input';
    if (mode === 'choice' && ch.length < 1) mode = q.w === 'order' ? 'order' : 'input';
    const it = { q, mode };
    if (mode === 'choice') it.opts = R.shuffle([String(q.a)].concat(ch));
    if (mode === 'order') { const src = q.order.concat(q.extra || []); let t = R.shuffle(src); for (let k = 0; k < 5 && t.join(' ') === q.order.join(' '); k++) t = R.shuffle(src); it.tiles = t; it.picked = []; }
    return it;
  }
  // スタディーズに入る前の、まん中のクルクル（出ているあいだに問題を作る）
  const LOAD_MS = 800;
  let qLoad = null; // { el }
  function qLoadEnd() { if (!qLoad) return; const el = qLoad.el; qLoad = null; if (RM || typeof el.animate !== 'function') { el.remove(); return; } el.style.pointerEvents = 'none'; anim(el, [{ opacity: 1 }, { opacity: 0 }], 220, EASE_OUT, { fill: 'forwards' }); setTimeout(() => el.remove(), 230); }
  function startQuiz(uid, reviewOnly, opt) {
    if (qLoad) return;
    if (!online()) { offlineModal('スタディーズ'); return; }
    if (reviewOnly && !wrongOf(uid).some(id => SG.byId(id))) { toast('復習する問題はないよ'); return; }
    const el = document.createElement('div'); el.className = 'qload'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="ql-c"><span class="ql-ring" aria-hidden="true"></span><img src="${faceSrc('fight')}" alt="" width="64" height="64"></div><b>問題を準備しているよ…</b>`;
    document.body.appendChild(el); anim(el, [{ opacity: 0 }, { opacity: 1 }], 200, EASE_OUT);
    const my = qLoad = { el }, from = cur, who = me, t0 = Date.now(); const ok = () => qLoad === my && cur === from && me === who;
    setTimeout(() => {
      if (!ok()) { if (qLoad === my) qLoadEnd(); return; }
      let q = null; try { q = makeQuiz(uid, reviewOnly, opt); } catch (e) { qLoadEnd(); throw e; }
      setTimeout(() => {
        if (!ok() || !q) { if (qLoad === my) qLoadEnd(); return; }
        q.start = Date.now(); quiz = q;
        beep('start');
        go('quiz', {}, { replace: cur.name === 'result' || cur.name === 'quiz' });
        qLoadEnd();
      }, Math.max(0, LOAD_MS - (Date.now() - t0)));
    }, 60);
  }
  function makeQuiz(uid, reviewOnly, opt) {
    opt = opt || {};
    const u = SG.UNIT[uid]; const bank = SG.bank(uid);
    const wrong = wrongOf(uid);
    let main = [], rev = [];
    const keys = new Set();
    const seenIds = new Set(S.study.seen[uid] || []);
    const fresh = list => R.shuffle(list).sort((a, b) => (seenIds.has(a.id) ? 1 : 0) - (seenIds.has(b.id) ? 1 : 0));
    if (opt.essay) {
      main = fresh(bank.filter(q => q.w === 'essay')).slice(0, 3);
      if (!main.length) return null;
    } else if (oralU(u) && !reviewOnly) {
      main = bank.slice(); // スピーキング・リスニングテスト：10題を順番どおりに
    } else if (reviewOnly) {
      main = R.shuffle(wrong).slice(0, 20).map(id => SG.byId(id)).filter(Boolean);
      if (!main.length) return null;
    } else {
      const n = u.adv ? 10 : u.nyushi ? 20 : R.int(10, 20);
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
    return { uid, review: !!reviewOnly, essayOnly: !!opt.essay, items, i: 0, start: Date.now(), done: false, nMain: main.length };
  }
  function confirmQuit(yes) {
    modal({ title: '問題をやめる？', body: fuwa('いまやめると、この回の結果は記録されないよ…', 'sad', 'sm'), buttons: [{ label: '続ける', cls: 'primary' }, { label: 'やめる', cls: 'danger', act: () => { quiz = null; yes(); } }] });
  }
  function quizScreen() {
    if (!quiz) return { html: layout({ title: 'スタディーズ', back: true, body: '<div class="empty">問題がありません</div>' }) };
    const u = SG.UNIT[quiz.uid]; const it = quiz.items[quiz.i]; const q = it.q; const N = quiz.items.length;
    const keyset = u.sub === 'ja' ? KEYS.ja : KEYS.other;
    const isEn = u.sub === 'en';
    const modeLbl = { choice: '選択式', input: '記述式', order: '並べかえ', essay: '自由英作文', speak: 'スピーキング', listen: 'リスニング', fill: q.fig ? '図に書き込み' : '連問（すべて正解で得点）' }[it.mode];
    const isFill = it.mode === 'fill';
    const nExtra = (q.extra || []).length;
    let area = '';
    if (it.mode === 'speak') {
      area = speakArea(it);
    } else if (it.mode === 'listen') {
      area = listenArea(it);
    } else if (it.mode === 'essay') {
      const cnt = SG.essay.counts(it.user || '');
      area = `<div class="essay-box">
        <textarea id="ans" class="input essay-in" data-in="ein" rows="8" placeholder="ここに英語で書いてね（例：I like summer the best. ...）" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="英作文" ${it.answered ? 'disabled' : ''}>${esc(it.user || '')}</textarea>
        <div class="essay-count" aria-live="polite"><span data-ec="w">${cnt.w}</span> 語・<span data-ec="s">${cnt.s}</span> 文</div></div>`;
    } else if (it.mode === 'choice') {
      area = `<div class="choices">${it.opts.map((c, k) => `<button class="choice" data-act="pick" data-k="${keyset[k]}" data-i="${k}" ${it.answered ? 'disabled' : ''}>${fmt(withUn(q, c))}</button>`).join('')}</div>`;
    } else if (isFill && q.fig) {
      area = `<p class="sub fill-note">図の中の四角に答えを書きこんでね（ひらがな・カタカナでもOK）</p>`;
    } else if (isFill) {
      const PH = { kana: '答えを入力（ひらがなでもOK）', ja: '答えを入力', en: '英語で入力', num: '数字で入力', math: '答えを入力' };
      area = `<div class="mparts">${(q.blanks || []).map((b, j) => { const st = it.answered && it.res ? (it.res[j] ? ' ok' : ' ng') : ''; return `<label class="mpart${st}"><span class="mq"><b class="mk">（${esc(b.k)}）</b>${fmt(b.q || '')}</span><span class="mrow"><input class="input fbox minp" data-k="${esc(b.k)}" data-in="fin" data-key="fkey" value="${esc(it.vals[b.k] || '')}" placeholder="${PH[b.inp || 'kana']}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" ${b.inp === 'num' ? 'inputmode="decimal"' : ''} aria-label="（${esc(b.k)}）の答え" ${it.answered ? 'disabled' : ''}>${b.un ? `<span class="un">${esc(b.un)}</span>` : ''}</span></label>`; }).join('')}</div>`;
    } else if (it.mode === 'order') {
      area = `<div class="order-ans${q.sep ? ' seq' : ''}" id="oa" data-empty="${q.sep ? '古いものから順にタップしてならべよう' : nExtra ? 'ここに単語をならべよう（使わない語が1つ）' : 'ここに単語をならべよう'}">${it.picked.map((ti, k) => `<button class="tile" data-act="unpick" data-k="${k}">${esc(it.tiles[ti])}</button>`).join(q.sep ? '<span class="seq-ar" aria-hidden="true">→</span>' : '')}</div><div class="order-pool">${it.tiles.map((t, k) => `<button class="tile ${it.picked.includes(k) ? 'used' : ''}" data-act="tpick" data-k="${k}">${esc(t)}</button>`).join('')}</div>`;
    } else {
      const inp = q.inp || 'math';
      const ph = { math: u.elem ? '答えを入力（例：12、3/4）' : '答えを入力（例：3/4、x = 2）', en: '英語で入力', kana: 'ひらがなで入力', ja: '答えを入力', num: '数字で入力' }[inp];
      const un = inp === 'num' && q.un ? `<span class="un" aria-hidden="true">${esc(q.un)}</span>` : '';
      area = `<div class="answer-in${un ? ' has-un' : ''}"><input id="ans" class="input" data-key="akey" placeholder="${ph}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${inp === 'math' ? 'inputmode="text"' : inp === 'num' ? 'inputmode="decimal"' : ''} aria-label="答え${q.un && inp === 'num' ? '（単位：' + esc(q.un) + '）' : ''}" value="${esc(it.user || '')}" ${it.answered ? 'disabled' : ''}>${un}</div>
        ${inp === 'math' && !it.answered ? (u.elem ? keypadElem() : keypadHtml(q)) : ''}
        ${inp === 'kana' ? '<p class="sub" style="margin:6px 2px 0">カタカナで入力しても大丈夫だよ</p>' : ''}
        ${inp === 'num' ? '<p class="sub" style="margin:6px 2px 0">数字だけでOK（単位をつけても大丈夫）</p>' : ''}`;
    }
    const fb = it.answered ? feedbackHtml(it) : '';
    const body = `
      <div class="qtop"><button class="icon-btn" data-act="quit" aria-label="やめる">${ICON.x}</button><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${quiz.i + 1}"><i style="width:${(quiz.i + (it.answered ? 1 : 0)) / N * 100}%"></i></div><span class="qnum">${quiz.i + 1}/${N}</span></div>
      <div class="mode-tag"><span class="tag" style="background:${subColor(u.sub)};color:${subInk(u.sub)}">${uSubName(u)}</span><span class="tag">${esc(q.tag || u.name)}</span><span class="tag ac">${modeLbl}</span>${q.adv ? '<span class="tag adv">応用</span>' : ''}${it.rv ? '<span class="tag warn">復習</span>' : ''}</div>
      <section class="qcard">
        ${q.passage ? `<div class="passage-h">本文</div><div class="passage ${isEn ? 'en' : ''}">${fmt(q.passage)}</div>` : ''}
        ${q.w === 'speak' || q.w === 'listen' ? `<div class="spk-title">No.${q.no}　${esc(q.title)}</div>` : ''}
        <div class="qtext">${fmt(q.q)}</div>
        ${isFill && q.fig ? fillFig(it) : q.fig ? `<div class="fig">${SG.fig.render(q.fig)}</div>` : ''}
      </section>
      ${area}
      ${it.hint && !it.answered ? `<div class="hint-box">${fuwa(q.hint || 'まずは問題文をゆっくり読んでみよう…', 'question', 'sm')}</div>` : ''}
      ${fb}
      <div class="qfoot">
        ${it.answered ? `<button class="btn primary" data-act="nextQ" id="nextQ">${quiz.i + 1 >= N ? '結果を見る' : '次の問題へ'}</button>` : `
          <button class="btn" data-act="hint" ${it.hint ? 'disabled' : ''}>${ICON.bulb}ヒント</button>
          ${it.mode !== 'choice' ? `<button class="btn primary" data-act="submit">${it.mode === 'essay' || it.mode === 'speak' ? '採点する' : it.mode === 'listen' ? '答え合わせ' : '答える'}</button>` : ''}`}
      </div>`;
    return {
      html: layout({ head: `<h1>${esc(SG.UNIT_NAMES[u.id])}</h1>`, nav: false, body }), docTitle: 'スタディーズ',
      h: {
        spkPlay() { spkPlayItem(it); },
        spkMic() { spkMicToggle(it); },
        sin(el) { it.user = el.value; },
        spkScript() { spkListen(it, spkLines(q)); },
        spkModel() { spkListen(it, [['', 'n', q.a]]); },
        lsnPick(b) { if (it.answered) return; it.sel[+b.dataset.s] = +b.dataset.i; beep('tap'); render(); },
        quit() { confirmQuit(() => { const prev = hist.pop(); cur = prev || { name: 'study', p: {} }; navHint = 'pop'; render(); window.scrollTo(0, 0); }); },
        pick(b) { if (it.answered) return; const c = it.opts[+b.dataset.i]; answer(it, c, c === String(q.a)); },
        tpick(b) { if (it.answered) return; const k = +b.dataset.k; if (!it.picked.includes(k)) it.picked.push(k); beep('tap'); render(); },
        unpick(b) { if (it.answered) return; it.picked.splice(+b.dataset.k, 1); render(); },
        hint() { it.hint = true; beep('tap'); const v = app.querySelector('#ans'); if (v && !isFill) it.user = v.value; if (isFill) keepFill(it); render(); const hb = app.querySelector('.hint-box'); if (hb) hb.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
        key(b) { const v = app.querySelector('#ans'); if (!v) return; const k = b.dataset.k; const s = v.selectionStart ?? v.value.length, e = v.selectionEnd ?? v.value.length; if (k === 'BS') { if (s === e && s > 0) { v.value = v.value.slice(0, s - 1) + v.value.slice(e); v.setSelectionRange(s - 1, s - 1); } else { v.value = v.value.slice(0, s) + v.value.slice(e); v.setSelectionRange(s, s); } } else { v.value = v.value.slice(0, s) + k + v.value.slice(e); v.setSelectionRange(s + k.length, s + k.length); } v.focus(); },
        akey(b, e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); H.submit(); } },
        fin(el) { it.vals[el.dataset.k] = el.value; },
        fkey(b, e) {
          if (e.key !== 'Enter' || e.isComposing) return;
          e.preventDefault(); keepFill(it);
          const bs = [...app.querySelectorAll('.fbox')]; const k = bs.indexOf(b);
          const nx = bs.slice(k + 1).concat(bs.slice(0, k)).find(x => !x.value.trim());
          if (nx) nx.focus(); else H.submit();
        },
        ein(el) { it.user = el.value; const c = SG.essay.counts(el.value); const w = app.querySelector('[data-ec="w"]'), sN = app.querySelector('[data-ec="s"]'); if (w) w.textContent = c.w; if (sN) sN.textContent = c.s; },
        submit() {
          if (it.answered) return;
          if (it.mode === 'speak') {
            const v = app.querySelector('#ans'); const val = (v ? v.value : it.user || '').trim();
            if (!SG.speak.words(val).length) { toast(spkMicOk() ? 'マイクをタップして、英語で答えてね' : '英語で答えを入力してね'); return; }
            spkStop();
            it.sg = SG.speak.grade(q, val); it.pts = it.sg.pts;
            answer(it, val, it.sg.ok);
            return;
          }
          if (it.mode === 'listen') {
            const qs = q.qs; const miss = qs.findIndex((x, k) => it.sel[k] == null);
            if (miss >= 0) { toast(!(it.plays > 0 || it.noTts) ? 'まず音声を聞こう' : qs.length > 1 ? `Question ${miss + 1} にも答えてね` : 'ア〜エから答えを選んでね'); return; }
            spkStop();
            it.res = qs.map((x, k) => it.sel[k] === x.a); it.pts = it.res.filter(Boolean).length; it.max = qs.length;
            answer(it, qs.map((x, k) => (qs.length > 1 ? `（${k + 1}）` : '') + SG.listen.K[it.sel[k]]).join(' '), it.res.every(Boolean));
            return;
          }
          if (it.mode === 'essay') {
            const v = app.querySelector('#ans'); const val = v ? v.value : '';
            if (SG.essay.counts(val).w < 3) { toast('英語で文章を書いてね'); if (v) v.focus(); return; }
            it.essay = SG.essay.grade(q, val);
            answer(it, val, it.essay.ok);
            return;
          }
          if (isFill) {
            keepFill(it);
            const bl = q.blanks || [];
            const miss = bl.find(b => !String(it.vals[b.k] || '').trim());
            if (miss) { toast(q.fig ? `（${miss.k}）にも書きこんでね` : `（${miss.k}）にも答えてね`); const el = app.querySelector(`.fbox[data-k="${miss.k}"]`); if (el) el.focus(); return; }
            it.res = bl.map(b => !!SG.check({ a: b.a, acc: b.acc || [], inp: b.inp || 'kana' }, String(it.vals[b.k])));
            answer(it, bl.map(b => `${b.k} ${String(it.vals[b.k]).trim()}`).join('・'), it.res.every(Boolean));
            return;
          }
          if (it.mode === 'order') {
            const need = it.tiles.length - nExtra;
            if (it.picked.length !== need) { toast(nExtra ? (it.picked.length > need ? `使わない語が${nExtra}つあるよ。${need}語でならべてね` : `${need}語をならべてね（使わない語が${nExtra}つ）`) : q.sep ? 'すべてならべてね' : 'すべての単語をならべてね'); return; }
            if (q.sep) { const s = it.picked.map(k => it.tiles[k]).join(q.sep); answer(it, s, s === String(q.a)); return; }
            const end = /[?？]$/.test(q.a) ? '?' : '.';
            const s = it.picked.map(k => it.tiles[k]).join(' ') + end;
            answer(it, s, SG.normEn(s) === SG.normEn(q.a));
          } else {
            const v = app.querySelector('#ans'); const val = v ? v.value : '';
            if (!val.trim()) { toast('答えを入力してね'); if (v) v.focus(); return; }
            answer(it, val, SG.check(q, val));
          }
        },
        nextQ() { spkStop(); if (quiz.i + 1 >= quiz.items.length) finishQuiz(); else { quiz.i++; render(); window.scrollTo(0, 0); focusAns(); } }
      },
      after() { if (!it.answered) focusAns(true); else { const n = app.querySelector('#nextQ'); if (n) n.focus({ preventScroll: true }); } }
    };
  }
  function focusAns(soft) { if (app.querySelector('.spk')) return; const v = app.querySelector('#ans') || app.querySelector('.fbox'); if (v && !(soft && 'ontouchstart' in window)) v.focus({ preventScroll: true }); }
  // 図に書き込み：図の上に記入らんを重ねる
  function keepFill(it) { app.querySelectorAll('.fbox').forEach(el => { it.vals[el.dataset.k] = el.value; }); }
  function fillFig(it) {
    const q = it.q; const sp = SG.fig.spots(q.fig); const bl = {}; (q.blanks || []).forEach((b, j) => { bl[b.k] = j; });
    return `<div class="fig fill-fig"><div class="fill-wrap${q.fig.t === 'map' ? '' : ' sm'}">${SG.fig.render(q.fig)}${sp.map(p => {
      const j = bl[p.k]; const st = it.answered && it.res ? (it.res[j] ? ' ok' : ' ng') : '';
      return `<label class="fspot${st}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%"><span class="fk">${esc(p.k)}</span><input class="fbox" data-k="${esc(p.k)}" data-in="fin" data-key="fkey" value="${esc(it.vals[p.k] || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="（${esc(p.k)}）に書きこむ答え" ${it.answered ? 'disabled' : ''}></label>`;
    }).join('')}</div></div>`;
  }
  function keypadElem() {
    return `<div class="keypad" aria-label="記号の入力補助">${['.', '/', ':'].map(k => `<button type="button" data-act="key" data-k="${k}" aria-label="${k === '/' ? '分数の線' : k === ':' ? '比の記号' : '小数点'}">${k}</button>`).join('')}<button type="button" class="wide" data-act="key" data-k="BS" aria-label="1文字消す">⌫ 消す</button></div><p class="sub" style="margin:6px 2px 0">分数は 3/4 のように「/」で入力してね（帯分数は仮分数になおしてね）。比は 2:3 のように入力するよ。</p>`;
  }
  function keypadHtml(q) {
    const vars = uniq((SG.plain(q.a).match(/[a-z]/g) || []).filter(c => 'xyabnmpikt'.includes(c))).slice(0, 3);
    // 高校の答えで使う記号（<・>・³）は、その答えにあるときだけ出す
    const more = ['<', '>', '³', 'π'].filter(c => String(q.a).includes(c));
    const keys = ['−', '+', '×', '÷', '/', '=', '(', ')', ',', '²', '√', '±', '.', ':', '≦', '≧', '°'].concat(more).concat(vars.length ? vars : ['x', 'y']);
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
    if (it.mode === 'speak' && it.sg) return speakFeedback(it, m);
    if (it.mode === 'listen' && it.res) return listenFeedback(it, m);
    if (it.mode === 'fill' && it.res) {
      const list = `<ul class="fill-list">${(q.blanks || []).map((b, j) => `<li class="${it.res[j] ? 'ok' : 'ng'}">${it.res[j] ? ICON.check : ICON.x}<span><b>（${esc(b.k)}）${esc(b.a)}${esc(b.un || '')}</b>${it.res[j] ? '' : `<small>あなたの答え：${esc(String(it.vals[b.k] || '').trim())}</small>`}</span></li>`).join('')}</ul>`;
      if (it.ok) return `<div class="feedback ok" role="status"><h3>${ICON.check}${m[0]}</h3>${list}${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}</div>`;
      return `<div class="feedback ng" role="status"><h3>${ICON.x}不正解</h3>${list}${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}<div style="margin-top:10px">${fuwa(m[0] + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div></div>`;
    }
    if (it.ok) return `<div class="feedback ok" role="status"><h3>${ICON.check}${m[0]}</h3>${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}</div>`;
    return `<div class="feedback ng" role="status"><h3>${ICON.x}不正解</h3><div class="sub">正しい答え</div><div class="ans">${fmt(withUn(q, q.a))}</div>${it.mode !== 'choice' && it.user ? `<div class="sub" style="margin-top:4px">あなたの答え：${esc(it.user)}</div>` : ''}${q.exp ? `<div class="exp">${fmt(q.exp)}</div>` : ''}<div style="margin-top:10px">${fuwa(m[0] + 'この問題は次回の復習に入れておくね…', m[1], 'sm')}</div></div>`;
  }
  function finishQuiz() {
    const z = quiz; z.done = true;
    const items = z.items; const n = items.length; const c = items.filter(x => x.ok).length; const h = items.filter(x => x.hint).length;
    const isSp = !!(SG.UNIT[z.uid] && SG.UNIT[z.uid].speak), isLs = !!(SG.UNIT[z.uid] && SG.UNIT[z.uid].listen); const pt = items.reduce((a, x) => a + (x.pts || 0), 0);
    const pm = isSp ? n * 3 : isLs ? items.reduce((a, x) => a + (x.max || 1), 0) : n;
    const raw = n ? (isSp || isLs ? pt / pm * 100 : c / n * 100) : 0; const score = Math.max(0, Math.round(raw - h * 1.5));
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
    if (isSp) { ses.sp = 1; ses.pt = pt; }
    if (isLs) { ses.ls = 1; ses.pt = pt; ses.pm = pm; }
    if (u.adv) ses.adv = 1;
    // 経験値：その日はじめてプレイした単元はそのまま、2回目からは半分
    const dk = today(); const pk = dk + '|' + z.uid; const cnt = S.lv.plays[pk] || 0;
    Object.keys(S.lv.plays).forEach(k => { if (!k.startsWith(dk + '|')) delete S.lv.plays[k]; });
    S.lv.plays[pk] = cnt + 1;
    const xp = cnt ? Math.ceil(RANK_XP[rank] / 2) : RANK_XP[rank];
    const exp0 = S.lv.exp, before = myLv(); S.lv.exp += xp; const after = myLv();
    ses.xp = xp; if (cnt) ses.x2 = 1;
    // 応用モードの解放（ふつうのスタディーズで B ランク以上）
    let unlock = false;
    if (!u.adv && !u.elem && !u.hs && !oralU(u) && !z.review && !z.essayOnly && ADV_OK.includes(rank) && !S.lv.adv[z.uid]) { S.lv.adv[z.uid] = 1; unlock = true; }
    S.study.sessions.push(ses); if (S.study.sessions.length > 800) S.study.sessions = S.study.sessions.slice(-800);
    save(); beep('done');
    go('result', { ses, items: items.map(x => ({ q: x.q, ok: x.ok, user: x.user })), xp: { xp, cnt, exp0, before, after }, unlock }, { replace: true });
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
        <p class="score-line"><b style="font-size:22px">${s.sc}</b> 点　<span class="sub">${s.sp ? `得点 ${s.pt} / ${s.n * 3}・合格 ${s.c} / ${s.n}問` : s.ls ? `正解 ${s.pt} / ${s.pm}問` : `正解 ${s.c} / ${s.n}`}${s.h ? `・ヒント ${s.h}回` : ''}・${SG.fmtDur(s.dur, true)}</span></p>
        <div style="margin-top:12px;text-align:left">${fuwa(RANK_MSG[s.rank], RANK_FACE[s.rank])}</div>
      </section>
      ${p.xp ? `<section class="card xp-card"><div class="row between"><b>経験値</b><span class="xp-gain">+${p.xp.xp} EXP</span></div><p class="sub" style="margin:2px 0 8px">ランク${s.rank}${p.xp.cnt ? '・この単元は今日2回目以降なので半分' : '・今日はじめてのプレイ'}</p>${lvBarHtml()}</section>` : ''}
      ${p.unlock ? `<section class="card adv-unlock"><div class="row" style="gap:12px">${ICON.flame}<div class="grow"><b>応用モードが解放されたよ！</b><div class="sub">この単元のむずかしい応用問題（${SG.ADV_N}問）に挑戦できるよ</div></div></div><button class="btn primary block" style="margin-top:10px" data-act="toAdv">${ICON.flame}応用モードに挑戦</button></section>` : ''}
      <section class="card">
        <h2>${ICON.chart}苦手分析</h2>
        ${weakest ? `<p class="sub" style="margin:0 0 8px">いちばん苦手なのは「<b style="color:var(--tx)">${esc(weakest.t)}</b>」（正答率 ${weakest.a}%）</p>` : '<p class="sub" style="margin:0 0 8px">苦手な分野は見つからなかったよ。全問正解！</p>'}
        ${tagList.map(x => `<div class="wa"><span class="nm" title="${esc(x.t)}">${esc(x.t)}</span><div class="bar"><i style="width:${Math.max(x.a, 2)}%;background:${x.a < 50 ? 'var(--ng)' : x.a < 80 ? 'var(--warn)' : 'var(--ok)'}"></i></div><span class="pc">${x.a}%</span></div>`).join('')}
        <p class="sub" style="margin:10px 0 0">${nextRev ? `まちがえた問題は、次にこの単元をプレイするとき最後に<b>復習</b>として1〜3問出るよ（いま ${nextRev}問）。` : '復習が必要な問題はないよ。'}</p>
      </section>
      ${miss.length ? `<section class="card"><h2>${ICON.refresh}まちがえた問題</h2>${miss.map(x => `<div class="miss"><div class="q">${x.q.w === 'speak' ? `No.${x.q.no} ${esc(x.q.title)}：<span class="en">${esc(x.q.ask || x.q.task || '')}</span>` : x.q.w === 'listen' ? `No.${x.q.no} ${esc(x.q.title)}（${esc(x.q.tag)}）` : `${esc(SG.plain(x.q.q).replace(/\n/g, ' ').slice(0, 80))}${SG.plain(x.q.q).length > 80 ? '…' : ''}`}</div><div class="a">${x.q.w === 'essay' || x.q.w === 'speak' ? '解答例' : '答え'}：${fmt(withUn(x.q, x.q.a))}</div></div>`).join('')}</section>` : ''}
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
        toStudy() { go('study'); },
        toAdv() { startQuiz(SG.advId(s.u), false); }
      },
      after() { if (p.xp && p.xp.after > p.xp.before && !p.luShown) { p.luShown = true; setTimeout(() => levelUpModal(p.xp.before, p.xp.after), 500); } }
    };
  }

  // ================= profile =================
  function profileScr(p) {
    const li = lvInfo(S.lv.exp); const pr = S.prof; const pf = S.profile || {};
    const w = li.max ? 1 : li.cur / li.need; const R0 = 92, C0 = +(2 * Math.PI * R0).toFixed(1);
    const nr = nextReward(li.L);
    const embs = (pr.emb || []).filter(id => EMB[id] && EMB[id].ok());
    const owned = EMBLEMS.filter(e => e.ok()).length;
    const rws = p.allRw ? REWARDS : REWARDS.filter(r => r.lv > li.L).slice(0, 6);
    const body = `<div class="prof${hasCover() ? ' has-cover' : ''}">
      ${hasCover() ? coverHtml(S.prof, 'prof-cover') : ''}
      <button class="prof-cv-btn" data-act="editCover" aria-label="カバーを変える">${ICON.pen}カバー</button>
      <div class="prof-top">
        <div class="prof-av">
          <svg class="prof-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${R0}" class="pr-track"/><circle cx="100" cy="100" r="${R0}" class="pr-val" stroke-dasharray="${C0}" stroke-dashoffset="${(C0 * (1 - w)).toFixed(1)}" transform="rotate(-90 100 100)"/></svg>
          ${avatarHtml({ size: 148, cls: 'big', label: 'あなたのアイコン' })}
          <button class="prof-edit" data-act="editAv" aria-label="アイコンを変える">${ICON.pen}</button>
        </div>
        <div class="prof-lv">Lv. <b>${li.L}</b></div>
        <div class="prof-exp">${li.max ? 'MAX' : `${li.cur.toLocaleString()} / ${li.need.toLocaleString()}`}</div>
        <button class="prof-pill name" data-act="editName" aria-label="名前を変える"><b>${esc(pf.name || '')}</b>${ICON.pen}</button>
        <button class="prof-pill phrase" data-act="editPhrase" aria-label="ひとことを変える"><span>${esc(pr.phrase || 'ひとことをえらぶ')}</span>${ICON.pen}</button>
        <button class="prof-rec" data-act="rec">${ICON.medal}戦績</button>
      </div>
      <section class="card prof-card">
        <div class="row between"><h2 style="margin:0">エンブレム</h2><button class="btn sm" data-act="editEmb">${ICON.pen}えらぶ</button></div>
        <div class="emb-row">${[0, 1, 2].map(k => { const e = EMB[embs[k]]; return e ? `<button class="emb-slot" data-act="editEmb">${embSvg(e, true)}<span>${esc(e.name)}</span></button>` : `<button class="emb-slot empty" data-act="editEmb" aria-label="エンブレムをえらぶ"><span class="plus">${ICON.plus}</span><span>なし</span></button>`; }).join('')}</div>
        <p class="sub" style="margin:8px 0 0">手に入れたエンブレム ${owned} / ${EMBLEMS.length}</p>
      </section>
      <section class="card prof-card tight">
        <div class="kv"><span>プレイヤーID</span><span class="row" style="gap:4px"><b class="pid">${playerId()}</b><button class="icon-btn" data-act="copyId" aria-label="プレイヤーIDをコピー">${ICON.copy}</button></span></div>
        <div class="kv"><span>ログイン日数</span><b>${S.lv.days}日</b></div>
        <div class="kv"><span>これまでの経験値</span><b>${S.lv.exp.toLocaleString()} EXP</b></div>
      </section>
      <section class="card prof-card">
        <h2>${ICON.gift}レベルのごほうび</h2>
        ${nr ? `<p class="sub" style="margin:-2px 0 8px">次は <b style="color:var(--tx)">Lv.${nr.lv}</b>（あと ${(expTo(nr.lv) - S.lv.exp).toLocaleString()} EXP）</p>` : ''}
        <ul class="rw-list">${rws.map(r => rewardLi(r).replace('<li>', `<li class="${r.lv <= li.L ? 'got' : ''}">`)).join('')}</ul>
        <button class="btn sm ghost block" style="margin-top:8px" data-act="allRw">${p.allRw ? 'これからのごほうびだけ表示' : `すべてのごほうびを見る（${REWARDS.length}）`}</button>
      </section>
      <section class="card prof-card">
        <h2>経験値のもらい方</h2>
        <div class="xp-rule"><b>ログイン</b><span>1〜15日目 +10　16〜99日目 +50　100日目から +60</span></div>
        <div class="xp-rule"><b>スタディーズのランク</b><span>S +100　A +75　B +50　C +25　D・E +15</span></div>
        <p class="sub" style="margin:6px 0 0">同じ単元をその日に2回目以降プレイしたときは、もらえる経験値が半分になるよ。</p>
      </section>
    </div>`;
    return {
      html: layout({ title: 'プロフィール', back: true, body }), docTitle: 'プロフィール',
      h: {
        editAv() { avatarEditor(); },
        editCover() { coverEditor(); },
        editName() { nameEditor(); },
        editPhrase() { phraseEditor(); },
        editEmb() { embEditor(); },
        rec() { recordModal(); },
        allRw() { cur.p.allRw = !p.allRw; render(); },
        copyId() { const v = playerId().replace(/ /g, ''); const done = () => toast('プレイヤーIDをコピーしたよ'); try { navigator.clipboard.writeText(v).then(done, () => toast(v)); } catch (e) { toast(v); } }
      }
    };
  }
  const expTo = L => { let t = 0; for (let k = 1; k < L; k++) t += needOf(k); return t; };
  // アイコン・リング・デコをえらぶ
  function avatarEditor() {
    const d = { icon: S.prof.icon, img: S.prof.img, ring: S.prof.ring, deco: S.prof.deco }; let tab = 'icon'; const L = myLv();
    const it = (sel, lv, inner, k, v, label) => `<button type="button" class="ae-it${sel ? ' on' : ''}${lv > L ? ' lock' : ''}" data-ae="pick" data-k="${k}" data-v="${esc(v)}" aria-pressed="${sel}" aria-label="${esc(label)}${lv > L ? `（Lv.${lv}で解放）` : ''}">${inner}${lv > L ? `<span class="ae-lock">${ICON.lock}Lv.${lv}</span>` : ''}</button>`;
    const grid = () => {
      if (tab === 'icon') {
        return `<div class="ae-h">ふわりん</div><div class="ae-grid">${ICON_FACES.map(([f, lv]) => it(d.icon === 'f:' + f, lv, avatarHtml({ icon: 'f:' + f, size: 52, ring: 'none', deco: 'none' }), 'icon', 'f:' + f, 'ふわりん')).join('')}</div>
          <div class="ae-h">勉強しているふわりん</div><div class="ae-grid">${Object.entries(STUDY).sort((a, b) => a[1].lv - b[1].lv).map(([id, s]) => it(d.icon === 's:' + id, s.lv, avatarHtml({ icon: 's:' + id, size: 52, ring: 'none', deco: 'none' }), 'icon', 's:' + id, s.name)).join('')}</div>
          <div class="ae-h">自分の画像</div><div class="ae-grid">${d.img ? it(d.icon === 'c', 1, avatarHtml({ icon: 'c', img: d.img, size: 52, ring: 'none', deco: 'none' }), 'icon', 'c', '自分の画像') : ''}<button type="button" class="ae-it up" data-ae="upload">${ICON.plus}<small>${d.img ? '画像を変える' : '画像をえらぶ'}</small></button></div>
          <p class="sub" style="margin:6px 2px 0">画像は正方形に切りとって、この端末とクラウドのセーブデータに保存されるよ。</p>`;
      }
      if (tab === 'ring') return `<div class="ae-grid">${RING_IDS.map(id => it(d.ring === id, RINGS[id].lv, avatarHtml(Object.assign({}, d, { ring: id, deco: 'none', size: 52 })), 'ring', id, `リング：${RINGS[id].name}`)).join('')}</div><p class="sub" style="margin:6px 2px 0">カギのマークは、そのレベルになると使えるよ。</p>`;
      return `<div class="ae-grid">${DECO_IDS.map(id => it(d.deco === id, DECOS[id].lv, id === 'none' ? `<span class="ae-none">なし</span>` : `<span class="rw-deco lg"><svg viewBox="0 0 24 24" aria-hidden="true">${DECO_SVG[id]}</svg></span>`, 'deco', id, `デコ：${DECOS[id].name}`)).join('')}</div><p class="sub" style="margin:6px 2px 0">カギのマークは、そのレベルになると使えるよ。</p>`;
    };
    const draw = bg => {
      bg.querySelector('.ae-prev').innerHTML = avatarHtml(Object.assign({}, d, { size: 104 }));
      bg.querySelector('.ae-tabs').innerHTML = [['icon', 'アイコン'], ['ring', 'リング'], ['deco', 'デコ']].map(([v, l]) => `<button type="button" class="${tab === v ? 'on ac' : ''}" data-ae="tab" data-v="${v}" aria-pressed="${tab === v}">${l}</button>`).join('');
      bg.querySelector('.ae-body').innerHTML = grid();
    };
    modal({
      title: 'アイコンを変える', focus: false,
      body: `<div class="ae"><div class="ae-prev"></div><div class="seg ae-tabs"></div><div class="ae-body"></div><input type="file" accept="image/*" class="ae-file" hidden></div>`,
      buttons: [{ label: '保存', cls: 'primary', act: () => { Object.assign(S.prof, d); if (d.icon !== 'c' && !d.img) S.prof.img = ''; save(); beep('ok'); toast('アイコンを変えたよ'); render(); } }, { label: 'やめる' }],
      onOpen(bg) {
        draw(bg);
        const file = bg.querySelector('.ae-file');
        bg.addEventListener('click', e => {
          const b = e.target.closest('[data-ae]'); if (!b) return;
          if (b.dataset.ae === 'tab') { tab = b.dataset.v; draw(bg); return; }
          if (b.dataset.ae === 'upload') { file.click(); return; }
          if (b.dataset.ae === 'pick') {
            const k = b.dataset.k, v = b.dataset.v;
            const lv = k === 'icon' ? iconLv(v) : k === 'ring' ? RINGS[v].lv : DECOS[v].lv;
            if (lv > L) { toast(`Lv.${lv} になると使えるよ`); return; }
            d[k] = v; beep('tap'); draw(bg);
          }
        });
        file.addEventListener('change', () => { const f = file.files && file.files[0]; file.value = ''; loadIcon(f, url => { d.img = url; d.icon = 'c'; draw(bg); }); });
      }
    });
  }
  // カバーをえらぶ
  function coverEditor() {
    const d = { cover: S.prof.cover || 'none', cvImg: S.prof.cvImg || '' }; const L = myLv();
    const ids = Object.keys(COVERS).sort((a, b) => COVERS[a].lv - COVERS[b].lv);
    const it = (id, lv, inner, label) => `<button type="button" class="cv-it${d.cover === id ? ' on' : ''}${lv > L ? ' lock' : ''}" data-cv="${id}" aria-pressed="${d.cover === id}" aria-label="${esc(label)}${lv > L ? `（Lv.${lv}で解放）` : ''}">${inner}<span class="cv-nm">${esc(label)}</span>${lv > L ? `<span class="ae-lock">${ICON.lock}Lv.${lv}</span>` : ''}</button>`;
    const draw = bg => {
      bg.querySelector('.cv-prev').innerHTML = coverHtml(d, 'cv-big') + `<span class="cv-av">${avatarHtml({ size: 64 })}</span>`;
      bg.querySelector('.cv-grid').innerHTML = ids.map(id => it(id, COVERS[id].lv, coverHtml({ cover: id }, 'cv-sm'), COVERS[id].name)).join('')
        + (d.cvImg ? it('c', 1, coverHtml({ cover: 'c', cvImg: d.cvImg }, 'cv-sm'), '自分の画像') : '')
        + `<button type="button" class="cv-it up" data-cv-up="1">${ICON.plus}<small>${d.cvImg ? '画像を変える' : '自分の画像をえらぶ'}</small></button>`;
    };
    modal({
      title: 'カバーを変える', focus: false,
      body: `<div class="cvx"><div class="cv-prev"></div><div class="cv-grid"></div><p class="sub" style="margin:8px 2px 0">自分の画像は横長（8:3）に切りとって、この端末とクラウドのセーブデータに保存されるよ。</p><input type="file" accept="image/*" class="cv-file" hidden></div>`,
      buttons: [{ label: '保存', cls: 'primary', act: () => { S.prof.cover = d.cover; S.prof.cvImg = d.cvImg; save(); beep('ok'); toast('カバーを変えたよ'); render(); } }, { label: 'やめる' }],
      onOpen(bg) {
        draw(bg);
        const file = bg.querySelector('.cv-file');
        bg.addEventListener('click', e => {
          if (e.target.closest('[data-cv-up]')) { file.click(); return; }
          const b = e.target.closest('[data-cv]'); if (!b) return;
          const id = b.dataset.cv; const lv = id === 'c' ? 1 : COVERS[id].lv;
          if (lv > L) { toast(`Lv.${lv} になると使えるよ`); return; }
          d.cover = id; beep('tap'); draw(bg);
        });
        file.addEventListener('change', () => { const f = file.files && file.files[0]; file.value = ''; loadIcon(f, url => { d.cvImg = url; d.cover = 'c'; draw(bg); }, { w: 720, h: 270, q: 0.78 }); });
      }
    });
  }
  // 自分の画像を切りとって小さくする（アイコンは正方形192px・カバーは720×270）
  function loadIcon(f, cb, sz) {
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast('画像ファイルをえらんでね'); return; }
    if (f.size > 20e6) { toast('画像が大きすぎるよ（20MBまで）'); return; }
    const url = URL.createObjectURL(f); const im = new Image();
    im.onload = () => {
      const W = (sz && sz.w) || 192, H = (sz && sz.h) || 192; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const iw = im.naturalWidth, ih = im.naturalHeight; const k = Math.min(iw / W, ih / H); const sw = W * k, sh = H * k;
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      x.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, W, H);
      URL.revokeObjectURL(url);
      let du = ''; try { du = c.toDataURL('image/jpeg', (sz && sz.q) || 0.84); } catch (e) { du = ''; }
      if (!du || du.length < 100) { toast('画像を読みこめなかったよ'); return; }
      cb(du);
    };
    im.onerror = () => { URL.revokeObjectURL(url); toast('この画像は読みこめなかったよ'); };
    im.src = url;
  }
  function nameEditor() {
    modal({ title: '名前を変える', body: `<label class="field"><span>ニックネーム（12文字まで）</span><input class="input" name="nm" maxlength="12" value="${esc((S.profile || {}).name || '')}" autocomplete="off"></label><p class="err" role="alert"></p>`,
      buttons: [{ label: '保存', cls: 'primary', act: bg => { const v = bg.querySelector('[name="nm"]').value.trim(); if (!v) { bg.querySelector('.err').textContent = 'ニックネームを入れてね'; return true; } S.profile.name = v.slice(0, 12); save(); toast('名前を変えたよ'); render(); } }, { label: 'やめる' }],
      onOpen(bg) { bg.querySelector('[name="nm"]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); bg.querySelector('[data-mb="0"]').click(); } }); } });
  }
  function phraseEditor() {
    const L = myLv(); let sel = S.prof.phrase;
    const list = () => PHRASES.map(([t, lv]) => `<button type="button" class="ph-op${sel === t ? ' on' : ''}${lv > L ? ' lock' : ''}" data-ph="${esc(t)}" data-lv="${lv}" aria-pressed="${sel === t}">${esc(t)}${lv > L ? `<small>${ICON.lock}Lv.${lv}</small>` : ''}</button>`).join('');
    modal({ title: 'ひとことをえらぶ', focus: false, body: `<div class="ph-list">${list()}</div>`,
      buttons: [{ label: '保存', cls: 'primary', act: () => { S.prof.phrase = sel; save(); toast('ひとことを変えたよ'); render(); } }, { label: 'やめる' }],
      onOpen(bg) { bg.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (!b) return; if (+b.dataset.lv > L) { toast(`Lv.${b.dataset.lv} になると使えるよ`); return; } sel = b.dataset.ph; beep('tap'); bg.querySelector('.ph-list').innerHTML = list(); }); } });
  }
  function embEditor() {
    let sel = (S.prof.emb || []).filter(id => EMB[id] && EMB[id].ok());
    const grid = () => EMBLEMS.map(e => { const ok = e.ok(); const k = sel.indexOf(e.id); return `<button type="button" class="emb-op${k >= 0 ? ' on' : ''}${ok ? '' : ' lock'}" data-em="${e.id}" aria-pressed="${k >= 0}">${embSvg(e, ok)}${k >= 0 ? `<i class="emb-n">${k + 1}</i>` : ''}<b>${esc(e.name)}</b><small>${esc(e.d)}</small></button>`; }).join('');
    modal({ title: 'エンブレムをえらぶ（3つまで）', focus: false, body: `<div class="emb-grid">${grid()}</div>`,
      buttons: [{ label: '保存', cls: 'primary', act: () => { S.prof.emb = sel.slice(0, 3); save(); toast('エンブレムを変えたよ'); render(); } }, { label: 'やめる' }],
      onOpen(bg) { bg.addEventListener('click', e => { const b = e.target.closest('[data-em]'); if (!b) return; const em = EMB[b.dataset.em]; if (!em.ok()) { toast(`まだ手に入れていないよ：${em.d}`); return; } const k = sel.indexOf(em.id); if (k >= 0) sel.splice(k, 1); else { if (sel.length >= 3) { toast('3つまでえらべるよ'); return; } sel.push(em.id); } beep('tap'); bg.querySelector('.emb-grid').innerHTML = grid(); }); } });
  }
  function recordModal() {
    const ss = S.study.sessions; const n = sum(ss.map(s => s.n || 0)), c = sum(ss.map(s => s.c || 0));
    const cnt = r => ss.filter(s => s.rank === r).length;
    const advU = Object.keys(S.lv.adv).length; const advP = ss.filter(s => s.adv).length;
    const bySub = SG.SUBJECTS.map(sb => ({ sb, k: ss.filter(s => s.s === sb.id).length }));
    const mx = Math.max(1, ...bySub.map(x => x.k));
    const box = (v, l) => `<div class="rec-b"><b>${v}</b><span>${l}</span></div>`;
    modal({ title: '戦績', focus: false,
      body: `<div class="rec-grid">${box(ss.length, 'スタディーズ')}${box(c.toLocaleString(), '正解した問題')}${box(n ? pct(c, n) + '%' : '—', '正答率')}${box(SG.fmtDur(totalStudyMs()), '勉強時間（タイマー）')}${box(cnt('S'), 'Sランク')}${box(cnt('A'), 'Aランク')}${box(`${advU}<small>/${SG.UNITS.filter(u => SG.UNIT[SG.advId(u.id)]).length}</small>`, '応用モード解放')}${box(advP, '応用モードのプレイ')}${box(S.lv.days + '日', 'ログイン日数')}</div>
        <div class="sub" style="margin:12px 0 6px">教科ごとのプレイ回数</div>
        ${bySub.map(x => `<div class="wa"><span class="nm">${x.sb.name}</span><div class="bar"><i style="width:${Math.max(2, x.k / mx * 100)}%;background:${subColor(x.sb.id)}"></i></div><span class="pc">${x.k}</span></div>`).join('')}`,
      buttons: [{ label: 'とじる', cls: 'primary' }] });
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
    // 上の角だけ丸い棒（y0：下・y1：上）
    const bar = (x, w, y0, y1, fill, round) => { const h = y0 - y1; if (h <= 0.5) return ''; const r = round ? Math.min(4, h) : 0; return `<path class="barr" d="M${x},${y0}V${y1 + r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + r}V${y0}Z" style="fill:${fill}"/>`; };
    const pink = o.pink || [];
    o.values.forEach((v, i) => {
      const x = pl + i * bw + 5, w = bw - 10, y = Y(v), h = pt + ih - y;
      const base = i === n - 1 ? 'var(--ac)' : CMIX.css('color-mix(in srgb, var(--ac) 55%, var(--bg4))');
      const pv = Math.min(v, pink[i] || 0);
      if (pv > 0 && h > 0.5) {
        // カップルモードで測った時間はピンク（ふつうの時間の上につむ。あいだは2pxあける）
        const yp = Y(v - pv);
        const cpFill = i === n - 1 ? 'var(--cp)' : CMIX.css('color-mix(in srgb, var(--cp) 62%, var(--bg4))');
        if (pt + ih - yp > 2.5) { b += bar(x, w, pt + ih, yp, base, false); b += bar(x, w, yp - 2, y, cpFill, true); } else b += bar(x, w, pt + ih, y, cpFill, true);
      } else if (h > 0.5) b += bar(x, w, pt + ih, y, base, true);
      b += `<text class="axis-t" x="${x + w / 2}" y="${Hh - 7}" text-anchor="middle">${esc(o.labels[i])}</text>`;
      if (i === n - 1 && v > 0) b += `<text class="dl" x="${x + w / 2}" y="${y - 6}" text-anchor="middle">${esc(SG.fmtDur(v))}</text>`;
    });
    if (o.avg) b += `<line x1="${pl}" x2="${W - pr}" y1="${Y(o.avg)}" y2="${Y(o.avg)}" style="stroke:var(--warn);stroke-width:1.5;stroke-dasharray:5 4"/><text class="axis-t" x="${pl + 2}" y="${Y(o.avg) - 5}" style="fill:var(--warn);font-weight:700">平均 ${esc(SG.fmtDur(o.avg))}</text>`;
    o.values.forEach((v, i) => { b += `<rect class="hit" data-bi="${i}" x="${pl + i * bw}" y="0" width="${bw}" height="${Hh}"/>`; });
    const legend = pink.some(v => v > 0) ? `<div class="legend"><span><i style="background:var(--ac)"></i>ふつう</span><span><i style="background:var(--cp)"></i>カップルモード</span></div>` : '';
    return `${legend}<div class="chart" data-chart="${id}" data-bar="1"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.title || '棒グラフ')}">${b}</svg><div class="tip hidden"></div></div>`;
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
      const list = ss.filter(s => s.s === sb.id && !s.adv);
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
      ${units.length ? units.map(({ u, w, n }) => `<button class="list-btn" data-act="wu" data-u="${u.id}"><span class="sdot" style="background:${subColor(u.sub)};height:34px;width:6px;border-radius:3px"></span><span class="wu grow"><span class="nm"><b>${esc(SG.UNIT_NAMES[u.id])}</b><span class="sub">${uSubName(u)}・${SG.gradeLabel(u)}・${n}回</span><div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.max(w, 1)}%;background:${w >= 50 ? 'var(--ng)' : w >= 25 ? 'var(--warn)' : 'var(--ok)'}"></i></div></span><span class="pc ${pcCls(w)}">${w}%</span></span>${ICON.chev}</button>`).join('') : '<div class="empty">この教科はまだプレイしていないよ</div>'}`;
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
      <div class="row" style="gap:8px;margin:4px 0 10px"><span class="sdot" style="background:${subColor(u.sub)}"></span><span class="sub">${uSubName(u)}・${SG.gradeLabel(u)}</span></div>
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
  // カウントダウンの残り（1秒未満は切り上げ）
  const cdOn = () => { const a = T.a; return a ? !!(a.cd && !a.cdDone) : S.timer.mode === 'cd'; };
  const cdLeft = () => { const a = T.a; return a ? Math.max(0, a.cd - T.elapsed() + 999) : cdMin() * 60000; };
  function ringPct() {
    if (cdOn()) { const a = T.a; return a ? Math.min(1, T.elapsed() / a.cd) : 0; }
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    if (loc === 'home' && S.timer.target) return Math.min(1, T.dayLoc(recDay(), 'home') / (S.timer.target * 60000));
    return (T.elapsed() % 3600000) / 3600000;
  }
  const isTargetDone = () => { if (cdOn()) return false; const a = T.a; const loc = a ? a.loc : S.timer.loc; return loc === 'home' && S.timer.target && T.dayLoc(recDay(), 'home') >= S.timer.target * 60000; };
  function targetLine() {
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    if (loc !== 'home' || !S.timer.target) return '';
    const rd = recDay(); const left = S.timer.target * 60000 - T.dayLoc(rd, 'home');
    return left > 0 ? `目標まであと ${SG.fmtDur(left + 59999)}` : rd === today() ? '今日の目標を達成！' : `${md(rd)}の目標を達成！`;
  }
  // 計測中の記録の日（徹夜モードでは前の日のことがある）
  const recDay = () => (T.a ? T.a.day : S.timer.night ? nightDay() : today());
  const dayLbl = k => (k === today() ? '今日' : `${md(k)}`);
  function ncLine() { const a = T.a; if (!a || !a.night) return ''; if (a.ask) return '「起きてる？」の確認中'; return `次の「起きてる？」の確認まで ${SG.fmtDur(Math.max(0, a.nc - T.elapsed()) + 59999)}`; }
  // 徹夜モード・カップルモードのスイッチ
  function modeChips(a) {
    const cpOn = a ? !!a.cp : !!S.timer.cp && cpReady();
    const nOn = a ? !!a.night : !!S.timer.night;
    const off = !online();
    return `<div class="mode-chips">
      <button class="mode-chip night ${nOn ? 'on' : ''}" data-act="tnight" aria-pressed="${nOn}" ${a ? 'disabled' : ''}>${ICON.moon}<span><b>徹夜モード</b><small>${nOn ? 'オン' : 'オフ'}</small></span></button>
      <button class="mode-chip cp ${cpOn && !off ? 'on' : ''}" data-act="tcp" aria-pressed="${cpOn && !off}" ${a ? 'disabled' : ''}>${ICON.heart}<span><b>カップルモード</b><small>${off ? 'オフライン' : cpOn ? 'オン' : 'オフ'}</small></span></button>
    </div>`;
  }
  // カップルモードの2人（タイマーの上）
  function cpDuo(a) {
    const p = S.couple.p; if (!p) return '';
    const me2 = S.profile || {};
    const run = a && a.cp && a.running;
    return `<button class="cp-duo ${run ? 'run' : ''}" data-act="nav" data-to="couple" aria-label="カップルモードの設定">
      <span class="cp-av">${avatarHtml({ size: 46, noDeco: true })}<b>${esc(me2.name || '')}</b></span>
      <span class="cp-heart">${ICON.heart}</span>
      <span class="cp-av">${cpAvatar(46)}<b>${esc(p.name)}</b></span>
      <small>${run ? 'いっしょに勉強中' : a && a.cp ? '一時停止中' : 'カップルモード'}</small>
    </button>`;
  }
  function timer() {
    const a = T.a; const loc = a ? a.loc : S.timer.loc;
    const running = a && a.running;
    const av = T.avg(), avA = T.avgAll();
    const days = Array.from({ length: 7 }, (_, k) => SG.addDays(today(), k - 6));
    const vals = days.map(d => T.dayTotal(d));
    const cps = days.map(d => T.dayCp(d));
    const tips = days.map(d => `<b>${md(d)}（${WD[SG.parseDay(d).getDay()]}）</b>` + `<div class="r">合計 ${SG.fmtDur(T.dayTotal(d))}</div>` + LOCS.map(l => { const v = T.dayLoc(d, l.id); return v ? `<div class="r">${l.name} ${SG.fmtDur(v)}</div>` : ''; }).join('') + (T.dayCp(d) ? `<div class="r"><span class="sdot cp-dot"></span>カップルモード ${SG.fmtDur(T.dayCp(d))}</div>` : ''));
    const logs = S.timer.sessions.slice(-6).reverse();
    const p = S.profile || {};
    const jukuHint = (p.juku === 'tutor') ? '（家庭教師の時間は「家」か「習い事」で記録してね）' : '';
    const rd = recDay();
    const cpShow = (a ? a.cp : S.timer.cp && cpReady() && online());
    const body = `
      <section class="card">
        ${cpShow ? cpDuo(a) : ''}
        <div class="seg loc-seg" role="radiogroup" aria-label="勉強する場所">${LOCS.map(l => `<button role="radio" aria-checked="${loc === l.id}" class="${loc === l.id ? 'on ac' : ''}" data-act="loc" data-v="${l.id}" ${a ? 'disabled' : ''}>${ICON[l.icon]}${l.name}</button>`).join('')}</div>
        <div class="seg tm-seg" role="radiogroup" aria-label="時間のはかり方">${[['sw', 'ストップウォッチ'], ['cd', 'タイマー']].map(([v, l]) => { const on = (a ? (a.cd ? 'cd' : 'sw') : S.timer.mode) === v; return `<button role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" data-act="tmode" data-v="${v}" ${a ? 'disabled' : ''}>${l}</button>`; }).join('')}</div>
        ${!a && S.timer.mode === 'cd' ? `<div class="cd-set"><button class="icon-btn" data-act="cdm" data-d="-5" aria-label="5分へらす">−</button><div class="cd-ps">${CD_LIST.map(m => `<button class="chip ${cdMin() === m ? 'on' : ''}" data-act="cdset" data-v="${m}">${m}分</button>`).join('')}</div><button class="icon-btn" data-act="cdm" data-d="5" aria-label="5分ふやす">＋</button></div>` : ''}
        ${modeChips(a)}
        ${S.couple.p || S.couple.intro ? `<button class="cp-link" data-act="nav" data-to="couple">${ICON.heart.replace('class="ic"', 'class="ic" style="width:13px;height:13px;vertical-align:-2px;fill:currentColor"')} カップルモードの設定・相手のプロフィール</button>` : ''}
        ${a ? '<p class="sub" style="text-align:center;margin:8px 0 0">計測中は場所やモードを変えられないよ</p>' : jukuHint ? `<p class="sub" style="text-align:center;margin:8px 0 0">${jukuHint}</p>` : ''}
        <div class="clock">
          <svg viewBox="0 0 240 240" aria-hidden="true"><circle class="trk" cx="120" cy="120" r="108"/><circle class="prg ${isTargetDone() ? 'done' : ''}${cpShow ? ' cp' : ''}" data-t="ring" cx="120" cy="120" r="108" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * (1 - ringPct())}"/></svg>
          <div class="in"><span class="lbl">${cdOn() ? (a ? `${LOC[a.loc].name}で勉強中・のこり` : 'タイマー') : a ? `${LOC[a.loc].name}で勉強中` : 'この回の時間'}</span>${cdOn() ? `<span class="big" data-t="cd">${SG.fmtClock(cdLeft())}</span>` : `<span class="big" data-t="el">${SG.fmtClock(T.elapsed())}</span>`}<span class="lbl">${rd === today() ? '今日' : `${md(rd)}`}の合計 <b data-t="rtot">${SG.fmtDur(T.dayTotal(rd))}</b></span><span class="st">${a ? (running ? '<span class="tag ok">● 計測中</span>' : '<span class="tag warn">一時停止中</span>') : '<span class="tag">停止中</span>'}${(a ? a.night : S.timer.night) ? `<span class="tag night">${ICON.moon}徹夜</span>` : ''}</span></div>
        </div>
        ${(a ? a.night : S.timer.night) ? `<p class="night-note">${a ? `<span data-t="nc">${ncLine()}</span>` : `${ICON.moon}<span>夜おそく（朝${NIGHT_H}時まで）に始めた勉強は、前の日の記録になるよ。1時間ごとに「起きてる？」の確認が出るよ</span>`}</p>` : ''}
        ${loc === 'home' ? `<div class="target"><button class="icon-btn" data-act="tgt" data-d="-15" aria-label="目標を15分へらす">−</button><div style="text-align:center"><div class="sub">家での目標時間</div><b>${S.timer.target ? SG.fmtDur(S.timer.target * 60000) : 'なし'}</b></div><button class="icon-btn" data-act="tgt" data-d="15" aria-label="目標を15分ふやす">＋</button></div><p class="sub" style="text-align:center;margin:-4px 0 12px" data-t="tpct">${targetLine()}</p>` : `<p class="sub" style="text-align:center;margin:0 0 12px">目標時間は「家」を選んだときだけ設定できるよ</p>`}
        <div class="timer-btns">
          <button class="btn primary" data-act="tstart" ${running ? 'disabled' : ''}>${ICON.play}スタート</button>
          <button class="btn danger" data-act="tstop" ${a ? '' : 'disabled'}>${ICON.stop}ストップ</button>
        </div>
        <p class="sub" style="text-align:center;margin:10px 0 0">アプリを離れると自動で一時停止、もどると再開するよ</p>
      </section>
      ${SG.sleep.card()}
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
        ${barChart({ labels: days.map(d => (d === today() ? '今日' : WD[SG.parseDay(d).getDay()])), values: vals, pink: cps, avg: av, tips, title: 'この7日間の勉強時間' })}
      </section>
      ${logs.length ? `<section class="card"><h2>さいきんの記録</h2>${logs.map((l, i) => `<button class="log-row" data-act="rcard" data-i="${S.timer.sessions.length - 1 - i}" aria-label="${md(l.d)}の記録カードを見る"><span class="qi" style="color:${l.cp ? 'var(--cp)' : 'var(--ac)'};width:22px;height:22px">${l.cp ? ICON.heart : ICON[LOC[l.loc].icon]}</span><span class="grow">${md(l.d)}　${LOC[l.loc].name}${l.n ? ` <span class="tag night">${ICON.moon}徹夜</span>` : ''}${l.cp ? ` <span class="tag cp">${esc(l.pn || 'カップル')}と</span>` : ''}</span><b>${SG.fmtDur(l.ms)}</b>${ICON.chev}</button>`).join('')}<p class="sub" style="margin:8px 2px 0">タップすると記録カードが見られるよ</p></section>` : ''}`;
    return {
      html: layout({ title: '勉強タイマー', right: `<button class="icon-btn" data-act="slpGo" aria-label="スリープモードにする">${ICON.moon}</button><button class="icon-btn" data-act="nav" data-to="settings" aria-label="設定">${ICON.gear}</button>`, body }), docTitle: 'タイマー',
      h: {
        loc(b) { if (T.a) return; S.timer.loc = b.dataset.v; save(); render(); },
        tgt(b) { let v = (S.timer.target || 0) + (+b.dataset.d); v = Math.max(0, Math.min(600, v)); S.timer.target = v; save(); render(); },
        tstart() { timerStart(false); },
        tstop() { tryStop(); },
        tmode(b) { if (T.a) return; S.timer.mode = b.dataset.v; save(); beep('tap'); render(); },
        cdm(b) { if (T.a) return; S.timer.cdMin = Math.max(5, Math.min(180, cdMin() + (+b.dataset.d))); save(); render(); },
        cdset(b) { if (T.a) return; S.timer.cdMin = +b.dataset.v; save(); beep('tap'); render(); },
        slpGo() { SG.sleep.open(false); },
        slpSet() { SG.sleep.settings(); },
        tnight() { if (T.a) return; nightToggle(); },
        tcp() { if (T.a) return; cpToggle(); },
        rcard(b) { const r = S.timer.sessions[+b.dataset.i]; if (r) recordCard(r); }
      },
      after: bindCharts
    };
  }
  // スタート（ホームの大きなボタンからも）。カップルモードはオンラインのときだけ
  function timerStart(fromHome) {
    const a = T.a;
    const go2 = () => { if (fromHome) go('timer'); else render(); };
    if (a && !a.running) {
      if (a.cp && !online()) { offlineModal('カップルモードのタイマー', '再開するには、インターネットにつないでね。ストップすると、ここまでの時間を記録できるよ。'); return; }
      T.resume(); beep('start'); toast('再開したよ'); go2(); return;
    }
    if (a) { go2(); return; }
    const begin = () => {
      T.start(S.timer.loc); beep('start');
      const b = T.a;
      toast(b.cp ? `${S.couple.p.name}さんといっしょに、勉強スタート！` : b.night ? `徹夜モードでスタート！（${md(b.day)}の記録になるよ）` : `${LOC[S.timer.loc].name}での勉強をスタート！`);
      go2();
    };
    if (S.timer.cp && cpReady() && !online()) {
      modal({ title: 'オフラインです', body: `${fuwa('インターネットにつながっていないから、カップルモードのタイマーは使えないよ…', 'sad', 'sm')}<p class="sub" style="margin:8px 0 0">ふつうのタイマーなら、このまま始められるよ。</p>`,
        buttons: [{ label: 'ふつうのタイマーで始める', cls: 'primary', act: begin }, { label: 'やめる' }] });
      return;
    }
    begin();
  }
  function nightToggle() {
    if (S.timer.night) { S.timer.night = false; save(); beep('tap'); toast('徹夜モードをオフにしたよ'); render(); return; }
    modal({ title: '徹夜モード',
      body: `${fuwa('夜おそくまでがんばる人のためのモードだよ…でも、記録はきびしいよ…', 'sleepy', 'sm')}
        <ul class="g-list"><li>朝${NIGHT_H}時までに始めた勉強は、<b>前の日</b>の記録になるよ（例：12/12 の 1:00 → 12/11 の記録）</li><li><b>1時間ごと</b>に「起きてる？」の確認が出るよ</li><li><b>5分以内</b>に「起きています」をおさないと、記録はそこで中断されるよ</li><li>体をこわさないように、むりはしないでね</li></ul>`,
      buttons: [{ label: `${ICON.moon}オンにする`, cls: 'primary', act: () => { S.timer.night = true; save(); beep('ok'); toast('徹夜モードをオンにしたよ'); render(); } }, { label: 'やめる' }] });
  }
  function stopNow() {
    const ms = T.finish(); const rec = T.last;
    beep('done'); render();
    if (ms >= 1000 && rec) recordCard(rec, true); else toast('記録する時間がなかったよ');
  }
  function tryStop() {
    const a = T.a; if (!a) return;
    const av = T.avg(); const tot = T.dayTotal(a.day);
    if (av !== null && tot < av && a.day === today()) {
      modal({
        title: 'もう少しがんばる？',
        body: `${fuwa(`今日はまだ平均（${SG.fmtDur(av)}）より少ないよ…あと ${SG.fmtDur(av - tot + 59999)} で平均に届くよ…`, 'panic')}`,
        buttons: [{ label: '続ける', cls: 'primary', act: () => { toast('その意気だよ！'); } }, { label: 'やめる', cls: 'danger', act: () => { setTimeout(stopNow, 120); } }]
      });
    } else stopNow();
  }

  // ================= 記録カード（タイマーの記録をスクショ・画像で保存） =================
  const WDJ = d => WD[SG.parseDay(d).getDay()];
  const dateJ = d => { const x = SG.parseDay(d); return `${x.getMonth() + 1}月${x.getDate()}日`; };
  const clockOf = t => { const d = new Date(t); return `${d.getHours()}:${p2(d.getMinutes())}`; };
  // 「2時間30分」を数字と単位に分ける（1分より短いときは秒）
  function durParts(ms) {
    const t = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60);
    if (!h && !m) return [[t % 60, '秒']];
    return (h ? [[h, '時間']] : []).concat(m || !h ? [[m, '分']] : []);
  }
  const durTxt = ms => durParts(ms).map(([n, u]) => n + u).join('');
  // カードの文：n月m日 p時間o分勉強しました（カップルは「〇〇さんと△△さんが」）
  function recText(r) {
    const myName = (S.profile && S.profile.name) || '';
    return (r.cp ? `${dateJ(r.d)} ${myName}さんと${r.pn || '相方'}さんが${durTxt(r.ms)}勉強しました。` : `${dateJ(r.d)} ${durTxt(r.ms)}勉強しました`) + '（Study Go）';
  }
  function recordCard(r, fresh) {
    if (!r) return;
    const myName = (S.profile && S.profile.name) || '';
    const cp = !!r.cp; const pn = r.pn || '相方';
    const meta = [LOC[r.loc] ? LOC[r.loc].name : '', r.s && r.e ? `${clockOf(r.s)}〜${clockOf(r.e)}` : ''].filter(Boolean).join('・');
    const tot = T.dayTotal(r.d, false);
    const card = `<div class="rc${cp ? ' cp' : ''}" id="rc-card">
      <div class="rc-top"><img src="img/icon-192.png" alt="" width="26" height="26"><b>Study Go</b>${r.n ? `<span class="rc-tag">${ICON.moon}徹夜モード</span>` : ''}${cp ? `<span class="rc-tag cp">${ICON.heart}カップルモード</span>` : ''}</div>
      <div class="rc-av">${cp ? `${avatarHtml({ size: 64, noDeco: true })}<span class="rc-hrt">${ICON.heart}</span>${cpAvatar(64)}` : avatarHtml({ size: 72, noDeco: true })}</div>
      <p class="rc-date">${dateJ(r.d)}（${WDJ(r.d)}）</p>
      ${cp ? `<p class="rc-who"><b>${esc(myName)}</b>さんと<b>${esc(pn)}</b>さんが</p>` : ''}
      <p class="rc-time">${durParts(r.ms).map(([n, u]) => `<b>${n}</b>${u}`).join('')}</p>
      <p class="rc-msg">勉強しました${cp ? '。' : ''}</p>
      <p class="rc-meta">${esc(meta)}${tot > r.ms ? `<br>この日の合計 ${SG.fmtDur(tot)}` : ''}</p>
      <img class="rc-fuwa" src="${faceSrc(cp ? 'love' : r.n ? 'sleepy' : 'sparkle')}" alt="" width="70" height="70">
    </div>`;
    const canShare = NATIVE || !!(navigator.share && navigator.canShare);
    modal({ title: fresh ? 'おつかれさま！' : '記録カード',
      body: `${card}<p class="sub rc-help">${ICON.spark}この画面をスクショして、記録に残そう</p>`,
      buttons: [{ label: `${ICON.down}画像で保存`, act: () => { cardSave(r, false); return true; } }].concat(canShare ? [{ label: `${ICON.share}シェア`, act: () => { cardSave(r, true); return true; } }] : []).concat([{ label: 'とじる', cls: 'primary' }]) });
  }
  // 画像（1080×1350）を作る
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  const ringCol = id => { const g = RINGS[id] || RINGS.none; if (g.c) return g.c; const m = /#[0-9a-f]{6}/i.exec(g.g || ''); return m ? m[0] : null; };
  async function drawAv(x, o, cx, cy, r) {
    const id = o.icon || 'f:normal'; const k = id.split(':')[0];
    const rc = ringCol(o.ring);
    if (rc) { x.beginPath(); x.arc(cx, cy, r + 9, 0, Math.PI * 2); x.fillStyle = rc; x.fill(); }
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fillStyle = '#eef3fb'; x.fill();
    const im = await loadImg(k === 'c' && o.img ? o.img : faceSrc(iconFace(id)));
    x.save(); x.beginPath(); x.arc(cx, cy, r - 2, 0, Math.PI * 2); x.clip();
    if (im) { const s = Math.max((2 * r) / im.width, (2 * r) / im.height); const w = im.width * s, h = im.height * s; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); }
    if (k === 's' && ACCS[id.slice(2)]) { const acc = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${ACCS[id.slice(2)]}</svg>`)); if (acc) x.drawImage(acc, cx - r, cy - r, 2 * r, 2 * r); }
    x.restore();
  }
  async function cardBlob(r) {
    const W = 1080, H = 1350; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const F = w => `${w} ${'"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",Meiryo,sans-serif'}`;
    const cp = !!r.cp; const ac = (getComputedStyle(document.documentElement).getPropertyValue('--ac') || '#3d8bff').trim() || '#3d8bff';
    const main = cp ? '#ff4f9a' : ac;
    const g = x.createLinearGradient(0, 0, W, H);
    if (cp) { g.addColorStop(0, '#ffc2dc'); g.addColorStop(0.55, '#ff7eb6'); g.addColorStop(1, '#c86bff'); } else { g.addColorStop(0, ac); g.addColorStop(1, '#0d1630'); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.14)'; [[140, 120, 90], [960, 230, 130], [900, 1240, 110], [120, 1180, 70]].forEach(([a, b, rr]) => { x.beginPath(); x.arc(a, b, rr, 0, Math.PI * 2); x.fill(); });
    const CX = 80, CY = 130, CW = W - 160, CH2 = H - 250;
    x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 40; x.shadowOffsetY = 14; rrect(x, CX, CY, CW, CH2, 56); x.fillStyle = '#ffffff'; x.fill(); x.restore();
    const logo = await loadImg('img/icon-192.png'); if (logo) { x.save(); rrect(x, CX + 48, CY + 44, 64, 64, 16); x.clip(); x.drawImage(logo, CX + 48, CY + 44, 64, 64); x.restore(); }
    x.fillStyle = '#1b2340'; x.font = F('900 40px'); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('Study Go', CX + 128, CY + 77);
    const tags = [r.n ? '徹夜モード' : '', cp ? 'カップルモード' : ''].filter(Boolean);
    let tx = CX + CW - 48; x.font = F('800 30px'); x.textAlign = 'right';
    tags.reverse().forEach(t => { const w = x.measureText(t).width + 40; rrect(x, tx - w, CY + 54, w, 46, 23); x.fillStyle = t === '徹夜モード' ? '#2b2f6b' : '#ff4f9a'; x.fill(); x.fillStyle = '#fff'; x.fillText(t, tx - 20, CY + 78); tx -= w + 12; });
    const ay = CY + 280;
    if (cp) {
      await drawAv(x, Object.assign({}, S.prof), W / 2 - 150, ay, 100);
      await drawAv(x, { icon: (S.couple.p && S.couple.p.icon) || 'f:smile', img: (S.couple.p && S.couple.p.img) || '', ring: 'pink' }, W / 2 + 150, ay, 100);
      x.fillStyle = '#ff4f9a'; x.font = F('900 80px'); x.textAlign = 'center'; x.fillText('♥', W / 2, ay + 6);
    } else await drawAv(x, Object.assign({}, S.prof), W / 2, ay, 110);
    const fit = (t, max, size, w) => { let s = size; x.font = F(`${w} ${s}px`); while (x.measureText(t).width > max && s > 24) { s -= 2; x.font = F(`${w} ${s}px`); } };
    x.textAlign = 'center'; x.fillStyle = '#5b6478';
    let y = ay + 175; fit(`${dateJ(r.d)}（${WDJ(r.d)}）`, CW - 120, 52, 800); x.fillText(`${dateJ(r.d)}（${WDJ(r.d)}）`, W / 2, y);
    if (cp) { y += 92; x.fillStyle = '#1b2340'; const t = `${(S.profile && S.profile.name) || ''}さんと${r.pn || '相方'}さんが`; fit(t, CW - 120, 60, 900); x.fillText(t, W / 2, y); }
    // 時間（数字は大きく）
    y += cp ? 150 : 170;
    const parts = durParts(r.ms); let tw = 0; parts.forEach(([n, u]) => { x.font = F('900 170px'); tw += x.measureText(String(n)).width; x.font = F('900 70px'); tw += x.measureText(u).width + 8; });
    const k = Math.min(1, (CW - 100) / tw); let px = W / 2 - tw * k / 2; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    parts.forEach(([n, u]) => { x.fillStyle = main; x.font = F(`900 ${Math.round(170 * k)}px`); x.fillText(String(n), px, y + 50); px += x.measureText(String(n)).width; x.fillStyle = '#1b2340'; x.font = F(`900 ${Math.round(70 * k)}px`); x.fillText(u, px + 4, y + 50); px += x.measureText(u).width + 8 * k; });
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1b2340'; x.font = F('900 76px'); x.fillText(cp ? '勉強しました。' : '勉強しました', W / 2, y + 150);
    const meta = [LOC[r.loc] ? LOC[r.loc].name : '', r.s && r.e ? `${clockOf(r.s)}〜${clockOf(r.e)}` : ''].filter(Boolean).join('・');
    x.fillStyle = '#8a93a6'; x.font = F('700 36px'); x.fillText(meta, W / 2, y + 250);
    const tot = T.dayTotal(r.d, false); if (tot > r.ms) { x.font = F('800 34px'); x.fillText(`この日の合計 ${SG.fmtDur(tot)}`, W / 2, y + 305); }
    const fw = await loadImg(faceSrc(cp ? 'love' : r.n ? 'sleepy' : 'sparkle')); if (fw) x.drawImage(fw, CX + CW - 220, CY + CH2 - 220, 190, 190);
    x.fillStyle = 'rgba(255,255,255,.92)'; x.font = F('800 34px'); x.fillText('Study Go で勉強を記録', W / 2, H - 62);
    return await new Promise(res => { try { c.toBlob(b => res(b), 'image/png'); } catch (e) { res(null); } });
  }
  const blobB64 = b => new Promise(res => { const rd = new FileReader(); rd.onload = () => res(String(rd.result || '').split(',')[1] || ''); rd.onerror = () => res(''); rd.readAsDataURL(b); });
  let cardBusy = false;
  async function cardSave(r, share) {
    if (cardBusy) return; cardBusy = true;
    try {
      const b = await cardBlob(r); if (!b) { toast('画像を作れなかったよ。スクショしてね'); return; }
      const name = `studygo-${r.d}${r.cp ? '-couple' : ''}.png`;
      if (NATIVE) {
        const data = await blobB64(b);
        if (share) { await nat('StudyGo', 'shareImage', { name, data, text: recText(r) }); return; }
        const res = await nat('StudyGo', 'saveImage', { name, data });
        toast(res && res.saved ? '画像を保存したよ' : '保存をやめたよ'); return;
      }
      const file = typeof File === 'function' ? new File([b], name, { type: 'image/png' }) : null;
      if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: recText(r) }); return; }
      const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('画像を保存したよ（できないときはスクショしてね）');
    } catch (e) { if (!/abort/i.test(String(e && (e.name || e.message) || ''))) toast('うまくいかなかったよ。スクショしてね'); } finally { cardBusy = false; }
  }

  // ================= カップルモード =================
  // 相手のプロフィール（アイコン・名前・志望校・性別）を自分で作って、いっしょにタイマーを測る
  function cpReady() { return !!(S.couple && S.couple.p && S.couple.p.name); }
  function cpAvatar(size, noRing) { const p = (S.couple && S.couple.p) || {}; return avatarHtml({ icon: p.icon || 'f:smile', img: p.img || '', size, ring: noRing ? 'none' : 'pink', deco: 'none', label: `${p.name || '相手'}のアイコン` }); }
  // カップルモードでタイマーが動いているときは、画面のふちをピンクにする
  var glowEl = null; // eslint-disable-line no-var
  function glowSync() {
    const on = !!(me && T.a && T.a.cp && T.a.running);
    if (!glowEl) { if (!on) return; glowEl = document.createElement('div'); glowEl.className = 'cp-glow'; glowEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(glowEl); }
    glowEl.classList.toggle('on', on);
  }
  function cpToggle() {
    if (!online()) { offlineModal('カップルモード'); return; }
    if (S.timer.cp && cpReady()) { S.timer.cp = false; save(); beep('tap'); toast('カップルモードをオフにしたよ'); render(); return; }
    if (!S.couple.intro) { go('coupleIntro', { on: 1 }); return; }
    cpTurnOn();
  }
  function cpTurnOn() {
    if (!cpReady()) { partnerForm(true); return; }
    S.timer.cp = true; save(); beep('ok'); toast(`カップルモードをオンにしたよ（${S.couple.p.name}さんと）`); render();
  }
  const cpTotal = () => sum(Object.values(S.timer.log || {}).map(l => (l && +l.cp) || 0)) + (T.a && T.a.cp ? T.elapsed() : 0);
  function couple() {
    const p = S.couple.p; const my = S.profile || {};
    const gl = g => (GENDERS.find(x => x[0] === g) || [0, '—'])[1];
    const mine = mySchools().filter(Boolean);
    const cs = S.timer.sessions.filter(x => x.cp);
    const wk = sum(Array.from({ length: 7 }, (_, k) => T.dayCp(SG.addDays(today(), -k))));
    const body = `
      <section class="card cp-hero">
        <div class="cp-pair">${avatarHtml({ size: 64, noDeco: true })}<span class="cp-heart big">${ICON.heart}</span>${p ? cpAvatar(64) : `<button class="cp-add" data-act="pedit" aria-label="相手のプロフィールを作る">${ICON.plus}</button>`}</div>
        <p class="cp-names"><b>${esc(my.name || '')}</b> と <b>${p ? esc(p.name) : '？'}</b></p>
        <div class="kv cp-sw"><span><b>カップルモード</b><small>オンにすると、タイマーを2人で測るよ</small></span><label class="switch"><input type="checkbox" data-in="cpsw" ${S.timer.cp && p ? 'checked' : ''} ${T.a ? 'disabled' : ''} aria-label="カップルモード"><span></span></label></div>
        ${T.a ? '<p class="sub" style="margin:6px 2px 0">タイマーの計測中は切りかえられないよ</p>' : ''}
      </section>
      <div class="sec-title">相手のプロフィール</div>
      <section class="card tight">
        ${p ? `<div class="row" style="gap:12px">${cpAvatar(52)}<div class="grow"><b style="font-size:17px">${esc(p.name)}</b><div class="sub">${gl(p.gender)}</div></div><button class="btn sm" data-act="pedit">${ICON.pen}編集</button></div>
          <div class="kv"><span>志望校</span><b>${p.school ? esc(p.school) : '<span class="sub">未登録</span>'}</b></div>`
        : `${fuwa('いっしょに勉強する相手のプロフィールを作ろう…', 'love', 'sm')}<button class="btn primary block" data-act="pedit">${ICON.plus}相手のプロフィールを作る</button>`}
      </section>
      <div class="sec-title">2人の志望校</div>
      <section class="card tight">
        <div class="kv"><span>${esc(my.name || '自分')}</span><b>${mine.length ? esc(schName(mine[0])) + (mine.length > 1 ? ` <span class="sub">ほか${mine.length - 1}校</span>` : '') : `<span class="sub">${isG3() ? '入試タブで登録できるよ' : '未登録'}</span>`}</b></div>
        <div class="kv"><span>${p ? esc(p.name) : '相手'}</span><b>${p && p.school ? esc(p.school) : '<span class="sub">未登録</span>'}</b></div>
      </section>
      <div class="sec-title">いっしょに勉強した時間</div>
      <section class="card"><div class="grid3">
        <div class="stat"><b>${SG.fmtDur(cpTotal())}</b><span>合計</span></div>
        <div class="stat"><b>${SG.fmtDur(wk)}</b><span>この7日間</span></div>
        <div class="stat"><b>${cs.length}回</b><span>記録の数</span></div>
      </div><p class="sub" style="margin:10px 0 0">カップルモードで測った時間は、タイマーのグラフでピンク色になるよ</p></section>
      <section class="card tight">
        <div class="kv"><span>カップルモードの説明</span><button class="btn sm" data-act="cpstory">もう一度見る</button></div>
        ${p ? '<div class="kv"><span style="color:var(--ng)">相手のプロフィールを削除</span><button class="btn sm danger" data-act="pdel">削除</button></div>' : ''}
      </section>`;
    return {
      html: layout({ title: 'カップルモード', back: true, body }), docTitle: 'カップルモード',
      h: {
        pedit() { partnerForm(false); },
        cpsw(el) {
          if (T.a) { el.checked = !!S.timer.cp; return; }
          if (el.checked) { if (!S.couple.intro) { el.checked = false; go('coupleIntro', { on: 1 }); return; } if (!cpReady()) { el.checked = false; partnerForm(true); return; } S.timer.cp = true; save(); beep('ok'); toast('カップルモードをオンにしたよ'); }
          else { S.timer.cp = false; save(); beep('tap'); toast('カップルモードをオフにしたよ'); }
          render();
        },
        cpstory() { go('coupleIntro', {}); },
        pdel() {
          if (T.a && T.a.cp) { toast('カップルモードのタイマーを止めてから削除してね'); return; }
          modal({ title: '相手のプロフィールを削除する？', body: fuwa('いっしょに勉強した記録は、そのまま残るよ…', 'sad', 'sm'), buttons: [{ label: 'やめる', cls: 'primary' }, { label: '削除する', cls: 'danger', act: () => { S.couple.p = null; S.timer.cp = false; save(); toast('相手のプロフィールを削除したよ'); render(); } }] });
        }
      }
    };
  }
  // 相手のプロフィールを作る・編集する
  function partnerForm(turnOn) {
    if (!online()) { offlineModal('カップルモード'); return; }
    const p0 = S.couple.p || {};
    const d = { name: p0.name || '', icon: p0.icon || 'f:smile', img: p0.img || '', gender: p0.gender || null, school: p0.school || '' };
    const prev = () => avatarHtml({ icon: d.icon, img: d.img, size: 72, ring: 'pink', deco: 'none', label: '相手のアイコン' });
    const faces = ICON_FACES.map(f => f[0]);
    const grid = () => faces.map(f => `<button type="button" class="ae-it${d.icon === 'f:' + f ? ' on' : ''}" data-pf-ic="f:${f}" aria-label="ふわりん ${f}">${avatarHtml({ icon: 'f:' + f, size: 40, ring: 'none', deco: 'none' })}</button>`).join('')
      + (d.img ? `<button type="button" class="ae-it${d.icon === 'c' ? ' on' : ''}" data-pf-ic="c" aria-label="えらんだ画像">${avatarHtml({ icon: 'c', img: d.img, size: 40, ring: 'none', deco: 'none' })}</button>` : '')
      + `<button type="button" class="ae-it up" data-pf-up="1">${ICON.plus}<small>${d.img ? '画像を変える' : '画像'}</small></button>`;
    modal({
      title: p0.name ? '相手のプロフィール' : '相手のプロフィールを作る',
      body: `<div class="pf-prev">${prev()}</div>
        <div class="field"><span>アイコン</span><div class="ae-grid pf-grid">${grid()}</div><input type="file" accept="image/*" hidden data-pf-file="1"></div>
        <label class="field"><span>相手のニックネーム（12文字まで・本名は入れないでね）</span><input class="input" name="pn" maxlength="12" value="${esc(d.name)}" autocomplete="off"></label>
        <div class="field"><span>性別</span><div class="opts c2">${GENDERS.map(([v, l]) => `<button type="button" class="opt ${d.gender === v ? 'on' : ''}" data-pf-g="${v}">${l}</button>`).join('')}</div></div>
        <label class="field"><span>相手の志望校（なくてもOK・30文字まで）</span><input class="input" name="ps" maxlength="30" value="${esc(d.school)}" placeholder="例：〇〇高校" autocomplete="off"></label>
        <p class="err" style="color:var(--ng);font-weight:700;min-height:1.4em;margin:0" role="alert"></p>`,
      buttons: [{ label: '保存', cls: 'primary', act: (bg) => {
        const nm = bg.querySelector('[name="pn"]').value.trim().replace(/\s+/g, ' ');
        const er = bg.querySelector('.err');
        if (!nm) { er.textContent = '相手のニックネームを入れてね'; return true; }
        if (!d.gender) { er.textContent = '性別をえらんでね'; return true; }
        const sc = bg.querySelector('[name="ps"]').value.trim().slice(0, 30);
        S.couple.p = { name: nm, icon: d.icon, img: d.icon === 'c' ? d.img : '', gender: d.gender, school: sc };
        if (turnOn && !T.a) S.timer.cp = true;
        save(); beep('ok'); toast(turnOn ? `カップルモードをオンにしたよ（${nm}さんと）` : '保存したよ'); render(); return false;
      } }, { label: 'やめる' }],
      focus: false,
      onOpen(bg) {
        const redraw = () => { bg.querySelector('.pf-prev').innerHTML = prev(); bg.querySelector('.pf-grid').innerHTML = grid(); };
        bg.addEventListener('click', e => {
          const ic = e.target.closest('[data-pf-ic]'); if (ic) { d.icon = ic.dataset.pfIc; redraw(); return; }
          if (e.target.closest('[data-pf-up]')) { bg.querySelector('[data-pf-file]').click(); return; }
          const g = e.target.closest('[data-pf-g]'); if (g) { d.gender = g.dataset.pfG; bg.querySelectorAll('[data-pf-g]').forEach(x => x.classList.toggle('on', x === g)); }
        });
        bg.querySelector('[name="pn"]').addEventListener('input', () => { bg.querySelector('.err').textContent = ''; });
        const file = bg.querySelector('[data-pf-file]');
        file.addEventListener('change', () => { const f = file.files && file.files[0]; file.value = ''; loadIcon(f, url => { d.img = url; d.icon = 'c'; redraw(); }); });
      }
    });
  }
  // カップルモードの説明（インスタのストーリー風：上のバー・タップで次へ・長おしで一時停止）
  const CP_STORY = [
    { art: 'duo', t: 'カップルモード登場', d: '「勉強でも相方がいないとできない…」\nそんな人のためのモードだよ', face: 'love', f: 'ふたりなら、きっとがんばれる…' },
    { art: 'prof', t: '相手のプロフィール', d: '相手のアイコン・名前・志望校・性別を\n自分で作れるよ', face: 'smile', f: '本名は入れないでね…' },
    { art: 'glow', t: 'いっしょにタイマー', d: 'カップルモードでタイマーを動かすと\n画面のふちがピンクにふんわり', face: 'shy', f: '2人で同じ時間をがんばろう…' },
    { art: 'graph', t: 'グラフもピンクに', d: 'カップルモードで測った時間は\nグラフでピンク色になるよ', face: 'sparkle', f: 'どれだけいっしょにやったか、ひと目でわかる…' },
    { art: 'card', t: '記録カード', d: '「〇〇さんと△△さんが\n2時間勉強しました。」をスクショしよう', face: 'wink', f: '画像で保存もできるよ…' },
    { art: 'net', t: 'インターネットが必要', d: 'カップルモードは\nオンラインのときだけ使えるよ', face: 'question', f: 'Wi-Fi かモバイルデータにつないでね…' }
  ];
  let cps = null;
  function cpArt(k) {
    const p = S.couple.p; const my = S.profile || {};
    const bigAv = (o, n) => `<span class="cps-av">${o}<b>${esc(n)}</b></span>`;
    if (k === 'duo') return `<div class="cps-duo">${bigAv(avatarHtml({ size: 84, noDeco: true }), my.name || 'あなた')}<span class="cp-heart big beat">${ICON.heart}</span>${bigAv(p ? cpAvatar(84) : `<span class="cps-q">?</span>`, p ? p.name : 'あいかた')}</div>`;
    if (k === 'prof') return `<div class="cps-prof"><span class="cps-q sm">${ICON.user}</span><div><i style="width:70%"></i><i style="width:46%"></i><i style="width:58%"></i></div><small>アイコン・名前・志望校・性別</small></div>`;
    if (k === 'glow') return `<div class="cps-phone"><b>01:23:45</b><small>いっしょに勉強中</small></div>`;
    if (k === 'graph') return `<div class="cps-graph">${[40, 64, 30, 78, 52, 88, 70].map((h, i) => `<i style="height:${h}%">${[0, 40, 0, 55, 30, 60, 100][i] ? `<u style="height:${[0, 40, 0, 55, 30, 60, 100][i]}%"></u>` : ''}</i>`).join('')}</div>`;
    if (k === 'card') return `<div class="cps-card"><small>12月11日（金）</small><b>${esc(my.name || '〇〇')}さんと${esc(p ? p.name : '△△')}さんが</b><strong>2<span>時間</span>30<span>分</span></strong><b>勉強しました。</b></div>`;
    return `<div class="cps-net">${ICON.wifiOff}</div>`;
  }
  function coupleIntro(p) {
    if (!cps || cps.key !== p) { if (cps) clearTimeout(cps.timer); cps = { key: p, i: 0, timer: null }; }
    clearTimeout(cps.timer);
    const n = CP_STORY.length; const i = Math.max(0, Math.min(n - 1, cps.i)); const s = CP_STORY[i]; const last = i === n - 1;
    const bars = CP_STORY.map((_, k) => `<i class="${k < i ? 'done' : k === i ? (last ? 'done' : 'cur') : ''}"><b style="animation-duration:${SHORT_MS}ms"></b></i>`).join('');
    const finish = () => {
      clearTimeout(cps.timer); cps = null; S.couple.intro = true; save();
      if (p && p.next) { go(p.next, {}, { replace: true }); return; }
      back();
      if (p && p.on) setTimeout(() => { if (cpReady()) cpTurnOn(); else partnerForm(true); }, 380);
    };
    const step = d => { const k = cps.i + d; if (k < 0) return; if (k >= n) return; cps.i = k; beep('tap'); render(); };
    const html = `<div class="shorts cp-story" style="--sh:var(--cp)">
      <div class="sh-top"><div class="sh-bars" aria-hidden="true">${bars}</div>
        <div class="cps-head">${avatarHtml({ size: 32, noDeco: true })}<b>カップルモード</b><span class="sub">Study Go</span><button class="icon-btn cps-x" data-act="cpsx" aria-label="とじる">${ICON.x}</button></div></div>
      <div class="sh-stage" aria-live="polite">
        <div class="cps-art">${cpArt(s.art)}</div>
        <h2 class="sh-t">${esc(s.t)}</h2>
        <p class="sh-d">${esc(s.d).replace(/\n/g, '<br>')}</p>
        <div class="sh-fuwa"><img src="${faceSrc(s.face)}" alt="ふわりん" width="110" height="110"><div class="bubble">${fmt(say(s.f))}</div></div>
      </div>
      <div class="sh-foot">
        <button class="btn sh-nav" data-act="cpsp" aria-label="前へ" ${i === 0 ? 'disabled' : ''}>${ICON.back}</button>
        ${last ? `<button class="btn primary sh-go cp-go" data-act="cpsdone">${ICON.heart}${p && p.on ? (cpReady() ? 'カップルモードをオンにする' : '相手のプロフィールを作る') : 'OK'}</button>` : `<button class="btn sh-go" data-act="cpsn">つぎへ${ICON.chev}</button>`}
      </div>
      <p class="sh-help">タップで次へ・長押しで一時停止</p>
    </div>`;
    const h = { cpsn() { step(1); }, cpsp() { step(-1); }, cpsdone() { finish(); }, cpsx() { if (p && (p.on || p.next)) finish(); else { clearTimeout(cps.timer); cps = null; back(); } } };
    return {
      html, docTitle: 'カップルモード', h,
      after() {
        const el = app.querySelector('.cp-story'); if (!el) return;
        let remain = SHORT_MS, t0 = 0, down = 0, sx = 0, sy = 0;
        const me2 = cps;
        const arm = () => { if (last) return; t0 = Date.now(); clearTimeout(me2.timer); me2.timer = setTimeout(() => { if (cps === me2 && cur.name === 'coupleIntro' && me2.i === i) step(1); }, remain); };
        const pause = () => { clearTimeout(me2.timer); if (t0) remain = Math.max(300, remain - (Date.now() - t0)); t0 = 0; el.classList.add('paused'); };
        const resume = () => { el.classList.remove('paused'); arm(); };
        arm();
        const stage = el.querySelector('.sh-stage');
        stage.addEventListener('pointerdown', e => { down = Date.now(); sx = e.clientX; sy = e.clientY; pause(); });
        stage.addEventListener('pointerup', e => {
          if (!down) return; const held = Date.now() - down; down = 0;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) step(1); else step(-1); return; }
          if (held < 280) { const r = el.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) step(-1); else if (!last) step(1); else resume(); return; }
          resume();
        });
        stage.addEventListener('pointercancel', () => { down = 0; resume(); });
        stage.addEventListener('contextmenu', e => e.preventDefault());
      }
    };
  }

  // ================= オフラインのときに使えない機能 =================
  // スタディーズ・アンダースタンド・カップルモード（とそのタイマー）・入試タブ・苦手タブ
  const NET_SCR = { understand: 'アンダースタンド', weak: '苦手', weakUnit: '苦手', exam: '入試', examIntro: '入試', examSchool: '入試', examWarn: '入試', examResult: '入試', goWarn: '入試', goResult: '入試', mensetsu: '入試', couple: 'カップルモード', coupleIntro: 'カップルモード' };
  // オフラインになっても、とちゅうのテストや問題はそのまま続けられる（画面をかきかえない）
  const NET_KEEP = ['quiz', 'examRun', 'goNext', 'mensetsuRun', 'mensetsuRes', 'tutorial', 'title', 'login', 'signup', 'terms'];
  function netSet(v, src) {
    if (src === 'nat') netNat = true; else if (netNat) return; // アプリでは端末の知らせを使う
    v = !!v; if (v === netOn) return; netOn = v;
    if (!me) return;
    if (!v) {
      const a = T.a;
      if (a && a.cp && a.running) { T.pause(false); toast('オフラインになったので、カップルモードのタイマーを一時停止したよ'); } else toast('オフラインになったよ');
    } else toast('インターネットにつながったよ');
    if (!NET_KEEP.includes(cur.name)) render();
  }
  window.addEventListener('online', () => netSet(true, 'web'));
  window.addEventListener('offline', () => netSet(false, 'web'));
  if (NATIVE) nat('StudyGo', 'net').then(r => { if (r && typeof r.online === 'boolean') netSet(r.online, 'nat'); }).catch(() => {});
  function netCheck() {
    if (NATIVE) return nat('StudyGo', 'net').then(r => { if (r && typeof r.online === 'boolean') { netNat = true; netOn = r.online; } }).catch(() => {});
    netOn = navigator.onLine !== false; return Promise.resolve();
  }
  function offlineModal(feat, extra) {
    beep('ng');
    modal({ title: 'オフラインです', body: `${fuwa(`インターネットにつながっていないから、${feat}は使えないよ…`, 'sad', 'sm')}<p class="sub" style="margin:8px 0 0">${extra || 'Wi-Fi やモバイルデータを確認してね。'}</p>`, buttons: [{ label: 'OK', cls: 'primary' }] });
  }
  function offlineScr(name) {
    const f = NET_SCR[name];
    const body = `<div class="off-scr"><span class="off-ic">${ICON.wifiOff}</span>
      ${fuwa('インターネットにつながっていないよ…', 'sad')}
      <p class="lead">「${esc(f)}」は、インターネットに接続しているときだけ使えるよ。</p>
      <p class="sub">Wi-Fi やモバイルデータを確認してね。タイマー・スケジュール・ホームは、オフラインでも使えるよ。</p>
      <button class="btn primary block" data-act="netRetry">${ICON.refresh}もう一度たしかめる</button></div>`;
    return {
      html: layout({ title: f, back: !TABS.includes(name), body }), docTitle: 'オフライン',
      h: { netRetry() { netCheck().then(() => { if (online()) { toast('インターネットにつながったよ'); render(); } else { beep('ng'); toast('まだつながっていないみたい…'); } }); } }
    };
  }

  // ================= schedule =================
  const SLOT_MAX = 15; // 予定の数（v1.5.0 で5から15に）
  const SLOT_COLORS = ['#3d8bff', '#e76624', '#00a888', '#9b6bff', '#e24d8b', '#d28e05', '#0a9ac2', '#c8453b', '#5a9e2f', '#5b6ee8', '#b04fc4', '#8a6d4b', '#4b7f8c', '#c25a86', '#6b7687'];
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
      ${fuwa(sl.length ? (nn ? `${nn.now ? 'いまは' : 'つぎは'}「${nn.s.name}」の時間だよ…` : '今日の予定はおわりだよ…おつかれさま…') : `夜の0時から始まる1日の予定を作ろう…スロットは${SLOT_MAX}こまでだよ…`, sl.length ? 'smile' : 'normal', 'sm')}
      <div class="row between" style="margin:6px 0 10px"><span class="sub">スロット ${sl.length} / ${SLOT_MAX}</span><button class="btn sm primary" data-act="add" ${sl.length >= SLOT_MAX ? 'disabled' : ''}>${ICON.plus}スロットを追加</button></div>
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
      if (isNew) { if (S.schedule.slots.length >= SLOT_MAX) { err.textContent = `スロットは${SLOT_MAX}こまでだよ`; return true; } S.schedule.slots.push(obj); } else Object.assign(s, obj);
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

  // ================= 入試対策テスト（中3だけ） =================
  // 決まった問題を大問の順に出す。45分・とちゅうの正誤は見せない・アプリから出たら終了（失格）
  // 入試対策 → 公立 の欄ごとに、英語・数学・国語の順にならべる
  const XORD = { en: 0, ma: 1, ja: 2, so: 3, sc: 4 };
  const EXAMS = (SG.EXAMS || []).map((ex, i) => ({ ex, i })).sort((a, b) => ((a.ex.cat === 'pub') - (b.ex.cat === 'pub')) || ((XORD[a.ex.sub] - XORD[b.ex.sub])) || a.i - b.i).map(x => x.ex);
  const XK = SG.EXAM_KANA || ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ'];
  const BAT_MIN = 0.5;
  const XREASON = { submit: '提出', time: '時間切れ', left: '失格' };
  // Go模試：5教科を続けて受ける本番形式の模試（各教科のデータは js/data/go-*.js）
  // 国語 → 英語 → 数学 → 理科 → 社会 の順に1教科45分。時間になると自動で次の教科へ進む。
  // 早く終わったら次へ進めるが、前の教科にはもどれない。1回だけ受けられる（見直しはあとでできる）
  const GO_ORDER = ['ja', 'en', 'ma', 'sc', 'so'];
  const GOX = SG.GO_EXAMS || [];
  const GOM = (SG.GO_MOSHI || []).map(m => Object.assign({}, m, { subs: GO_ORDER.map(s => (GOX.find(e => e.go === m.id && e.sub === s) || {}).id) })).filter(m => m.subs.every(Boolean));
  const examById = id => EXAMS.find(e => e.id === id) || GOX.find(e => e.id === id) || null;
  const goById = id => GOM.find(m => m.id === id) || null;
  const goAtt = id => (S.exam.go && S.exam.go[id]) || null;
  // 1月の模試などは、端末の日付がその日（open）になったら出す
  const goOpen = m => !m.open || Date.now() >= new Date(m.open[0], m.open[1], m.open[2] || 1).getTime();
  const subName = s => (SG.SUBJ[s] ? SG.SUBJ[s].name : s);
  const GO_CD_MS = 10000; // 次の教科が自動で始まるまで
  let goCd = null; // 次の教科までのカウントダウン
  const isG3 = () => !!(S.profile && +S.profile.grade === 3);
  const examOn = () => !!(S.exam && S.exam.cur);
  const p2 = n => String(n).padStart(2, '0');
  const exClock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return p2(Math.floor(t / 60)) + ':' + p2(t % 60); };
  const exDur = ms => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}分${p2(t % 60)}秒`; };
  const exWhen = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  function exItems(ex) { const out = []; ex.parts.forEach((p, pi) => p.items.forEach((it, ii) => out.push({ p, pi, it, ii, key: pi + '-' + ii }))); return out; }
  const exUnits = it => (it.t === 'slots' ? it.sl.length : it.t === 'text' || it.t === 'math' || it.t === 'kana' || it.t === 'kj' ? it.bl.length : it.t === 'multi' ? it.n : 1);
  // 漢字の答え：全角・半角や空白のちがいはそろえる
  const kjN = s => String(s || '').normalize('NFKC').replace(/\s+/g, '');
  const exMax = it => (it.full ? it.pt : it.pt * exUnits(it));
  function exGrade(it, a) {
    const N = SG.examNorm; let ok;
    if (it.t === 'choice') ok = [a === it.a];
    else if (it.t === 'slots') ok = it.sl.map((s, k) => !!a && a[k] === it.a[k]);
    else if (it.t === 'text') ok = it.bl.map((b, k) => { const w = N.word((a || [])[k]); return !!w && b.acc.includes(w); });
    else if (it.t === 'multi') { const sel = (a || []).slice(0, it.n); ok = Array.from({ length: it.n }, (_, k) => k < sel.length && it.a.includes(sel[k])); }
    else if (it.t === 'math') ok = SG.examMath.grade(it, a);
    else if (it.t === 'kana') { const J = SG.examJa; ok = it.bl.map((b, k) => { const w = J.kanaN((a || [])[k]); return !!w && b.acc.some(x => J.kanaN(x) === w); }); }
    else if (it.t === 'pick') ok = [SG.examJa.pickOK(it, a)];
    else if (it.t === 'kj') ok = it.bl.map((b, k) => { const w = kjN((a || [])[k]); return !!w && b.acc.some(x => kjN(x) === w); });
    else { const s = N.sent(a || ''); ok = [!!s && !!it.ok(s, String(a || ''))]; }
    const all = ok.every(Boolean);
    return { sc: it.full ? (all ? it.pt : 0) : ok.filter(Boolean).length * it.pt, max: exMax(it), ok, all };
  }
  // 0：未回答　1：とちゅう　2：回答ずみ
  function exState(it, a) {
    if (it.t === 'choice') return a === undefined || a === null ? 0 : 2;
    if (it.t === 'sent') return String(a || '').trim() ? 2 : 0;
    if (it.t === 'multi') { const n = (a || []).length; return n === 0 ? 0 : n >= it.n ? 2 : 1; }
    if (it.t === 'pick') { const n = (a || []).length; return n === 0 ? 0 : n >= 2 ? 2 : 1; }
    const arr = a || []; const n = exUnits(it);
    let f = 0; for (let k = 0; k < n; k++) if (it.t === 'slots' ? arr[k] !== undefined && arr[k] !== null : String(arr[k] || '').trim()) f++;
    return f === 0 ? 0 : f >= n ? 2 : 1;
  }
  let xu = null; // テスト中の画面の状態（キーボードなど）
  let xw = null; // 「テストを受ける前に」の状態
  const xr = { open: false };
  let exSaveT = null;
  const exSaveSoon = () => { clearTimeout(exSaveT); exSaveT = setTimeout(() => { if (examOn()) save(); }, 700); };
  const xuNew = () => ({ kb: null, shift: false, num: false, list: false, pas: true, pasTop: null, focus: false });

  function exStart(id) {
    const ex = examById(id); if (!ex || !me) return;
    const now = Date.now();
    S.exam.cur = { id, start: now, end: now + ex.min * 60000, i: 0, ans: {} };
    save(); SG.store.flush();
    xu = xuNew(); xw = null; xr.open = false;
    hist = []; cur = { name: 'examRun', p: {} }; render(); window.scrollTo(0, 0);
    beep('start');
  }
  // 採点して記録だけする（画面は変えない）
  function exRecord(reason) {
    const c = S.exam && S.exam.cur; if (!c) return null;
    clearTimeout(exSaveT);
    S.exam.cur = null; xu = null;
    const ex = examById(c.id); if (!ex) { save(); return null; }
    const per = ex.parts.map(() => 0); let sc = 0, done = 0;
    exItems(ex).forEach(x => { const a = c.ans[x.key]; const g = exGrade(x.it, a); per[x.pi] += g.sc; sc += g.sc; if (exState(x.it, a) === 2) done++; });
    const e = Math.min(Date.now(), c.end);
    const r = { rid: newId(), id: c.id, t: c.start, e, used: Math.max(0, e - c.start), sc, per, reason, ans: c.ans, done };
    if (c.go) {
      // Go模試の教科は、模試の記録に入れる（ふつうのテストの結果や分析には入れない）
      const a = goAtt(c.go); const m = goById(c.go);
      if (a) { delete r.rid; a.subs.push(r); if (reason === 'left') a.nb = 1; if (m && a.subs.length >= m.subs.length) a.fin = Date.now(); }
      save();
      return Object.assign({}, r, { go: c.go });
    }
    if (reason === 'left') r.nb = 1; // 次に開いたときにお知らせする（結果画面を見たら消す）
    S.exam.res.push(r);
    if (S.exam.res.length > 30) S.exam.res = S.exam.res.slice(-30);
    save();
    return r;
  }
  function exFinish(reason) {
    if (!examOn()) return;
    const r = exRecord(reason);
    document.querySelectorAll('.modal-bg').forEach(m => m.remove());
    xr.open = false; hist = [];
    if (r && r.go) {
      const a = goAtt(r.go);
      // 時間切れ・次へ進むときは、少し待ってから自動で次の教科を始める（アプリから出たときは自分で始める）
      goCd = a && !a.fin && reason !== 'left' && !appBg() ? { mid: r.go, until: Date.now() + GO_CD_MS } : null;
      cur = { name: a && a.fin ? 'goResult' : 'goNext', p: { mid: r.go } };
    } else cur = r ? { name: 'examResult', p: { rid: r.rid } } : { name: 'exam', p: {} };
    render(); window.scrollTo(0, 0);
    if (reason !== 'left') beep('done');
  }
  // アプリから出た（ほかのアプリ・ホーム画面・画面ロック・タブの切りかえなど）
  function exLeave() { if (me && examOn()) { exFinish('left'); SG.store.flush(); } }
  setInterval(() => {
    if (!me) return;
    if (goCd) goTick();
    if (!examOn()) return;
    const left = S.exam.cur.end - Date.now();
    if (left <= 0) { exFinish('time'); return; }
    document.querySelectorAll('[data-x="left"]').forEach(n => { n.textContent = exClock(left); });
    const ck = document.querySelector('.xclock'); if (ck) ck.classList.toggle('low', left < 5 * 60000);
  }, 500);

  // 充電の確認（Battery Status API が使えない端末では、自分で確認してもらう）
  function readBattery() {
    if (NATIVE) return nat('StudyGo', 'battery').then(r => (r && r.ok ? { api: true, level: r.level, charging: !!r.charging } : { api: false })).catch(() => ({ api: false }));
    try { if (navigator.getBattery) return navigator.getBattery().then(b => ({ api: true, level: b.level, charging: b.charging })).catch(() => ({ api: false })); } catch (e) { /* ignore */ }
    return Promise.resolve({ api: false });
  }
  const batSvg = lv => `<svg viewBox="0 0 28 16" aria-hidden="true"><rect x="1" y="1.5" width="23" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="25" y="5.5" width="2.5" height="5" rx="1" fill="currentColor"/>${lv === null ? '<path d="M12.5 4.5v4.5M12.5 11.2v.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : `<rect x="3.5" y="4" width="${Math.max(1.5, Math.round(18 * lv * 10) / 10)}" height="8" rx="1.5" fill="currentColor"/>`}</svg>`;

  // ---------- 志望校と必要な点数 ----------
  // どのテストも平均点（中心）55点を偏差値50とし、標準偏差15点（偏差値1 ＝ 1.5点）で計算する目安
  const EX_MEAN = 55, EX_SD = 15, GOAL_MIN = 30, GOAL_MAX = 80;
  const xNeed = g => Math.min(100, Math.max(0, Math.ceil(EX_MEAN + (g - 50) * EX_SD / 10 - 1e-9)));
  const devOf = sc => Math.round((50 + (sc - EX_MEAN) * 10 / EX_SD) * 10) / 10;
  const goalOf = () => (typeof S.exam.goal === 'number' ? S.exam.goal : null);
  const needTalk = n => (n >= 90 ? 'かなりの高得点が必要…。毎日コツコツ、ミスゼロをめざそう…' : n >= 75 ? 'ミスを減らせば、きっととどくよ…！' : n >= 60 ? '平均より少し上をめざそう…。苦手をひとつずつ減らしていこう…' : '基本をしっかり固めれば大丈夫…！');
  // 各テストの最新の結果（失格はのぞく）
  // 分析などで使うテストの名前（公立高校入試問題は「国語（公立）」のように分ける）
  const xName = ex => (SG.SUBJ[ex.sub] ? SG.SUBJ[ex.sub].name : ex.short) + (ex.cat === 'pub' ? '（公立）' : '');
  const XTABS = [['test', 'テスト', 'exam'], ['sch', '志望校', 'school'], ['ana', '分析', 'chart']]; // 入試タブの中の3つのページ
  const XCAT_S = { mock: '私立・公立対策', pub: '公立高校' };
  let xTab = 'test', xCat = null;
  const XCATS = [{ id: 'mock', t: '私立・公立 入試対策' }, { id: 'pub', t: '公立高校入試問題' }];
  const latestOf = id => { const rs = S.exam.res.filter(r => r.id === id && r.reason !== 'left'); return rs.length ? rs[rs.length - 1] : null; };

  // ---------- 志望校（第1〜第3志望・近畿の府県。この先作るGo模試でも使う） ----------
  // 府県ごとのデータは js/data/schools-*.js（SG.SCHOOL_PREFS に入る）
  const PREFS = SG.SCHOOL_PREFS || [];
  const prefById = id => PREFS.find(p => p.id === id) || PREFS[0] || null;
  // 府県が多いときは「近畿の6府県」のようにまとめて書く
  const PREF_TXT = PREFS.length <= 3 ? PREFS.map(p => p.short).join('・') : `近畿の${PREFS.length}府県`;
  let schAll = null, schMap = null;
  const SCH_LIST = () => schAll || (schAll = PREFS.flatMap(p => p.list));
  // 自分で登録した高校（リストにない高校・近畿以外の高校）。id は cu- ではじまる
  const CUSTOM_MAX = 10;
  const customList = () => (Array.isArray(S.exam.custom) ? S.exam.custom : (S.exam.custom = []));
  const schById = id => {
    if (!id) return null;
    if (String(id).indexOf('cu-') === 0) return customList().find(s => s.id === id) || null;
    if (!schMap) { schMap = new Map(); SCH_LIST().concat(PREFS.flatMap(p => p.gone || [])).forEach(s => schMap.set(s.id, s)); } // gone：前の版で登録した、いまはリストにない学校
    return schMap.get(id) || null;
  };
  const prefShortOf = s => (s.custom ? (s.area || '自分で登録') : prefById(s.pref).short);
  const schIds = () => { const a = Array.isArray(S.exam.schools) ? S.exam.schools : []; return [0, 1, 2].map(i => (schById(a[i]) ? a[i] : null)); };
  const mySchools = () => schIds().map(schById);
  const schDev = s => s.v[1]; // 目標は高いほうの偏差値で考える
  const schDevTxt = s => (s.v[0] === s.v[1] ? String(s.v[0]) : `${s.v[0]}〜${s.v[1]}`);
  const schName = s => s.n + (s.d ? ' ' + s.d : '');
  const schLabel = s => `${schName(s)}（${schDevTxt(s)}）`;
  const SCH_KIND = { pub: '公立', nat: '国立', kosen: '高専', pri: '私立' };
  const SUBJ_TXT = { 3: '3教科（国・数・英）', 4: '4教科（国・数・英・理）', 5: '5教科（国・数・英・理・社）' };
  const PLUS_TXT = { '実技検査': '実技', '面接': '面接' };
  const schSubjTag = s => (s.subj ? `<span class="tag xs-t${s.subj}">${s.subj}教科</span>${s.plus ? `<span class="tag xs-pl">＋${PLUS_TXT[s.plus] || s.plus}</span>` : ''}` : '');
  // 入試の教科の説明（実技・面接があるときは、それもつける）
  const schSubjLong = s => (s.subj ? SUBJ_TXT[s.subj] + (s.plus ? `＋${s.plus}` : '') : s.k === 'pri' ? 'コースや入試の種類でちがいます（学校の募集要項で確認）' : '学校の募集要項で確認してください');
  const schKindTag = s => `<span class="tag xs-k ${s.k}">${SCH_KIND[s.k]}</span>`;
  const RANK_TXT = ['第1志望', '第2志望', '第3志望'];
  // 公立（高専をふくむ）が2校以上 → 公立高校入試問題、私立が2校以上 → 私立・公立 入試対策 をおすすめ
  function schRec() {
    const l = mySchools().filter(Boolean); const pub = l.filter(s => s.k !== 'pri').length; const pri = l.length - pub;
    return pub >= 2 ? { cat: 'pub', n: pub, k: '公立' } : pri >= 2 ? { cat: 'mock', n: pri, k: '私立' } : null;
  }
  function setSchool(slot, id) {
    const a = schIds(); a[slot] = id; S.exam.schools = a;
    const s = schById(id); if (slot === 0 && s) S.exam.goal = schDev(s); // 第1志望の偏差値を目標にする
    save();
  }

  // ---------- 入試タブのショート（志望校の偏差値 → 必要な点数 → 注意点） ----------
  let xi = null; // ショートの状態
  let xiSeen = false; // アプリを開いてから、もう見たか
  const XI_TIPS = [
    { ic: 'timer', t: '時間は45分', d: '0になると、自動で提出', f: '時間配分も練習しよう…', face: 'fight', hue: 'var(--warn)' },
    { ic: 'alert', t: 'アプリを出たら失格', d: 'ホーム画面や画面ロックもダメ', f: 'ほかのアプリの通知はオフにしよう…', face: 'panic', hue: 'var(--ng)' },
    { ic: 'table', t: '必ず見直し', d: '見直し一覧から直せる', f: '最後の1分まで使おう…', face: 'smug', hue: 'var(--c-en)' },
    { ic: 'bat', t: '充電は50%以上', d: '足りないと始められない', f: '前の日に充電しておこう…', face: 'wink', hue: 'var(--ok)' },
    { ic: 'pen', t: '答え合わせは最後', d: '入力はアプリのキーボードで', f: '予測変換は出ないよ…', face: 'smile', hue: 'var(--c-ja)' }
  ];
  const XI_N = XI_TIPS.length + 3; // 偏差値・必要な点数・注意点・準備OK
  function examIntroFinish() {
    if (xi) { clearTimeout(xi.timer); if (xi.offKey) xi.offKey(); }
    xi = null; xiSeen = true; S.exam.introDone = true; save(); beep('done'); go('exam');
  }
  function examIntro(p) {
    if (!isG3()) return examScr();
    if (!xi) xi = { step: Math.max(0, Math.min(XI_N - 1, (p && p.step) || 0)), goal: goalOf() || 50, timer: null, offKey: null };
    clearTimeout(xi.timer); if (xi.offKey) { xi.offKey(); xi.offKey = null; }
    const st = xi.step; const last = st === XI_N - 1; const auto = st > 0 && !last;
    const need = xNeed(xi.goal);
    const s1 = mySchools()[0]; const s1Goal = s1 && schDev(s1) === xi.goal;
    const fw = (t, face, sm) => `<div class="sh-fuwa${sm ? ' sm' : ''}"><img src="${faceSrc(face)}" alt="ふわりん" width="150" height="150"><div class="bubble">${fmt(say(t))}</div></div>`;
    let hue = 'var(--ac)', stage;
    if (st === 0) {
      stage = `<div class="sh-stage xi-in">
          <div class="sh-ic">${ICON.school}</div>
          <h2 class="sh-t xi-q">志望校の偏差値は？</h2>
          <div class="xi-num"><button class="xi-pm" data-act="xiStep" data-v="-1" aria-label="1下げる">−</button><b data-x="goal">${xi.goal}</b><button class="xi-pm" data-act="xiStep" data-v="1" aria-label="1上げる">＋</button></div>
          <input type="range" class="xi-range" min="${GOAL_MIN}" max="${GOAL_MAX}" step="1" value="${xi.goal}" data-in="xiGoal" aria-label="志望校の偏差値">
          <div class="xi-scale" aria-hidden="true"><span>${GOAL_MIN}</span><span>50</span><span>${GOAL_MAX}</span></div>
          ${s1 ? `<p class="xi-sch">${ICON.medal}<span>第1志望：<b>${esc(schLabel(s1))}</b></span></p>` : ''}
          <button class="btn sm xi-schbtn" data-act="xiSch">${ICON.school}${s1 ? '第1志望校を変える' : `高校名から選ぶ（${PREF_TXT}）`}</button>
          ${fw(s1 ? '数字を動かして、目標を高くしてもいいよ…' : 'わからないときは、先生に聞いてみよう…', 'question', true)}
        </div>`;
    } else if (st === 1) {
      hue = 'var(--c-ma)';
      stage = `<div class="sh-stage">
          <div class="sh-ic">${ICON.target}</div>
          <p class="sh-d xi-lead">${s1Goal ? `第1志望（${esc(schName(s1))}）に必要な点数` : `偏差値${xi.goal}の高校に必要な点数`}</p>
          <div class="xi-big"><b>${need}</b><span>点</span></div>
          <p class="sh-d">${s1Goal && s1.subj === 3 ? '国語・数学・英語　どのテストも' : 'どの教科のテストも'}</p>
          <p class="xi-note">平均55点 ＝ 偏差値50・偏差値1 ＝ 1.5点（目安）</p>
          ${fw(needTalk(need), need >= 75 ? 'fight' : 'smile', true)}
        </div>`;
    } else if (!last) {
      const f = XI_TIPS[st - 2]; hue = f.hue;
      stage = `<div class="sh-stage">
          <div class="sh-ic">${ICON[f.ic]}</div>
          <p class="xi-tag">注意点 ${st - 1} / ${XI_TIPS.length}</p>
          <h2 class="sh-t">${esc(f.t)}</h2>
          <p class="sh-d">${esc(f.d)}</p>
          ${fw(f.f, f.face)}
        </div>`;
    } else {
      stage = `<div class="sh-stage">
          <div class="sh-ic">${ICON.check}</div>
          <h2 class="sh-t">準備OK！</h2>
          <p class="sh-d">目標は　各教科 ${need}点</p>
          ${fw('本番のつもりでいこう…！', 'sparkle')}
        </div>`;
    }
    const bars = Array.from({ length: XI_N }, (_, k) => `<i class="${k < st || (k === st && !auto) ? 'done' : k === st ? 'cur' : ''}"><b style="animation-duration:${SHORT_MS}ms"></b></i>`).join('');
    const foot = st === 0 ? `<button class="btn primary sh-go" data-act="xiNext">${ICON.check}これで決定</button>`
      : `<button class="btn sh-nav" data-act="xiPrev" aria-label="前へ">${ICON.back}</button>${last ? `<button class="btn primary sh-go" data-act="xiDone">${ICON.pen}テストを選ぶ</button>` : `<button class="btn sh-go" data-act="xiNext">つぎへ${ICON.chev}</button>`}`;
    const html = `<div class="shorts xi" style="--sh:${hue}" data-step="${st}">
      <div class="sh-top"><div class="sh-bars" aria-hidden="true">${bars}</div><div class="sh-head"><span class="sh-count">入試 ${st + 1} / ${XI_N}</span>${last ? '' : '<button class="sh-skip" data-act="xiSkip">スキップ</button>'}</div></div>
      ${stage}
      <div class="sh-foot">${foot}</div>
      ${auto ? '<p class="sh-help">タップで次へ・長押しで一時停止</p>' : ''}
    </div>`;
    const goStep = d => { if (!xi) return; xi.step = Math.max(0, Math.min(XI_N - 1, xi.step + d)); render(); };
    const setGoal = v => {
      xi.goal = Math.max(GOAL_MIN, Math.min(GOAL_MAX, Math.round(v)));
      const n = app.querySelector('[data-x="goal"]'); if (n) n.textContent = xi.goal;
      const r = app.querySelector('.xi-range'); if (r && +r.value !== xi.goal) r.value = xi.goal;
    };
    const h = {
      xiGoal(el) { setGoal(+el.value); },
      xiStep(b) { setGoal(xi.goal + +b.dataset.v); beep('tap'); },
      xiNext() { if (st === 0) { S.exam.goal = xi.goal; save(); } beep('tap'); goStep(1); },
      xiPrev() { goStep(-1); },
      xiSkip() { examIntroFinish(); },
      xiSch() { beep('tap'); go('examSchool', { slot: 0, from: 'intro' }); },
      xiDone() { examIntroFinish(); }
    };
    return {
      html, docTitle: '入試', h,
      after() {
        const el = app.querySelector('.shorts'); if (!el || st === 0) return;
        const stage = el.querySelector('.sh-stage');
        let remain = SHORT_MS, t0 = 0, down = 0, sx = 0, sy = 0;
        const arm = () => { if (!auto) return; t0 = Date.now(); clearTimeout(xi.timer); xi.timer = setTimeout(() => { if (xi && cur.name === 'examIntro' && xi.step === st) goStep(1); }, remain); };
        const pause = () => { clearTimeout(xi.timer); if (t0) remain = Math.max(300, remain - (Date.now() - t0)); t0 = 0; el.classList.add('paused'); };
        const resume = () => { el.classList.remove('paused'); arm(); };
        arm();
        stage.addEventListener('pointerdown', e => { down = Date.now(); sx = e.clientX; sy = e.clientY; pause(); });
        stage.addEventListener('pointerup', e => {
          if (!down) return; const held = Date.now() - down; down = 0;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) { if (!last) h.xiNext(); else resume(); } else h.xiPrev(); return; }
          if (held < 280) { const r = el.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) h.xiPrev(); else if (!last) h.xiNext(); else resume(); return; }
          resume();
        });
        stage.addEventListener('pointercancel', () => { down = 0; resume(); });
        stage.addEventListener('contextmenu', e => e.preventDefault());
        const onKey = e => { if (cur.name !== 'examIntro') { document.removeEventListener('keydown', onKey); return; } if (e.key === 'ArrowRight' && !last) { document.removeEventListener('keydown', onKey); h.xiNext(); } else if (e.key === 'ArrowLeft') { document.removeEventListener('keydown', onKey); h.xiPrev(); } };
        document.addEventListener('keydown', onKey);
        xi.offKey = () => document.removeEventListener('keydown', onKey);
      }
    };
  }

  // ---------- 分析（「苦手」タブの苦手率には入れない） ----------
  function examAnalysis() {
    const goal = goalOf(); const need = goal === null ? null : xNeed(goal);
    const rows = EXAMS.map(ex => ({ ex, r: latestOf(ex.id), n: S.exam.res.filter(r => r.id === ex.id && r.reason !== 'left').length }));
    const done = rows.filter(x => x.r);
    if (!done.length) return '';
    const sname = xName;
    const subj = rows.map(({ ex, r, n }) => {
      const best = n ? Math.max(...S.exam.res.filter(y => y.id === ex.id && y.reason !== 'left').map(y => y.sc)) : null;
      const st = !r ? '<span class="xa-st">まだ受けていません</span>' : need === null ? `<span class="xa-st">偏差値 ${devOf(r.sc)}</span>` : r.sc >= need ? `<span class="tag ok">目標クリア</span>` : `<span class="tag warn">あと${need - r.sc}点</span>`;
      return `<div class="xa-row">
        <span class="xa-ic" style="background:${subColor(ex.sub)};color:${subInk(ex.sub)}">${SG.SUBJ[ex.sub] ? SG.SUBJ[ex.sub].short : '?'}</span>
        <div class="xa-main">
          <div class="xa-top"><b>${esc(sname(ex))}</b>${r ? `<span class="xa-sc">${r.sc}<small>点</small></span>` : ''}${st}</div>
          <div class="xa-bar" role="img" aria-label="${esc(sname(ex))} ${r ? r.sc + '点' : '未受験'}${need === null ? '' : `、目標${need}点`}">${r ? `<i style="width:${Math.max(r.sc, 1)}%;background:${subColor(ex.sub)}"></i>` : ''}${need === null ? '' : `<em style="left:${need}%"></em>`}</div>
          ${r ? `<small class="xa-sub">偏差値 ${devOf(r.sc)}・ベスト ${best}点・${n}回</small>` : ''}
        </div>
      </div>`;
    }).join('');
    const avg = Math.round(sum(done.map(x => x.r.sc)) / done.length * 10) / 10;
    const allLine = `<div class="xa-all"><span>受けたテスト（${done.length}つ）の平均</span><b>${avg}<small>点</small></b><span class="xa-dev">偏差値 ${devOf(avg)}</span>${need === null ? '' : avg >= need ? '<span class="tag ok">目標クリア</span>' : `<span class="tag warn">あと${Math.round((need - avg) * 10) / 10}点</span>`}</div>`;
    // 志望校との差（受けたテストの平均と、それぞれの志望校に必要な点数）
    const schs = mySchools().map((s, i) => (s ? { s, i } : null)).filter(Boolean);
    const schLine = schs.length ? `<div class="xa-sch"><p class="xa-sh">${ICON.school}志望校との差<small>（平均 ${avg}点で比べる）</small></p>${schs.map(({ s, i }) => {
      const nd = xNeed(schDev(s)); const d = Math.round((nd - avg) * 10) / 10;
      return `<div class="xa-sr"><span class="xs-rk r${i + 1}">${i + 1}</span><span class="xa-sn"><b>${esc(schName(s))}</b><small>偏差値 ${schDevTxt(s)}・必要 ${nd}点</small></span>${d <= 0 ? '<span class="tag ok">目標クリア</span>' : `<span class="tag warn">あと${d}点</span>`}</div>`;
    }).join('')}</div>` : '';
    // 大問ごとの得点率
    const parts = [];
    done.forEach(({ ex, r }) => { const items = exItems(ex); ex.parts.forEach((pp, pi) => { const mx = sum(items.filter(y => y.pi === pi).map(y => exMax(y.it))); const v = (r.per || [])[pi] || 0; parts.push({ ex, pp, v, mx, rate: pct(v, mx) }); }); });
    const weak = parts.filter(x => x.rate < 70).sort((a, b) => a.rate - b.rate || b.mx - a.mx).slice(0, 5);
    const strong = parts.slice().sort((a, b) => b.rate - a.rate || b.mx - a.mx)[0];
    const pRow = x => `<div class="xa-p"><span class="sdot" style="background:${subColor(x.ex.sub)}"></span><span class="xa-pl"><b>${esc(sname(x.ex))}　大問${x.pp.no}</b><small>${esc(x.pp.title)}・${x.v} / ${x.mx}点</small></span><div class="bar"><i style="width:${Math.max(x.rate, 1)}%;background:${x.rate < 40 ? 'var(--ng)' : x.rate < 60 ? 'var(--warn)' : 'var(--ac)'}"></i></div><span class="xa-pv">${x.rate}<small>%</small></span></div>`;
    const talk = weak.length ? `いちばんの苦手は「${sname(weak[0].ex)} 大問${weak[0].pp.no}・${weak[0].pp.title}」…。解説を読んで、もう一度挑戦しよう…` : 'どの大問も7割以上とれているよ…すごい…！';
    return `<div class="sec-title">${ICON.chart}分析</div>
      <section class="card xana">${need === null ? '' : '<p class="xa-leg"><em></em>縦の線 ＝ 志望校の目標点</p>'}${subj}${allLine}${schLine}</section>
      <div class="sec-title">苦手な大問</div>
      ${fuwa(talk, weak.length ? 'question' : 'sparkle', 'sm')}
      <section class="card tight">${weak.length ? weak.map(pRow).join('') : '<p class="sub" style="margin:4px 0">得点率70%未満の大問はありません。</p>'}${strong && strong.rate >= 70 ? `<div class="xa-good">いちばん得意：<b>${esc(sname(strong.ex))}　大問${strong.pp.no}（${esc(strong.pp.title)}）${strong.rate}%</b></div>` : ''}</section>
      <p class="sub xa-note">※各教科の最新の結果（失格をのぞく）から出しています。偏差値は、平均55点を偏差値50とした目安です。この分析は「苦手」タブの苦手率には入りません。</p>`;
  }

  // ---------- 入試タブ ----------
  function examScr() {
    if (!isG3()) return { html: layout({ title: '入試', body: `${fuwa('入試問題は、中学3年生になったら使えるよ…', 'question')}<div class="empty">学年は「設定」のプロフィールで変えられます。</div>` }), docTitle: '入試' };
    // はじめて入ったとき・アプリを開いて最初に入ったときは、ショートから
    if (!xiSeen || !S.exam.introDone) { xi = null; cur = { name: 'examIntro', p: {} }; return examIntro(cur.p); }
    const res = S.exam.res;
    const goal = goalOf(); const need = goal === null ? null : xNeed(goal);
    // ---------- 志望校カード（第1〜第3志望・偏差値マップ・目標・おすすめ） ----------
    const schs = mySchools(); const s1 = schs[0]; const rec = schRec();
    const CAT_T = { pub: '公立高校入試問題', mock: '私立公立高校入試対策問題' };
    const slotHtml = (s, i) => (s
      ? `<button class="xs-slot" data-act="sch" data-slot="${i}" aria-label="${RANK_TXT[i]}：${esc(schLabel(s))}。タップして変える">
          <span class="xs-rk r${i + 1}">${i + 1}</span>
          <span class="xs-sm"><small class="xs-rt">${RANK_TXT[i]}・${esc(prefShortOf(s))}${s.custom ? '（自分で登録）' : ''}</small><b>${esc(s.n)}</b><span class="xs-tags">${s.d ? `<span class="xs-d">${esc(s.d)}</span>` : ''}${schKindTag(s)}${schSubjTag(s)}</span></span>
          <span class="xs-dv${s.v[0] !== s.v[1] ? ' rg' : ''}"><b>${schDevTxt(s)}</b><small>偏差値</small></span>
        </button>`
      : `<button class="xs-slot empty" data-act="sch" data-slot="${i}">
          <span class="xs-rk r${i + 1}">${i + 1}</span>
          <span class="xs-sm"><small class="xs-rt">${RANK_TXT[i]}</small><b>${ICON.plus}登録する</b></span>
          <span class="xs-dv">${ICON.chev}</span>
        </button>`);
    // 偏差値マップ（35〜80）：志望校と、受けたテストの平均から出した「あなた」の位置
    const MAP_LO = 35, MAP_HI = 80; const mpos = v => Math.max(0, Math.min(100, (v - MAP_LO) / (MAP_HI - MAP_LO) * 100));
    const doneR = EXAMS.map(ex => latestOf(ex.id)).filter(Boolean);
    const myDev = doneR.length ? devOf(Math.round(sum(doneR.map(r => r.sc)) / doneR.length * 10) / 10) : null;
    const pins = schs.map((x, i) => (x ? { i, x, p: mpos(schDev(x)) } : null)).filter(Boolean).sort((a, b) => a.p - b.p);
    pins.forEach((q, k) => { q.row = 0; for (let j = 0; j < k; j++) if (Math.abs(pins[j].p - q.p) < 7 && pins[j].row === q.row) q.row++; });
    const rows = pins.length ? Math.max(...pins.map(q => q.row)) + 1 : 1;
    const mapHtml = pins.length || myDev !== null ? `<div class="xs-map" style="--rows:${rows}" role="img" aria-label="偏差値マップ。${schs.map((x, i) => (x ? `${RANK_TXT[i]} ${schDevTxt(x)}` : '')).filter(Boolean).join('、')}${myDev === null ? '' : `、いまのあなた ${myDev}`}">
        <div class="xs-mt">
          ${pins.map(q => `${q.x.v[0] !== q.x.v[1] ? `<span class="xs-rg r${q.i + 1}" style="left:${mpos(q.x.v[0])}%;width:${mpos(q.x.v[1]) - mpos(q.x.v[0])}%"></span>` : ''}<i class="xs-pin r${q.i + 1}" style="left:${q.p}%;--r:${q.row}"><b>${q.i + 1}</b></i>`).join('')}
        </div>
        <div class="xs-ms" aria-hidden="true">${[40, 50, 60, 70, 80].map(v => `<span style="left:${mpos(v)}%">${v}</span>`).join('')}</div>
        ${myDev === null ? '' : `<div class="xs-yr"><i class="xs-ya" style="left:${mpos(myDev)}%"></i><b class="xs-yl" style="left:${Math.max(12, Math.min(88, mpos(myDev)))}%">いまのあなた ${myDev}</b></div>`}
      </div>` : '';
    const goalHtml = need === null
      ? '<p class="sub xg-none">志望校を登録するか、偏差値を入れると、テストで必要な点数がわかるよ</p>'
      : `<div class="xs-goal"><div><small>目標の偏差値</small><b>${goal}</b>${s1 && schDev(s1) === goal ? '<em>第1志望</em>' : ''}</div><div><small>必要な点数（目安）</small><b>${need}<small>点</small></b></div></div>
        <p class="xg-foot">平均55点 ＝ 偏差値50・偏差値1 ＝ 1.5点で計算（偏差値に幅があるときは高いほう）</p>`;
    const recHtml = rec ? `<div class="xs-rec"><span class="xs-rec-ic">${ICON.spark}</span><div class="grow"><small>志望校に${rec.k}が${rec.n}校</small><b>【${CAT_T[rec.cat]}】がおすすめ！</b></div><button class="btn sm primary" data-act="toCat" data-c="${rec.cat}">見る</button></div>` : '';
    const goalCard = `<section class="card xsch">
        <div class="xs-head"><span class="xg-ic">${ICON.school}</span><div class="grow"><b>志望校</b><small>第1〜第3志望まで登録できます</small></div><span class="tag ac">${schs.some(Boolean) ? esc([...new Set(schs.filter(Boolean).map(prefShortOf))].join('・')) : PREF_TXT}</span></div>
        <div class="xs-slots">${schs.map(slotHtml).join('')}</div>
        ${mapHtml}
        ${goalHtml}
        ${recHtml}
        <div class="xs-btns"><button class="btn ghost sm" data-act="xiGoal">${ICON.target}偏差値を入れる</button><button class="btn ghost sm" data-act="xiTips">${ICON.alert}注意点を見る</button></div>
        <p class="xs-note">※登録した志望校の情報は、【Go模試】の志望校判定にも使います。リストにない高校は、えらぶ画面の「その他」から自分で登録できます。</p>
      </section>`;
    // 志望校の学科と入試の教科
    const regs = schs.map((x, i) => (x ? { x, i } : null)).filter(Boolean);
    const infoHtml = regs.length ? `<div class="sec-title">${ICON.school}志望校の学科と入試の教科</div>
      <section class="card tight xs-info">${regs.map(({ x, i }) => `<div class="xs-ir"><span class="xs-rk r${i + 1}">${i + 1}</span><div class="xs-im">
          <b>${esc(schLabel(x))}</b>
          ${x.f ? `<p class="xs-fe"><span class="tag xs-f">特色</span><span>${x.f.d ? `<b>${esc(x.f.d)}</b>：` : ''}${esc(x.f.t)}</span></p>` : ''}
          <p class="xs-sj">${ICON.pen}<span>入試の教科：${schSubjLong(x)}</span></p>
          ${x.subj && x.memo ? `<p class="xs-mm">${esc(x.memo)}</p>` : ''}
          ${x.note ? `<p class="xs-nt">※${esc(x.note)}</p>` : ''}
        </div></div>`).join('')}
        ${[...new Set(regs.filter(({ x }) => !x.custom).map(({ x }) => x.pref))].map(id => `<p class="xs-rule">${esc(prefById(id).rule)}</p>`).join('')}${regs.some(({ x }) => x.custom) ? '<p class="xs-rule">自分で登録した高校は、入力した偏差値・入試の教科で計算しています。くわしい入試のしくみは、学校の募集要項で確認してください。</p>' : ''}
      </section>` : '';
    // ---------- 上のまとめ（第1志望・目標・いまの偏差値） ----------
    const hero = `<button class="xt-hero" data-act="xtab" data-v="sch" aria-label="志望校を見る">
        <span class="xt-h1"><span class="xg-ic">${ICON.school}</span><span class="grow"><small>${s1 ? '第1志望' : '志望校'}</small><b>${s1 ? esc(schLabel(s1)) : 'まだ登録していません'}</b></span>${ICON.chev}</span>
        <span class="xt-h2"><span><small>目標の偏差値</small><b>${goal === null ? '—' : goal}</b></span><span><small>必要な点数</small><b>${need === null ? '—' : `${need}<small>点</small>`}</b></span><span><small>いまの偏差値</small><b>${myDev === null ? '—' : myDev}</b></span></span>
      </button>`;
    // ---------- テスト ----------
    const xRow = ex => {
      const ok = res.filter(r => r.id === ex.id && r.reason !== 'left'); const best = ok.length ? Math.max(...ok.map(r => r.sc)) : null;
      return `<button class="xt-row" data-act="exam" data-id="${ex.id}"><span class="unit-ico" style="background:${subColor(ex.sub)};color:${subInk(ex.sub)}">${SG.SUBJ[ex.sub] ? SG.SUBJ[ex.sub].short : '英'}</span><span class="grow"><b>${subName(ex.sub)}</b><small>${ex.min}分・大問${ex.parts.length}・${exItems(ex).length}問</small></span>${best === null ? '<span class="xt-st">まだ</span>' : `<span class="xt-sc${need !== null && best >= need ? ' ok' : ''}"><small>ベスト</small><b>${best}<small>点</small></b></span>`}${ICON.chev}</button>`;
    };
    const cats = XCATS.filter(c => EXAMS.some(ex => (ex.cat || 'mock') === c.id));
    const cat = cats.find(c => c.id === (xCat || (rec ? rec.cat : cats[0].id))) || cats[0];
    const secTest = () => `${fuwa(!s1 ? '志望校を登録すると、必要な点数やおすすめがわかるよ…' : rec ? `志望校に${rec.k}が多いから、「${XCAT_S[rec.cat]}」がおすすめだよ…` : '本番と同じように、時間をはかって解いてみよう…', 'fight', 'sm')}
      ${goSection()}
      ${miCard()}
      <div class="sec-title">${ICON.exam}教科ごとの入試問題</div>
      <div class="seg xt-cat" role="tablist" aria-label="問題の種類">${cats.map(c => `<button role="tab" aria-selected="${c === cat}" class="${c === cat ? 'on' : ''}" data-act="xcat" data-v="${c.id}">${XCAT_S[c.id]}${rec && rec.cat === c.id ? '<span class="xt-rec">おすすめ</span>' : ''}</button>`).join('')}</div>
      <section class="card tight xt-list">${EXAMS.filter(ex => (ex.cat || 'mock') === cat.id).map(xRow).join('')}</section>
      <button class="btn ghost sm block" data-act="xiTips">${ICON.alert}受ける前の注意点</button>`;
    // ---------- 分析と記録 ----------
    const hist2 = res.length ? `<div class="sec-title">これまでの結果</div><section class="card tight">${res.slice().reverse().slice(0, 10).map(r => { const ex = examById(r.id); return `<button class="kv xrow" data-act="res" data-r="${r.rid}"><span class="grow"><b>${ex ? esc(ex.short || ex.title) : 'テスト'}</b><small>${exWhen(r.t)}・${exDur(r.used)}</small></span><span class="tag ${r.reason === 'left' ? 'ng' : r.reason === 'time' ? 'warn' : 'ok'}">${XREASON[r.reason] || ''}</span><b class="xrow-sc">${r.sc}<small>点</small></b></button>`; }).join('')}</section>` : '';
    const secAna = () => (examAnalysis() + hist2) || `${fuwa('テストを受けると、ここに教科ごとの点数と、苦手な大問が出るよ…', 'normal')}<button class="btn primary block" data-act="xtab" data-v="test">${ICON.pen}テストをえらぶ</button>`;
    const tab = XTABS.some(t => t[0] === xTab) ? xTab : 'test';
    const body = `<div class="seg xt-tabs" role="tablist" aria-label="入試タブの中のページ">${XTABS.map(([id, l, ic]) => `<button role="tab" aria-selected="${id === tab}" class="${id === tab ? 'on ac' : ''}" data-act="xtab" data-v="${id}">${ICON[ic]}${l}</button>`).join('')}</div>
      <div class="xt-body">${tab === 'sch' ? '' : hero}${tab === 'sch' ? goalCard + infoHtml : tab === 'ana' ? secAna() : secTest()}</div>`;
    return {
      html: layout({ title: '入試', body }), docTitle: '入試',
      h: {
        xtab(b) { if (b.dataset.v === tab) return; xTab = b.dataset.v; beep('tap'); render(); window.scrollTo(0, 0); },
        xcat(b) { if (b.dataset.v === cat.id) return; xCat = b.dataset.v; beep('tap'); render(); },
        // 教科を押すと、くわしい内容が下から出る
        exam(b) {
          const ex = examById(b.dataset.id); if (!ex) return; beep('tap');
          const rs = res.filter(r => r.id === ex.id), ok = rs.filter(r => r.reason !== 'left'), last = rs[rs.length - 1];
          modal({ title: ex.title, body: `<div class="xcard"><div class="meta"><span class="tag">中3</span><span class="tag">${ex.min}分</span><span class="tag">${ex.total}点満点</span><span class="tag">${exItems(ex).length}問</span>${rs.length ? `<span class="tag ac">${rs.length}回受けた</span>` : ''}</div>
              <ol class="xc-parts">${ex.parts.map(p => `<li><b>大問${p.no}</b><span>${esc(p.title)}</span></li>`).join('')}</ol>
              <div class="xc-stats"><div><b>${ok.length ? Math.max(...ok.map(r => r.sc)) : '—'}</b><small>ベスト</small></div><div><b>${last ? last.sc : '—'}</b><small>前回</small></div><div class="xc-goal"><b>${need === null ? '—' : need}</b><small>目標</small></div></div></div>`,
            buttons: [{ label: 'とじる' }, { label: 'テストを受ける', cls: 'primary', act: () => { xw = { id: ex.id, bat: null, conf: false }; go('examWarn'); } }] });
        },
        goTake(b) { xw = null; go('goWarn', { mid: b.dataset.m }); },
        goCont(b) { goCd = null; go('goNext', { mid: b.dataset.m }); },
        goRes(b) { go('goResult', { mid: b.dataset.m }); },
        res(b) { xr.open = false; go('examResult', { rid: b.dataset.r }); },
        xiGoal() { xi = null; go('examIntro', { step: 0 }); },
        xiTips() { xi = null; go('examIntro', { step: 2 }); },
        sch(b) { beep('tap'); go('examSchool', { slot: +b.dataset.slot }); },
        mi() { beep('tap'); go('mensetsu'); },
        toCat(b) { xTab = 'test'; xCat = b.dataset.c; beep('tap'); render(); const el = app.querySelector('.xt-cat'); if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120)); }
      }
    };
  }

  // ---------- 志望校をえらぶ（府県 → 公立・私立 → 偏差値の帯。名前でもさがせる） ----------
  const xsF = { pref: '', kind: 'pub', q: '' };
  function examSchool(p) {
    if (!isG3() || !SCH_LIST().length) return examScr();
    p = p || {};
    const slot = Math.max(0, Math.min(2, p.slot | 0));
    const ids = schIds(); const curS = schById(ids[slot]);
    if (!p.init) {
      p.init = 1; xsF.q = '';
      const base = curS || mySchools().find(Boolean);
      xsF.pref = base && base.custom ? 'custom' : prefById(base ? base.pref : '').id;
      xsF.kind = curS && curS.k === 'pri' ? 'pri' : 'pub';
    }
    const kindOf = s => (s.k === 'pri' ? 'pri' : 'pub');
    const kindName = (pf, k) => (k === 'pri' ? '私立' : pf.list.some(s => s.k === 'nat') ? '国公立・高専' : '公立・高専');
    const strip = t => t.replace(/[\s　]/g, '').toLowerCase();
    const row = s => {
      const at = ids.indexOf(s.id); const mine = at === slot; const other = at >= 0 && !mine;
      return `<button class="xs-row${mine ? ' on' : ''}${other ? ' taken' : ''}" data-act="pick" data-id="${s.id}"${other ? ' disabled' : ''} aria-label="${esc(schLabel(s))}${other ? `（${RANK_TXT[at]}に登録ずみ）` : ''}">
          <span class="xs-rn"><b>${esc(s.n)}</b>${s.d ? `<small>${esc(s.d)}</small>` : ''}<span class="xs-tags">${s.k === 'kosen' || s.k === 'nat' ? schKindTag(s) : ''}${schSubjTag(s)}${s.f && s.custom ? '<span class="tag xs-f">特色</span>' : ''}${other ? `<span class="tag">${RANK_TXT[at]}</span>` : ''}${mine ? `<span class="tag ok">${RANK_TXT[slot]}</span>` : ''}</span>${s.f && !s.custom ? `<small class="xs-rf">${esc(s.f.t)}</small>` : ''}${s.note ? `<small class="xs-rnote">※${esc(s.note)}</small>` : ''}</span>
          <span class="xs-rv">${schDevTxt(s)}</span>
        </button>`;
    };
    const hits = (pf, k, q) => pf.list.filter(s => kindOf(s) === k && (!q || strip(s.n + s.d).includes(q)));
    const listHtml = () => {
      const pf = prefById(xsF.pref); const q = strip(xsF.q);
      const all = hits(pf, xsF.kind, q);
      if (!all.length) {
        // ほかの府県・種類にあれば、そこへ行けるボタンを出す
        const alt = q ? PREFS.flatMap(o => ['pub', 'pri'].map(k => ({ o, k, n: hits(o, k, q).length }))).filter(a => a.n && !(a.o.id === pf.id && a.k === xsF.kind)) : [];
        return `<div class="empty">見つかりませんでした。高校名の一部（例：${pf.short}）で、さがしてみてね。</div>${alt.length ? `<div class="xs-alt">${alt.map(a => `<button class="btn sm ghost" data-act="xsGo" data-p="${a.o.id}" data-k="${a.k}">${a.o.short}の${kindName(a.o, a.k)}に${a.n}件</button>`).join('')}</div>` : ''}`;
      }
      const bands = pf.bands[xsF.kind].map((b, i) => ({ b, i, l: all.filter(s => s.band === b).sort((x, y) => y.v[1] - x.v[1] || y.v[0] - x.v[0]) })).filter(g => g.l.length);
      const chips = bands.length > 2 ? `<div class="xs-chips" role="group" aria-label="偏差値の帯へジャンプ">${bands.map(g => `<button class="xs-chip" data-act="xsJump" data-b="${g.i}">${g.b}<small>${g.l.length}</small></button>`).join('')}</div>` : '';
      return chips + bands.map(g => `<section class="card tight xs-band" id="xsb-${g.i}"><h3><small>偏差値</small>${g.b}<span class="xs-bn">${g.l.length}件</span></h3>${g.l.map(row).join('')}</section>`).join('');
    };
    const isCu = xsF.pref === 'custom';
    const pf = prefById(isCu ? '' : xsF.pref);
    // 自分で登録した高校の一覧
    const cuHtml = () => {
      const l = customList();
      return `<section class="card tight xs-band xs-cu">${l.length ? l.map(s => `<div class="xs-cur">${row(s)}<button class="icon-btn" data-act="cuEdit" data-id="${s.id}" aria-label="${esc(s.n)}を編集">${ICON.pen}</button></div>`).join('') : `<p class="sub" style="margin:6px 2px">まだありません。リストにない高校（近畿以外の高校など）を、自分で登録できます。</p>`}
        ${l.length < CUSTOM_MAX ? `<button class="btn primary block" data-act="cuNew" style="margin-top:10px">${ICON.plus}高校を自分で登録する</button>` : `<p class="sub" style="margin:8px 2px 0">自分で登録できるのは${CUSTOM_MAX}校までです。使わない高校を編集から削除してね。</p>`}
      </section>`;
    };
    const body = `<section class="card xs-ph">
        <div class="xs-pt"><span class="xs-rk r${slot + 1}">${slot + 1}</span><div class="grow"><b>${RANK_TXT[slot]}校をえらぶ</b><small>${curS ? `いま：${esc(schLabel(curS))}` : 'まだ登録していません'}</small></div></div>
        <div class="seg xs-seg xs-pseg many">${PREFS.map(o => `<button class="${!isCu && o.id === pf.id ? 'on' : ''}" data-act="xsPref" data-p="${o.id}" aria-pressed="${!isCu && o.id === pf.id}" aria-label="${o.name}">${o.short}</button>`).join('')}<button class="${isCu ? 'on' : ''}" data-act="xsPref" data-p="custom" aria-pressed="${isCu}" aria-label="その他（リストにない高校を自分で登録）">その他</button></div>
        ${isCu ? '<p class="xs-how">リストにない高校（近畿以外の高校など）は、高校名・偏差値・学科や特色・入試の教科を入れて、自分で登録できます。</p>' : `<div class="seg xs-seg">${['pub', 'pri'].map(k => `<button class="${xsF.kind === k ? 'on' : ''}" data-act="xsKind" data-k="${k}" aria-pressed="${xsF.kind === k}">${kindName(pf, k)}</button>`).join('')}</div>
        <input class="input xs-q" type="search" placeholder="高校名でさがす（例：${pf.short}）" value="${esc(xsF.q)}" data-in="xsQ" aria-label="高校名でさがす" enterkeyhint="search" autocomplete="off">
        <p class="xs-how">見方：高校名（偏差値）・数字が大きいほど入試がむずかしい目安${pf.id !== 'nara' ? `<br>${pf.short}は、学科・コースごとにならんでいます` : ''}</p>`}
      </section>
      <div class="xs-groups">${isCu ? cuHtml() : listHtml()}</div>
      ${curS ? `<button class="btn ghost block xs-del" data-act="unpick">${ICON.trash}${RANK_TXT[slot]}の登録をやめる</button>` : ''}
      <p class="sub xs-foot">※偏差値は目安です。年や調べ方によって変わります。私立はコースや入試の種類でもちがいます。${isCu ? '' : `<br>※${esc(pf.rule)}`}<br>※リストにあるのは${PREFS.map(o => o.name).join('・')}の高校です。ほかの高校は「その他」から自分で登録できます。<br>※登録した志望校の情報は、【Go模試】の志望校判定にも使います。</p>`;
    const reList = () => { const g = app.querySelector('.xs-groups'); if (g) g.innerHTML = isCu ? cuHtml() : listHtml(); };
    return {
      html: layout({ title: '志望校をえらぶ', back: true, right: '', body }), docTitle: '志望校',
      h: {
        xsPref(b) { if (xsF.pref === b.dataset.p) return; xsF.pref = b.dataset.p; beep('tap'); render(); },
        xsKind(b) { if (xsF.kind === b.dataset.k) return; xsF.kind = b.dataset.k; beep('tap'); render(); },
        xsGo(b) { xsF.pref = b.dataset.p; xsF.kind = b.dataset.k; beep('tap'); render(); },
        xsQ(el) { xsF.q = el.value; reList(); },
        xsJump(b) { const el = document.getElementById('xsb-' + b.dataset.b); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
        pick(b) {
          const sc = schById(b.dataset.id); if (!sc) return;
          setSchool(slot, sc.id); if (slot === 0) xi = null;
          beep('done'); toast(`${RANK_TXT[slot]}に「${schLabel(sc)}」を登録しました`); back();
        },
        unpick() { setSchool(slot, null); beep('tap'); toast(`${RANK_TXT[slot]}の登録をやめました`); back(); },
        cuNew() { customForm(null, slot); },
        cuEdit(b) { const sc = schById(b.dataset.id); if (sc) customForm(sc, slot); }
      }
    };
  }

  // ---------- 志望校を自分で登録する（リストにない高校） ----------
  const JP_PREFS = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
  function customForm(sc, slot) {
    const v = sc || { n: '', d: '', area: '', k: 'pub', v: [55, 55], subj: 5, f: null };
    const opt = (val, label, cur) => `<option value="${esc(val)}"${String(cur) === String(val) ? ' selected' : ''}>${esc(label)}</option>`;
    const body = `<form class="cu-form" onsubmit="return false">
      <label class="field"><span>高校名（必須）</span><input class="input" name="n" maxlength="30" value="${esc(v.n)}" placeholder="例：○○高校" autocomplete="off"></label>
      <label class="field"><span>学科・コース</span><input class="input" name="d" maxlength="24" value="${esc(v.d)}" placeholder="例：普通科・理数科・特進コース" autocomplete="off"></label>
      <div class="cu-2">
        <label class="field"><span>都道府県</span><select class="input" name="area">${opt('', 'えらばない', v.area)}${JP_PREFS.map(p => opt(p, p, v.area)).join('')}</select></label>
        <label class="field"><span>種類</span><select class="input" name="k">${[['pub', '公立'], ['pri', '私立'], ['nat', '国立'], ['kosen', '高専']].map(([k, l]) => opt(k, l, v.k)).join('')}</select></label>
      </div>
      <div class="cu-2">
        <label class="field"><span>偏差値（必須）</span><input class="input" name="v" type="number" inputmode="decimal" min="25" max="80" step="1" value="${esc(v.v[1])}"></label>
        <label class="field"><span>入試の教科</span><select class="input" name="subj">${[[5, '5教科'], [3, '3教科'], [4, '4教科'], [0, 'わからない']].map(([k, l]) => opt(k, l, v.subj || 0)).join('')}</select></label>
      </div>
      <label class="field"><span>学科の特色・主な学び</span><textarea class="input cu-t" name="t" maxlength="60" placeholder="例：理数教育に力を入れている・英語の授業が多い">${esc(v.f ? v.f.t : '')}</textarea></label>
      <p class="sub" style="margin:-4px 2px 0">3教科＝国・数・英、4教科＝国・数・英・理、5教科＝国・数・英・理・社。偏差値は、塾や学校の資料などで調べた目安を入れてね。Go模試の判定は、この教科（わからないときは5教科）で計算するよ。</p>
      <p class="err" role="alert"></p>
    </form>`;
    const buttons = [{ label: sc ? '保存' : '登録する', cls: 'primary', act: bg => {
      const f = bg.querySelector('.cu-form'); const g = k => f.querySelector(`[name="${k}"]`).value.trim();
      const err = m => { f.querySelector('.err').textContent = m; return true; };
      const n = g('n').replace(/\s+/g, ' '); const dv = Math.round(parseFloat(g('v')) * 10) / 10;
      if (!n) return err('高校名を入れてね');
      if (!Number.isFinite(dv) || dv < 25 || dv > 80) return err('偏差値は 25〜80 の数字で入れてね');
      const t = g('t'); const d = g('d');
      const rec = { n, d, area: g('area'), k: g('k'), v: [dv, dv], subj: +g('subj') || 0, f: t ? { d: d || '学科・コース', t } : null, plus: '', memo: '', note: '', pref: 'custom', custom: true };
      if (sc) Object.assign(sc, rec);
      else { if (customList().length >= CUSTOM_MAX) return err(`自分で登録できるのは${CUSTOM_MAX}校までです`); customList().push(Object.assign({ id: 'cu-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }, rec)); }
      if (sc) { if (schIds()[0] === sc.id) S.exam.goal = dv; } // 第1志望なら目標の偏差値も更新
      else setSchool(slot, customList()[customList().length - 1].id);
      save(); beep('done');
      toast(sc ? `「${n}」を保存しました` : `${RANK_TXT[slot]}に「${n}（${dv}）」を登録しました`);
      if (sc) render(); else back();
    } }];
    if (sc) buttons.push({ label: '削除', cls: 'danger', act: () => {
      modal({ title: '削除しますか？', body: `<p class="sub" style="margin-top:0">「${esc(sc.n)}」を自分で登録した高校から削除します。志望校に登録していたときは、その登録もなくなります。</p>`, buttons: [{ label: '削除する', cls: 'danger', act: () => {
        S.exam.custom = customList().filter(x => x.id !== sc.id);
        S.exam.schools = (Array.isArray(S.exam.schools) ? S.exam.schools : [null, null, null]).map(x => (x === sc.id ? null : x));
        save(); toast('削除しました'); render();
      } }, { label: 'やめる' }] });
    } });
    buttons.push({ label: 'やめる' });
    modal({ title: sc ? '自分で登録した高校を編集' : '高校を自分で登録', body, buttons, focus: false });
  }

  // ---------- テストを受ける前に（警告） ----------
  function examWarn() {
    if (!xw) xw = { id: EXAMS[0] ? EXAMS[0].id : '', bat: null, conf: false };
    const ex = examById(xw.id); if (!ex || !isG3()) return examScr();
    const b = xw.bat;
    const batOk = !!b && (b.api ? b.level >= BAT_MIN : xw.conf);
    let bat;
    if (!b) bat = `<div class="xbat"><span class="xbat-ic">${batSvg(null)}</span><span class="grow"><b>充電を確認しています…</b></span></div>`;
    else if (b.api) bat = `<div class="xbat ${batOk ? 'ok' : 'ng'}"><span class="xbat-ic">${batSvg(b.level)}</span><span class="grow"><b>端末の充電：${Math.round(b.level * 100)}%${b.charging ? '（充電中）' : ''}</b><small>${batOk ? '50%以上あるので、テストを受けられます' : '50%以上に充電してから受けてください'}</small></span></div>`;
    else bat = `<div class="xbat"><span class="xbat-ic">${batSvg(null)}</span><span class="grow"><b>この端末では、充電の残りをアプリから確認できません</b><small>画面の上などで充電の残りを確かめてください</small></span></div><button class="xcheck ${xw.conf ? 'on' : ''}" data-act="conf" aria-pressed="${xw.conf}"><i>${ICON.check}</i><span>端末の充電が50%以上あることを確認しました</span></button>`;
    const body = `
      <section class="xwarn" role="alert">
        <div class="xw-title">${ICON.alert}<span>【警告】</span></div>
        <ul>
          <li>問題回答時間は${ex.min}分です。(それ以上を超えると答えることができなくなるので気をつけてください。)</li>
          <li>このアプリから出るとテストは失格とする。</li>
          <li>回答したものは必ず見直しをすること。</li>
          <li>必ず端末の充電が50%以上であること。</li>
        </ul>
      </section>
      <section class="card tight xw-ex"><b>【${esc(ex.title)}】</b><div class="meta"><span class="tag">${ex.min}分</span><span class="tag">${ex.total}点満点</span><span class="tag">大問${ex.parts.length}</span></div><p class="sub">テスト中は、答えが合っているかは表示されません。最後に点数が出ます。${ex.sub === 'ma' ? '数学の答えは、アプリ内の数字キーボードで入力します。分数は 3/4 のように「/」を使い、約分や√の中はいちばん簡単な形にしてください。' : ex.sub === 'ja' ? '国語の答えは、記号を選ぶほか、読みや現代仮名遣いはアプリ内の五十音キーボードで入力し、本文から抜き出す問題は本文の文字をタップして選びます。' : ex.sub === 'so' ? '社会の答えは、記号を選ぶほか、語句はアプリ内の漢字キーボード（その問題で使う字の候補から選ぶ）や五十音キーボードで入力します。' : ex.sub === 'sc' ? '理科の答えは、記号を選ぶほか、数値はアプリ内の数字キーボード、語句は漢字キーボード（その問題で使う字の候補から選ぶ）や五十音キーボード、化学反応式は記号のキーボードで入力します。' : '英語の答えは、アプリ内のキーボードで入力します。'}</p></section>
      ${bat}
      <button class="btn primary block xstart" data-act="start" ${batOk ? '' : 'disabled'}>${ICON.play}理解して始めます</button>
      <button class="btn ghost block" data-act="back" style="margin-top:8px">やめる</button>`;
    return {
      html: layout({ title: 'テストを受ける前に', back: true, body, nav: false, right: '' }), docTitle: '入試',
      h: {
        conf() { xw.conf = !xw.conf; beep('tap'); render(); },
        start() {
          if (xw.bat && xw.bat.api) {
            readBattery().then(r => {
              if (!xw) return; xw.bat = r;
              if (r.api && r.level < BAT_MIN) { toast('充電が50%未満のため、テストを受けられません'); render(); return; }
              exStart(xw.id);
            });
          } else exStart(xw.id);
        }
      },
      after() { if (!xw.bat) readBattery().then(r => { if (!xw) return; xw.bat = r; if (cur.name === 'examWarn') render(); }); }
    };
  }

  // ---------- テスト中 ----------
  const KBA = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['SH', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'BS'], ['NUM', ',', 'SP', '.', "'", '?', 'OK']];
  const KBN = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], ['-', '/', ':', ';', '(', ')', '!', '"', '&'], ['$', '%', '+', '=', '*', '#', '@', 'BS'], ['ABC', ',', 'SP', '.', "'", '?', 'OK']];
  const KBM = [['7', '8', '9', 'x', 'y', 'BS'], ['4', '5', '6', 'a', 'b', '√'], ['1', '2', '3', '(', ')', '²'], ['0', '.', '-', '+', '/', 'OK']];
  // 理科の数値だけを入れる問題のキーボード（小数点あり）
  const KBD = [['7', '8', '9', 'BS'], ['4', '5', '6', '.'], ['1', '2', '3', '0'], ['OK']];
  // 五十音キーボード（たての列が あ行・か行…）。空の文字はすき間
  const KBK = [['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'], ['い', 'き', 'し', 'ち', 'に', 'ひ', 'み', '', 'り', ''], ['う', 'く', 'す', 'つ', 'ぬ', 'ふ', 'む', 'ゆ', 'る', ''], ['え', 'け', 'せ', 'て', 'ね', 'へ', 'め', '', 'れ', ''], ['お', 'こ', 'そ', 'と', 'の', 'ほ', 'も', 'よ', 'ろ', 'を'], ['SM', 'DK', 'HD', 'ー', 'ん', 'BS', 'OK']];
  const KLAB = { SH: '⇧', BS: '⌫', SP: 'space', NUM: '123', ABC: 'ABC', OK: '完了', SM: '小', DK: '゛', HD: '゜' };
  const KARIA = { SH: 'シフト（大文字）', BS: '1文字消す', SP: 'スペース', NUM: '数字・記号', ABC: 'アルファベット', OK: '入力を終える', '-': 'マイナス', '/': '分数の線（3/4 のように入力）', '√': 'ルート', '²': '2乗', SM: '直前の文字を小さい文字に（っ・ゃ など）', DK: '直前の文字に濁点（゛）', HD: '直前の文字に半濁点（゜）', 'ー': 'のばす音' };
  // ゛・゜・小 は、直前の文字を変える（もう一度おすと元にもどる）
  const KDK = ['かきくけこさしすせそたちつてとはひふへほ', 'がぎぐげござじずぜぞだぢづでどばびぶべぼ'];
  const KHD = ['はひふへほ', 'ぱぴぷぺぽ'];
  const KSM = ['あいうえおつやゆよわ', 'ぁぃぅぇぉっゃゅょゎ'];
  function kanaMod(c, v) {
    let i;
    if (v === 'DK') { if ((i = KDK[0].indexOf(c)) >= 0) return KDK[1][i]; if ((i = KDK[1].indexOf(c)) >= 0) return KDK[0][i]; if ((i = KHD[1].indexOf(c)) >= 0) return KDK[1][15 + i]; if (c === 'っ') return 'づ'; }
    if (v === 'HD') { if ((i = KHD[0].indexOf(c)) >= 0) return KHD[1][i]; if ((i = KHD[1].indexOf(c)) >= 0) return KHD[0][i]; if ((i = KDK[1].indexOf(c)) >= 15) return KHD[1][i - 15]; }
    if (v === 'SM') { if ((i = KSM[0].indexOf(c)) >= 0) return KSM[1][i]; if ((i = KSM[1].indexOf(c)) >= 0) return KSM[0][i]; }
    return c;
  }
  function kbHtml() {
    if (xu.kb && xu.kb.kj) {
      const tiles = xu.kb.pool.map(k => `<button class="xk" data-act="xKey" data-v="${esc(k)}" aria-label="${esc(k)}">${esc(k)}</button>`);
      const rows = []; for (let i = 0; i < tiles.length; i += 6) rows.push(tiles.slice(i, i + 6));
      return `<div class="xkb k j${xu.kb.chem ? ' ch' : ''}" role="group" aria-label="${xu.kb.chem ? 'アプリ内の化学式キーボード' : 'アプリ内の漢字キーボード'}"><div class="xkb-bar"><span>${xu.kb.chem ? '記号・数字を順番にタップ（この問題で使うものだけが出ます）' : '漢字を順番にタップ（この問題で使う字の候補だけが出ます）'}</span></div>${rows.map(r => `<div class="xkb-r">${r.join('')}</div>`).join('')}<div class="xkb-r"><button class="xk fn k-clr" data-act="xKey" data-v="CLR" aria-label="全部消す">全部消す</button><button class="xk fn k-bs" data-act="xKey" data-v="BS" aria-label="1文字消す">⌫</button><button class="xk fn k-ok" data-act="xKey" data-v="OK" aria-label="入力を終える">完了</button></div></div>`;
    }
    if (xu.kb && xu.kb.ka) {
      const key = k => { if (!k) return '<span class="xk gap" aria-hidden="true"></span>'; const fn = KLAB[k]; return `<button class="xk${fn ? ' fn k-' + k.toLowerCase() : ''}" data-act="xKey" data-v="${esc(k)}" aria-label="${esc(KARIA[k] || k)}">${esc(fn || k)}</button>`; };
      return `<div class="xkb k" role="group" aria-label="アプリ内のひらがなキーボード"><div class="xkb-bar"><span>ひらがなを入力（゛゜小 は直前の文字を変える）・予測変換は出ません</span></div>${KBK.map(r => `<div class="xkb-r">${r.map(key).join('')}</div>`).join('')}</div>`;
    }
    if (xu.kb && xu.kb.m) {
      const key = k => { const fn = KLAB[k]; const lab = fn || (k === '-' ? '−' : k); return `<button class="xk${fn ? ' fn k-' + k.toLowerCase() : /[xyab]/.test(k) ? ' v' : /[0-9]/.test(k) ? '' : ' op'}" data-act="xKey" data-v="${esc(k)}" aria-label="${esc(KARIA[k] || lab)}">${esc(lab)}</button>`; };
      if (xu.kb.d) return `<div class="xkb m d" role="group" aria-label="アプリ内の数字キーボード"><div class="xkb-bar"><span>数を入力（小数は「.」を使う）・予測変換は出ません</span></div>${KBD.map(r => `<div class="xkb-r">${r.map(key).join('')}</div>`).join('')}</div>`;
      return `<div class="xkb m" role="group" aria-label="アプリ内の数字キーボード"><div class="xkb-bar"><span>数・式を入力（分数は 3/4、2乗は ²）・予測変換は出ません</span></div>${KBM.map(r => `<div class="xkb-r">${r.map(key).join('')}</div>`).join('')}</div>`;
    }
    const rows = xu.num ? KBN : KBA;
    const key = k => { const fn = KLAB[k]; const lab = fn || (xu.shift ? k.toUpperCase() : k); return `<button class="xk${fn ? ' fn k-' + k.toLowerCase() : ''}${k === 'SH' && xu.shift ? ' on' : ''}" data-act="xKey" data-v="${esc(k)}" aria-label="${esc(KARIA[k] || lab)}">${esc(lab)}</button>`; };
    return `<div class="xkb" role="group" aria-label="アプリ内キーボード"><div class="xkb-bar"><span>${xu.kb && xu.kb.k < 0 ? '英文を入力' : '単語を入力'}・予測変換は出ません</span></div>${rows.map(r => `<div class="xkb-r">${r.map(key).join('')}</div>`).join('')}</div>`;
  }
  const xfInner = (val, hint, on) => `${val ? `<span class="xv">${esc(val)}</span>` : hint ? `<span class="ph">${esc(hint)}…</span>` : (on ? '' : '<span class="ph">タップして入力</span>')}${on ? '<i class="caret" aria-hidden="true"></i>' : ''}`;
  const mInner = (val, on) => `${val ? `<span class="xv">${SG.examMath.html(val)}</span>` : (on ? '' : '<span class="ph">入力</span>')}${on ? '<i class="caret" aria-hidden="true"></i>' : ''}`;
  const toKata = s => String(s || '').replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const kInner = (val, on, kata) => `${val ? `<span class="xv">${esc(kata ? toKata(val) : val)}</span>` : (on ? '' : `<span class="ph">${kata ? 'カタカナ' : 'ひらがな'}</span>`)}${on ? '<i class="caret" aria-hidden="true"></i>' : ''}`;
  const kFieldHtml = (k, val, on, kata) => `<button class="xf ka${on ? ' on' : ''}${val ? '' : ' empty'}" data-act="xField" data-k="${k}" aria-label="解答欄 ${k + 1}">${kInner(val, on, kata)}</button>`;
  // 化学式・化学反応式：元素記号や ) のあとの数字を小さく（H2O → H₂O）
  const chemHtml = v => esc(v).replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
  const jInner = (val, on, chem) => `${val ? `<span class="xv">${chem ? chemHtml(val) : esc(val)}</span>` : (on ? '' : `<span class="ph">${chem ? '式' : '漢字'}</span>`)}${on ? '<i class="caret" aria-hidden="true"></i>' : ''}`;
  const jFieldHtml = (k, val, on, chem) => `<button class="xf ka kj${chem ? ' ch' : ''}${on ? ' on' : ''}${val ? '' : ' empty'}" data-act="xField" data-k="${k}" aria-label="解答欄 ${k + 1}">${jInner(val, on, chem)}</button>`;
  // 抜き出し：本文の文字を1つずつタップできるようにする（はじめ → おわり の順に2回タップ）
  // it.raw（本文の段落）があるときは、傍線部の記号と線もつけて、本文全体から選ぶ（Go模試）
  function pickChars(it) {
    if (it._pc) return it._pc;
    const out = [];
    if (it.raw) {
      it.raw.forEach((para, pi) => {
        if (pi) out.push({ ch: '\n' });
        const t = Array.from(para.replace(/｜([^《]+)《[^》]+》/g, '$1').replace(/（[a-d]）/g, ''));
        for (let i = 0; i < t.length; i++) {
          if (t[i] === '〔') {
            const j = t.indexOf('〕', i); const body = t.slice(i + 1, j).join(''); const mm = body.match(/^([^|‖]+)(\||‖)([\s\S]*)$/);
            if (j > i && mm) { Array.from(mm[3]).forEach((ch, k) => out.push({ ch, u: mm[1], d: mm[2] === '‖', l: k === 0 })); i = j; continue; }
          }
          out.push({ ch: t[i] });
        }
      });
    } else Array.from(it.src).forEach(ch => out.push({ ch }));
    return (it._pc = out);
  }
  const pickRange = sel => [sel.length ? Math.min(sel[0], sel[sel.length - 1]) : -1, sel.length >= 2 ? Math.max(sel[0], sel[1]) : -1];
  function pickStHtml(it, sel) {
    const txt = sel.length >= 2 ? SG.examJa.pickText(it, sel).replace(/\n/g, '') : '';
    const st = sel.length === 0 ? '抜き出す部分の<b>はじめの文字</b>をタップしてください' : sel.length === 1 ? '次に、<b>おわりの文字</b>をタップしてください（1文字だけなら同じ文字をもう一度）' : `選んだ部分：<b>「${esc(txt)}」</b>（${Array.from(txt).length}字）`;
    return `<span class="grow">${st}</span>${sel.length ? '<button class="btn sm" data-act="xPickClr">選び直す</button>' : ''}`;
  }
  function pickHtml(it, a) {
    const sel = a || []; const [s0, s1] = pickRange(sel);
    let h = '<p>';
    pickChars(it).forEach((c, i) => {
      if (c.ch === '\n') { h += '</p><p>'; return; }
      const on = sel.length >= 2 ? i >= s0 && i <= s1 : i === s0;
      h += `${c.l ? `<i class="pkl" aria-hidden="true">${esc(c.u)}</i>` : ''}<span class="pkc${on ? ' on' : ''}${c.u ? (c.d ? ' u d' : ' u') : ''}${i === s0 ? ' s' : ''}${i === s1 ? ' e' : ''}" data-act="xChar" data-v="${i}">${esc(c.ch)}</span>`;
    });
    return `${it.raw ? '<p class="xpk-hint">本文全体から探して、文字をタップしてください（本文はこの中でスクロールできます）</p>' : ''}<div class="xpk${it.raw ? ' all' : ''}" role="group" aria-label="本文の文字（タップして選ぶ）">${h}</p></div><div class="xpk-st">${pickStHtml(it, sel)}</div>`;
  }
  // 選んだ部分だけを書きかえる（画面全体を作り直さないので、本文のスクロール位置がそのまま）
  function pickPaint(it, a) {
    const box = app.querySelector('.xpk'); const st = app.querySelector('.xpk-st'); if (!box || !st) return false;
    const sel = a || []; const [s0, s1] = pickRange(sel);
    box.querySelectorAll('.pkc').forEach(el => { const i = +el.dataset.v; el.classList.toggle('on', sel.length >= 2 ? i >= s0 && i <= s1 : i === s0); el.classList.toggle('s', i === s0); el.classList.toggle('e', i === s1); });
    st.innerHTML = pickStHtml(it, sel);
    return true;
  }
  const mFieldHtml = (k, val, on) => `<button class="xf m${on ? ' on' : ''}${val ? '' : ' empty'}" data-act="xField" data-k="${k}" aria-label="解答欄 ${k + 1}">${mInner(val, on)}</button>`;
  const fieldHtml = (k, val, hint, big, on) => `<button class="xf${big ? ' big' : ''}${on ? ' on' : ''}${val ? '' : ' empty'}" data-act="xField" data-k="${k}" aria-label="${big ? '英文の解答欄' : '解答欄 ' + (k + 1)}">${xfInner(val, hint, on)}</button>`;
  function exQHtml(x, a) {
    const it = x.it; const kb = xu.kb && xu.kb.key === x.key ? xu.kb.k : null;
    const no = `<div class="xno">${esc(it.no)}</div>`;
    if (it.t === 'choice') return `${no}<div class="xqt">${it.q}</div><div class="xch">${it.ch.map((c, k) => `<button class="xop${a === k ? ' on' : ''}" data-act="xPick" data-v="${k}" aria-pressed="${a === k}"><b>${XK[k]}</b><span>${c}</span></button>`).join('')}</div>`;
    if (it.t === 'slots') return `${no}<div class="xqt">${it.q}</div><div class="xslots">${it.sl.map((s, k) => `<div class="xslot"><div class="xsl-l">${esc(s.l)}</div><div class="xsl-o${s.o.some(o => o.length > 2) ? ' wide' : ''}">${s.o.map((o, j) => { const on = !!a && a[k] === j; return `<button class="xsb${on ? ' on' : ''}" data-act="xSlot" data-s="${k}" data-v="${j}" aria-pressed="${on}">${esc(o)}</button>`; }).join('')}</div></div>`).join('')}</div>`;
    if (it.t === 'text') { let q = it.q; it.bl.forEach((b, k) => { q = q.replace(`{${k + 1}}`, fieldHtml(k, (a || [])[k] || '', b.h, false, kb === k)); }); return `${no}<div class="xqt xfill">${q}</div>`; }
    if (it.t === 'math') { let f = it.f || '{1}'; it.bl.forEach((b, k) => { f = f.replace(`{${k + 1}}`, mFieldHtml(k, (a || [])[k] || '', kb === k)); }); return `${no}<div class="xqt">${it.q}</div><div class="xma"><span class="xma-l">答</span><span class="xma-f">${f}</span></div>${it.hint ? `<p class="xsel">${esc(it.hint)}</p>` : ''}`; }
    if (it.t === 'kana') { let f = it.f || '{1}'; it.bl.forEach((b, k) => { f = f.replace(`{${k + 1}}`, kFieldHtml(k, (a || [])[k] || '', kb === k, it.kata)); }); return `${no}<div class="xqt">${it.q}</div><div class="xma ka"><span class="xma-l">答</span><span class="xma-f">${f}</span></div><p class="xsel">${it.kata ? 'カタカナは、下に出る五十音キーボードで入力します（自動でカタカナになります。のばす音は「ー」）' : 'ひらがなは、下に出る五十音キーボードで入力します（゛゜小 は直前の文字を変えます）'}</p>`; }
    if (it.t === 'kj') { let f = it.f || '{1}'; it.bl.forEach((b, k) => { f = f.replace(`{${k + 1}}`, jFieldHtml(k, (a || [])[k] || '', kb === k, it.chem)); }); return `${no}<div class="xqt">${it.q}</div><div class="xma ka kj"><span class="xma-l">答</span><span class="xma-f">${f}</span></div><p class="xsel">${it.chem ? '式は、下に出るキーボードから記号や数字を1つずつ選んで入力します（右下の小さい数字は自動で小さくなります）' : '漢字は、下に出る漢字のキーボードから1字ずつ選んで入力します'}</p>`; }
    if (it.t === 'pick') return `${no}<div class="xqt">${it.q}</div>${pickHtml(it, a)}`;
    if (it.t === 'multi') { const sel = a || []; return `${no}<div class="xqt">${it.q}</div><p class="xsel">${it.n}つ選びなさい（選択中 ${sel.length} / ${it.n}）</p><div class="xch">${it.ch.map((c, k) => { const on = sel.includes(k); return `<button class="xop${on ? ' on' : ''}" data-act="xMulti" data-v="${k}" aria-pressed="${on}"><b>${XK[k]}</b><span>${c}</span></button>`; }).join('')}</div>`; }
    return `${no}<div class="xqt">${it.q}</div>${fieldHtml(-1, a || '', '', true, kb === -1)}<p class="xsel">英文は下のアプリ内キーボードで入力します（大文字は ⇧）</p>`;
  }
  function examRun() {
    const c = S.exam.cur; if (!c) return examScr();
    const ex = examById(c.id); if (!ex) { S.exam.cur = null; save(); return examScr(); }
    if (!xu) xu = xuNew();
    const items = exItems(ex); const i = Math.max(0, Math.min(c.i || 0, items.length - 1)); c.i = i;
    const x = items[i]; const left = c.end - Date.now();
    const done = items.filter(y => exState(y.it, c.ans[y.key]) === 2).length;
    // Go模試：いまの教科と、次の教科
    const gm = c.go ? goById(c.go) : null; const gk = gm ? gm.subs.indexOf(c.id) : -1;
    const gNext = gm && gk < gm.subs.length - 1 ? examById(gm.subs[gk + 1]) : null;
    const top = `<header class="topbar xtop"><div class="xclock${left < 300000 ? ' low' : ''}" role="timer" aria-label="残り時間">${ICON.timer}<b data-x="left">${exClock(left)}</b></div><div class="grow xpos">${gm ? `<small class="xgo-s" style="--sc:${subColor(ex.sub)}">${subName(ex.sub)} ${gk + 1}/${gm.subs.length}</small>` : ''}<b>大問${x.p.no}</b><span>${esc(x.it.no)}</span></div><button class="btn sm${xu.list ? ' primary' : ''}" data-act="xList">${ICON.table}見直し一覧</button></header><div class="xprog" aria-hidden="true"><i style="width:${Math.round(done / items.length * 100)}%"></i></div>`;
    let main;
    if (xu.list) {
      main = `<div class="xlist"><h2>見直し一覧</h2><p class="sub">回答ずみ ${done} / ${items.length}問。番号をタップすると、その問題にもどれます。</p>
        ${ex.parts.map((p, pi) => `<div class="xl-part"><div class="xl-h"><b>大問${p.no}</b><span>${esc(p.title)}</span></div><div class="xl-grid">${items.filter(y => y.pi === pi).map(y => { const st = exState(y.it, c.ans[y.key]); const j = items.indexOf(y); return `<button class="xl-b s${st}${j === i ? ' cur' : ''}" data-act="xGo" data-i="${j}"><b>${esc(y.it.no)}</b><small>${['未回答', 'とちゅう', '回答ずみ'][st]}</small></button>`; }).join('')}</div></div>`).join('')}
        <button class="btn primary block" data-act="xSubmit" style="margin-top:6px">${ICON.check}${!gm ? '解答を提出する' : gNext ? `${subName(ex.sub)}を終えて、${subName(gNext.sub)}へ進む` : '解答を提出して、Go模試を終える'}</button>
        ${gm ? `<p class="sub xgo-nb">${gNext ? `次の教科に進むと、${subName(ex.sub)}にはもどれません。時間になると自動で${subName(gNext.sub)}に進みます。` : '時間になると、自動で提出されます。'}</p>` : ''}
        <button class="btn ghost block" data-act="xList" style="margin-top:8px">問題にもどる</button></div>`;
    } else {
      const pas = x.p.pas && !(x.it.t === 'pick' && x.it.raw) ? `<section class="xpas${xu.pas ? '' : ' shut'}"><button class="xpas-h" data-act="xPas" aria-expanded="${xu.pas}">${ICON.book}<span class="grow">${esc(x.p.pl || (/会話/.test(x.p.title) ? '会話文' : '本文'))}</span><small>${xu.pas ? 'とじる' : 'ひらく'}</small></button><div class="xpas-b">${x.p.pas}</div></section>` : '';
      main = `<div class="xpart"><span class="tag ac">大問${x.p.no}</span><b>${esc(x.p.title)}</b></div><p class="xinst">${esc(x.p.inst)}</p>${pas}<article class="card xq">${exQHtml(x, c.ans[x.key])}</article>`;
    }
    const last = i === items.length - 1;
    const foot = xu.kb || xu.list ? '' : `<footer class="xfoot"><button class="btn" data-act="xPrev" ${i === 0 ? 'disabled' : ''}>${ICON.back}前へ</button><span class="xcount">${i + 1} / ${items.length}</span>${last ? `<button class="btn primary" data-act="xList">見直し一覧へ</button>` : `<button class="btn primary" data-act="xNext">次へ${ICON.chev}</button>`}</footer>`;
    const setAns = v => { c.ans[x.key] = v; exSaveSoon(); };
    const move = j => { if (j < 0 || j >= items.length) return; c.i = j; xu.kb = null; xu.list = false; exSaveSoon(); render(); window.scrollTo(0, 0); };
    return {
      html: top + `<main class="no-nav xmain${xu.kb ? ' kb-on' + (xu.kb.ka || xu.kb.kj ? ' ka' : '') : ''}">${main}</main>` + foot + (xu.kb ? kbHtml() : ''), docTitle: gm ? 'Go模試' : '入試テスト',
      h: {
        xPick(b) { setAns(+b.dataset.v); render(); },
        xSlot(b) { const arr = (c.ans[x.key] || []).slice(); const k = +b.dataset.s, v = +b.dataset.v; arr[k] = arr[k] === v ? null : v; setAns(arr); render(); },
        xMulti(b) { const v = +b.dataset.v; let arr = (c.ans[x.key] || []).slice(); if (arr.includes(v)) arr = arr.filter(y => y !== v); else { if (arr.length >= x.it.n) { toast(`${x.it.n}つまで選べます。ほかを選ぶときは、選んだものをもう一度タップして外してね`); return; } arr.push(v); } setAns(arr); render(); },
        xField(b) { const k = +b.dataset.k; xu.kb = { key: x.key, k, m: x.it.t === 'math', d: !!x.it.dec, ka: x.it.t === 'kana', kata: !!x.it.kata, kj: x.it.t === 'kj', chem: !!x.it.chem, pool: x.it.t === 'kj' ? Array.from(x.it.bl[k].pool) : null }; xu.focus = true; if (xu.kb.m) xu.shift = false; render(); },
        xChar(b) { const v = +b.dataset.v; const sel = c.ans[x.key] || []; setAns(sel.length === 1 ? [Math.min(sel[0], v), Math.max(sel[0], v)] : [v]); if (!pickPaint(x.it, c.ans[x.key])) render(); },
        xPickClr() { setAns([]); if (!pickPaint(x.it, [])) render(); },
        xKey(b) { exKey(b.dataset.v); },
        xPrev() { move(i - 1); }, xNext() { move(i + 1); },
        xGo(b) { move(+b.dataset.i); },
        xList() { xu.list = !xu.list; xu.kb = null; render(); window.scrollTo(0, 0); },
        xPas() { xu.pas = !xu.pas; render(); },
        xSubmit() {
          const un = items.filter(y => exState(y.it, c.ans[y.key]) !== 2).length;
          const unTxt = un ? `<p class="xm-warn">まだ回答が終わっていない問題が <b>${un}問</b> あります。</p>` : '<p class="sub">すべての問題に回答しています。</p>';
          if (gm) {
            modal({ title: gNext ? `${subName(gNext.sub)}に進みますか？` : 'Go模試を終えますか？', body: `<p>${gNext ? `次の教科に進むと、<b>${subName(ex.sub)}にはもどれません</b>。` : '提出すると、答えを変えることはできません。'}</p>${unTxt}`, buttons: [{ label: gNext ? `${subName(gNext.sub)}へ進む` : '提出して終える', cls: 'primary', act: () => { exFinish('submit'); } }, { label: 'もどる' }] });
            return;
          }
          modal({ title: '解答を提出しますか？', body: `<p>提出すると、答えを変えることはできません。</p>${unTxt}`, buttons: [{ label: '提出する', cls: 'primary', act: () => { exFinish('submit'); } }, { label: 'もどる' }] });
        }
      },
      after() {
        exPad();
        // 本文全体から抜き出す問題：本文のスクロール位置を問題ごとにおぼえておく
        const pk = app.querySelector('.xpk.all');
        if (pk) { if (xu.pkTop && xu.pkTop.key === x.key) pk.scrollTop = xu.pkTop.top; pk.addEventListener('scroll', () => { if (xu) xu.pkTop = { key: x.key, top: pk.scrollTop }; }, { passive: true }); }
        const pb = app.querySelector('.xpas-b');
        if (pb) { if (xu.pasTop && xu.pasTop.pi === x.pi) pb.scrollTop = xu.pasTop.top; pb.addEventListener('scroll', () => { if (xu) xu.pasTop = { pi: x.pi, top: pb.scrollTop }; }, { passive: true }); }
        if (xu.focus) {
          xu.focus = false; const f = app.querySelector('.xf.on');
          // 入力らんを、上のバーとキーボードのあいだのまん中に出す（キーボードの下にかくれないように）
          if (f) {
            const tb = app.querySelector('.xtop'); const kb = app.querySelector('.xkb');
            const top = (tb ? tb.getBoundingClientRect().bottom : 64) + 10; const bottom = (kb ? kb.getBoundingClientRect().top : window.innerHeight) - 10;
            const r = f.getBoundingClientRect();
            window.scrollBy(0, r.top - (top + Math.max(0, (bottom - top - r.height) / 2)));
          }
        }
      }
    };
  }
  function exKey(v) {
    const c = S.exam && S.exam.cur; if (!c || !xu || !xu.kb) return;
    const f = xu.kb; const ex = examById(c.id); const x = exItems(ex)[c.i]; if (!x || x.key !== f.key) { xu.kb = null; render(); return; }
    if (v === 'OK') { xu.kb = null; render(); return; }
    if (v === 'SH') { xu.shift = !xu.shift; kbRefresh(); return; }
    if (v === 'NUM' || v === 'ABC') { xu.num = v === 'NUM'; kbRefresh(); return; }
    let s = f.k < 0 ? String(c.ans[f.key] || '') : String((c.ans[f.key] || [])[f.k] || '');
    if (v === 'BS') s = Array.from(s).slice(0, -1).join('');
    else if (v === 'CLR') { if (!s) return; s = ''; }
    else if (v === 'SP') { if (!s || / $/.test(s)) return; s += ' '; }
    else if (f.kj) { if (!f.pool.includes(v)) return; s += v; }
    else if (f.ka) {
      if (v === 'SM' || v === 'DK' || v === 'HD') { const ch = s.slice(-1); const nx = ch ? kanaMod(ch, v) : ch; if (!ch || nx === ch) return; s = s.slice(0, -1) + nx; }
      else { if (!/^[ぁ-んー]$/.test(v)) return; s += v; }
    }
    else if (f.m) { if (!(f.d ? /^[0-9.]$/ : /^[0-9xyab.+\-/()√²]$/).test(v)) return; s += v; }
    else { let ch = v; if (xu.shift) { ch = ch.toUpperCase(); xu.shift = false; } s += ch; }
    if (s.length > (f.k < 0 ? 140 : 24)) return;
    if (f.k < 0) c.ans[f.key] = s; else { const arr = (c.ans[f.key] || []).slice(); arr[f.k] = s; c.ans[f.key] = arr; }
    exSaveSoon();
    const el = app.querySelector(`.xf[data-k="${f.k}"]`);
    if (el) { el.innerHTML = f.m ? mInner(s, true) : f.ka ? kInner(s, true, f.kata) : f.kj ? jInner(s, true, f.chem) : xfInner(s, f.k >= 0 && x.it.bl ? x.it.bl[f.k].h : '', true); el.classList.toggle('empty', !s); }
    kbRefresh();
  }
  function kbRefresh() { const kb = app.querySelector('.xkb'); if (kb && xu && xu.kb) kb.outerHTML = kbHtml(); exPad(); }
  // 画面の下に固定したバー（前へ・次へ）やキーボードの高さを測り、問題の下にその分の余白を取る。
  // 最後の選択肢がバーの下にかくれて、押せなくなるのを防ぐ（ホームバーのある端末でも）
  function exPad() {
    const m = app.querySelector('main.xmain'); if (!m) return;
    const f = app.querySelector('.xkb') || app.querySelector('.xfoot');
    const h = f ? Math.ceil(f.getBoundingClientRect().height) : 0;
    m.style.paddingBottom = `${h + 28}px`; m.style.setProperty('--xfh', `${h}px`);
  }
  window.addEventListener('resize', () => { if (cur.name === 'examRun') exPad(); });
  // パソコンのキーボードでも入力できる（予測変換のない直接入力）
  document.addEventListener('keydown', e => {
    if (cur.name !== 'examRun' || !xu || !xu.kb || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-bg:not(.closing)')) return;
    let v = null;
    if (e.key === 'Backspace') v = 'BS'; else if (e.key === 'Enter' || e.key === 'Escape') v = 'OK';
    else if (xu.kb.kj) { if (e.key && xu.kb.pool.includes(e.key)) v = e.key; }
    else if (xu.kb.ka) { if (e.key && /^[ぁ-んー]$/.test(e.key)) v = e.key; }
    else if (xu.kb.m) {
      // 「^2」と打つと「²」になる
      if (e.key === '^') { xu.pow = true; e.preventDefault(); return; }
      const mk = { 'r': '√', 'R': '√', '−': '-', 'X': 'x', 'Y': 'y', 'A': 'a', 'B': 'b' }; let k = mk[e.key] || e.key;
      if (xu.pow && k === '2') k = '²';
      xu.pow = false;
      if (k && k.length === 1 && /[0-9xyab.+\-/()√²]/.test(k)) v = k;
    }
    else if (e.key === ' ') v = 'SP';
    else if (e.key && e.key.length === 1 && /[a-zA-Z0-9.,'?!\-/:;()"&$%+=*#@]/.test(e.key)) v = e.key;
    if (!v) return;
    e.preventDefault();
    if (!xu.kb.m && !xu.kb.kj && /^[A-Z]$/.test(v)) { xu.shift = true; v = v.toLowerCase(); }
    exKey(v);
  });

  // ---------- 結果 ----------
  const exKanaShow = (it, vals) => (it.f || '{1}').replace(/<br>/g, '　').replace(/\{(\d)\}/g, (m, d) => { const v = (vals || [])[d - 1]; return v ? (it.chem ? chemHtml(v) : esc(it.kata ? toKata(v) : v)) : '—'; });
  const exKjAlt = it => { const alt = []; it.bl.forEach(b => b.acc.slice(1).forEach(x => alt.push(`「${it.chem ? chemHtml(x) : esc(x)}」`))); return alt.length ? `<small class="xd-alt">（${alt.join('・')}も正解）</small>` : ''; };
  const exRight = it => {
    if (it.t === 'choice') return `${XK[it.a]}　${it.ch[it.a]}`;
    if (it.t === 'slots') return it.sl.map((s, k) => `${esc(s.l)} ${esc(s.o[it.a[k]])}`).join('　');
    if (it.t === 'text') return it.bl.map(b => { const cap = w => (b.h && /[A-Z]/.test(b.h) ? w.charAt(0).toUpperCase() + w.slice(1) : w); return b.acc.length > 1 ? `${cap(b.acc[0])}（${b.acc.slice(1).map(cap).join('・')}も正解）` : cap(b.acc[0]); }).join(' / ');
    if (it.t === 'multi') return it.a.map(k => XK[k]).join('・');
    if (it.t === 'math') return SG.examMath.show(it, it.bl.map(b => b.a)) + (it.set ? '<small class="xd-alt">（順番はちがっても正解）</small>' : '');
    if (it.t === 'kana') return exKanaShow(it, it.bl.map(b => b.acc[0]));
    if (it.t === 'kj') return exKanaShow(it, it.bl.map(b => b.acc[0])) + exKjAlt(it);
    if (it.t === 'pick') return `「${esc(it.acc[0])}」${it.acc.length > 1 ? `<small class="xd-alt">（${it.acc.slice(1).map(t => `「${esc(t)}」`).join('・')}も正解）</small>` : ''}`;
    return `${esc(it.model)}（例）`;
  };
  const exMine = (it, a) => {
    const none = '<span class="xd-none">未回答</span>';
    if (exState(it, a) === 0) return none;
    if (it.t === 'choice') return `${XK[a]}　${it.ch[a]}`;
    if (it.t === 'slots') return it.sl.map((s, k) => `${esc(s.l)} ${a && a[k] !== undefined && a[k] !== null ? esc(s.o[a[k]]) : '—'}`).join('　');
    if (it.t === 'text') return it.bl.map((b, k) => esc((a || [])[k] || '—')).join(' / ');
    if (it.t === 'multi') return a.map(k => XK[k]).join('・');
    if (it.t === 'math') return SG.examMath.show(it, a);
    if (it.t === 'kana' || it.t === 'kj') return exKanaShow(it, a);
    if (it.t === 'pick') return exState(it, a) === 2 ? `「${esc(SG.examJa.pickText(it, a).replace(/\n/g, ''))}」` : '<span class="xd-none">はじめの文字だけ選んでいます</span>';
    return esc(a);
  };
  // 解答と解説（大問ごとに、問題・あなたの答え・正解・解説）
  function exDetail(ex, ans) {
    const items = exItems(ex);
    return ex.parts.map((pp, pi) => `<div class="sec-title">大問${pp.no}　${esc(pp.title)}</div>${items.filter(y => y.pi === pi).map(y => {
      const a = ans[y.key]; const g = exGrade(y.it, a);
      const showQ = ex.sub === 'ja' || (ex.sub === 'so' || ex.sub === 'sc' ? !/<svg|<table/.test(y.it.q) && y.it.q.replace(/<[^>]+>/g, '').length < 260 : y.it.t === 'math' ? !/<svg|<table/.test(y.it.q) : y.it.t === 'slots' && ex.sub === 'ma' ? true : (y.it.t === 'choice' || y.it.t === 'text') && y.it.q.length < 220 && !/[ぁ-ん]{6}/.test(y.it.q.replace(/<[^>]+>/g, '')));
      const qtxt = showQ ? `<div class="xd-q">${y.it.q.replace(/\{\d\}/g, '（　　）')}</div>` : '';
      return `<div class="xd ${g.sc === g.max ? 'ok' : g.sc > 0 ? 'mid' : 'ng'}"><div class="xd-h"><b>${esc(y.it.no)}</b><span class="tag ${g.sc === g.max ? 'ok' : g.sc > 0 ? 'warn' : 'ng'}">${g.sc} / ${g.max}点</span></div>${qtxt}<div class="xd-r"><span>あなたの答え</span><b>${exMine(y.it, a)}</b></div>${y.it.fb && exState(y.it, a) ? `<p class="xd-fb">${esc(y.it.fb(a))}</p>` : ''}<div class="xd-r"><span>正解</span><b>${exRight(y.it)}</b></div><p class="xd-exp">${esc(y.it.exp)}</p></div>`;
    }).join('')}`).join('') + `<p class="sub" style="margin:12px 2px">${ex.sub === 'ma' ? '※数学の答えは、約分や√の中をいちばん簡単にし、分母に√をふくまない形（展開・因数分解の問題はその形）で書いたときに正解になります。' : ex.sub === 'ja' ? '※抜き出す問題は、前後のかぎかっこ（「」）や句読点をふくめても、ふくめなくても正解になります。ひらがなで答える問題は、小さい「っ」「ゃ」や濁点（゛）まで正しく書いたときに正解になります。' : ex.sub === 'so' ? '※語句を書く問題は、漢字（指定があるときはひらがな・カタカナ）まで正しく書いたときに正解になります。記号を並べる問題や「組み合わせ」の問題は、ぜんぶ合っているときに正解になります（空らんごとに点がある問題をのぞく）。' : ex.sub === 'sc' ? '※数値を答える問題は、値が正しいときに正解になります（たとえば 5.1 と 5.10 はどちらも正解）。語句は漢字（指定があるときはひらがな・カタカナ）まで、化学反応式は係数までぜんぶ正しいときに正解になります。記号を並べる問題や「組み合わせ」の問題は、ぜんぶ合っているときに正解になります（空らんごとに点がある問題をのぞく）。' : '※英文で答える問題は、正解の言い方に合っているかを自動で採点しています。表現が少しちがっても正しい場合があるので、先生にも確かめてみてください。'}</p>`;
  }
  function examResult(p) {
    const r = S.exam.res.find(y => y.rid === p.rid) || S.exam.res[S.exam.res.length - 1];
    const ex = r && examById(r.id);
    if (!r || !ex) return examScr();
    const items = exItems(ex); const dq = r.reason === 'left';
    const face = dq ? 'sad' : r.sc >= 80 ? 'sparkle' : r.sc >= 60 ? 'smile' : r.sc >= 40 ? 'fight' : 'cry';
    const msg = dq ? 'アプリから出たので、そこで試験は終わりになったよ…（失格）。本番では最後まで集中しようね…'
      : r.reason === 'time' ? `時間切れ…${r.sc}点だったよ。時間配分も練習しよう…`
        : r.sc >= 80 ? `${r.sc}点！すごい…！この調子で本番もいけるよ…` : r.sc >= 60 ? `${r.sc}点…あと少し！まちがえたところを解説で見直そう…` : `${r.sc}点…。解説を読んで、もう一度挑戦しよう…`;
    const detail = xr.open ? exDetail(ex, r.ans) : '';
    const body = `
      <section class="card xres${dq ? ' dq' : ''}">
        ${dq ? '<div class="xdq">失格</div>' : ''}
        <div class="sub">【${esc(ex.title)}】</div>
        <div class="xres-sc"><b>${r.sc}</b><span>/ ${ex.total}点</span></div>
        <div class="meta" style="justify-content:center"><span class="tag ${dq ? 'ng' : r.reason === 'time' ? 'warn' : 'ok'}">${dq ? 'アプリから出たため終了' : r.reason === 'time' ? '時間切れで終了' : '提出して終了'}</span><span class="tag">解答時間 ${exDur(r.used)}</span><span class="tag">回答 ${r.done} / ${items.length}問</span></div>
        ${dq ? '' : `<div class="xres-goal"><span>偏差値の目安 <b>${devOf(r.sc)}</b></span>${goalOf() === null ? '' : r.sc >= xNeed(goalOf()) ? `<span class="tag ok">志望校の目標 ${xNeed(goalOf())}点 クリア！</span>` : `<span class="tag warn">志望校の目標 ${xNeed(goalOf())}点まで あと${xNeed(goalOf()) - r.sc}点</span>`}</div>`}
      </section>
      ${fuwa(msg, face)}
      <div class="sec-title">大問別の得点</div>
      <section class="card tight">${ex.parts.map((pp, pi) => { const mx = sum(items.filter(y => y.pi === pi).map(y => exMax(y.it))); const v = r.per[pi] || 0; return `<div class="xpr"><span class="xpr-l"><b>大問${pp.no}</b><small>${esc(pp.title)}</small></span><div class="bar"><i style="width:${pct(v, mx)}%"></i></div><span class="xpr-v">${v}<small>/${mx}</small></span></div>`; }).join('')}</section>
      <button class="btn block" data-act="ans" style="margin-top:4px">${ICON.eye}${xr.open ? '解答と解説をとじる' : '解答と解説を見る'}</button>
      ${detail}
      <div class="row" style="margin-top:14px"><button class="btn" style="flex:1" data-act="top">入試トップへ</button><button class="btn primary" style="flex:1" data-act="again">${ICON.refresh}もう一度受ける</button></div>`;
    return {
      html: layout({ title: 'テストの結果', body, right: '' }), docTitle: 'テストの結果',
      // 結果をしばらく表示できたら、次回のお知らせは出さない（アプリを閉じたときは出す）
      after() { if (r.nb) setTimeout(() => { if (r.nb && !appBg() && cur.name === 'examResult' && cur.p.rid === r.rid) { delete r.nb; save(); } }, 1500); },
      h: {
        ans() { xr.open = !xr.open; render(); },
        top() { go('exam'); },
        again() { xw = { id: r.id, bat: null, conf: false }; go('examWarn'); }
      }
    };
  }

  // ================= Go模試 =================
  // 偏差値：どの教科も平均55点を偏差値50とする（devOf）。合計偏差値は、使う教科の平均点から出す。
  // 3教科（国・数・英）の学校は3教科、4教科（国・数・英・理）の学校は4教科、それ以外は5教科で判定する
  const GO_SET = { 3: ['ja', 'en', 'ma'], 4: ['ja', 'en', 'ma', 'sc'], 5: GO_ORDER };
  const GO_SET_TXT = { 3: '3教科（国・数・英）', 4: '4教科（国・数・英・理）', 5: '5教科' };
  // 判定：あなたの偏差値 − 志望校の偏差値（例：40 − 45 ＝ −5 → B-）
  const GO_GRADES = [[6, 'A+'], [3, 'A'], [0, 'A-'], [-2, 'B+'], [-4, 'B'], [-6, 'B-'], [-8, 'C+'], [-10, 'C'], [-12, 'C-'], [-15, 'D']];
  const goGrade = d => { for (const [t, g] of GO_GRADES) if (d >= t - 1e-9) return g; return 'E'; };
  const goBand = g => g.charAt(0);
  const GO_BAND_TXT = { A: '合格圏', B: 'あと少しで合格圏', C: '努力圏', D: 'がんばりが必要', E: 'いまから伸ばそう' };
  // 100点満点にそろえた点（どの教科も100点満点だが、念のため）
  const go100 = r => { const ex = examById(r.id); return ex && ex.total ? r.sc * 100 / ex.total : r.sc; };
  const goScores = a => { const sc = {}; (a.subs || []).forEach(r => { const ex = examById(r.id); if (ex) sc[ex.sub] = go100(r); }); return sc; };
  const goDev = (a, n) => { const sc = goScores(a); const ks = GO_SET[n] || GO_SET[5]; return devOf(sum(ks.map(k => sc[k] || 0)) / ks.length); };
  const goSetOf = s => (s && (s.subj === 3 || s.subj === 4) ? s.subj : 5);
  function goJudge(a, s) { const n = goSetOf(s); const my = goDev(a, n); const need = schDev(s); const d = Math.round((my - need) * 10) / 10; return { n, my, need, d, g: goGrade(d) }; }
  const goGradeTag = (g, big) => `<span class="gor-g b${goBand(g)}${big ? ' big' : ''}">${g}</span>`;

  function goRun(mid) {
    const m = goById(mid); if (!m || !me || examOn()) return;
    let a = goAtt(mid);
    if (!a) { S.exam.go = S.exam.go || {}; a = S.exam.go[mid] = { mid, t: Date.now(), subs: [], fin: null }; }
    const k = a.subs.length; if (k >= m.subs.length) return;
    const ex = examById(m.subs[k]); const now = Date.now();
    S.exam.cur = { id: ex.id, start: now, end: now + ex.min * 60000, i: 0, ans: {}, go: mid };
    save(); SG.store.flush();
    goCd = null; xu = xuNew(); xw = null; xr.open = false;
    document.querySelectorAll('.modal-bg').forEach(md => md.remove());
    hist = []; cur = { name: 'examRun', p: {} }; render(); window.scrollTo(0, 0);
    beep('start');
  }
  function goTick() {
    if (cur.name !== 'goNext' || !goCd || cur.p.mid !== goCd.mid) { goCd = null; return; }
    const sec = Math.max(0, Math.ceil((goCd.until - Date.now()) / 1000));
    document.querySelectorAll('[data-x="gocd"]').forEach(n => { n.textContent = sec; });
    if (sec <= 0 && !appBg() && !document.querySelector('.modal-bg:not(.closing)')) goRun(goCd.mid);
  }
  // 教科の流れ（国 → 英 → 数 → 理 → 社）。済んだ教科・いまの教科・これからの教科
  const goFlow = (m, a, now) => `<div class="xgo-flow" role="list" aria-label="教科の順番">${m.subs.map((id, i) => {
      const ex = examById(id); const done = a && i < a.subs.length; const on = i === now;
      return `${i ? '<i class="xgo-ar" aria-hidden="true">›</i>' : ''}<span role="listitem" class="xgo-c${done ? ' done' : ''}${on ? ' on' : ''}" style="--sc:${subColor(ex.sub)};--si:${subInk(ex.sub)}" aria-label="${subName(ex.sub)}${done ? '（終わり）' : on ? '（次）' : ''}">${done ? ICON.check : SG.SUBJ[ex.sub].short}</span>`;
    }).join('')}</div>`;

  // ---------- 入試タブの Go模試 のカード ----------
  function goCard(m) {
    const a = goAtt(m.id); const k = a ? a.subs.length : 0; const run = !!(S.exam.cur && S.exam.cur.go === m.id);
    let act = 'goTake', sub = '5教科・各45分・1回だけ', right = '<span class="tag ac">受ける</span>';
    if (a && a.fin) {
      const s1 = mySchools().find(Boolean); const j = s1 ? goJudge(a, s1) : null;
      act = 'goRes'; sub = `5教科の偏差値 ${goDev(a, 5)}・結果と見直し`;
      right = `${j ? goGradeTag(j.g) : ''}<span class="xt-sc"><small>合計</small><b>${sum(a.subs.map(r => r.sc))}<small>点</small></b></span>`;
    } else if (a || run) { act = 'goCont'; sub = `とちゅうです。次は${subName(examById(m.subs[k]).sub)}から`; right = '<span class="tag warn">続きから</span>'; }
    return `<button class="xt-row" data-act="${act}" data-m="${m.id}"><span class="xgo-ic" aria-hidden="true">GO</span><span class="grow"><b>${esc(m.title)}</b><small>${sub}</small></span>${right}${ICON.chev}</button>`;
  }
  function goSection() {
    const list = GOM.filter(goOpen); const soon = GOM.filter(m => !goOpen(m));
    if (!list.length && !soon.length) return '';
    return `<div class="sec-title" id="xgo">${ICON.medal}Go模試<span class="tag xs-recx">本番形式</span></div>
      ${list.length ? `<section class="card tight xt-list">${list.map(goCard).join('')}</section>` : ''}
      ${soon.length ? `<p class="sub xgo-soon">${ICON.lock}${soon.map(m => `${esc(m.title)}は、${m.open[1] + 1}月${m.open[2] > 1 ? m.open[2] + '日' : ''}になると受けられるようになります。`).join('')}</p>` : ''}`;
  }

  // ---------- Go模試を受ける前に ----------
  function goWarn(p) {
    const m = goById(p.mid); if (!m || !isG3() || !goOpen(m)) return examScr();
    const a = goAtt(m.id); if (a) return a.fin ? goResult(p) : goNext(p);
    if (!xw || xw.go !== m.id) xw = { go: m.id, bat: null, conf: false };
    const b = xw.bat; const batOk = !!b && (b.api ? b.level >= BAT_MIN : xw.conf);
    let bat;
    if (!b) bat = `<div class="xbat"><span class="xbat-ic">${batSvg(null)}</span><span class="grow"><b>充電を確認しています…</b></span></div>`;
    else if (b.api) bat = `<div class="xbat ${batOk ? 'ok' : 'ng'}"><span class="xbat-ic">${batSvg(b.level)}</span><span class="grow"><b>端末の充電：${Math.round(b.level * 100)}%${b.charging ? '（充電中）' : ''}</b><small>${batOk ? '50%以上あるので、受けられます（充電しながら受けるのがおすすめ）' : '50%以上に充電してから受けてください'}</small></span></div>`;
    else bat = `<div class="xbat"><span class="xbat-ic">${batSvg(null)}</span><span class="grow"><b>この端末では、充電の残りをアプリから確認できません</b><small>画面の上などで充電の残りを確かめてください</small></span></div><button class="xcheck ${xw.conf ? 'on' : ''}" data-act="conf" aria-pressed="${xw.conf}"><i>${ICON.check}</i><span>端末の充電が50%以上あることを確認しました</span></button>`;
    const mins = sum(m.subs.map(id => examById(id).min));
    const body = `
      <section class="xwarn" role="alert">
        <div class="xw-title">${ICON.alert}<span>【Go模試の注意】</span></div>
        <ul>
          <li>国語 → 英語 → 数学 → 理科 → 社会 の順に、1教科45分ずつ続けて受けます。（全部で${Math.floor(mins / 60)}時間${mins % 60 ? (mins % 60) + '分' : ''}）</li>
          <li>45分たつと、自動で次の教科に進みます。早く終わったときは次の教科に進めますが、<b>前の教科にはもどれません</b>。</li>
          <li><b>Go模試は1回しか受けられません。</b>終わったあとの見直しは、何回でもできます。</li>
          <li>このアプリから出ると、その教科はそこで終わりになります。</li>
          <li>必ず端末の充電が50%以上であること。（長い時間なので、充電しながら受けるのがおすすめ）</li>
        </ul>
      </section>
      <section class="card tight xw-ex"><b>【${esc(m.title)}】</b>${goFlow(m, null, -1)}<p class="sub">結果では、5教科の合計点・偏差値と、登録した志望校の判定（E〜A+）が出ます。テスト中は、答えが合っているかは表示されません。答えの入れ方は、ふだんの入試問題と同じです（国語の抜き出しは、本文全体から選びます）。</p></section>
      ${bat}
      <button class="btn primary block xstart" data-act="start" ${batOk ? '' : 'disabled'}>${ICON.play}理解して始めます</button>
      <button class="btn ghost block" data-act="back" style="margin-top:8px">やめる</button>`;
    const begin = () => modal({ title: 'Go模試を始めますか？', body: `<p>始めると、国語の45分がスタートします。<b>Go模試は1回しか受けられません。</b></p>`, buttons: [{ label: '始める', cls: 'primary', act: () => { goRun(m.id); } }, { label: 'やめる' }] });
    return {
      html: layout({ title: 'Go模試を受ける前に', back: true, body, nav: false, right: '' }), docTitle: 'Go模試',
      h: {
        conf() { xw.conf = !xw.conf; beep('tap'); render(); },
        start() {
          if (xw.bat && xw.bat.api) {
            readBattery().then(r => {
              if (!xw) return; xw.bat = r;
              if (r.api && r.level < BAT_MIN) { toast('充電が50%未満のため、Go模試を受けられません'); render(); return; }
              begin();
            });
          } else begin();
        }
      },
      after() { if (!xw.bat) readBattery().then(r => { if (!xw || xw.go !== m.id) return; xw.bat = r; if (cur.name === 'goWarn') render(); }); }
    };
  }

  // ---------- 教科と教科のあいだ ----------
  function goNext(p) {
    const m = goById(p.mid); const a = m && goAtt(m.id);
    if (!m || !a || !isG3()) return examScr();
    if (a.fin) return goResult(p);
    const k = a.subs.length; const prev = a.subs[k - 1]; const pex = prev && examById(prev.id); const nx = examById(m.subs[k]);
    const cd = goCd && goCd.mid === m.id ? Math.max(0, Math.ceil((goCd.until - Date.now()) / 1000)) : null;
    const how = !prev ? '' : prev.reason === 'left' ? `<p class="xgo-left">${ICON.alert}<span>アプリから出たので、${subName(pex.sub)}はそこで終わりになりました。</span></p>` : prev.reason === 'time' ? `<p class="sub xgo-how">${subName(pex.sub)}は時間になったので、自動で提出しました。</p>` : '';
    const body = `
      <section class="card xgo-nx">
        <p class="xgo-k">${esc(m.title)}</p>
        ${goFlow(m, a, k)}
        ${prev ? `<h2 class="xgo-end">${subName(pex.sub)} おわり！</h2>` : ''}
        ${how}
        <div class="xgo-next" style="--sc:${subColor(nx.sub)};--si:${subInk(nx.sub)}"><span class="xgo-big">${SG.SUBJ[nx.sub].short}</span><div class="grow"><small>次の教科（${k + 1} / ${m.subs.length}）</small><b>${subName(nx.sub)}</b><span>${nx.min}分・${nx.total}点・大問${nx.parts.length}</span></div></div>
        ${cd !== null ? `<p class="xgo-cd" role="timer"><b data-x="gocd">${cd}</b>秒後に、自動で${subName(nx.sub)}が始まります</p>` : ''}
        <button class="btn primary block xstart" data-act="goNow">${ICON.play}${cd !== null ? 'すぐに始める' : `${subName(nx.sub)}を始める`}</button>
        <p class="sub xgo-nb">点数は、5教科がぜんぶ終わってから出ます。前の教科にはもどれません。</p>
        ${cd === null ? '<button class="btn ghost block" data-act="goLater" style="margin-top:10px">あとで続ける（入試トップへ）</button>' : ''}
      </section>
      ${fuwa(cd !== null ? 'ひと息ついて…次もがんばろう…！' : '準備ができたら始めよう…。始めたら45分だよ…', cd !== null ? 'fight' : 'smile')}`;
    return {
      html: layout({ title: 'Go模試', body, nav: false, right: '' }), docTitle: 'Go模試',
      h: { goNow() { goRun(m.id); }, goLater() { goCd = null; go('exam'); } },
      after() { if (a.nb) setTimeout(() => { const aa = goAtt(m.id); if (aa && aa.nb && !appBg() && cur.name === 'goNext') { delete aa.nb; save(); } }, 1500); }
    };
  }

  // ---------- Go模試の結果（判定・教科別・見直し） ----------
  const goR = { mid: null, open: -1 };
  function goResult(p) {
    const m = goById(p.mid); const a = m && goAtt(m.id);
    if (!m || !a || !isG3()) return examScr();
    if (!a.fin) return goNext(p);
    if (goR.mid !== m.id) { goR.mid = m.id; goR.open = -1; }
    const total = sum(a.subs.map(r => r.sc)); const totalMax = sum(m.subs.map(id => examById(id).total));
    const d5 = goDev(a, 5), d3 = goDev(a, 3);
    const regs = mySchools().map((s, i) => (s ? { s, i } : null)).filter(Boolean);
    const js = regs.map(({ s, i }) => ({ s, i, j: goJudge(a, s) }));
    const goal = goalOf();
    // 志望校の判定
    const judge = js.length ? js.map(({ s, i, j }) => `<div class="gor-jr">
        <span class="xs-rk r${i + 1}">${i + 1}</span>
        <div class="gor-jm"><b>${esc(schName(s))}</b><small>偏差値 ${schDevTxt(s)}・${GO_SET_TXT[j.n]}で判定</small><small class="gor-jd">あなた ${j.my}（${j.d >= 0 ? '+' : '−'}${Math.abs(j.d)}）・${GO_BAND_TXT[goBand(j.g)]}</small></div>
        ${goGradeTag(j.g, true)}
      </div>`).join('')
      : goal !== null ? (() => { const d = Math.round((d5 - goal) * 10) / 10; const g = goGrade(d); return `<div class="gor-jr"><span class="xs-rk">目</span><div class="gor-jm"><b>目標の偏差値 ${goal}</b><small>5教科で判定</small><small class="gor-jd">あなた ${d5}（${d >= 0 ? '+' : '−'}${Math.abs(d)}）・${GO_BAND_TXT[goBand(g)]}</small></div>${goGradeTag(g, true)}</div>`; })()
        : '<p class="sub" style="margin:4px 2px">志望校を登録すると、E〜A+の判定が出ます。</p>';
    const top = js[0];
    const face = top ? ({ A: 'sparkle', B: 'smile', C: 'fight', D: 'question', E: 'cry' }[goBand(top.j.g)]) : d5 >= 60 ? 'sparkle' : d5 >= 50 ? 'smile' : 'fight';
    const msg = top ? ({ A: `${top.s.n}は${top.j.g}判定…！すごい…！この調子で本番もいこう…`, B: `${top.s.n}は${top.j.g}判定…。あと少しだよ…！まちがえたところを見直そう…`, C: `${top.s.n}は${top.j.g}判定…。苦手な教科を1つずつ減らしていこう…`, D: `${top.s.n}は${top.j.g}判定…。いまから伸ばせば、まだ間に合うよ…`, E: `${top.s.n}は${top.j.g}判定…。くやしいけど、見直しでいちばん伸びるよ…` }[goBand(top.j.g)])
      : `5教科の偏差値は${d5}だよ…。志望校を登録すると、判定が出るよ…`;
    // 教科別
    const subs = a.subs.map((r, k) => {
      const ex = examById(r.id); const items = exItems(ex); const open = goR.open === k;
      const reasonTag = r.reason === 'left' ? '<span class="tag ng">アプリから出た</span>' : r.reason === 'time' ? '<span class="tag warn">時間切れ</span>' : '<span class="tag ok">提出</span>';
      const parts = open ? `<div class="gor-pt">${ex.parts.map((pp, pi) => { const mx = sum(items.filter(y => y.pi === pi).map(y => exMax(y.it))); const v = (r.per || [])[pi] || 0; return `<div class="xpr"><span class="xpr-l"><b>大問${pp.no}</b><small>${esc(pp.title)}</small></span><div class="bar"><i style="width:${pct(v, mx)}%"></i></div><span class="xpr-v">${v}<small>/${mx}</small></span></div>`; }).join('')}</div>` : '';
      return `<section class="card tight gor-s${open ? ' open' : ''}">
          <div class="gor-sh"><span class="xa-ic" style="background:${subColor(ex.sub)};color:${subInk(ex.sub)}">${SG.SUBJ[ex.sub].short}</span><div class="grow"><b>${subName(ex.sub)}${reasonTag}</b><small>偏差値 ${devOf(go100(r))}・${exDur(r.used)}・回答 ${r.done}/${items.length}問</small></div><b class="gor-sc">${r.sc}<small>/${ex.total}</small></b></div>
          <div class="xa-bar"><i style="width:${Math.max(r.sc, 1)}%;background:${subColor(ex.sub)}"></i></div>
          <button class="btn sm block gor-ob" data-act="goOpen" data-k="${k}" aria-expanded="${open}">${ICON.eye}${open ? `${subName(ex.sub)}の見直しをとじる` : `${subName(ex.sub)}を見直す（解答と解説）`}</button>
          ${parts}
        </section>${open ? exDetail(ex, r.ans) : ''}`;
    }).join('');
    const body = `
      <section class="card xres gor-hero">
        <div class="sub">【${esc(m.title)}】${exWhen(a.t)}</div>
        <div class="xres-sc"><b>${total}</b><span>/ ${totalMax}点</span></div>
        <div class="gor-dv"><div><small>5教科 偏差値</small><b>${d5}</b></div><div><small>3教科（国・数・英）偏差値</small><b>${d3}</b></div></div>
      </section>
      ${fuwa(msg, face)}
      <div class="sec-title">${ICON.school}志望校判定</div>
      <section class="card tight gor-j">${judge}
        <div class="gor-scale" aria-label="判定の見方">${['E', 'D', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+'].map(g => `<span class="b${goBand(g)}">${g}</span>`).join('')}</div>
        <p class="gor-how">判定は「あなたの偏差値 − 志望校の偏差値」の差で決まります。0以上でA-、+3以上でA、+6以上でA+。−2までB+、−4までB、−6までB-、−8までC+、−10までC、−12までC-、−15までD、それより下はE。</p>
        ${regs.length < 3 ? `<button class="btn ghost sm block" data-act="goSch">${ICON.school}志望校を${regs.length ? 'ふやす・変える' : '登録する'}</button>` : ''}
      </section>
      <div class="sec-title">${ICON.chart}教科別の結果と見直し</div>
      ${subs}
      <p class="sub xa-note">※偏差値は、どの教科も平均55点を偏差値50（1点＝約0.67）とした目安です。合計の偏差値は、使う教科の平均点から出しています。志望校の偏差値に幅があるときは、高いほうで判定しています。いまの志望校で判定するので、志望校を変えると判定も変わります。</p>
      <button class="btn block" data-act="top" style="margin-top:12px">入試トップへ</button>`;
    return {
      html: layout({ title: 'Go模試の結果', body, right: '' }), docTitle: 'Go模試の結果',
      after() { if (a.nb) setTimeout(() => { const aa = goAtt(m.id); if (aa && aa.nb && !appBg() && cur.name === 'goResult') { delete aa.nb; save(); } }, 1500); },
      h: {
        goOpen(b) {
          const k = +b.dataset.k; goR.open = goR.open === k ? -1 : k; render();
          const el = app.querySelectorAll('.gor-s')[k]; if (el) el.scrollIntoView({ block: 'start' });
        },
        goSch() { go('examSchool', { slot: Math.max(0, Math.min(2, regs.length)) }); },
        top() { go('exam'); }
      }
    };
  }

  // ================= 面接テスト（入試タブ） =================
  // 面接官の質問に、マイク（日本語の音声入力）かキーボードで答える20分の練習。質問と採点は js/data/mensetsu.js・js/mensetsu.js
  // ★ 答え・点数はどこにも記録しない：mi（メモリの中だけ）に置き、S に入れたり save() したりしないこと。画面を閉じると消える
  let mi = null;
  let miAsked = []; // 前に出た質問の番号（つぎの練習で、ちがう質問から出すため。アプリを閉じると消える）
  const miPref = { voice: true };
  const miOn = () => !!(mi && !mi.res && cur.name === 'mensetsuRun');
  const miClock = () => (mi ? mi.acc + (mi.run ? Date.now() - mi.run : 0) : 0);
  const miGen = i => SG.MEN_GEN[i];
  const MI_HOLD = 60000; // この時間だれも話さなければ、マイクを止める
  const miPick = a => a[Math.floor(Math.random() * a.length)];
  const miRank = v => (v >= 45 ? ['S', 'とてもよく話せています！'] : v >= 40 ? ['A', 'しっかり答えられています'] : v >= 32 ? ['B', 'あと一歩で、もっとよくなります'] : v >= 22 ? ['C', '答えに具体的な話を足してみよう'] : ['D', '最後まで言い切る練習から']);
  const miMicState = () => ({ on: false, auto: false, rec: null, base: '', cur: '', first: 0, last: 0, used: false, ok: false, stopping: false, wait: null, re: null });

  // ---------- 入試タブのカード ----------
  function miCard() {
    return `<div class="sec-title" id="xmi">${ICON.mic}面接テスト</div>
      <section class="card tight xt-list"><button class="xt-row" data-act="mi"><span class="mi-cf">${miFace()}</span><span class="grow"><b>面接の練習</b><small>${SG.men.TOTAL_MIN}分・50点満点・何回でも</small></span>${ICON.chev}</button></section>`;
  }
  // 面接官（メガネとネクタイのふわりん）
  const MI_TIE = '<g stroke-linejoin="round"><path d="M38.6 78.5l5.4-1.6 5.4 1.8-3 4.6h-5z" fill="#2b5fc4" stroke="#173a80" stroke-width="1"/><path d="M41.4 83.3h5l3.2 12-5.8 4.6-5.6-4.8z" fill="#3d7bea" stroke="#173a80" stroke-width="1"/><path d="M40.6 88.6l7.6 2.6M39.6 93l9 3" stroke="#9cc0ff" stroke-width="1.3" fill="none"/></g>';
  function miFace() { return `<span class="mi-face" role="img" aria-label="面接官"><img src="${faceSrc('normal')}" alt=""><svg viewBox="0 0 100 100" aria-hidden="true">${ACCS.glasses}${MI_TIE}</svg></span>`; }
  function miPlanHtml(now, ms) {
    return `<div class="mi-plan" role="img" aria-label="${SG.MEN_GEN.map(g => `${g.short}${g.min}分`).join('、')}">${SG.MEN_GEN.map((g, i) => `<span class="${now === undefined ? '' : i < now ? 'done' : i === now ? 'on' : ''}" style="flex:${g.min}"><i>${now === i && ms !== undefined ? '<u data-mi="gbar"></u>' : ''}</i></span>`).join('')}</div>`;
  }

  // ---------- 面接の説明 ----------
  function mensetsu() {
    if (!isG3()) return examScr();
    const mic = SPK.canHear() && !spkNoMic, can = SPK.canSay('ja');
    const body = `${fuwa('面接は、声に出して練習するのがいちばん…。何回でも受けられるから、まちがえても大丈夫だよ…', 'fight')}
      <section class="card mi-intro">
        <h2>${ICON.timer}20分の流れ（目安）</h2>
        ${miPlanHtml()}
        <ol class="mi-gens">${SG.MEN_GEN.map((g, i) => `<li><b>${i + 1}</b><span>${esc(g.name)}</span><small>${g.min}分</small></li>`).join('')}</ol>
        <p class="sub">答えに合わせて、面接官がさらにくわしく聞いてくることがあります。質問の数は、そのたびに変わります。とちゅうで20分をこえたときは、そのジャンルが終わったところで面接も終わります。</p>
      </section>
      <section class="card">
        <h2>${ICON.check}評価のしかた（合計50点）</h2>
        <ul class="mi-crit">
          <li><b>${SG.men.NAME.t}</b><span>ていねいな言葉で、最後まで言えているか</span><em>15点</em></li>
          <li><b>${SG.men.NAME.s}</b><span>理由・出来事・数字などが入っているか</span><em>20点</em></li>
          <li><b>${SG.men.NAME.r}</b><span>聞かれたことに答えているか</span><em>15点</em></li>
        </ul>
        <p class="sub">面接官がさらにくわしく聞いたときは、その答えも合わせて採点します。聞き取れなかったときは「もう一度お願いします」、考えたいときは「少し考えてもよろしいですか」と言っても大丈夫。点は下がりません。</p>
      </section>
      <section class="card mi-care">
        <h2>${ICON.lock}この面接の決まり</h2>
        <ul>
          <li><b>答えも点数も、記録しません。</b>結果の画面を閉じると、すべて消えます。</li>
          <li>名前・住所・電話番号などは、話さないでください。</li>
          ${mic ? '<li>マイクを使うと、声を文字にするために、ブラウザやスマホの音声認識サービス（Google・Apple など）に声が送られることがあります。気になるときは、キーボードで答えてください。</li>' : ''}
          <li>採点は、言葉や文の形から計算した目安で、本当の面接の合否とは関係ありません。先生や家の人との練習も大切にしてください。</li>
        </ul>
      </section>
      ${can ? `<button class="xcheck ${miPref.voice ? 'on' : ''}" data-act="voice" aria-pressed="${miPref.voice}"><i>${ICON.check}</i><span>質問を声で読み上げる</span></button>` : `<div class="spk-note">${ICON.alert}<span>この端末では日本語の読み上げが使えないので、質問は文字で出ます</span></div>`}
      ${mic ? '' : `<div class="spk-note">${ICON.alert}<span>${miNoMicTxt()}</span></div>`}
      <button class="btn primary block xstart" data-act="start">${ICON.play}面接を始める</button>`;
    return {
      html: layout({ title: '面接テスト', back: true, body }), docTitle: '面接テスト',
      h: { voice() { miPref.voice = !miPref.voice; beep('tap'); render(); }, start() { miStart(); } }
    };
  }
  const miNoMicTxt = () => (LINAPP ? 'Linux 版では、答えをキーボードで入力してください。' : MACAPP ? 'Mac 版では、答えをキーボードで入力してください。Mac の「音声入力」をオンにしている人は、入力らんをクリックしてから使うと、声でも入力できます。' : DESK ? 'Windows 版では、答えをキーボードで入力してください。Windows 10・11 では、入力らんをクリックしてから「Windows キー ＋ H」を押すと、声でも入力できます。' : spkNoMic ? 'マイクが使えないみたい…。キーボードで答えを入力してね。' : 'このブラウザは音声入力に対応していないので、キーボードで答えを入力してね。');

  // ---------- 面接の進行 ----------
  function miStart() {
    if (!me || !isG3()) return;
    mi = { g: 0, plan: SG.men.plan(miAsked), sets: [], acc: 0, run: Date.now(), phase: 'say', ask: null, text: '', at: 0, line: '', mic: miMicState(), by: 'key', iv: null, tok: 0, res: null, over: false, pause: false, hint: false };
    spkStop(); beep('start');
    const n = SG.men.next(mi, 0);
    go('mensetsuRun', {}, { replace: true });
    clearInterval(mi.iv); mi.iv = setInterval(miTick, 250);
    miAskNew(n, ['それでは、面接を始めます。よろしくお願いします。', miGen(0).say]);
  }
  // 新しい質問
  function miAskNew(n, pre) {
    const q = SG.men.byId(n.id); mi.g = n.g;
    mi.sets.push({ id: q.id, turns: [] });
    if (!miAsked.includes(q.id)) miAsked.push(q.id); if (miAsked.length > 30) miAsked.splice(0, miAsked.length - 30);
    mi.ask = { q: q.q, ty: q.ty, main: true };
    miSpeak(pre || [], q.q);
  }
  // pre（あいづち・ジャンルの紹介）を言ってから質問を読む。読み上げを使わないときは、文字だけを出して答えを待つ
  function miSpeak(pre, qText, then) {
    const my = ++mi.tok; const voice = miPref.voice && SPK.canSay('ja');
    mi.text = ''; mi.by = 'key'; mi.phase = 'say'; mi.pre = pre; mi.hint = false; mi.line = pre.concat(qText || []).join(' ');
    const m = mi.mic; m.base = ''; m.cur = ''; m.first = 0; m.last = 0; m.used = false;
    render(); window.scrollTo(0, 0);
    const done = () => { if (!mi || mi.tok !== my || mi.pause) return; if (then) then(); else miReady(); };
    if (!voice) { setTimeout(done, then ? 1600 : 250); return; }
    SPK.play(pre.concat(qText || []).map(t => ['面接官', 'n', t]), null, 'ja-JP').then(r => { if (r !== false) done(); });
  }
  // 質問を言い終わった → 答えを待つ
  function miReady() {
    if (!mi || mi.phase !== 'say') return;
    mi.phase = 'ans'; mi.at = Date.now(); render();
    if (mi.mic.auto && SPK.canHear() && !spkNoMic) miMicOn();
  }
  function miSkipSay() { if (mi && mi.phase === 'say') { mi.tok++; SPK.stopSay(); mi.phase = 'ans'; mi.at = Date.now(); } }
  function miSubmit() {
    if (!mi || mi.phase === 'wait' || mi.phase === 'end') return;
    miSkipSay();
    if (mi.mic.on) { mi.phase = 'wait'; miMicOff(true); render(); } else miCommit();
  }
  function miCommit() {
    if (!mi || !mi.sets.length) return;
    const ta = app.querySelector('#miAns'); if (ta) mi.text = ta.value;
    const m = mi.mic; const set = mi.sets[mi.sets.length - 1]; const q = SG.men.byId(set.id);
    // 「もう一度お願いします」「少し考えてもよろしいですか」などは、答えとして数えない
    const mt = SG.men.meta(q, mi.text);
    if (mt && (mi.ask.meta || 0) < 3) { mi.ask.meta = (mi.ask.meta || 0) + 1; beep('tap'); miSpeak([mt.say], mt.t === 'again' ? mi.ask.q : ''); return; }
    const t = { ask: mi.ask.q, ty: mi.ask.ty, a: String(mi.text || '').trim().slice(0, 1200), by: m.used ? 'mic' : 'key', sec: m.first ? (m.last - m.first) / 1000 : 0, wait: m.first && mi.at ? Math.max(0, (m.first - mi.at) / 1000) : 0 };
    if (mi.ask.fi !== undefined) t.fi = mi.ask.fi; if (mi.ask.no) t.no = true; if (mi.ask.part) t.part = true;
    set.turns.push(t); mi.text = ''; beep('tap');
    const k = SG.men.kind(q, t.a); const none = ['none', 'junk', 'dunno'].includes(k);
    // 短い答え → 具体的に聞く
    const f = set.turns.length > 1 && miClock() >= SG.men.TOTAL_MIN * 60000 ? null : SG.men.follow(q, set.turns); // 20分をこえていたら、聞き返すのは1回まで
    if (f) { mi.ask = { q: f.q, ty: f.ty, fi: f.fi, no: f.no, part: f.part, main: false }; miSpeak([f.no ? 'わかりました。' : miPick(['なるほど。', 'ありがとうございます。', 'そうなのですね。'])], f.q); return; }
    const n = SG.men.next(mi, miClock());
    if (n.t === 'end') { miEnd(n.over, q.last && /か[？?。]*$/.test(t.a) ? 'ご質問ありがとうございます。くわしいことは、学校のホームページや説明会でも確認してください。' : ''); return; }
    const pre = [none ? 'わかりました。では、次の質問です。' : miPick(['ありがとうございます。', 'よくわかりました。', 'はい、ありがとうございます。'])];
    if (n.g !== mi.g) pre.push(miGen(n.g).say);
    miAskNew(n, pre);
  }
  function miEnd(over, extra) {
    mi.over = over; mi.phase = 'end'; mi.ask = null;
    mi.acc = miClock(); mi.run = 0;
    miSpeak((extra ? [extra] : []).concat([over ? '時間になりましたので、' + 'これで面接を終わります。ありがとうございました。' : 'これで面接を終わります。ありがとうございました。']), '', miResult);
    mi.phase = 'end'; render();
  }
  function miResult() {
    if (!mi) return;
    miMicOff(false); SPK.stopSay(); clearInterval(mi.iv);
    mi.acc = miClock(); mi.run = 0;
    const sets = mi.sets.filter(s => s.turns.length);
    if (!sets.length) { miQuit(); return; }
    mi.sets = sets; mi.res = SG.men.total(sets); mi.open = {};
    beep('done'); go('mensetsuRes', {}, { replace: true });
  }
  // 面接の内容をすべて消す
  function miClear() { if (!mi) return; clearInterval(mi.iv); clearTimeout(mi.mic.wait); clearTimeout(mi.mic.re); if (mi.mic.rec) mi.mic.rec.abort(); if (!mi.res) SPK.stopSay(); mi = null; }
  function miQuit() { miClear(); hist = []; cur = { name: 'exam', p: {} }; navHint = 'pop'; render(); window.scrollTo(0, 0); }
  function miTick() {
    if (!mi || cur.name !== 'mensetsuRun') return;
    const ms = miClock(), left = SG.men.TOTAL_MIN * 60000 - ms;
    const c = app.querySelector('[data-mi="left"]'); if (c) { c.textContent = left >= 0 ? exClock(left) : '+' + exClock(-left - 999); const w = c.closest('.xclock'); if (w) w.classList.toggle('low', left < 60000); }
    const b = app.querySelector('[data-mi="gbar"]'); if (b) { const e = SG.men.ENDS[mi.g], s = e - miGen(mi.g).min; b.style.width = Math.max(4, Math.min(100, (ms / 60000 - s) / (e - s) * 100)) + '%'; }
    const m = mi.mic;
    if (m.on && !mi.pause && Date.now() - Math.max(m.last, m.t0 || 0) > MI_HOLD) { miMicOff(false); toast('声が聞こえないので、マイクを止めたよ'); render(); }
    if (mi.phase === 'ans' && !mi.hint && !mi.text && Date.now() - mi.at > 25000) { mi.hint = true; const h = app.querySelector('.mi-hint'); if (h) h.classList.add('on'); }
  }
  // アプリを離れたとき（電話など）は止めて、もどったら続きから
  function miPause() {
    if (!miOn() || mi.pause) return;
    mi.pause = true; mi.acc = miClock(); mi.run = 0; mi.wasMic = mi.mic.on;
    if (mi.phase === 'say' || mi.phase === 'end') { mi.tok++; SPK.stopSay(); }
    if (mi.mic.on && !NATIVE) miMicOff(false);
  }
  function miResume() {
    if (!miOn() || !mi.pause) return;
    mi.pause = false;
    if (mi.phase === 'end') { miResult(); return; }
    mi.run = Date.now(); toast('面接を、続きから始めるよ');
    if (mi.phase === 'wait') { miCommit(); return; }
    if (mi.phase === 'say') { miSpeak([], mi.ask.q); return; }
    mi.at = Date.now(); render();
  }

  // ---------- マイク（日本語の音声入力） ----------
  const miJoin = (a, b) => { a = String(a || '').trim(); b = String(b || '').trim(); if (!a || !b) return a || b; return a + (/[。、！？!?]$/.test(a) ? '' : /(です|ます|でした|ました|ません|ください|はい)$/.test(a) ? '。' : '') + b; };
  function miShow() {
    if (!mi) return; mi.text = miJoin(mi.mic.base, mi.mic.cur);
    const ta = app.querySelector('#miAns'); if (ta) { ta.value = mi.text; ta.scrollTop = ta.scrollHeight; } miBtn();
  }
  function miBtn() { const b = app.querySelector('[data-act="miSend"]'); if (!b || !mi) return; const has = !!String(mi.text || '').trim(); b.classList.toggle('primary', has || mi.mic.on); b.innerHTML = has || mi.mic.on ? `${ICON.check}答え終わる` : '答えずに次へ'; }
  function miMicOn() {
    if (!mi || mi.mic.on || !SPK.canHear() || spkNoMic || mi.phase === 'wait' || mi.phase === 'end') return;
    miSkipSay();
    const m = mi.mic; const ta = app.querySelector('#miAns'); if (ta) mi.text = ta.value;
    m.on = true; m.stopping = false; m.base = mi.text || ''; m.cur = ''; m.t0 = Date.now(); m.fail = 0;
    render(); miMicRun();
  }
  function miMicRun() {
    const M = mi, m = mi.mic; let got = false;
    m.rec = SPK.listen({
      onText(t) { if (mi !== M || !t) return; got = true; m.ok = true; m.used = true; m.auto = true; const now = Date.now(); if (!m.first) m.first = now; m.last = now; m.cur = t; miShow(); },
      onEnd(r) {
        if (mi !== M) return; r = r || {}; m.rec = null;
        const txt = r.text || m.cur;
        if (txt) { if (!m.first) { m.first = m.last = Date.now(); } m.used = true; m.ok = true; m.auto = true; m.base = miJoin(m.base, txt); m.cur = ''; miShow(); }
        const e = r.error || '';
        if (m.stopping) { clearTimeout(m.wait); m.stopping = false; m.on = false; if (mi.phase === 'wait' && !mi.pause) miCommit(); else render(); return; }
        if (!m.on) return;
        const bad = /not-allowed|service-not-allowed|audio-capture|unavailable/.test(e);
        if (bad || e === 'network') {
          m.on = false;
          if (bad && !m.ok) { spkNoMic = true; m.auto = false; toast('マイクが使えないみたい…キーボードで答えを入力してね'); } else if (bad) toast('もう一度、マイクをタップしてね'); else { m.auto = false; toast('音声入力につながらなかったよ…キーボードで答えてね'); }
          render(); return;
        }
        if (mi.pause) { m.on = false; return; }
        // 話のとちゅうで聞き取りが終わったら、つづけて聞く
        m.fail = got || txt ? 0 : (m.fail || 0) + 1;
        if (m.fail > 6) { m.on = false; toast('声が聞き取れなかったよ…マイクをタップして、もう一度話してね'); render(); return; }
        m.re = setTimeout(() => { if (mi === M && m.on && !m.stopping && !mi.pause) miMicRun(); }, e ? 400 : 120);
      }
    }, { lang: 'ja-JP' });
  }
  // send：聞き取りの結果を待ってから、答えを出す
  function miMicOff(send) {
    if (!mi) return; const m = mi.mic; clearTimeout(m.re);
    if (!m.on) return;
    if (!send) { if (m.rec) m.rec.abort(); m.rec = null; m.on = false; if (m.cur) { m.base = miJoin(m.base, m.cur); m.cur = ''; mi.text = m.base; } return; }
    if (!m.rec) { m.on = false; if (mi.phase === 'wait') setTimeout(miCommit, 0); return; }
    m.stopping = true; m.rec.stop(); const M = mi;
    m.wait = setTimeout(() => { if (mi !== M || !m.stopping) return; if (m.rec) m.rec.abort(); m.rec = null; m.stopping = false; m.on = false; if (m.cur) { m.base = miJoin(m.base, m.cur); m.cur = ''; } mi.text = m.base; if (mi.phase === 'wait' && !mi.pause) miCommit(); else render(); }, 2500);
  }

  // ---------- 面接中の画面 ----------
  function mensetsuRun() {
    if (!mi || mi.res) { cur = { name: 'mensetsu', p: {} }; return mensetsu(); }
    const m = mi.mic, say = mi.phase === 'say', end = mi.phase === 'end', wait = mi.phase === 'wait';
    const left = SG.men.TOTAL_MIN * 60000 - miClock(); const g = miGen(mi.g); const no = mi.sets.length;
    const mic = SPK.canHear() && !spkNoMic; const has = !!String(mi.text || '').trim();
    const top = `<header class="topbar xtop"><div class="xclock${left < 60000 ? ' low' : ''}" role="timer" aria-label="残り時間">${ICON.timer}<b data-mi="left">${left >= 0 ? exClock(left) : '+' + exClock(-left - 999)}</b></div><div class="grow xpos"><b>${esc(g.short)}</b><span>質問 ${no}</span></div><button class="btn sm" data-act="miQuit">${ICON.stop}終わる</button></header>`;
    const st = end ? 'おつかれさまでした' : wait ? '答えをまとめています…' : say ? '面接官が話しています…' : m.on ? '聞いています…話し終わったら「答え終わる」' : has ? 'つづけて話すときは、マイクをタップ' : 'マイクをタップして、声で答えよう';
    const body = `<main class="no-nav mi-main">
      ${miPlanHtml(mi.g, 1)}
      <section class="mi-stage${say || end ? ' talk' : ''}">
        ${miFace()}<div class="mi-desk" aria-hidden="true"></div>
        ${say || end ? '<span class="spk-eq mi-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : ''}
      </section>
      <section class="card mi-q" aria-live="polite">
        ${mi.pre && mi.pre.length ? `<p class="mi-pre">${mi.pre.map(esc).join(' ')}</p>` : ''}
        ${mi.ask ? `${mi.ask.main ? '' : `<span class="tag warn mi-dig">${ICON.chev}具体的に</span>`}<h2>${esc(mi.ask.q)}</h2>` : ''}
        ${mi.ask && !end && miPref.voice && SPK.canSay('ja') ? `<button class="btn ghost sm" data-act="miAgain" ${say || wait ? 'disabled' : ''}>${ICON.vol}もう一度聞く</button>` : ''}
      </section>
      ${end ? '' : `<section class="mi-ans">
        ${mic ? `<div class="spk-mic"><button class="mic-btn${m.on ? ' rec' : ''}" data-act="miMic" aria-label="${m.on ? 'マイクを止める' : 'マイクで答える'}" ${wait ? 'disabled' : ''}>${m.on ? ICON.stop : ICON.mic}</button><div class="spk-st" aria-live="polite">${st}</div></div>` : `<p class="sub mi-nomic">${say ? st : miNoMicTxt()}</p>`}
        <textarea id="miAns" class="input spk-in" data-in="miIn" rows="4" maxlength="1200" placeholder="${mic ? '話した言葉がここに出るよ（聞きまちがいは直してもOK）' : 'ここに答えを入力（〜です・〜ます で答えよう）'}" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="答え" ${wait ? 'readonly' : ''}>${esc(mi.text || '')}</textarea>
        <p class="mi-hint${mi.hint ? ' on' : ''}">${ICON.bulb}<span>わからないときは「すみません、わかりません」と答えて大丈夫。だまったままより、ずっといいよ。</span></p>
        <button class="btn block${has || m.on ? ' primary' : ''}" data-act="miSend" ${wait ? 'disabled' : ''}>${has || m.on ? `${ICON.check}答え終わる` : '答えずに次へ'}</button>
      </section>`}
    </main>`;
    return {
      html: top + body, docTitle: '面接テスト',
      h: {
        miMic() { if (m.on) { miMicOff(true); const s = app.querySelector('.mi-ans .spk-st'); if (s) s.textContent = '声をまとめています…'; } else { beep('tap'); miMicOn(); } },
        miIn(b) { if (m.on) { if (m.rec) m.rec.abort(); m.rec = null; m.on = false; m.stopping = false; clearTimeout(m.re); clearTimeout(m.wait); m.base = b.value; m.cur = ''; const mb = app.querySelector('.mic-btn'); if (mb) { mb.classList.remove('rec'); mb.innerHTML = ICON.mic; } } mi.text = b.value; if (mi.phase === 'say') miSkipSay(); miBtn(); },
        miSend() { miSubmit(); },
        miAgain() { if (m.on) miMicOff(false); const t = mi.text; const my = ++mi.tok; SPK.stopSay(); mi.phase = 'say'; render(); SPK.play([['面接官', 'n', mi.ask.q]], null, 'ja-JP').then(() => { if (mi && mi.tok === my && mi.phase === 'say') { mi.text = mi.text || t; miReady(); } }); },
        miQuit() {
          const n = mi.sets.filter(s => s.turns.length).length;
          if (m.on) { miMicOff(false); render(); }
          modal({ title: '面接を終わりますか？', body: `<p>${n ? `ここまでに答えた${n}問の結果を見ることができます。「やめる」を選ぶと、結果を出さずに終わります。` : 'まだ答えていないので、結果は出ません。'}</p>`, buttons: (n ? [{ label: '結果を見る', cls: 'primary', act: () => { miResult(); } }] : []).concat([{ label: 'つづける', cls: n ? '' : 'primary' }, { label: 'やめる', cls: 'danger', act: () => { miQuit(); } }]) });
        }
      },
      after() { miTick(); }
    };
  }

  // ---------- 結果（この画面を閉じると消える） ----------
  function mensetsuRes() {
    if (!mi || !mi.res) { cur = { name: 'mensetsu', p: {} }; return mensetsu(); }
    const r = mi.res, M = SG.men; const [rk, msg] = miRank(r.sum); const pcs = k => Math.round(r.pt[k] / M.MAX[k] * 100);
    const adv = M.advice(r.L);
    const lab = v => (v >= 0.8 ? ['◎', 'ok'] : v >= 0.6 ? ['○', 'ok'] : v >= 0.4 ? ['△', 'warn'] : ['×', 'ng']);
    const gens = SG.MEN_GEN.map((g, gi) => { const L = r.L.filter((_, i) => M.byId(mi.sets[i].id).g === gi); return { g, n: L.length, v: L.length ? Math.round(sum(L.map(x => x.t * 15 + x.s * 20 + x.r * 15)) / L.length) : null }; });
    const card = (s, i) => {
      const q = M.byId(s.id), x = r.L[i], op = !!mi.open[i];
      const tips = [].concat(x.bad.map(k => M.BADTXT[k]).filter(Boolean).map(t => t.replace(/^[^。]*(答え|言葉|質問)がありました。|^友達と話すときの言葉がまざっていました。|^「えーと」「あの」などが多めでした。/, '')), x.s < 0.8 ? x.miss.slice(0, 2).map(k => M.MISSTXT[k]) : [], x.r < 0.6 && !x.bad.includes('none') ? ['聞かれたことに、まっすぐ答えましょう。質問の言葉をくり返してから話すと、ずれにくくなります。'] : []).filter(Boolean);
      return `<article class="card mi-r${op ? ' open' : ''}"><button class="mi-rh" data-act="miOpen" data-i="${i}" aria-expanded="${op}"><span class="grow"><small>質問${i + 1}・${esc(miGen(q.g).short)}</small><b>${esc(q.q)}</b></span><span class="mi-mk">${['t', 's', 'r'].map((k, j) => { const [c, cl] = lab(x[k]); return `<i class="${cl}"><small>${['話す', '具体', '合う'][j]}</small>${c}</i>`; }).join('')}</span>${ICON.chev}</button>
        ${op ? `<div class="mi-rb">${s.turns.map((t, j) => `${j ? `<p class="mi-rq"><span class="tag warn">具体的に</span>${esc(t.ask)}</p>` : ''}<p class="mi-ra${t.a ? '' : ' none'}">${t.a ? esc(t.a) : '（答えなし）'}</p>`).join('')}
          ${tips.length ? `<ul class="mi-tips">${[...new Set(tips)].slice(0, 3).map(t => `<li>${ICON.bulb}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}
          <div class="mi-md"><small>答え方のコツ</small><p>${esc(q.tip)}</p><small>解答例</small><p>${esc(q.ex)}</p></div></div>` : ''}</article>`;
    };
    const body = `<section class="card mi-res"><div class="mi-sc"><span class="mi-rk rk${rk}">${rk}</span><div><b>${r.sum}</b><small> / ${r.max}点</small><p>${esc(msg)}</p></div></div>
        <div class="mi-bars">${['t', 's', 'r'].map(k => `<div><span>${M.NAME[k]}</span><div class="bar"><i style="width:${pcs(k)}%"></i></div><b>${r.pt[k]}<small>/${M.MAX[k]}</small></b></div>`).join('')}</div>
        <p class="sub">答えた質問 ${r.n}問・面接の時間 ${exDur(mi.acc)}${mi.over ? '（20分をこえたので、ジャンルの終わりで終了）' : ''}</p></section>
      ${fuwa(r.sum >= 38 ? '堂々と話せていたよ…！この調子で、本番もきっと大丈夫…' : r.sum >= 25 ? 'よくがんばったね…。下のアドバイスを1つだけ意識して、もう一回やってみよう…' : '最初はだれでもむずかしいよ…。1つずつ、ゆっくり答えていけば大丈夫…', r.sum >= 38 ? 'sparkle' : 'smile')}
      <div class="mi-gone">${ICON.lock}<span>この結果と答えは、どこにも記録していません。<b>この画面を閉じると消えます。</b></span></div>
      ${adv.length ? `<section class="card"><h2>${ICON.target}次に気をつけること</h2><ul class="mi-tips">${adv.map(t => `<li>${ICON.bulb}<span>${esc(t)}</span></li>`).join('')}</ul></section>` : ''}
      <section class="card"><h2>${ICON.chart}ジャンル別</h2><div class="mi-bars g">${gens.map(x => `<div><span>${esc(x.g.short)}</span><div class="bar"><i style="width:${x.v === null ? 0 : x.v * 2}%"></i></div><b>${x.v === null ? '<small>なし</small>' : `${x.v}<small>/50</small>`}</b></div>`).join('')}</div></section>
      <div class="sec-title">答えのふり返り<button class="btn sm ghost mi-all" data-act="miAll">${mi.sets.every((_, i) => mi.open[i]) ? 'すべて閉じる' : 'すべて開く'}</button></div>
      ${mi.sets.map(card).join('')}
      <p class="sub mi-foot">採点は、言葉や文の形から計算した目安です。声の大きさ・表情・姿勢は、先生や家の人に見てもらいましょう。</p>
      <button class="btn primary block" data-act="miRetry">${ICON.refresh}もう一度受ける</button>
      <button class="btn ghost block" data-act="miDone" style="margin-top:8px">結果を消して、入試タブへ</button>`;
    return {
      html: layout({ title: '面接テストの結果', body, nav: false, right: '' }), docTitle: '面接テストの結果',
      h: {
        miOpen(b) { const i = +b.dataset.i; mi.open[i] = !mi.open[i]; const y = window.scrollY; render(); window.scrollTo(0, y); },
        miAll() { const all = mi.sets.every((_, i) => mi.open[i]); mi.sets.forEach((_, i) => { mi.open[i] = !all; }); render(); },
        miRetry() { miClear(); cur = { name: 'mensetsu', p: {} }; hist = [{ name: 'exam', p: {} }]; navHint = 'fade'; render(); window.scrollTo(0, 0); },
        miDone() { miQuit(); }
      }
    };
  }

  // ================= settings =================
  function settings() {
    const p = S.profile || {};
    const gl = (GENDERS.find(g => g[0] === p.gender) || [0, '—'])[1];
    const jl = (JUKU.find(g => g[0] === p.juku) || [0, '—'])[1];
    const body = `
      <section class="card">
        <div class="row">${avatarHtml({ size: 56 })}<div class="grow"><b style="font-size:17px">${esc(p.name || '')}</b><div class="sub">${gradeName(p.grade)}・${gl}・${jl}</div></div><button class="btn sm" data-act="prof">${ICON.user}編集</button></div>
        <button class="list-btn prof-link" data-act="nav" data-to="profile"><span class="grow"><b>プロフィール</b><span class="sub">Lv.${myLv()}・アイコン・ひとこと・エンブレム</span></span>${ICON.chev}</button>
      </section>
      <div class="sec-title">アカウント</div>
      <section class="card tight">
        <div class="kv"><span>${isGuest() ? '使用中' : 'ログイン中'}</span><b>${esc(me ? me.name : '')}</b></div>
        ${isGuest() ? `<p class="sub g-note">ゲストの記録は、この端末だけに保存されるよ。アカウントを作ると、パスワードで記録を守れるよ。</p>
        <div class="kv"><span>アカウントを作って記録を引きつぐ</span><button class="btn sm primary" data-act="g2acc">作る</button></div>` : ''}
        <div class="kv"><span>${isGuest() ? '次もゲストで自動で開く' : 'ログインしたままにする'}</span><label class="switch"><input type="checkbox" data-in="keepin" ${me && ACC.keep === me.id ? 'checked' : ''} aria-label="${isGuest() ? '次もゲストで自動で開く' : 'ログインしたままにする'}"><span></span></label></div>
        ${isGuest() ? '' : '<div class="kv"><span>パスワードを変更</span><button class="btn sm" data-act="pwchg">変更</button></div>'}
        <div class="kv"><span>利用規約</span><button class="btn sm" data-act="terms">読む</button></div>
        <div class="kv"><span>${isGuest() ? 'ゲストをやめる（ログアウト）' : 'ログアウト'}</span><button class="btn sm" data-act="logout">ログアウト</button></div>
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
        <div class="kv"><span>カップルモード${S.couple.p ? `（${esc(S.couple.p.name)}さん）` : ''}</span><button class="btn sm" data-act="cpset">開く</button></div>
        <div class="kv"><span style="color:var(--ng)">このアカウントの記録をすべて削除</span><button class="btn sm danger" data-act="reset">削除</button></div>
        ${isGuest() ? '' : '<div class="kv"><span style="color:var(--ng)">アカウントを削除</span><button class="btn sm danger" data-act="delacc">削除</button></div>'}
      </section>
      <section class="card" style="text-align:center"><img src="img/icon-192.png" alt="Study Go のアイコン" width="72" height="72" style="width:72px;border-radius:18px"><div style="font-weight:800;margin-top:6px">Study Go</div><div class="sub">バージョン ${VERSION}（v1 Finished）・問題数 ${SG.UNITS.reduce((a, u) => a + (u.nq || u.n), 0).toLocaleString()}問</div></section>`;
    return {
      html: layout({ title: '設定', back: true, right: '', body }), docTitle: '設定',
      h: {
        theme(b) { S.settings.theme = b.dataset.v; save(); render(); },
        snd(el) { S.settings.sound = el.checked; save(); if (el.checked) beep('ok'); },
        tut() { tut = { step: 0, p: Object.assign({}, S.profile) }; S.tutorialDone = false; save(); render(); },
        cpset() { if (!S.couple.intro) go('coupleIntro', { next: 'couple' }); else go('couple'); },
        keepin(el) { if (!me) return; ACC.keep = el.checked ? me.id : (ACC.keep === me.id ? null : ACC.keep); regSave(); toast(isGuest() ? (el.checked ? '次もゲストで自動で開くよ' : '次はタイトル画面から選んでね') : el.checked ? '次からは自動でログインするよ' : '次からはパスワードを聞くよ'); },
        g2acc() { if (!isGuest()) return; auth = authInit(); auth.nm = ''; go('signup'); },
        terms() { go('terms', { from: 'settings' }); },
        logout() {
          const a = T.a;
          const run = () => { const nm = me ? me.name : ''; logout(); toast(`${nm} からログアウトしたよ`); };
          if (a && a.running) modal({ title: 'ログアウトする？', body: fuwa('計測中のタイマーは一時停止するよ…', 'question', 'sm'), buttons: [{ label: 'ログアウト', cls: 'primary', act: run }, { label: 'やめる' }] });
          else run();
        },
        pwchg() {
          modal({
            title: 'パスワードを変更',
            body: `<label class="field"><span>いまのパスワード</span><input class="input" type="password" name="p0" maxlength="32" autocomplete="current-password"></label>
              <label class="field"><span>新しいパスワード（4文字以上）</span><input class="input" type="password" name="p1" maxlength="32" autocomplete="new-password"></label>
              <label class="field"><span>新しいパスワード（確認）</span><input class="input" type="password" name="p2" maxlength="32" autocomplete="new-password"></label>
              <p class="err" style="color:var(--ng);font-weight:700;margin:0" role="alert"></p>`,
            buttons: [{ label: '変更する', cls: 'primary', act: (bg) => {
              const g = n => bg.querySelector(`[name="${n}"]`).value; const er = m => { bg.querySelector('.err').textContent = m; return true; };
              if (!me) return false;
              if (SG.pwHash(g('p0'), me.salt) !== me.h) return er('いまのパスワードがちがうよ');
              if (g('p1').length < 4) return er('新しいパスワードは4文字以上にしてね');
              if (g('p1') !== g('p2')) return er('確認用のパスワードがちがうよ');
              const salt = SG.newSalt(); me.salt = salt; me.h = SG.pwHash(g('p1'), salt); me.u = Date.now(); regSave(); toast('パスワードを変更したよ'); return false;
            } }, { label: 'やめる' }]
          });
        },
        delacc() {
          modal({
            title: 'アカウントを削除する？',
            body: `${fuwa('このアカウントの記録はぜんぶ消えて、もとにもどせないよ…', 'cry', 'sm')}<label class="field" style="margin-top:10px"><span>確認のため、パスワードを入れてね</span><input class="input" type="password" name="p0" maxlength="32" autocomplete="current-password"></label><p class="err" style="color:var(--ng);font-weight:700;margin:0" role="alert"></p>`,
            buttons: [{ label: 'やめる', cls: 'primary' }, { label: '削除する', cls: 'danger', act: (bg) => {
              if (!me) return false;
              if (SG.pwHash(bg.querySelector('[name="p0"]').value, me.salt) !== me.h) { bg.querySelector('.err').textContent = 'パスワードがちがうよ'; return true; }
              const id = me.id, d = cloud.doc, nm = me.name;
              clearTimeout(cloud.timer); cloud.doc = null; cloud.lastStr = null; cloud.dirty = false;
              me = null; S = DEF(); quiz = null; tut = null; hist = []; sesSet(null);
              SG.store.removeAccount(id); SG.sleep.purge(id);
              if (d && typeof d.delete === 'function') d.delete().catch(() => {});
              ACC.list = ACC.list.filter(a => a.id !== id); ACC.del.push(id); if (ACC.keep === id) ACC.keep = null; regSave();
              auth = authInit(); cur = { name: 'title', p: {} }; render(); toast(`${nm} のアカウントを削除したよ`); return false;
            } }]
          });
        },
        prof() { profileForm(); },
        exp() {
          const data = JSON.stringify(S);
          const fname = `studygo-backup-${today()}.json`;
          modal({ title: 'バックアップ', body: `<p class="sub" style="margin-top:0">「ファイルに保存」でバックアップファイルを保存できるよ。うまくいかないときは、下の文字をすべてコピーしてメモなどに保存してね。</p><textarea class="input" readonly>${esc(data)}</textarea>`, buttons: [
            { label: 'ファイルに保存', cls: 'primary', act: () => { if (NATIVE) { nat('StudyGo', 'saveText', { name: fname, text: data }).then(r => toast(r && r.saved ? 'ファイルを保存したよ' : '保存をやめたよ')).catch(() => toast('保存できなかったよ。「コピー」を使ってね')); return; } try { const url = URL.createObjectURL(new Blob([data], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); toast('ファイルを保存したよ'); } catch (e) { toast('この環境ではファイル保存ができないみたい…コピーしてね'); } return true; } },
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
        <div class="field"><span>学年</span>${opt('grade', [[7, '小学生'], [1, '中1'], [2, '中2'], [3, '中3'], [8, '高校']])}</div>
        <div class="field"><span>性別</span>${opt('gender', GENDERS)}</div>
        <div class="field"><span>塾・家庭教師</span>${opt('juku', JUKU)}</div>
        <p class="err" style="color:var(--ng);font-weight:700;margin:0" role="alert"></p>`,
      buttons: [{ label: '保存', cls: 'primary', act: (bg) => { const nm = bg.querySelector('[name="nm"]').value.trim(); if (!nm) { bg.querySelector('.err').textContent = 'ニックネームを入れてね'; return true; } p.name = nm; const gradeChanged = p.grade !== S.profile.grade; S.profile = p; if (gradeChanged) S.ui.grade = p.grade; save(); toast('保存したよ'); render(); } }, { label: 'やめる' }],
      focus: false,
      onOpen(bg) { bg.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; p[k] = k === 'grade' ? +b.dataset.v : b.dataset.v; bg.querySelectorAll(`.opt[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b)); })); }
    });
  }

  // ================= title / login / terms =================
  const authInit = () => ({ sel: null, nm: '', agree: false, keep: !!ACC.keep, fails: 0, until: 0 });
  let auth = authInit();
  const authErr = m => { const e = app.querySelector('.auth .err'); if (e) e.textContent = m; if (m) beep('ng'); };
  const val = q => { const el = app.querySelector(q); return el ? el.value : ''; };
  const dateJa = t => { const d = new Date(t); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; };
  function titleScr() {
    const n = ACC.list.length;
    const who = me ? (me.guest ? (S.profile && S.profile.name) || 'ゲスト' : me.name) : '';
    const html = `<div class="title-scr">
      <div class="ti-bg" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ti-main">
        <img class="ti-logo" src="img/icon-192.png" alt="" width="104" height="104">
        <h1 class="ti-name">Study Go</h1>
        <p class="ti-tag">目標に向かうすべての学生のための勉強アプリ</p>
        <div class="ti-fuwa"><img src="${faceSrc(me ? 'grin' : 'smile')}" alt="ふわりん" width="132" height="132"><div class="bubble">${fmt(say(me ? `${who}、おかえり…今日もいっしょにがんばろう…` : 'いっしょに勉強しよう…'))}</div></div>
      </div>
      <div class="ti-acts">
        <button class="btn primary ti-start" data-act="start">${ICON.play}${me ? 'スタート' : 'はじめる'}</button>
        ${me ? '' : `<button class="btn ti-guest" data-act="guest">${ICON.user}ログインしないで使う（ゲスト）</button>`}
        ${me ? `<p class="ti-who">${ICON.user}<span><b>${esc(me.name)}</b> ${me.guest ? 'で使用中' : 'でログイン中'}</span><button class="linkish" data-act="other">${me.guest ? 'ログインする' : '別のアカウント'}</button></p>` : `<p class="ti-who">${n ? `この端末のアカウント：${n}つ` : 'アカウントがなくても、ゲストで使えるよ'}</p>`}
      </div>
      <footer class="ti-foot"><button class="linkish" data-act="terms">利用規約</button><span>・</span><span>ver ${VERSION}・${SG.UNITS.reduce((a, u) => a + (u.nq || u.n), 0).toLocaleString()}問</span></footer>
    </div>`;
    return {
      html, docTitle: '',
      h: {
        start() { beep('start'); if (me) goIn(); else { auth = authInit(); go(n ? 'login' : 'signup'); } },
        other() { logout(); auth = authInit(); go(ACC.list.length ? 'login' : 'signup'); },
        guest() { beep('tap'); guestStart(); },
        terms() { go('terms'); }
      },
      after() { const b = app.querySelector('.ti-start'); if (b) b.focus({ preventScroll: true }); }
    };
  }
  function loginScr() {
    if (!ACC.list.length) return signupScr();
    const list = ACC.list.slice().sort((a, b) => (b.last || 0) - (a.last || 0));
    if (!auth.sel || !accById(auth.sel)) auth.sel = list[0].id;
    const body = `<div class="auth">
      ${fuwa('だれが勉強するのかな…？', 'question', 'sm')}
      <div class="acc-list" role="radiogroup" aria-label="アカウントを選ぶ">${list.map(a => `<button class="acc ${a.id === auth.sel ? 'on' : ''}" role="radio" aria-checked="${a.id === auth.sel}" data-act="sel" data-id="${esc(a.id)}"><span class="av" aria-hidden="true">${esc(Array.from(a.name)[0] || '?')}</span><span class="grow"><b>${esc(a.name)}</b><span class="sub">${a.last ? '前回のログイン：' + dateJa(a.last) : ''}</span></span>${a.id === auth.sel ? ICON.check : ''}</button>`).join('')}</div>
      <label class="field"><span>パスワード</span><input class="input" type="password" id="pw" data-key="pwkey" autocomplete="current-password" maxlength="32" aria-describedby="auth-err"></label>
      <label class="check"><input type="checkbox" data-in="keep" ${auth.keep ? 'checked' : ''}><span>ログインしたままにする</span></label>
      <p class="err" id="auth-err" role="alert"></p>
      <button class="btn primary block" data-act="login">ログイン</button>
      <button class="btn ghost block" data-act="signup">${ICON.plus}新しいアカウントを作る</button>
      ${me ? '' : `<button class="btn ghost block g-btn" data-act="guest">${ICON.user}ログインしないで使う（ゲスト）</button>`}
      <details class="help"><summary>パスワードを忘れたときは</summary><p>パスワードはこの端末の中に、もとにもどせない形で保存しているので、取り出すことができないよ。設定画面で書き出した<b>バックアップ</b>があれば、新しいアカウントを作って「バックアップから復元」すると記録をもどせるよ。</p></details>
    </div>`;
    return {
      html: layout({ title: 'ログイン', back: true, right: '', nav: false, body }), docTitle: 'ログイン',
      h: {
        sel(b) { auth.sel = b.dataset.id; beep('tap'); render(); const p = app.querySelector('#pw'); if (p) p.focus(); },
        keep(el) { auth.keep = el.checked; },
        pwkey(b, e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); H.login(); } },
        signup() { auth.err = ''; go('signup', {}, { replace: true }); },
        guest() { guestStart(); },
        login() {
          const now = Date.now();
          if (auth.until > now) { authErr(`まちがいが続いたので、${Math.ceil((auth.until - now) / 1000)}秒待ってからためしてね`); return; }
          const a = accById(auth.sel); if (!a) return;
          const pw = val('#pw');
          if (!pw) { authErr('パスワードを入れてね'); app.querySelector('#pw').focus(); return; }
          if (SG.pwHash(pw, a.salt) !== a.h) {
            auth.fails++; if (auth.fails >= 5) { auth.fails = 0; auth.until = now + 30000; }
            authErr('パスワードがちがうみたい…'); const p = app.querySelector('#pw'); p.value = ''; p.focus(); return;
          }
          const keep = auth.keep; auth = authInit();
          enterAccount(a, keep); beep('done'); toast(`${a.name} でログインしたよ`); goIn();
        }
      },
      after() { const p = app.querySelector('#pw'); if (p && !('ontouchstart' in window)) p.focus({ preventScroll: true }); }
    };
  }
  function signupScr() {
    const first = !ACC.list.length; const fromG = isGuest();
    const body = `<div class="auth">
      ${fuwa(fromG ? 'ゲストの記録を、新しいアカウントに引きつぐよ…' : first ? 'はじめまして…まずはアカウントを作ろう…' : '新しいアカウントを作るよ…', 'smile', 'sm')}
      <label class="field"><span>アカウント名（ニックネーム・12文字まで）</span><input class="input" id="nm" data-in="anm" maxlength="12" autocomplete="username" value="${esc(auth.nm)}" aria-describedby="nm-help auth-err"></label>
      <p class="sub" id="nm-help" style="margin:-8px 2px 12px">本名や学校名は入れないでね</p>
      <label class="field"><span>パスワード（4文字以上）</span><input class="input" type="password" id="pw" maxlength="32" autocomplete="new-password"></label>
      <label class="field"><span>パスワード（確認のため、もう一度）</span><input class="input" type="password" id="pw2" data-key="pwkey" maxlength="32" autocomplete="new-password"></label>
      <label class="check"><input type="checkbox" data-in="agree" ${auth.agree ? 'checked' : ''}><span><button type="button" class="linkish" data-act="terms">利用規約</button>を読んで同意する</span></label>
      <label class="check"><input type="checkbox" data-in="keep" ${auth.keep ? 'checked' : ''}><span>ログインしたままにする</span></label>
      <p class="err" id="auth-err" role="alert"></p>
      <button class="btn primary block" data-act="create">${fromG ? 'アカウントを作って引きつぐ' : 'アカウントを作る'}</button>
      ${first || fromG ? '' : '<button class="btn ghost block" data-act="tologin">アカウントをもっている人はログイン</button>'}
      ${me ? '' : `<button class="btn ghost block g-btn" data-act="guest">${ICON.user}ログインしないで使う（ゲスト）</button>`}
      <p class="sub" style="margin:12px 2px 0">アカウントとパスワードは、この端末（ブラウザ）の中に保存されるよ。家族で1台を使うときは、1人1つずつ作ってね。</p>
    </div>`;
    return {
      html: layout({ title: 'アカウントを作る', back: true, right: '', nav: false, body }), docTitle: 'アカウントを作る',
      h: {
        anm(el) { auth.nm = el.value; },
        agree(el) { auth.agree = el.checked; },
        keep(el) { auth.keep = el.checked; },
        terms() { go('terms'); },
        tologin() { go('login', {}, { replace: true }); },
        guest() { guestStart(); },
        pwkey(b, e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); H.create(); } },
        create() {
          const nm = val('#nm').trim().replace(/\s+/g, ' '), pw = val('#pw'), pw2 = val('#pw2');
          if (!nm) { authErr('アカウント名を入れてね'); app.querySelector('#nm').focus(); return; }
          if (ACC.list.some(a => a.name.toLowerCase() === nm.toLowerCase())) { authErr('その名前は、この端末ですでに使われているよ'); app.querySelector('#nm').focus(); return; }
          if (pw.length < 4) { authErr('パスワードは4文字以上にしてね'); app.querySelector('#pw').focus(); return; }
          if (pw !== pw2) { authErr('確認用のパスワードがちがうよ'); app.querySelector('#pw2').focus(); return; }
          if (!auth.agree) { authErr('利用規約を読んで、同意のチェックを入れてね'); return; }
          const salt = SG.newSalt(); const t = Date.now();
          const acc = { id: newId(), name: nm, salt, h: SG.pwHash(pw, salt), t, u: t };
          ACC.list.push(acc);
          const keep = auth.keep; auth = authInit();
          if (fromG) { guestToAccount(acc, keep); beep('done'); toast('アカウントを作って、ゲストの記録を引きついだよ'); goIn(); return; }
          enterAccount(acc, keep); beep('done'); toast('アカウントを作ったよ'); goIn();
        }
      },
      after() { const p = app.querySelector('#nm'); if (p && !auth.nm && !('ontouchstart' in window)) p.focus({ preventScroll: true }); }
    };
  }
  const TERMS = [
    ['第1条（このアプリについて）', 'Study Go（以下「本アプリ」）は、小学生・中学生などの学生が教科の学習や勉強時間の記録をするためのアプリです。本アプリを使う人（以下「利用者」）は、この利用規約に同意したうえで本アプリを使ってください。'],
    ['第2条（利用のしかた）', '利用者が小学生・中学生など未成年のときは、保護者の方といっしょにこの規約を読み、同意を得てから使ってください。本アプリは無料で使えます。'],
    ['第3条（アカウントとパスワード）', 'アカウントは、この端末（ブラウザ）の中で利用者を区別するためのものです。パスワードはもとにもどせない形で保存するため、忘れても取り出すことはできません。パスワードは自分で大切に管理し、ほかの人に教えないでください。このパスワードは、家族など同じ端末を使う人どうしで記録を分けるためのかんたんなしくみで、強い安全性を約束するものではありません。\nアカウントを作らずに「ゲスト」として使うこともできます。ゲストにはパスワードがないため、同じ端末を使う人ならだれでもゲストの記録を見たり変えたりできます。記録を守りたいときは、設定画面からアカウントを作って、ゲストの記録を引きついでください。'],
    ['第4条（データの保存）', '勉強の記録・タイマー・スケジュールなどのデータは、利用者の端末（ブラウザ）の中に保存されます。本アプリを Claude のアーティファクトとして開いたときは、ログインしている Claude のアカウント専用のクラウドにも保存されます。ブラウザのデータを消したり、端末をかえたりすると記録が消えることがあるので、設定画面からときどきバックアップを書き出してください。'],
    ['第5条（個人情報）', 'アカウント名やニックネームには、本名・住所・学校名・電話番号など、個人がわかる情報を入れないでください。本アプリは、利用者の個人情報を集めたり、広告に使ったりしません。'],
    ['第6条（禁止すること）', '次のことをしてはいけません。\n・ほかの人のアカウントに、ことわりなくログインすること\n・本アプリのしくみをこわしたり、ほかの人の利用をじゃましたりすること\n・法律や公序良俗に反すること'],
    ['第7条（問題と解説の内容）', '問題や解説は、正確になるように作っていますが、まちがいがふくまれることがあります。また、本アプリを使った結果として、テストや入試の点数や合格を約束するものではありません。わからないところは、教科書や学校・塾の先生にも確かめてください。'],
    ['第8条（責任について）', '本アプリを使ったこと、または使えなかったことによって生じた損害（データが消えたことをふくむ）について、本アプリの提供者は、法律で認められる範囲で責任を負いません。'],
    ['第9条（規約の変更）', 'この規約は、必要に応じて変更することがあります。変更したときは、本アプリの中でお知らせします。'],
    ['附則', '2026年12月4日 制定\n2026年12月7日 改定（ゲストでの利用について追加）']
  ];
  function termsScr() {
    const body = `<section class="card terms">
      <p class="sub" style="margin-top:0">本アプリを使う前に、かならず読んでね。</p>
      ${TERMS.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}
    </section>
    ${cur.p.from !== 'settings' && hist.length && hist[hist.length - 1].name === 'signup' ? '<button class="btn primary block" data-act="agree">同意して、もどる</button>' : ''}`;
    return {
      html: layout({ title: '利用規約', back: true, right: '', nav: false, body }), docTitle: '利用規約',
      h: { agree() { auth.agree = true; back(); } }
    };
  }

  // ================= boot =================
  const SCREENS = { title: titleScr, login: loginScr, signup: signupScr, terms: termsScr, tutorial, home, study, understand, quiz: quizScreen, result, weak, weakUnit, timer, schedule, settings, profile: profileScr, exam: examScr, mensetsu, mensetsuRun, mensetsuRes, examIntro, examSchool, examWarn, examRun, examResult, goWarn, goNext, goResult, couple, coupleIntro, story: storyScr, mikuji: mikujiScr, valley: p => SG.valley.menu(p), valleyRun: () => SG.valley.runScr() };
  // 「ログインしたままにする」のアカウント、またはこのタブでログイン中のアカウントに自動で入る
  (function autoLogin() {
    const id = ACC.keep || sesGet(); const a = id && accFind(id);
    if (a) enterAccount(a, ACC.keep === a.id);
  })();
  render();
  if (me && T.a && T.a.auto && !appBg()) onShow();
  // localStorage のアカウント一覧が消えていたら、IndexedDB の予備から取りもどす
  SG.store.regLoadIdb().then(o => {
    if (!o || !regMerge(o)) return;
    SG.store.regSave(ACC);
    if (!me) { const id = o.keep || sesGet(); const a = id && accFind(id); if (a && cur.name === 'title') enterAccount(a, o.keep === a.id); }
    if (OPEN.includes(cur.name)) render();
  }).catch(() => {});
  SG.store.persist();
  cloudInit();
  window.addEventListener('load', () => { setTimeout(cloudInit, 0); });
  if (!NATIVE && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window.self) {
    window.addEventListener('load', () => {
      try {
        const had = !!navigator.serviceWorker.controller; let done = false;
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
          // アプリにもどってきたときにも、新しい版がないか確かめる
          document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
        }).catch(() => {});
        // 新しい版が届いたら、1回だけ読みこみ直す（テスト・問題・入力のとちゅうなら、あとで）
        navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || done) return; done = true; updPending = true; updReload(); });
      } catch (e) { /* ignore */ }
    });
  }
  // 経験値をもらう（レベルが上がったら、新しいレベルを返す）
  const gainXp = xp => { const b = myLv(); S.lv.exp += Math.max(0, xp || 0); const l = myLv(); return l > b ? l : 0; };
  // 別のファイル（スリープモード・ふわりんバレー）で使う部品
  SG.kit = { state: () => S, me: () => me, scr: () => cur.name, T, LOC, ICON, NATIVE, nat, RM, EASE, EASE_OUT, SPRING, esc, fuwa, faceSrc, anim, save, beep, toast, modal, layout, go, back, render: () => render(), gainXp, avatar: size => avatarHtml({ size, noDeco: true }) };
  SG.app = { spkPartial: t => SPK.partial(t), go, state: () => S, T, startQuiz, checkLogin, qitem: () => (quiz ? quiz.items[quiz.i] : null), lvInfo, nativeBack, nativePause, netChange: v => netSet(v, 'nat') };
})(SG);
