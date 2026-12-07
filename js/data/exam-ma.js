/* Study Go — 入試対策テスト（数学）
   問題はランダムにせず、いつも同じ順番（大問1 → 大問8）で出す。100点満点・45分。
   答えはアプリ内の数字キーボードで入力し、約分・根号・展開などが「いちばん簡単な形」かも採点する。 */
(function (SG) {
  'use strict';

  // ================= 数式の採点 =================
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const qadd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
  const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
  const decQ = w => { const [i, f = ''] = w.split('.'); return Q(+(i + f) || 0, Math.pow(10, f.length)); };

  // 多項式：{ キー: { c: 係数, m: { 文字: 指数 } } }（√k は文字 'r' + k として、簡単にせずにそのまま持つ）
  const mkey = mm => Object.keys(mm).sort().map(s => s + (mm[s] > 1 ? '^' + mm[s] : '')).join('*');
  const pc = q => (q.n === 0 ? {} : { '': { c: q, m: {} } });
  const ps = s => ({ [s]: { c: Q(1), m: { [s]: 1 } } });
  function padd(A, B) {
    const R = Object.assign({}, A);
    for (const k in B) {
      if (!R[k]) { R[k] = B[k]; continue; }
      const c = qadd(R[k].c, B[k].c);
      if (c.n === 0) delete R[k]; else R[k] = { c, m: R[k].m };
    }
    return R;
  }
  const pneg = A => { const R = {}; for (const k in A) R[k] = { c: Q(-A[k].c.n, A[k].c.d), m: A[k].m }; return R; };
  function pmul(A, B) {
    let R = {};
    for (const i in A) for (const j in B) {
      const mm = Object.assign({}, A[i].m);
      for (const s in B[j].m) mm[s] = (mm[s] || 0) + B[j].m[s];
      R = padd(R, { [mkey(mm)]: { c: qmul(A[i].c, B[j].c), m: mm } });
    }
    return R;
  }
  const ppow = (A, e) => { let R = pc(Q(1)); for (let i = 0; i < e; i++) R = pmul(R, A); return R; };
  const constQ = A => { const ks = Object.keys(A); if (!ks.length) return Q(0); return ks.length === 1 && ks[0] === '' ? A[''].c : null; };
  const canon = A => Object.keys(A).sort().map(k => `${k}=${A[k].c.n}/${A[k].c.d}`).join('|') || '0';
  const VARS = 'xyab';

  const normIn = s => String(s || '')
    .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[−－ー–—‐]/g, '-').replace(/[×・·＊]/g, '*').replace(/[÷／]/g, '/').replace(/＋/g, '+')
    .replace(/（/g, '(').replace(/）/g, ')').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/\s+/g, '').toLowerCase();

  function lex(s) {
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        const w = s.slice(i, j); if (!/^(\d+(\.\d+)?|\.\d+)$/.test(w)) throw new Error('num');
        t.push({ k: 'n', v: w }); i = j; continue;
      }
      if (VARS.includes(c)) { t.push({ k: 's', v: c }); i++; continue; }
      if ('+-*/^()√'.includes(c)) { t.push({ k: c }); i++; continue; }
      throw new Error('char');
    }
    return t;
  }
  // 構文木をつくる。かっこ・分数・累乗・√・かけ算の省略（2x、2(x+1)、5√2 など）に対応
  function parse(src) {
    const t = lex(normIn(src)); let p = 0;
    const peek = () => t[p];
    const eat = k => { if (t[p] && t[p].k === k) { p++; return true; } return false; };
    const startsAtom = x => !!x && (x.k === 'n' || x.k === 's' || x.k === '√' || x.k === '(');
    function expr() {
      const terms = []; let sg = 1;
      if (eat('-')) sg = -1; else eat('+');
      terms.push({ sg, n: term() });
      while (peek() && (peek().k === '+' || peek().k === '-')) { const s2 = t[p++].k === '-' ? -1 : 1; terms.push({ sg: s2, n: term() }); }
      return terms.length === 1 && terms[0].sg === 1 ? terms[0].n : { k: 'add', terms };
    }
    function term() {
      const fs = [{ op: '*', n: power() }];
      for (;;) {
        const x = peek();
        if (x && (x.k === '*' || x.k === '/')) { p++; fs.push({ op: x.k, n: power() }); } else if (startsAtom(x)) fs.push({ op: '*', n: power() }); else break;
      }
      return fs.length === 1 ? fs[0].n : { k: 'mul', fs };
    }
    function power() {
      let b = atom();
      while (eat('^')) { const e = peek(); if (!e || e.k !== 'n' || !/^[1-9]$/.test(e.v)) throw new Error('pow'); p++; b = { k: 'pow', b, e: +e.v }; }
      return b;
    }
    function atom() {
      const x = t[p++]; if (!x) throw new Error('end');
      if (x.k === 'n') return { k: 'num', v: x.v };
      if (x.k === 's') return { k: 'sym', v: x.v };
      if (x.k === '√') {
        const y = t[p];
        if (y && y.k === 'n' && /^\d+$/.test(y.v)) { p++; return { k: 'rt', v: +y.v }; }
        if (eat('(')) { const e = expr(); if (!eat(')')) throw new Error('par'); const q = constQ(evalP(e)); if (!q || q.d !== 1 || q.n < 0) throw new Error('rt'); return { k: 'rt', v: q.n }; }
        throw new Error('rt');
      }
      if (x.k === '(') { const e = expr(); if (!eat(')')) throw new Error('par'); return { k: 'par', n: e }; }
      if (x.k === '-') return { k: 'neg', n: power() };
      throw new Error('atom');
    }
    const r = expr(); if (p !== t.length) throw new Error('rest');
    return r;
  }
  function evalP(n) {
    switch (n.k) {
      case 'num': return pc(decQ(n.v));
      case 'sym': return ps(n.v);
      case 'rt': return n.v === 0 ? {} : ps('r' + n.v);
      case 'par': return evalP(n.n);
      case 'neg': return pneg(evalP(n.n));
      case 'pow': return ppow(evalP(n.b), n.e);
      case 'add': return n.terms.reduce((acc, x) => padd(acc, x.sg < 0 ? pneg(evalP(x.n)) : evalP(x.n)), {});
      case 'mul': return n.fs.reduce((acc, f) => {
        const v = evalP(f.n); if (f.op === '*') return pmul(acc, v);
        const q = constQ(v); if (!q || q.n === 0) throw new Error('div'); // 文字や√ではわらない
        return pmul(acc, pc(Q(q.d, q.n)));
      }, pc(Q(1)));
    }
    throw new Error('node');
  }
  const kids = n => (n.terms ? n.terms.map(x => x.n) : n.fs ? n.fs.map(x => x.n) : n.n ? [n.n] : n.b ? [n.b] : []);
  const every = (n, f) => f(n) && kids(n).every(c => every(c, f));
  const unwrap = n => (n.k === 'add' && n.terms.length === 1 && n.terms[0].sg < 0 ? n.terms[0].n : n.k === 'neg' ? n.n : n);
  // √の中はできるだけ小さい自然数に（√8 → 2√2、√4 → 2）
  const sqf = k => { if (k < 2) return false; for (let d = 2; d * d <= k; d++) if (k % (d * d) === 0) return false; return true; };
  const rootsOK = ast => every(ast, n => n.k !== 'rt' || sqf(n.v));
  const intContent = P => { let g = 0; for (const k in P) { if (P[k].c.d !== 1) return null; g = gcd(g, P[k].c.n); } return g; };
  // 分数は約分ずみで、分母は整数だけ（2/4・14x/8・(14x+10y)/8・3/√3 などは×）
  const fracOK = ast => every(ast, n => {
    if (n.k !== 'mul' || !n.fs.some(f => f.op === '/')) return true;
    let N = 1, D = 1;
    for (const f of n.fs) {
      const v = f.n;
      if (f.op === '/') { if (v.k !== 'num' || !/^\d+$/.test(v.v)) return false; D *= +v.v; continue; }
      if (v.k === 'num') { if (!/^\d+$/.test(v.v)) return false; N *= +v.v; } else if (v.k === 'par') { const g = intContent(evalP(v.n)); if (g === null) return false; N *= g || 1; }
    }
    return D > 1 && gcd(N, D) === 1;
  });
  const hasAdd = n => !every(n, x => x.k !== 'add' || x.terms.length < 2); // 2つ以上の項の和をふくむか
  // 展開ずみか：かっこが残ってよいのは (7x+5y)/4 のような形と、(−4) のような1つの項だけ
  const parOK = ast => {
    const r = unwrap(ast);
    const okTop = r.k === 'mul' && r.fs.some(f => f.op === '/') && r.fs.filter(f => f.op === '*').length === 1 && r.fs[0].n.k === 'par';
    return every(ast, n => n.k !== 'par' || !hasAdd(n.n) || (okTop && n === r.fs[0].n));
  };
  const termCount = ast => { const r = unwrap(ast); if (r.k === 'add') return r.terms.length; if (r.k === 'mul' && r.fs[0].n.k === 'par' && r.fs[0].n.n.k === 'add') return r.fs[0].n.n.terms.length; return 1; };
  // 因数分解：かっこの中は1次式で、共通因数が残っていないこと
  const facOK = ast => {
    const r = unwrap(ast); if (r.k === 'add') return false;
    const fs = r.k === 'mul' ? r.fs : [{ op: '*', n: r }];
    if (fs.some(f => f.op !== '*')) return false;
    return fs.every(({ n }) => {
      const b = n.k === 'pow' ? n.b : n;
      if (b.k === 'par' && hasAdd(b.n)) {
        const P = evalP(b.n); let deg1 = false;
        for (const k in P) { const mm = P[k].m; let d = 0; for (const s in mm) { if (!VARS.includes(s)) return false; d += mm[s]; } if (d > 1) return false; if (d === 1) deg1 = true; }
        return deg1 && intContent(P) === 1;
      }
      return !hasAdd(b);
    });
  };
  const model = b => {
    if (!b._m) { const P = evalP(parse(b.a)); b._m = { c: canon(P), n: Math.max(1, Object.keys(P).length) }; }
    return b._m;
  };
  // 生徒の答えを調べ、形が正しければ値を表す文字列を返す（形がだめなら null）
  function judge(b, s) {
    s = String(s || '').trim(); if (!s) return null;
    let ast, P;
    try { ast = parse(s); P = evalP(ast); } catch (e) { return null; }
    if (!rootsOK(ast)) return null;
    if (b.k === 'fac') { if (!facOK(ast)) return null; } else if (!b.free && (!fracOK(ast) || !parOK(ast) || termCount(ast) !== model(b).n)) return null;
    return canon(P);
  }
  function grade(it, a) {
    const arr = a || [];
    if (it.set) {
      const pool = it.bl.map(b => model(b).c);
      return it.bl.map((b, k) => { const g = judge(b, arr[k]); const j = g === null ? -1 : pool.indexOf(g); if (j < 0) return false; pool.splice(j, 1); return true; });
    }
    return it.bl.map((b, k) => judge(b, arr[k]) === model(b).c);
  }
  // 表示用：− や斜体の文字、√の横線
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const html = s => esc(s).replace(/-/g, '−').replace(/\*/g, '×').replace(/\^2/g, '²').replace(/[xyab]/g, '<i>$&</i>').replace(/√(\d+)/g, '√<span class="ov">$1</span>');
  const show = (it, vals) => {
    let f = it.f || '{1}';
    it.bl.forEach((b, k) => { const v = (vals || [])[k]; f = f.replace(`{${k + 1}}`, v ? `<span class="mxv">${html(v)}</span>` : '—'); });
    return `<span class="mx">${f}</span>`;
  };
  SG.examMath = { parse, evalP, judge, grade, html, show, canon };

  // ================= 問題文の数式・図 =================
  // m('2x^2 - [3|4]x')：[分子|分母] は分数、√12・√{a+b} は根号、^2 は指数、小文字は斜体
  function m(s) {
    let t = String(s).replace(/\*/g, '×').replace(/-/g, '−').replace(/[a-z]/g, '<i>$&</i>');
    t = t.replace(/√\{([^{}]*)\}/g, '<span class="mr">√<span>$1</span></span>').replace(/√(\d+)/g, '<span class="mr">√<span>$1</span></span>');
    let prev; do { prev = t; t = t.replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, '<span class="mf"><span>$1</span><span>$2</span></span>'); } while (t !== prev);
    t = t.replace(/\^(\d)/g, '<sup>$1</sup>');
    return `<span class="mx">${t}</span>`;
  }
  const sys = (a, b) => `<span class="msys"><span>${m(a)}</span><span>${m(b)}</span></span>`;
  const V = s => `<i class="mv">${s}</i>`;
  const g = s => `<span class="xg">${s}</span>`; // 解答欄のまとまり（とちゅうで改行しない）

  const nf = v => Math.round(v * 10) / 10;
  const pt = p => `${nf(p[0])} ${nf(p[1])}`;
  const ln = (a, b, c) => `<line x1="${nf(a[0])}" y1="${nf(a[1])}" x2="${nf(b[0])}" y2="${nf(b[1])}"${c ? ` class="${c}"` : ''}/>`;
  const poly = (ps2, c) => `<path d="M${ps2.map(pt).join(' L')}"${c ? ` class="${c}"` : ''}/>`;
  const tx = (p, s, o = {}) => `<text x="${nf(p[0] + (o.dx || 0))}" y="${nf(p[1] + (o.dy || 0))}" text-anchor="${o.a || 'middle'}"${o.c ? ` class="${o.c}"` : ''}>${s}</text>`;
  const dot = (p, r = 3) => `<circle cx="${nf(p[0])}" cy="${nf(p[1])}" r="${r}" class="dot"/>`;
  const fig = (w, h, body, label) => `<svg class="xfig" viewBox="0 0 ${nf(w)} ${nf(h)}" style="max-width:${nf(w)}px" role="img" aria-label="${label}">${body}</svg>`;
  const arrow = (p, dir) => { const [x, y] = p; const d = dir === 'r' ? [[x, y], [x - 8, y - 4], [x - 8, y + 4]] : [[x, y], [x - 4, y + 8], [x + 4, y + 8]]; return `<path d="M${d.map(pt).join(' L')} Z" class="dot"/>`; };
  // 角の印：P を頂点に Q1 → Q2 の小さいほうの角
  function angMark(P, Q1, Q2, r, label, lr, c) {
    const a1 = Math.atan2(Q1[1] - P[1], Q1[0] - P[0]), a2 = Math.atan2(Q2[1] - P[1], Q2[0] - P[0]);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
    const s = [P[0] + r * Math.cos(a1), P[1] + r * Math.sin(a1)], e = [P[0] + r * Math.cos(a1 + d), P[1] + r * Math.sin(a1 + d)];
    const mid = a1 + d / 2; const L = [P[0] + lr * Math.cos(mid), P[1] + lr * Math.sin(mid) + 4];
    return `<path d="M${pt(s)} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${pt(e)}" class="arc"/>` + tx(L, label, { c: c || '' });
  }
  const meet = (p1, p2, p3, p4) => {
    const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
    return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
  };

  // 放物線 y = ½x² と直線 y = x + 4（A(−2, 2)、B(4, 8)、C(0, 2)）
  const FIG_PARA = (() => {
    const s = 18, x0 = -5.6, x1 = 6.4, y0 = -1.8, y1 = 10.6, pad = 6;
    const X = x => (x - x0) * s + pad, Y = y => (y1 - y) * s + pad, P = (x, y) => [X(x), Y(y)];
    const curve = []; for (let x = -4.55; x <= 4.551; x += 0.13) curve.push(P(x, x * x / 2));
    const b = ln(P(x0, 0), P(x1, 0), 'ax') + arrow(P(x1, 0), 'r') + ln(P(0, y0), P(0, y1), 'ax') + arrow(P(0, y1), 'u') +
      tx(P(x1, 0), 'x', { dx: -4, dy: 16, c: 'it' }) + tx(P(0, y1), 'y', { dx: 12, dy: 10, c: 'it' }) + tx(P(0, 0), 'O', { dx: -9, dy: 15 }) +
      poly(curve) + ln(P(-5.6, -1.6), P(6.4, 10.4)) +
      dot(P(-2, 2)) + dot(P(4, 8)) + dot(P(0, 2)) +
      tx(P(-2, 2), 'A', { dx: -13, dy: -3 }) + tx(P(4, 8), 'B', { dx: 13, dy: 8 }) + tx(P(0, 2), 'C', { dx: 10, dy: 5 });
    return fig((x1 - x0) * s + pad * 2, (y1 - y0) * s + pad * 2, b, '放物線と直線のグラフ');
  })();

  // 円周角：∠AOB = 80°、∠BPC = 75°、∠x = ∠PBC
  const FIG_CIRC = (() => {
    const cx = 134, cy = 122, r = 104;
    const at = d => [cx + r * Math.cos(d * Math.PI / 180), cy - r * Math.sin(d * Math.PI / 180)];
    const lab = (d, s) => tx([cx + (r + 13) * Math.cos(d * Math.PI / 180), cy - (r + 13) * Math.sin(d * Math.PI / 180)], s, { dy: 5 });
    const O = [cx, cy], A = at(200), B = at(280), C = at(330), Pp = meet(A, C, O, B);
    const b = `<circle cx="${cx}" cy="${cy}" r="${r}"/>` + ln(O, A) + ln(O, B) + ln(A, C) + ln(B, C) + dot(O, 2.6) +
      lab(200, 'A') + lab(280, 'B') + lab(330, 'C') + tx(O, 'O', { dx: -2, dy: -9 }) + tx(Pp, 'P', { dx: -12, dy: 4 }) +
      angMark(O, A, B, 13, '80°', 27) + angMark(Pp, B, C, 13, '75°', 31) + angMark(B, Pp, C, 16, 'x', 27, 'it');
    return fig(268, 244, b, '円と角の図');
  })();

  // 長方形の折り返し：∠FEC = 28°
  const FIG_FOLD = (() => {
    const W = 250, H = 120, ec = 180, ex = 70, k = Math.PI / 180;
    const S = p => [p[0] + 24, 172 - p[1]];
    const A0 = [0, H], B0 = [0, 0], C0 = [W, 0], D0 = [W, H], E0 = [ex, 0], F0 = [W, ec * Math.tan(28 * k)], G0 = [ex + ec * Math.cos(56 * k), ec * Math.sin(56 * k)];
    const P0 = meet(E0, G0, A0, D0);
    const [A, B, C, D, E, F, G, P] = [A0, B0, C0, D0, E0, F0, G0, P0].map(S);
    const b = poly([A, B, E]) + poly([F, D, A]) + ln(E, F) + poly([E, G, F]) + poly([E, C, F], 'dash') +
      tx(A, 'A', { dx: -11, dy: 5 }) + tx(B, 'B', { dx: -11, dy: 5 }) + tx(C, 'C', { dx: 11, dy: 5 }) + tx(D, 'D', { dx: 11, dy: 5 }) +
      tx(E, 'E', { dy: 17 }) + tx(F, 'F', { dx: 11, dy: 5 }) + tx(G, 'G', { dy: -8 }) + tx(P, 'P', { dx: -10, dy: -6 }) +
      angMark(E, C, F, 30, '28°', 50) + angMark(F, D, G, 15, 'x', 24, 'it') + angMark(P, D, E, 13, 'y', 25, 'it');
    return fig(298, 196, b, '長方形を折り返した図');
  })();

  // 正方形の分割（1辺12cm）
  const figSq = diag => {
    const s = 14, X = x => 24 + x * s, Y = y => 18 + (12 - y) * s, P = (x, y) => [X(x), Y(y)];
    const pts = { A: [0, 12], B: [0, 0], C: [12, 0], D: [12, 12], E: [3, 12], F: [6, 12], G: [9, 12], H: [3, 0], I: [6, 0], J: [9, 0], K: [0, 8], L: [0, 4], M: [12, 8], N: [12, 4] };
    const off = { A: [-11, -3], B: [-11, 13], C: [11, 13], D: [11, -3], E: [0, -7], F: [0, -7], G: [0, -7], H: [0, 17], I: [0, 17], J: [0, 17], K: [-11, 5], L: [-11, 5], M: [11, 5], N: [11, 5] };
    let b = poly([P(0, 12), P(0, 0), P(12, 0), P(12, 12), P(0, 12)]) + poly([P(0, 8), P(3, 0), P(12, 8), P(6, 12), P(0, 8)], 'ac') + (diag ? ln(P(3, 0), P(6, 12), 'ac dash') : '');
    Object.keys(pts).forEach(n => { const p = P(...pts[n]); if ('ABCD'.indexOf(n) < 0) b += dot(p, 2.4); b += tx(p, n, { dx: off[n][0], dy: off[n][1] }); });
    return fig(24 * 2 + 12 * s, 18 + 12 * s + 26, b, '正方形ABCDと四角形KHMF');
  };

  // 箱ひげ図（31人・4種類のテスト）
  const BOX = { A: [30, 48, 66, 80, 95], B: [20, 36, 55, 70, 88], C: [25, 45, 60, 86, 98], D: [52, 64, 72, 82, 96] };
  const FIG_BOX = (() => {
    const Y = v => 22 + (100 - v) * 1.8, x0 = 40, x1 = 272;
    let b = tx([22, 12], '（点）', { c: 'sm' });
    for (let v = 0; v <= 100; v += 10) b += ln([x0, Y(v)], [x1, Y(v)], v === 0 ? '' : 'grid') + tx([x0 - 6, Y(v) + 4], v, { a: 'end', c: 'sm' });
    Object.keys(BOX).forEach((k, i) => {
      const [mn, q1, md, q3, mx] = BOX[k], cx = 72 + i * 56, w = 15;
      b += ln([cx, Y(mn)], [cx, Y(q1)]) + ln([cx, Y(q3)], [cx, Y(mx)]) + ln([cx - 8, Y(mn)], [cx + 8, Y(mn)]) + ln([cx - 8, Y(mx)], [cx + 8, Y(mx)]) +
        `<rect x="${cx - w}" y="${nf(Y(q3))}" width="${w * 2}" height="${nf(Y(q1) - Y(q3))}" class="box"/>` + ln([cx - w, Y(md)], [cx + w, Y(md)], 'bold') + tx([cx, Y(0) + 18], k);
    });
    return fig(284, 22 + 180 + 26, b, '4種類のテストの得点の箱ひげ図');
  })();

  const TABLE = `<table class="xtb mtb"><tr><th>階級（分）</th><th>度数（人）</th></tr>${[['0', '10', 4], ['10', '20', 9], ['20', '30', 11], ['30', '40', 10], ['40', '50', 6]].map(([a, b, n]) => `<tr><td>${a}以上 〜 ${b}未満</td><td>${n}</td></tr>`).join('')}<tr><th>計</th><th>40</th></tr></table>`;

  // ================= 大問 =================
  const one = a => [{ k: 'num', a }];
  const P1 = {
    title: '計算',
    inst: '次の計算をしなさい。',
    items: [
      { t: 'math', no: '(1)', q: m('-6 - (-14) + 3'), bl: one('11'), pt: 3,
        exp: 'ひく数の符号を変えてたし算にする。−6 + 14 + 3 = 11。' },
      { t: 'math', no: '(2)', q: m('3 * (-2)^2 - 3^2 * 2'), bl: one('-6'), pt: 3,
        exp: '累乗を先に計算する。(−2)² = 4、3² = 9 なので 3 × 4 − 9 × 2 = 12 − 18 = −6。' },
      { t: 'math', no: '(3)', q: m('[3|4] ÷ (-[9|8]) + [5|6]'), bl: one('1/6'), pt: 3,
        exp: 'わり算は逆数のかけ算にする。3/4 × (−8/9) = −2/3。−2/3 + 5/6 = −4/6 + 5/6 = 1/6。' },
      { t: 'math', no: '(4)', q: m('[18|√2] - √32'), bl: one('5√2'), pt: 3,
        exp: '分母を有理化すると 18/√2 = 18√2/2 = 9√2。√32 = √(16×2) = 4√2。9√2 − 4√2 = 5√2。' },
      { t: 'math', no: '(5)', q: m('[15x + 9y|6] - [3x + y|4]'), bl: [{ k: 'exp', a: '(7x+5y)/4' }], pt: 3,
        exp: '分母を12にそろえる。(30x + 18y)/12 − (9x + 3y)/12 = (21x + 15y)/12 = (7x + 5y)/4。7x/4 + 5y/4 と書いても正解。' },
      { t: 'math', no: '(6)', q: m('8x^2y * (-3xy^2) ÷ 6x^2y'), bl: [{ k: 'exp', a: '-4xy²' }], pt: 3,
        exp: '符号を先に決める（負の数が1つなので −）。8x²y × 3xy² ÷ 6x²y = (8 × 3 × x²y × xy²)/(6x²y) = 4xy²。答えは −4xy²。' }
    ]
  };
  const P2 = {
    title: '式の計算と方程式',
    inst: '次の各問いに答えなさい。',
    items: [
      { t: 'math', no: '(1)', q: `${m('2(x - 2)(3x + 1)')} を展開しなさい。`, bl: [{ k: 'exp', a: '6x²-10x-4' }], pt: 3,
        exp: '(x − 2)(3x + 1) = 3x² + x − 6x − 2 = 3x² − 5x − 2。これを2倍して 6x² − 10x − 4。' },
      { t: 'math', no: '(2)', q: `${m('2x^2y + 4xy - 30y')} を因数分解しなさい。`, bl: [{ k: 'fac', a: '2y(x+5)(x-3)' }], pt: 3,
        exp: 'まず共通因数 2y でくくる：2y(x² + 2x − 15)。かけて −15、たして 2 になる2つの数は 5 と −3 なので 2y(x + 5)(x − 3)。' },
      { t: 'math', no: '(3)', q: `1次方程式 ${m('0.08 - 0.12x = -0.28')} を解きなさい。`, f: `${V('x')} = {1}`, bl: one('3'), pt: 3,
        exp: '両辺を100倍して 8 − 12x = −28。−12x = −36 より x = 3。' },
      { t: 'math', no: '(4)', q: `連立方程式 ${sys('[2|3]x - [y + 1|2] = 1', '[x - 2|4] + [y + 1|3] = 3')} を解きなさい。`, f: g(`${V('x')} = {1}`) + g(`${V('y')} = {2}`), bl: [{ k: 'num', a: '6' }, { k: 'num', a: '5' }], pt: 3, full: true,
        exp: '上の式を6倍して 4x − 3(y + 1) = 6 → 4x − 3y = 9。下の式を12倍して 3(x − 2) + 4(y + 1) = 36 → 3x + 4y = 38。これを解くと x = 6、y = 5。（x・y 両方できて正解）' },
      { t: 'math', no: '(5)', q: `2次方程式 ${m('(x - 3)^2 = 4(x - 3)')} を解きなさい。`, f: `${V('x')} = {1} , {2}`, hint: '解は2つあります。順番はどちらが先でもかまいません。', bl: [{ k: 'num', a: '3' }, { k: 'num', a: '7' }], pt: 3, full: true, set: true,
        exp: 'x − 3 = A とおくと A² = 4A、A² − 4A = 0、A(A − 4) = 0 より A = 0, 4。x − 3 = 0, 4 なので x = 3, 7。両辺を (x − 3) でわると x = 3 が消えてしまうので注意。（2つとも正しくて正解）' },
      { t: 'math', no: '(6)', q: `${m('x + y = 6')}、${m('x - 2y = 3')} のとき、${m('x^2 - xy - 2y^2')} の値を求めなさい。`, bl: one('18'), pt: 3,
        exp: 'x² − xy − 2y² = (x − 2y)(x + y) と因数分解できるので、値は 3 × 6 = 18。' }
    ]
  };
  const P3 = {
    title: 'いろいろな問題',
    inst: '次の各問いに答えなさい。',
    items: [
      { t: 'math', no: '(1)', q: '2025 の正の約数は何個ありますか。', f: '{1} 個', bl: one('15'), pt: 3,
        exp: '2025 = 3⁴ × 5²。約数は「3を0〜4個」の5通りと「5を0〜2個」の3通りの組み合わせなので 5 × 3 = 15個。' },
      { t: 'math', no: '(2)', q: `${m('√300')} より小さい自然数は何個ありますか。`, f: '{1} 個', bl: one('17'), pt: 3,
        exp: '17² = 289、18² = 324 なので 17 < √300 < 18。√300 より小さい自然数は 1〜17 の17個。' },
      { t: 'math', no: '(3)', q: 'Aさんは毎朝、電車で駅に8時ちょうどに着き、駅から学校まで歩いて8時24分に学校に着きます。ある朝、電車が遅れて8時6分に駅に着いたので、いつもの1.5倍の速さで歩きました。Aさんは何時何分に学校に着きましたか。', f: '{1} 時 {2} 分', bl: [{ k: 'num', a: '8' }, { k: 'num', a: '22' }], pt: 3, full: true,
        exp: 'いつもは24分かかる。同じ道のりを1.5倍の速さで歩くと、かかる時間は 24 ÷ 1.5 = 16分。8時6分の16分後で8時22分。' },
      { t: 'math', no: '(4)', q: `Aの箱には 1, 2, 3, 4 の数字が書かれたボールが1個ずつ、Bの箱には 5, 6, 7 の数字が書かれたボールが1個ずつ入っています。それぞれの箱から1個ずつボールを取り出し、Aの箱のボールの数字を ${V('a')}、Bの箱のボールの数字を ${V('b')} とします。${m('[b|a]')} の値が整数になる確率を求めなさい。`, bl: one('5/12'), pt: 3,
        exp: '取り出し方は全部で 4 × 3 = 12通り。b/a が整数になるのは、a = 1 のとき b = 5, 6, 7 の3通り、a = 2 のとき b = 6、a = 3 のとき b = 6 の計5通り。よって 5/12。' },
      { t: 'math', no: '(5)', q: `下の図で、点A, B, Cは点Oを中心とする円の周上にあり、Pは線分ACと線分OBの交点です。${m('∠x')} の大きさを求めなさい。${FIG_CIRC}`, f: `∠${V('x')} = {1} °`, bl: one('65'), pt: 3,
        exp: '∠ACB は弧ABに対する円周角なので、中心角の半分で 80° ÷ 2 = 40°。△PBC の内角の和から ∠x = 180° − 75° − 40° = 65°。' },
      { t: 'math', no: '(6)', q: `下の度数分布表は、あるクラス40人の通学時間をまとめたものです。通学時間が30分未満の人数は、全体の何%ですか。${TABLE}`, f: '{1} %', bl: one('60'), pt: 3,
        exp: '30分未満は 4 + 9 + 11 = 24人。24 ÷ 40 = 0.6 なので 60%。' }
    ]
  };
  const ABCD = ['A', 'B', 'C', 'D'];
  const pick = (no, q, a, exp) => ({ t: 'slots', no, q, sl: [{ l: 'テスト', o: ABCD }], a: [a], pt: 2, exp });
  const P4 = {
    title: 'データの活用（箱ひげ図）',
    inst: '次の(1)〜(3)にあてはまるテストとして、もっとも適当なものをA〜Dから1つずつ選びなさい。',
    pl: '図',
    pas: `<p>下の図は、あるクラスで行った4種類のテストA, B, C, Dについて、生徒31人の得点のデータを箱ひげ図に表したものです。</p>${FIG_BOX}`,
    items: [
      pick('(1)', '四分位範囲がもっとも大きいテスト', 2,
        '四分位範囲は箱の長さ（第3四分位数 − 第1四分位数）。A：80 − 48 = 32、B：70 − 36 = 34、C：86 − 45 = 41、D：82 − 64 = 18 で、Cがもっとも大きい。'),
      pick('(2)', '得点が70点以上の生徒が16人以上いるテスト', 3,
        '31人の中央値は、得点の低いほうから16番目。中央値が70点以上なら、16番目〜31番目の16人が70点以上になる。中央値が70点以上なのはD（72点）だけ。'),
      pick('(3)', '得点が40点未満の生徒が8人以上いるテスト', 1,
        '第1四分位数は、低いほうの15人の中央値で、低いほうから8番目。これが40点未満なら、8人以上が40点未満になる。第1四分位数が40点未満なのはB（36点）だけ。')
    ]
  };
  const P5 = {
    title: '食塩水',
    inst: '次の文を読み、あとの各問いに答えなさい。',
    pl: '問題文',
    pas: `<p>10%の食塩水 ${V('x')} gが入った容器Aと、6%の食塩水300gが入った容器Bがあります。容器Bから100gの食塩水を取り出して容器Aに移したところ、容器Aの食塩水の濃度は9%になりました。</p>`,
    items: [
      { t: 'math', no: '(1)', q: `${V('x')} の値を求めなさい。`, f: `${V('x')} = {1}`, bl: one('300'), pt: 3,
        exp: '食塩の重さで式をつくる。0.1x + 100 × 0.06 = 0.09(x + 100) → 0.1x + 6 = 0.09x + 9 → 0.01x = 3 → x = 300。' },
      { t: 'math', no: '(2)', q: `さらに、容器Bに水を ${V('y')} g加えてよくかき混ぜたあと、100gを取り出して容器Aに移したところ、容器Aの食塩水の濃度は8%になりました。${V('y')} の値を求めなさい。`, f: `${V('y')} = {1}`, bl: one('100'), pt: 4,
        exp: '(1)のあと、Aは400gで食塩36g、Bは200gで食塩12g。Bに水 y g を加えると (200 + y)g で食塩12g。そこから100gを移すと、ふくまれる食塩は 12 × 100/(200 + y) g。Aは500gで濃度8%なので食塩は40g。36 + 1200/(200 + y) = 40 より 200 + y = 300、y = 100。' }
    ]
  };
  const P6 = {
    title: '関数（放物線と直線）',
    inst: '次の文を読み、あとの各問いに答えなさい。',
    pl: '問題文と図',
    pas: `<p>下の図のように、関数 ${m('y = [1|2]x^2')} のグラフと直線 ${m('y = ax + b')} が2点A, Bで交わっています。点A, Bの ${V('x')} 座標はそれぞれ −2, 4 です。また、点Cの座標は (0, 2) です。</p>${FIG_PARA}`,
    items: [
      { t: 'math', no: '(1)', q: `点Aの ${V('y')} 座標を求めなさい。`, bl: one('2'), pt: 3,
        exp: 'y = ½x² に x = −2 を代入して y = ½ × 4 = 2。' },
      { t: 'math', no: '(2)', q: `${V('a')}, ${V('b')} の値をそれぞれ求めなさい。`, f: g(`${V('a')} = {1}`) + g(`${V('b')} = {2}`), bl: [{ k: 'num', a: '1' }, { k: 'num', a: '4' }], pt: 3, full: true,
        exp: 'Bの y 座標は ½ × 4² = 8。A(−2, 2)、B(4, 8) を通るので、傾き a = (8 − 2)/(4 − (−2)) = 1。y = x + b に (4, 8) を代入して b = 4。（a・b 両方できて正解）' },
      { t: 'math', no: '(3)', q: `4点A, B, C, Pを頂点とする四角形が平行四辺形となるように点Pをとります。点Pの ${V('x')} 座標が負であるとき、点Pの座標を求めなさい。`, f: 'P ( {1} , {2} )', bl: [{ k: 'num', a: '-6' }, { k: 'num', a: '-4' }], pt: 3, full: true,
        exp: '平行四辺形の対角線は、それぞれの中点で交わる。Pの x 座標が負になるのは、ACとBPが対角線になる四角形ABCPのとき。ACの中点は (−1, 2) なので、BPの中点も (−1, 2)。P = (2 × (−1) − 4, 2 × 2 − 8) = (−6, −4)。' },
      { t: 'math', no: '(4)', q: `△ABCと△ABQの面積が等しくなるように、${V('y')} 軸の正の部分に点Cとは異なる点Qをとります。点Qの座標を求めなさい。`, f: 'Q ( {1} , {2} )', bl: [{ k: 'num', a: '0' }, { k: 'num', a: '6' }], pt: 4, full: true,
        exp: '直線ABと y 軸の交点を D(0, 4) とする。△ABC = ½ × CD × (4 − (−2)) = ½ × 2 × 6 = 6。△ABQ も 6 になるのは QD = 2 のとき。Q は C(0, 2) とは異なるので Q(0, 6)。' }
    ]
  };
  const SQ_TXT = '1辺の長さが12cmの正方形ABCDがあります。辺ADを4等分する点をA側から順にE, F, G、辺BCを4等分する点をB側から順にH, I, J、辺ABを3等分する点をA側から順にK, L、辺DCを3等分する点をD側から順にM, Nとします。';
  const P7 = {
    title: '平面図形',
    inst: '次の各問いに答えなさい。',
    items: [
      { t: 'math', no: '(1)', q: `下の図のように、長方形ABCDを、辺BC上の点Eと辺CD上の点Fを結ぶ線分EFを折り目として折り返したところ、点Cが点Gに移り、∠FEC = 28° になりました。線分EGと辺ADの交点をPとするとき、図の ∠${V('x')}、∠${V('y')} の大きさを求めなさい。${FIG_FOLD}`, f: g(`∠${V('x')} = {1} °`) + g(`∠${V('y')} = {2} °`), bl: [{ k: 'num', a: '56' }, { k: 'num', a: '124' }], pt: 2,
        exp: '折り返した角は等しいので ∠FEG = ∠FEC = 28°、∠GEC = 56°。△EFCで ∠EFC = 90° − 28° = 62°、∠EFG = 62° なので ∠x = 180° − 62° × 2 = 56°。AD // BC より錯角は等しいので ∠APE = ∠PEC = 56°、∠y = 180° − 56° = 124°。（1つ2点）' },
      { t: 'math', no: '(2)', q: `${SQ_TXT}四角形KHMFの面積を求めなさい。${figSq(false)}`, f: '{1} cm²', bl: one('72'), pt: 3,
        exp: '正方形の面積144cm²から、まわりの4つの直角三角形をひく。△AKF = ½ × 4 × 6 = 12、△KBH = ½ × 8 × 3 = 12、△HCM = ½ × 9 × 8 = 36、△MDF = ½ × 4 × 6 = 12。144 − (12 + 12 + 36 + 12) = 72cm²。' },
      { t: 'math', no: '(3)', q: `(2)の正方形で、四角形KHMFを線分HFで2つの三角形に分けます。△KHFと△MFHの面積の比を、もっとも簡単な整数の比で表しなさい。${figSq(true)}`, f: '△KHF : △MFH = {1} : {2}', bl: [{ k: 'num', a: '5' }, { k: 'num', a: '7' }], pt: 3, full: true,
        exp: '台形ABHFの面積は ½ × (6 + 3) × 12 = 54cm²。ここから △AKF と △KBH（どちらも12cm²）をひくと △KHF = 30cm²。△MFH = 72 − 30 = 42cm²。30 : 42 = 5 : 7。' }
    ]
  };
  const P8 = {
    title: '規則性',
    inst: '次の文を読み、あとの各問いに答えなさい。',
    pl: '問題文',
    pas: `<p>ある規則にしたがって、次のように数が並んでいます。2 を1番目の数、${m('[5|2]')} を2番目の数というように表します。</p><p class="mseq">${['2', '[5|2]', '3', '[10|3]', '[11|3]', '4', '[17|4]', '[18|4]', '[19|4]', '5', '[26|5]'].map(v => `<span>${m(v)},</span>`).join(' ')} <span>…</span></p>`,
    items: [
      { t: 'math', no: '(1)', q: '8 と 9 の間に並んでいる分数の和を求めなさい。', bl: one('119/2'), pt: 3,
        exp: '整数 n と n + 1 の間には、分母が n で、分子が n² + 1 から n² + n − 1 までの分数が (n − 1)個並ぶ。8 と 9 の間は 65/8, 66/8, …, 71/8 の7個で、和は (65 + 66 + … + 71)/8 = 476/8 = 119/2。' },
      { t: 'math', no: '(2)', q: '10 は何番目の数ですか。', f: '{1} 番目', bl: one('45'), pt: 3,
        exp: '10 より前には、整数 2〜9 の8個と、分数が 1 + 2 + … + 8 = 36個ある。よって10は 8 + 36 + 1 = 45番目。' },
      { t: 'math', no: '(3)', q: '50 番目の数を求めなさい。', bl: [{ k: 'num', a: '21/2', free: true }], pt: 4,
        exp: '10 が45番目なので、46番目から 101/10, 102/10, 103/10, 104/10, 105/10 と続く。50番目は 105/10 = 21/2。（105/10 のままでも正解）' }
    ]
  };

  // 公立高校入試問題（数学）でも同じ部品を使う
  SG.examMaKit = { m, sys, V, g, nf, pt, ln, poly, tx, dot, fig, arrow, angMark, meet };

  const parts = [P1, P2, P3, P4, P5, P6, P7, P8].map((p, i) => Object.assign({ no: i + 1 }, p));
  SG.EXAMS = (SG.EXAMS || []).concat([{
    id: 'ma-mock-1', sub: 'ma', cat: 'mock', title: '私立公立高校入試対策問題（数学）', short: '入試対策（数学）',
    min: 45, total: 100, parts
  }]);
})(SG);
