/* Study Go — スリープモード（v1.5.0）
   勉強中に、時計だけの静かな画面を出す。左下に大きな時刻と日付、その上に動いているタイマー・ストップウォッチ。
   背景：「自動」＝時間帯に合わせたアプリの絵（img/sleep/）／「自分の写真」＝えらんだ写真のスライドショー
   写真はこの端末の中（IndexedDB）だけに置く。セーブデータ・クラウド・バックアップには入れない */
(function (SG) {
  'use strict';
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  // 自動の背景：時間帯ごとの絵（はじめの1枚から順番に出す）
  const ART = { asa: 1, sora: 1, obi: 1, umi: 1, yuu: 1, hoshi: 1, aurora: 1, machi: 1 };
  const BY_HOUR = h => (h >= 5 && h < 10 ? ['asa', 'sora', 'obi', 'umi'] : h >= 10 && h < 16 ? ['obi', 'umi', 'sora'] : h >= 16 && h < 19 ? ['yuu', 'obi', 'umi'] : ['hoshi', 'machi', 'aurora', 'obi']);
  const EVERY = [[15, '15秒'], [30, '30秒'], [60, '1分'], [180, '3分']];
  const IDLE = [[0, 'しない'], [1, '1分'], [3, '3分'], [5, '5分'], [10, '10分']];
  const PHOTO_MAX = 12, PHOTO_PX = 1600;
  const K = () => SG.kit;
  const cfg = () => { const S = K().state(); return S.sleep || (S.sleep = { bg: 'auto', every: 30, idle: 0 }); };

  // ---------- 写真の保存（この端末だけ） ----------
  const DB = 'studygo-sleep', ST = 'photos'; let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise(res => {
      try {
        if (typeof indexedDB === 'undefined') { res(null); return; }
        const rq = indexedDB.open(DB, 1);
        rq.onupgradeneeded = () => { rq.result.createObjectStore(ST); };
        rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
    return dbP;
  }
  const range = id => IDBKeyRange.bound(id + '/', id + '/\uffff');
  function run(mode, fn) {
    return db().then(d => new Promise(res => {
      if (!d) { res(null); return; }
      try { const tx = d.transaction(ST, mode); const rq = fn(tx.objectStore(ST)); tx.oncomplete = () => res(rq ? rq.result === undefined ? true : rq.result : true); tx.onerror = tx.onabort = () => res(null); } catch (e) { res(null); }
    }));
  }
  // [{ k, d }]（古い順）
  async function photos(id) {
    const ks = await run('readonly', s => s.getAllKeys(range(id))); const vs = await run('readonly', s => s.getAll(range(id)));
    if (!Array.isArray(ks) || !Array.isArray(vs) || ks.length !== vs.length) return [];
    return ks.map((k, i) => ({ k, d: vs[i] })).filter(x => /^data:image\/(jpeg|png|webp);base64,/.test(x.d));
  }
  const purge = id => run('readwrite', s => s.delete(range(id)));
  // ゲストのデータを新しいアカウントに引きつぐとき
  async function move(from, to) { const ps = await photos(from); for (const p of ps) await run('readwrite', s => s.put(p.d, to + p.k.slice(from.length))); await purge(from); }
  // 写真を小さくしてから保存する（長いほうを1600pxまで）
  function shrink(file) {
    return new Promise(res => {
      if (!file || !/^image\//.test(file.type) || /svg/.test(file.type)) { res(null); return; }
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const w = im.naturalWidth, h = im.naturalHeight, r = Math.min(1, PHOTO_PX / Math.max(w, h)); let out = null;
        try { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', 0.82); } catch (e) { out = null; }
        URL.revokeObjectURL(url); res(out && out.length > 200 ? out : null);
      };
      im.onerror = () => { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }

  // ---------- 画面を消さない ----------
  let lock = null;
  async function awake(on) {
    const k = K();
    if (k.NATIVE) { k.nat('StudyGo', 'keepAwake', { on }).catch(() => {}); return; }
    try {
      if (on) { if (navigator.wakeLock && !lock) { const l = await navigator.wakeLock.request('screen'); if (!Z) { l.release(); return; } lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } }
      else if (lock) { const l = lock; lock = null; await l.release(); }
    } catch (e) { lock = null; }
  }
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  function full(on) {
    if (K().NATIVE) return;
    try {
      if (on) { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !fsEl()) { const p = f.call(d); if (p && p.catch) p.catch(() => {}); } }
      else if (fsEl()) { const f = document.exitFullscreen || document.webkitExitFullscreen; const p = f && f.call(document); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { /* 全画面にできない環境 */ }
  }

  // ---------- スリープの画面 ----------
  let Z = null; // { el, list, i, tick, slide, t0, fs }
  const pad = SG.pad;
  function runHtml() {
    const k = K(), a = k.T.a; if (!a) return '';
    const el = k.T.elapsed(), st = a.running ? '' : '<small class="slp-ps">一時停止中</small>';
    const sw = `<div class="slp-t"><span>${k.ICON.timer}${a.cp ? `${k.esc(a.pn || '')}さんと勉強中` : `${k.LOC[a.loc].name}で勉強中`}</span><b data-sl="el">${SG.fmtClock(el)}</b>${st}</div>`;
    const cd = a.cd && !a.cdDone ? `<div class="slp-t cd"><span>${k.ICON.bell || k.ICON.timer}タイマー のこり</span><b data-sl="cd">${SG.fmtClock(Math.max(0, a.cd - el) + 999)}</b></div>` : '';
    return cd + sw;
  }
  function tick() {
    if (!Z) return;
    const d = new Date(), q = s => Z.el.querySelector(s);
    const hm = `${d.getHours()}:${pad(d.getMinutes())}`, dt = `${d.getMonth() + 1}月${d.getDate()}日 ${WD[d.getDay()]}曜日`;
    const a = q('.slp-h'), b = q('.slp-d'), r = q('.slp-run'); if (a.textContent !== hm) a.textContent = hm; if (b.textContent !== dt) b.textContent = dt;
    const act = K().T.a, sig = act ? `${act.running}|${act.cd && !act.cdDone ? 1 : 0}` : '';
    if (Z.sig !== sig) { Z.sig = sig; r.innerHTML = runHtml(); }
    else if (act) { const el = K().T.elapsed(), e = q('[data-sl="el"]'), c = q('[data-sl="cd"]'); if (e) e.textContent = SG.fmtClock(el); if (c) c.textContent = SG.fmtClock(Math.max(0, act.cd - el) + 999); }
    // 同じ場所に長く出しつづけないように、1分ごとに少しだけ動かす（画面の焼きつき対策）
    const m = d.getMinutes(); q('.slp-w').style.transform = `translate(${[0, 6, 12, 6][m % 4]}px, ${[0, -4, -8, -4][(m + 1) % 4]}px)`;
  }
  function show(src, first) {
    const im = new Image();
    im.onload = () => {
      if (!Z) return;
      const box = Z.el.querySelector('.slp-bg'), old = [...box.children];
      im.className = first ? '' : 'in'; im.alt = ''; box.appendChild(im);
      setTimeout(() => { old.forEach(o => o.remove()); }, first ? 0 : 1700);
    };
    im.onerror = () => { if (Z && Z.mine && Z.list.length > 1) Z.list = Z.list.filter(x => x !== src); };
    im.src = src;
  }
  function slide(first) {
    if (!Z) return;
    if (!Z.mine) { const l = BY_HOUR(new Date().getHours()).map(n => `img/sleep/${n}.webp`); if (l.join() !== Z.list.join()) { Z.list = l; Z.i = first ? 0 : -1; } }
    if (!first) { if (Z.list.length < 2) return; Z.i = (Z.i + 1) % Z.list.length; }
    show(Z.list[Z.i % Z.list.length], first);
  }
  async function open(auto) {
    const k = K(); if (Z || !k.me()) return;
    const el = document.createElement('div'); el.className = 'slp'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'スリープモード。画面をタップすると、もどります');
    el.innerHTML = '<div class="slp-bg"></div><div class="slp-sh"></div><div class="slp-w"><div class="slp-run"></div><div class="slp-h"></div><div class="slp-d"></div></div><div class="slp-tip">タップでもどる</div>';
    const c = cfg(); Z = { el, list: [], i: 0, t0: Date.now(), mine: false, sig: null, auto: !!auto };
    document.body.appendChild(el); document.documentElement.classList.add('slp-on');
    k.anim(el, [{ opacity: 0 }, { opacity: 1 }], 500, k.EASE_OUT);
    tick(); Z.tick = setInterval(tick, 250);
    if (!auto) full(true);
    awake(true);
    try { el.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    if (c.bg === 'mine') { const me = k.me().id, ps = await photos(me); if (!Z || Z.el !== el) return; if (ps.length) { Z.mine = true; Z.list = ps.map(p => p.d); } }
    slide(true);
    Z.slide = setInterval(() => slide(false), (c.every || 30) * 1000);
    // さわったら、上へすべらせてもどる
    let y0 = null;
    el.addEventListener('pointerdown', e => { y0 = e.clientY; });
    el.addEventListener('pointermove', e => { if (y0 !== null && e.clientY < y0 - 4) el.style.transform = `translateY(${e.clientY - y0}px)`; });
    const up = () => { if (y0 === null) return; y0 = null; if (Date.now() - Z_t0(el) > 350) close(); else el.style.transform = ''; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { y0 = null; el.style.transform = ''; });
  }
  const Z_t0 = el => (Z && Z.el === el ? Z.t0 : 0);
  function close(now) {
    if (!Z) return false;
    const { el } = Z; clearInterval(Z.tick); clearInterval(Z.slide); Z = null; last = Date.now();
    document.documentElement.classList.remove('slp-on'); awake(false); full(false);
    const m = /translateY\((-?[\d.]+)px\)/.exec(el.style.transform || ''), y = m ? +m[1] : 0; el.style.pointerEvents = 'none';
    const a = now ? null : K().anim(el, [{ transform: `translateY(${y}px)` }, { transform: 'translateY(-100%)' }], 420, K().EASE, { fill: 'forwards' });
    if (a) a.onfinish = () => el.remove(); else el.remove();
    return true;
  }
  window.addEventListener('keydown', e => { if (!Z) return; if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); if (Date.now() - Z.t0 > 350) close(); }, true);
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { if (!Z) return; if (fsEl()) Z.fs = true; else if (Z.fs) close(); }));
  document.addEventListener('visibilitychange', () => { if (Z && !document.hidden) awake(true); });

  // ---------- さわらないと自動でスリープ ----------
  let last = Date.now();
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(n => window.addEventListener(n, () => { last = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    const k = K(); if (Z || !k || !k.me() || document.hidden) { return; }
    const c = k.state().sleep; if (!c || !c.idle || !k.T.a || !k.T.a.running) return;
    if (!['timer', 'home'].includes(k.scr()) || document.querySelector('.modal-bg')) { last = Math.max(last, Date.now() - c.idle * 60000 + 5000); return; }
    if (Date.now() - last >= c.idle * 60000) open(true);
  }, 1000);

  // ---------- タイマーの画面のカード ----------
  function card() {
    const k = K(), c = cfg(), a = k.T.a;
    const bg = c.bg === 'mine' ? '自分の写真' : '自動の背景';
    return `<section class="card slp-card">
      <button class="slp-go" data-act="slpGo"><span class="slp-pv" style="background-image:url(img/sleep/${BY_HOUR(new Date().getHours())[0]}.webp)"><b>${new Date().getHours()}:${pad(new Date().getMinutes())}</b></span><span class="grow"><b>スリープモード</b><small>${a ? '時計と勉強時間だけの、静かな画面にする' : '時計だけの、静かな画面にする'}</small></span>${k.ICON.moon}</button>
      <div class="row between slp-cf"><span class="sub">${bg}・${(EVERY.find(x => x[0] === c.every) || EVERY[1])[1]}ごと${c.idle ? `・${c.idle}分さわらないと自動` : ''}</span><button class="btn sm ghost" data-act="slpSet">${k.ICON.gear}設定</button></div>
    </section>`;
  }
  async function settings() {
    const k = K(), id = k.me().id, c = cfg(); const d = { bg: c.bg, every: c.every, idle: c.idle };
    let ps = await photos(id), busy = false; const canSave = !!(await db());
    const seg = (n, l, v) => `<div class="seg slp-seg" role="radiogroup">${l.map(([x, t]) => `<button type="button" role="radio" aria-checked="${x === v}" class="${x === v ? 'on' : ''}" data-s="${n}" data-v="${x}">${t}</button>`).join('')}</div>`;
    const html = () => `
      <div class="field"><span>背景</span>${seg('bg', [['auto', '自動'], ['mine', '自分の写真']], d.bg)}</div>
      ${d.bg === 'auto' ? `<div class="slp-th">${Object.keys(ART).map(n => `<i style="background-image:url(img/sleep/${n}.webp)"></i>`).join('')}</div><p class="sub slp-n">朝・昼・夕方・夜に合わせて、アプリの絵が自動で切りかわるよ。</p>`
      : `<div class="slp-th mine">${ps.map(p => `<i style="background-image:url(${p.d})"><button type="button" data-del="${k.esc(p.k)}" aria-label="この写真を消す">×</button></i>`).join('')}${ps.length < PHOTO_MAX ? `<button type="button" class="slp-add" data-add="1" ${busy || !canSave ? 'disabled' : ''}>${k.ICON.plus}<small>${busy ? '準備中…' : '写真を追加'}</small></button>` : ''}</div>
        <p class="sub slp-n">${canSave ? `えらんだ写真が順番にスライドするよ（${ps.length} / ${PHOTO_MAX}枚）。写真はこの端末の中だけに保存されて、ほかの人には送られないよ。${ps.length ? '' : '<br>写真がないときは、自動の背景になるよ。'}` : 'この環境では写真を保存できないので、自動の背景になるよ。'}</p>`}
      <div class="field"><span>背景を切りかえる間かく</span>${seg('every', EVERY, d.every)}</div>
      <div class="field"><span>タイマーが動いているとき、さわらないと自動でスリープ</span>${seg('idle', IDLE, d.idle)}</div>
      <input type="file" accept="image/*" multiple hidden>`;
    k.modal({
      title: 'スリープモードの設定', body: '<div class="slp-fm"></div>',
      buttons: [{ label: '保存', cls: 'primary', act: () => { Object.assign(cfg(), d); k.save(); k.beep('ok'); k.toast('スリープモードの設定を保存したよ'); k.render(); } }, { label: 'やめる' }],
      onOpen(bg) {
        const f = bg.querySelector('.slp-fm'); const draw = () => { f.innerHTML = html(); };
        draw();
        f.addEventListener('click', async e => {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.s) { d[b.dataset.s] = b.dataset.s === 'bg' ? b.dataset.v : +b.dataset.v; draw(); }
          else if (b.dataset.del) { await run('readwrite', s => s.delete(b.dataset.del)); ps = await photos(id); draw(); }
          else if (b.dataset.add) f.querySelector('input[type=file]').click();
        });
        f.addEventListener('change', async e => {
          const fs = [...(e.target.files || [])].slice(0, PHOTO_MAX - ps.length); if (!fs.length) return;
          busy = true; draw(); let ng = 0, n = 0;
          for (const x of fs) { const u = await shrink(x); if (!u) { ng++; continue; } const ok = await run('readwrite', s => s.put(u, `${id}/${Date.now().toString(36)}${pad(n++)}`)); if (!ok) ng++; }
          busy = false; ps = await photos(id); if (f.isConnected) draw();
          if (ng) k.toast(`${ng}枚は読みこめなかったよ`);
        });
      }
    });
  }
  SG.sleep = { open, close, card, settings, purge, move, on: () => !!Z, def: () => ({ bg: 'auto', every: 30, idle: 0 }), _photos: photos };
})(window.SG);
