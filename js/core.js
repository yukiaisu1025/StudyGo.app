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
  function check(q, user) {
    const inp = q.inp || 'math';
    const u = norm(user, inp);
    if (!u) return false;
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
  // light markup for trusted question text: ⟦a|b⟧ fraction, 〔x〕 underline, **b** bold, newline
  function fmt(s) {
    let h = esc(s == null ? '' : s);
    h = h.replace(/⟦([^|⟧]+)\|([^⟧]+)⟧/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
    h = h.replace(/〔([^〕]*)〕/g, '<span class="ul">$1</span>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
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

  // ---------- storage (falls back to memory) ----------
  const KEY = 'studygo.v1';
  let mem = null;
  const store = {
    ok: true,
    load() {
      try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; }
      catch (e) { this.ok = false; return mem; }
    },
    save(obj) {
      mem = obj;
      try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) { this.ok = false; }
    },
    clear() { mem = null; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
  };

  Object.assign(SG, {
    hashStr, makeR, rnd, gcd, lcm, MINUS, N, P, D, F, fd, fa, term, ex, SQ, CU, sqrtSimp, sqrtStr,
    norm, normMath, normEn, normJa, toHira, check, esc, fmt, plain, ascii,
    dayKey, parseDay, addDays, daysBetween, fmtDur, fmtClock, pad, store
  });
})(SG);
