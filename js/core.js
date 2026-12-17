/* Study Go — core utilities (RNG, formatting, answer checking, storage) */
var SG = (typeof window !== 'undefined' ? (window.SG = window.SG || {}) : (globalThis.SG = globalThis.SG || {}));
(function (SG) {
  'use strict';

  // ---------- seeded random ----------
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makeR(seed) {
    const r = mulberry32(seed >>> 0);
    const R = {
      f: r,
      int: (a, b) => a + Math.floor(r() * (b - a + 1)),
      pick: arr => arr[Math.floor(r() * arr.length)],
      chance: p => r() < p,
      shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
      nz: (a, b) => { let v; do { v = R.int(a, b); } while (v === 0); return v; },
      sample: (arr, k) => R.shuffle(arr).slice(0, k),
      sign: () => (r() < 0.5 ? -1 : 1)
    };
    return R;
  }
  const rnd = makeR((Date.now() ^ (Math.random() * 1e9)) >>> 0); // non-seeded for play-time

  // ---------- math helpers ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const MINUS = '−';
  // number for display (− sign)
  const N = n => (n < 0 ? MINUS + Math.abs(n) : String(n));
  // number in parentheses if negative
  const P = n => (n < 0 ? '(' + MINUS + Math.abs(n) + ')' : String(n));
  // decimal display (avoid float noise)
  const D = (n, k) => { const v = +(+n).toFixed(k === undefined ? 6 : k); return N(v); };

  // fraction object
  function F(n, d) {
    if (d === undefined) d = 1;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  // fraction display string. markup ⟦a|b⟧ renders stacked
  function fd(n, d) {
    const f = F(n, d);
    if (f.d === 1) return N(f.n);
    return (f.n < 0 ? MINUS : '') + '⟦' + Math.abs(f.n) + '|' + f.d + '⟧';
  }
  // fraction answer string a/b
  function fa(n, d) {
    const f = F(n, d);
    if (f.d === 1) return String(f.n);
    return f.n + '/' + f.d;
  }
  // coefficient times variable, as display. coef may be fraction {n,d}
  function term(c, v, first) {
    if (c === 0) return '';
    const neg = c < 0, a = Math.abs(c);
    const coef = (a === 1 && v) ? '' : String(a);
    if (first) return (neg ? MINUS : '') + coef + v;
    return (neg ? ' ' + MINUS + ' ' : ' + ') + coef + v;
  }
  // expression from [[coef,var],...]
  function ex(terms) {
    let s = '';
    terms.forEach(([c, v]) => { if (c === 0) return; s += term(c, v, s === ''); });
    return s === '' ? '0' : s;
  }
  // squared variable helper
  const SQ = '²', CU = '³';

  // simplify sqrt: returns {k, r} with k√r
  function sqrtSimp(n) {
    let k = 1, r = n;
    for (let i = 2; i * i <= r; i++) { while (r % (i * i) === 0) { r /= i * i; k *= i; } }
    return { k, r };
  }
  function sqrtStr(n) { // display of √n simplified
    const s = sqrtSimp(n);
    if (s.r === 1) return String(s.k);
    return (s.k === 1 ? '' : s.k) + '√' + s.r;
  }

  // ---------- answer normalisation ----------
  const KATA = /[ァ-ヶ]/g;
  const toHira = s => s.replace(KATA, c => String.fromCharCode(c.charCodeAt(0) - 0x60));

  function normMath(s) {
    s = String(s).replace(/\^/g, '');
    s = s.normalize('NFKC').toLowerCase();
    s = s.replace(/[−ー－‐–—―]/g, '-').replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[，、]/g, ',').replace(/\s+/g, '');
    s = s.replace(/≦|≤/g, '<=').replace(/≧|≥/g, '>=');
    s = s.replace(/(\d)(cm2|cm3|cm|km|m2|m|度|個|通り|人|回|枚|分|秒|g|円|本|倍|l|ml|歳|年後|日|時間|点|匹|ページ|番目|kg)$/, '$1');
    s = s.replace(/°/g, '').replace(/[。]$/, '');
    s = s.replace(/^\+/, '');
    return s;
  }
  const CONTR = {
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not',
    "wasn't": 'was not', "weren't": 'were not', "can't": 'can not', 'cannot': 'can not', "won't": 'will not',
    "haven't": 'have not', "hasn't": 'has not', "i'm": 'i am', "you're": 'you are', "she's": 'she is', "he's": 'he is',
    "it's": 'it is', "we're": 'we are', "they're": 'they are', "that's": 'that is', "mustn't": 'must not',
    "shouldn't": 'should not', "couldn't": 'could not', "wouldn't": 'would not', "i'll": 'i will', "you'll": 'you will',
    "he'll": 'he will', "she'll": 'she will', "we'll": 'we will', "they'll": 'they will', "what's": 'what is',
    "i've": 'i have', "you've": 'you have', "we've": 'we have', "they've": 'they have', "there's": 'there is',
    "let's": 'let us', "where's": 'where is', "who's": 'who is', "i'd": 'i would'
  };
  function normEn(s) {
    s = String(s).normalize('NFKC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"');
    s = s.replace(/[.,!?;:"]/g, ' ').replace(/\s+/g, ' ').trim();
    s = s.split(' ').map(w => CONTR[w] || w).join(' ');
    return s;
  }
  function normJa(s, kana) {
    s = String(s).normalize('NFKC').replace(/[\s　。、「」『』・]/g, '');
    if (kana) s = toHira(s);
    return s;
  }
  function norm(s, inp) {
    if (inp === 'en') return normEn(s);
    if (inp === 'kana') return normJa(s, true);
    if (inp === 'ja') return normJa(s, false);
    return normMath(s);
  }
  function splitSet(s) {
    const out = [];
    s.split(',').forEach(p => {
      p = p.replace(/^[a-z]=/, '');
      if (!p) return;
      if (p[0] === '±') { out.push(p.slice(1), '-' + p.slice(1)); }
      else out.push(p);
    });
    return out.sort().join(',');
  }
  function splitXY(s) {
    s = s.replace(/^\(|\)$/g, '');
    const parts = s.split(',').filter(Boolean);
    const vars = ['x', 'y', 'z'];
    return parts.map((p, i) => (/^[a-z]=/.test(p) ? p : vars[i] + '=' + p)).sort().join(',');
  }
  // check a user answer against a question
  const UNIT_RE = /(g\/cm3|kg\/m3|g\/m3|n\/m2|hpa|pa|kwh|wh|km\/h|km\/s|m\/s|cm\/s|ma|kj|j|w|v|a|ω|ohm|n|c|%|kg|mg|g|cm3|cm2|cm|mm|km|m|秒後|秒間|秒|分間|分の1|分|時間|時|倍|回|個|hz|ml|l|度|年|日|光年|万km|億km|人|本|ppm|個体)$/;
  const numEq = (a, b) => { if (!/^-?\d+(\.\d+)?$/.test(a) || !/^-?\d+(\.\d+)?$/.test(b)) return false; return Math.abs(parseFloat(a) - parseFloat(b)) < 1e-9; };
  function check(q, user) {
    const inp = q.inp || 'math';
    let u = norm(user, inp);
    if (inp === 'num') { u = u.replace(/^約/, '').replace(UNIT_RE, '').replace(/^約/, ''); }
    if (!u) return false;
    if (inp === 'num') { for (const a of [ascii(q.a)].concat(q.acc || [])) { const na = norm(a, inp); if (u === na || numEq(u, na)) return true; } return false; }
    const acc = [ascii(q.a)].concat(q.acc || []);
    for (const a of acc) {
      const na = norm(a, inp);
      if (u === na) return true;
      if (inp === 'math') {
        if (q.cmp === 'set' && splitSet(u) === splitSet(na)) return true;
        if (q.cmp === 'xy' && splitXY(u) === splitXY(na)) return true;
        if (u.replace(/^[a-z]=/, '') === na.replace(/^[a-z]=/, '') && !q.cmp) return true;
      }
    }
    return false;
  }

  // ---------- html ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // light markup for trusted question text: ⟦a|b⟧ fraction, 〔x〕 underline, **b** bold, a⃗ vector, newline
  function fmt(s) {
    let h = esc(s == null ? '' : s);
    h = h.replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
    h = h.replace(/〔([^〕]*)〕/g, '<span class="ul">$1</span>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    // ベクトル a⃗・AB⃗：矢印の記号はフォントによって出ないので、CSS で矢印をかく
    h = h.replace(/([A-Z]{2}|[a-z])\u20D7/g, '<span class="vec">$1</span>');
    h = h.replace(/\n/g, '<br>');
    return h;
  }
  // plain text version of a question string (for compare / tts)
  const plain = s => String(s).replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '$1/$2').replace(/[〔〕]/g, '').replace(/\*\*/g, '');
  // ascii-ish version for answer checking: fractions with operators get parentheses
  const wrapP = t => (/[\s+−\-±]/.test(t.trim().replace(/^[−\-]/, '')) ? '(' + t + ')' : t);
  const ascii = s => String(s).replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, (m, a, b) => wrapP(a) + '/' + wrapP(b)).replace(/[〔〕]/g, '').replace(/\*\*/g, '');

  // ---------- dates ----------
  const pad = n => String(n).padStart(2, '0');
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
  function addDays(k, n) { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); }
  function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
  function fmtDur(ms, withSec) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    if (withSec) return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
    if (h) return h + '時間' + (m ? m + '分' : '');
    return m + '分';
  }
  function fmtClock(ms) {
    const t = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  // ---------- SHA-256（パスワードの確認用。端末の中だけで使う） ----------
  const K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function utf8(str) { const s = unescape(encodeURIComponent(String(str))); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function sha256(str) {
    const m = utf8(str); const l = m.length; const n = ((l + 9 + 63) >> 6) << 6; const b = new Uint8Array(n); b.set(m); b[l] = 0x80;
    const bits = l * 8; b[n - 4] = bits >>> 24; b[n - 3] = (bits >>> 16) & 255; b[n - 2] = (bits >>> 8) & 255; b[n - 1] = bits & 255; b[n - 5] = Math.floor(l / 0x20000000) & 255;
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]; const w = new Array(64);
    const rr = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) { const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  // パスワード → 確認用の値（ソルトつきでくり返す）
  function pwHash(pw, salt) { let h = sha256(salt + ':' + pw); for (let i = 0; i < 1500; i++) h = sha256(h + salt); return h; }
  function newSalt() {
    const a = new Uint8Array(16);
    try { (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); }); } catch (e) { a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); }); }
    return Array.from(a).map(x => x.toString(16).padStart(2, '0')).join('');
  }

  // ---------- storage ----------
  // 1) localStorage（本体＋30秒ごとのバックアップ） 2) IndexedDB のミラー 3) どれも使えないときはメモリ
  // アカウントごとに保存先を分ける（studygo.acc.<id>）。studygo.v1 はアカウント機能より前のデータ
  const LEGACY = 'studygo.v1', REG = 'studygo.accounts';
  let KEY = LEGACY, BAK = LEGACY + '.bak', IDBK = 'state';
  const IDB_NAME = 'studygo', IDB_STORE = 'kv';
  let mem = null, lastStr = null, lastBak = 0;
  const st = { local: true, idb: false, persisted: false, last: 0, err: '', restored: '' };
  const ls = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };
  const parseObj = s => { if (!s) return null; try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };

  let idbP = null, idbTimer = null, idbPending = null;
  function idb() {
    if (idbP) return idbP;
    idbP = new Promise(res => {
      try {
        if (typeof indexedDB === 'undefined') { res(null); return; }
        const rq = indexedDB.open(IDB_NAME, 1);
        rq.onupgradeneeded = () => { try { rq.result.createObjectStore(IDB_STORE); } catch (e) { /* exists */ } };
        rq.onsuccess = () => { st.idb = true; res(rq.result); };
        rq.onerror = () => res(null);
        rq.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
    return idbP;
  }
  async function flushIdb() {
    const p = idbPending; if (p === null) return; idbPending = null;
    const db = await idb(); if (!db) return;
    try { const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put(p[1], p[0]); tx.onerror = () => { st.idb = false; }; } catch (e) { st.idb = false; }
  }
  function idbPut(s) { idbPending = [IDBK, s]; clearTimeout(idbTimer); idbTimer = setTimeout(flushIdb, 1200); }
  async function idbGet(k) {
    const db = await idb(); if (!db) return null;
    return new Promise(res => {
      try { const rq = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(k); rq.onsuccess = () => res(rq.result === undefined ? null : rq.result); rq.onerror = () => res(null); } catch (e) { res(null); }
    });
  }
  function idbDel(k) { idb().then(db => { if (!db) return; try { db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).delete(k); } catch (e) { /* ignore */ } }); }
  function idbSet(k, v) { idb().then(db => { if (!db) return; try { db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(v, k); } catch (e) { /* ignore */ } }); }
  let regMem = null;

  const store = {
    status: st,
    get ok() { return st.local || st.idb; },
    // 使うアカウントを切りかえる（前のアカウントの未保存分は先に書き出す）
    use(id) {
      if (idbPending !== null) { clearTimeout(idbTimer); flushIdb(); }
      KEY = 'studygo.acc.' + id; BAK = KEY + '.bak'; IDBK = 'state:' + id;
      mem = null; lastStr = null; lastBak = 0; st.restored = ''; st.last = 0;
    },
    // アカウント機能より前のセーブデータ（引きつぎ用）
    legacy() {
      const L = ls(); let o = null;
      if (L) { try { o = parseObj(L.getItem(LEGACY)) || parseObj(L.getItem(LEGACY + '.bak')); } catch (e) { o = null; } }
      return o;
    },
    async legacyIdb() { return parseObj(await idbGet('state')); },
    dropLegacy() { const L = ls(); if (L) { try { L.removeItem(LEGACY); L.removeItem(LEGACY + '.bak'); } catch (e) { /* ignore */ } } idbDel('state'); },
    // アカウント一覧
    regLoad() { const L = ls(); let o = null; if (L) { try { o = parseObj(L.getItem(REG)); } catch (e) { o = null; } } return o || regMem; },
    async regLoadIdb() { return parseObj(await idbGet('accounts')); },
    regSave(o) { regMem = o; const s = JSON.stringify(o); const L = ls(); if (L) { try { L.setItem(REG, s); } catch (e) { /* ignore */ } } idbSet('accounts', s); },
    // ほかのアカウントのデータを消す
    removeAccount(id) { if (idbPending && idbPending[0] === 'state:' + id) { idbPending = null; clearTimeout(idbTimer); } const L = ls(); const k = 'studygo.acc.' + id; if (L) { try { L.removeItem(k); L.removeItem(k + '.bak'); } catch (e) { /* ignore */ } } idbDel('state:' + id); },
    // 同期読みこみ。本体がこわれていたらバックアップから
    load() {
      const L = ls(); if (!L) { st.local = false; return mem; }
      let o = null;
      try { o = parseObj(L.getItem(KEY)); } catch (e) { st.local = false; }
      if (!o) { try { o = parseObj(L.getItem(BAK)); if (o) st.restored = 'backup'; } catch (e) { /* ignore */ } }
      if (o) lastStr = JSON.stringify(o);
      return o || mem;
    },
    // IndexedDB にあるデータ（非同期）
    async loadIdb() { return parseObj(await idbGet(IDBK)); },
    // 保存。成功したら true
    save(obj) {
      mem = obj; obj._saved = Date.now();
      let s; try { s = JSON.stringify(obj); } catch (e) { st.err = 'stringify'; return false; }
      const L = ls(); let ok = false;
      if (L) {
        try {
          if (lastStr && lastStr !== s && Date.now() - lastBak > 30000) {
            try { L.setItem(BAK, lastStr); lastBak = Date.now(); } catch (e) { try { L.removeItem(BAK); } catch (e2) { /* ignore */ } }
          }
          L.setItem(KEY, s); ok = true; st.local = true; st.err = '';
        } catch (e) { st.local = false; st.err = (e && e.name) || 'error'; }
      } else st.local = false;
      lastStr = s; st.last = obj._saved;
      idbPut(s);
      return ok;
    },
    // ページを離れるときなど、すぐ書き出す
    flush() { if (idbPending !== null) { clearTimeout(idbTimer); flushIdb(); } },
    // ブラウザに「消さないで」とお願いする
    async persist() {
      try {
        if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
          st.persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
        }
      } catch (e) { /* ignore */ }
      return st.persisted;
    },
    clear() {
      mem = null; lastStr = null;
      const L = ls(); if (L) { try { L.removeItem(KEY); L.removeItem(BAK); } catch (e) { /* ignore */ } }
      idbPending = null; clearTimeout(idbTimer);
      idbDel(IDBK);
    }
  };

  Object.assign(SG, {
    hashStr, makeR, rnd, gcd, lcm, MINUS, N, P, D, F, fd, fa, term, ex, SQ, CU, sqrtSimp, sqrtStr,
    norm, normMath, normEn, normJa, toHira, check, esc, fmt, plain, ascii,
    dayKey, parseDay, addDays, daysBetween, fmtDur, fmtClock, pad, store, sha256, pwHash, newSalt
  });
})(SG);
