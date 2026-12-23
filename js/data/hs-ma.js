/* Study Go — 高校数学：数学Ⅰ・A・Ⅱ・B・Ⅲ・C
   単元は catalog.js の grade 8（高校）。問題数は下の COUNT で決まる */
(function (SG) {
  'use strict';
  const MG = SG.mathGen = SG.mathGen || {};
  const { gcd, F, N, fd, ex, sqrtSimp, sqrtStr } = SG;
  const MI = SG.MINUS;
  const COUNT = {};

  const uniq = a => Array.from(new Set(a));
  const nrm = s => SG.norm(SG.ascii(String(s)), 'math');
  // まちがいの選択肢：答えと同じ意味のものを除き、足りなければ数字を少し変えて3つにする
  function pad(a, ch, acc) {
    const seen = new Set([nrm(a)].concat((acc || []).map(nrm))); const out = [];
    (ch || []).map(String).forEach(c => { if (!c || /NaN|Infinity|undefined/.test(c)) return; const k = nrm(c); if (!seen.has(k)) { seen.add(k); out.push(c); } });
    const s = String(a), nums = [...s.matchAll(/\d+/g)];
    for (const t of [1, -1, 2, 'x2', 3, -2]) {
      for (const mm of nums) {
        if (out.length >= 3) break;
        const v = +mm[0], nv = t === 'x2' ? v * 2 : v + t; if (nv <= 0 && v !== 0) continue;
        const c = s.slice(0, mm.index) + nv + s.slice(mm.index + mm[0].length); const k = nrm(c);
        // 約分できる分数や √1・√4 のような形は、選択肢にしない
        if ([...c.matchAll(/⟦(\d+)\|(\d+)⟧/g)].some(f => gcd(+f[1], +f[2]) > 1) || [...c.matchAll(/√(\d+)/g)].some(f => sqrtSimp(+f[1]).k > 1 || +f[1] < 2)) continue;
        if (!seen.has(k)) { seen.add(k); out.push(c); }
      }
    }
    return out;
  }
  // 記述式でも答えられる問題（数字・式をキーで入力）
  const S = v => (typeof v === 'number' ? N(+v.toFixed(4)) : String(v));
  const M = o => { const a = S(o.a); return Object.assign({ inp: 'math' }, o, { a, ch: pad(a, (o.ch || []).map(S), o.acc) }); };
  // 選ぶだけの問題
  const C = o => { const a = S(o.a); return Object.assign({ inp: 'math' }, o, { mode: 'choice', a, ch: pad(a, (o.ch || []).map(S), o.acc) }); };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', n: 'ⁿ' };
  const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
  const pw = (v, n) => (n === 0 ? '' : n === 1 ? v : v + sup(n));
  const lin = (a, b, v) => ex([[a, v || 'x'], [b, '']]);
  const pr = (s) => (/^[−-]|[ +−]/.test(s.trim()) ? `(${s})` : s);
  // 有理数の係数つきの式
  function rterm(n, d, v, first) {
    const f = F(n, d); if (f.n === 0) return '';
    const neg = f.n < 0, an = Math.abs(f.n);
    const c = f.d === 1 ? ((an === 1 && v) ? '' : String(an)) : `⟦${an}|${f.d}⟧`;
    if (first) return (neg ? MI : '') + c + v;
    return (neg ? ' ' + MI + ' ' : ' + ') + c + v;
  }
  function rpoly(terms) { let s = ''; terms.forEach(([n, d, v]) => { s += rterm(n, d, v, s === ''); }); return s || '0'; }
  // (num/den)√r を表示
  function rad(num, den, r) {
    if (!num || !r) return '0';
    const s = sqrtSimp(r); num *= s.k; r = s.r;
    const f = F(num, den); const neg = f.n < 0, an = Math.abs(f.n);
    if (r === 1) return fd(f.n, f.d);
    const top = (an === 1 ? '' : an) + '√' + r;
    return (neg ? MI : '') + (f.d === 1 ? top : `⟦${top}|${f.d}⟧`);
  }
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const nPr = (n, r) => { let v = 1; for (let k = 0; k < r; k++) v *= n - k; return v; };
  const nCr = (n, r) => (r < 0 || r > n ? 0 : nPr(n, r) / fact(r));
  const sortN = a => a.slice().sort((x, y) => x - y);
  const setStr = a => (a.length ? `{${sortN(a).join(', ')}}` : '∅');
  const pt = (x, y) => `(${N(x)}, ${N(y)})`;
  const dec = v => N(+(+v).toFixed(4));
  // 上つき・下つきの文字（累乗・積分の上端下端など）
  const SUPM = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻', '+': '⁺', n: 'ⁿ', x: 'ˣ', k: 'ᵏ', e: 'ᵉ', t: 'ᵗ', '(': '⁽', ')': '⁾', ' ': '' };
  const SUBM = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '-': '₋', '−': '₋', '+': '₊', '=': '₌', n: 'ₙ', k: 'ₖ', x: 'ₓ', e: 'ₑ', ' ': '' };
  const sp = s => String(s).split('').map(c => (c in SUPM ? SUPM[c] : c)).join('');
  const sb = s => String(s).split('').map(c => (c in SUBM ? SUBM[c] : c)).join('');
  const pe = (base, e) => (e === 1 ? base : base + sp(N(e)));
  // (n/d)π の表示と、入力で認める書き方
  function pf(n, d) { const f = F(n, d); if (f.n === 0) return '0'; const sg = f.n < 0 ? MI : '', an = Math.abs(f.n), top = (an === 1 ? '' : an) + 'π'; return sg + (f.d === 1 ? top : `⟦${top}|${f.d}⟧`); }
  function pacc(n, d) { const f = F(n, d), sg = f.n < 0 ? '-' : '', an = Math.abs(f.n); if (f.d === 1) return [sg + an + 'π']; return [`${sg}${an}/${f.d}π`, `${sg}${an}π/${f.d}`]; }
  // 複素数 p + qi
  function cx(p, q) { if (q === 0) return N(p); const qs = (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'i'; if (p === 0) return (q < 0 ? MI : '') + qs; return N(p) + (q < 0 ? ' − ' : ' + ') + qs; }
  // c√r（r は平方因数なし）
  function rn(c, r) { if (c === 0) return '0'; if (r === 1) return N(c); return (c === 1 ? '' : c === -1 ? MI : N(c)) + '√' + r; }
  // (a√ra) + (b√rb)i
  function cxr(a, ra, b, rb) {
    const re = a === 0 ? '' : rn(a, ra); if (b === 0) return re || '0';
    const ab = Math.abs(b), ims = (ab === 1 ? '' : ab) + (rb === 1 ? '' : '√' + rb + ' ') + 'i';
    if (!re) return (b < 0 ? MI : '') + ims; return re + (b < 0 ? ' − ' : ' + ') + ims;
  }
  const pk = (arr, m) => arr[m % arr.length];
  const reg = (id, K, n, fn) => { MG[id] = function (i, R) { return fn(i % K, Math.floor(i / K), R, i); }; COUNT[id] = n; };

  // ================= 数学Ⅰ =================
  reg('h-m1-num', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.int(1, 4), c = R.int(1, 3), b = R.nz(-7, 7), d = R.nz(-7, 7);
      const A = a * c, B = a * d + b * c, Cc = b * d;
      const q = `(${lin(a, b)})(${lin(c, d)})`;
      return M({ tag: '展開', q: `次の式を展開しなさい。\n${q}`, a: ex([[A, 'x²'], [B, 'x'], [Cc, '']]), ch: [ex([[A, 'x²'], [a * d - b * c, 'x'], [Cc, '']]), ex([[A, 'x²'], [B, 'x'], [-Cc, '']]), ex([[A, 'x²'], [-B, 'x'], [Cc, '']]), ex([[A + 1, 'x²'], [B, 'x'], [Cc, '']])], hint: '分配法則で、4つのかけ算をたそう…', exp: `${q} = ${ex([[A, 'x²'], [B, 'x'], [Cc, '']])}（x の係数は ${a} × ${pr(N(d))} + ${pr(N(b))} × ${c} = ${N(B)}）` });
    }
    if (k === 1) {
      let a, b, c, d;
      do { a = R.int(1, 3); c = R.int(2, 3); b = R.nz(-5, 5); d = R.nz(-5, 5); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || a * d + b * c === 0);
      const A = a * c, B = a * d + b * c, Cc = b * d;
      const f1 = `(${lin(a, b)})`, f2 = `(${lin(c, d)})`;
      return M({ tag: '因数分解（たすきがけ）', q: `次の式を因数分解しなさい。\n${ex([[A, 'x²'], [B, 'x'], [Cc, '']])}`, a: f1 + f2, acc: [f2 + f1], ch: [`(${lin(a, -b)})(${lin(c, -d)})`, `(${lin(a, d)})(${lin(c, b)})`, `(${lin(a, -d)})(${lin(c, -b)})`], hint: 'x² の係数と定数項を、たすきがけで組み合わせよう…', exp: `${f1}${f2} を展開すると ${ex([[A, 'x²'], [B, 'x'], [Cc, '']])} になる。` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const a = R.nz(-4, 4);
        const ans = ex([[1, 'x³'], [3 * a, 'x²'], [3 * a * a, 'x'], [a * a * a, '']]);
        return M({ tag: '3乗の展開', q: `次の式を展開しなさい。\n(${lin(1, a)})³`, a: ans, ch: [ex([[1, 'x³'], [a, 'x²'], [a * a, 'x'], [a * a * a, '']]), ex([[1, 'x³'], [a * a * a, '']]), ex([[1, 'x³'], [-3 * a, 'x²'], [3 * a * a, 'x'], [-a * a * a, '']])], hint: '(a + b)³ = a³ + 3a²b + 3ab² + b³ を使おう…', exp: `(a + b)³ = a³ + 3a²b + 3ab² + b³ より ${ans}` });
      }
      const p = R.int(2, 5), s = R.sign();
      const q = `x³ ${s > 0 ? '+' : MI} ${p * p * p}`;
      const ans = s > 0 ? `(x + ${p})(x² ${MI} ${p}x + ${p * p})` : `(x ${MI} ${p})(x² + ${p}x + ${p * p})`;
      return C({ tag: '3乗の因数分解', q: `次の式を因数分解しなさい。\n${q}`, a: ans, ch: s > 0 ? [`(x + ${p})(x² + ${p}x + ${p * p})`, `(x ${MI} ${p})(x² + ${p}x + ${p * p})`, `(x + ${p})³`] : [`(x ${MI} ${p})(x² ${MI} ${p}x + ${p * p})`, `(x + ${p})(x² ${MI} ${p}x + ${p * p})`, `(x ${MI} ${p})³`], hint: 'a³ + b³ = (a + b)(a² − ab + b²)、a³ − b³ = (a − b)(a² + ab + b²) だよ…', exp: `${p * p * p} = ${p}³ だから、公式より ${ans}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        const p = R.pick([2, 3, 5, 6, 7]), kk = R.int(1, 4) * R.pick([1, p]);
        const ans = rad(kk, p, p);
        return M({ tag: '分母の有理化', q: `次の式の分母を有理化しなさい。\n⟦${kk}|√${p}⟧`, a: ans, ch: [`√${p}`, rad(kk, 1, p), rad(1, p, p), rad(kk + 1, p, p)], hint: '分母と分子に √ をかけよう…', exp: `⟦${kk}|√${p}⟧ = ⟦${kk === 1 ? '' : kk}√${p}|${p}⟧${ans === `⟦${kk === 1 ? '' : kk}√${p}|${p}⟧` ? '' : ` = ${ans}`}` });
      }
      const b = R.pick([2, 3, 5, 6]), a = b + 1;
      const A = sqrtStr(a), B = sqrtStr(b);
      return C({ tag: '分母の有理化', q: `次の式の分母を有理化しなさい。\n⟦1|${A} ${MI} ${B}⟧`, a: `${A} + ${B}`, ch: [`${A} ${MI} ${B}`, `⟦${A} + ${B}|2⟧`, `${B} ${MI} ${A}`], hint: '分母と分子に、分母の符号を変えた式をかけよう…', exp: `分母と分子に ${A} + ${B} をかけると、分母は ${a} − ${b} = 1 になる。答えは ${A} + ${B}` });
    }
    if (k === 4) {
      const a = R.nz(-5, 5), b = R.int(1, 6);
      if (m % 2 === 0) {
        return M({ tag: '絶対値を含む方程式', q: `方程式 |${lin(1, -a)}| = ${b} を解きなさい。`, a: `x = ${N(a - b)}, ${N(a + b)}`, cmp: 'set', ch: [`x = ${N(a + b)}`, `x = ${N(-a - b)}, ${N(b - a)}`, `x = ${N(a - b)}`], hint: '|A| = b のとき A = ±b だよ…', exp: `${lin(1, -a)} = ±${b} より x = ${N(a - b)}, ${N(a + b)}` });
      }
      return M({ tag: '絶対値を含む不等式', q: `不等式 |${lin(1, -a)}| < ${b} を解きなさい。`, a: `${N(a - b)} < x < ${N(a + b)}`, ch: [`x < ${N(a - b)}, ${N(a + b)} < x`, `${N(-a - b)} < x < ${N(b - a)}`, `x < ${N(a + b)}`], hint: '|A| < b は −b < A < b と同じ…', exp: `${MI}${b} < ${lin(1, -a)} < ${b} より ${N(a - b)} < x < ${N(a + b)}` });
    }
    if (k === 5) {
      let a, c; do { a = R.nz(-5, 6); c = R.nz(-5, 6); } while (a === c);
      const e = a - c, ans = R.nz(-6, 6), b = R.int(-9, 9), d = b + e * ans;
      const strict = R.chance(0.5);
      const op = strict ? '>' : '≧', flip = strict ? '<' : '≦';
      const ansStr = e > 0 ? `x ${op} ${N(ans)}` : `x ${flip} ${N(ans)}`;
      const other = e > 0 ? `x ${flip} ${N(ans)}` : `x ${op} ${N(ans)}`;
      return M({ tag: '一次不等式', q: `不等式 ${lin(a, b)} ${op} ${lin(c, d)} を解きなさい。`, a: ansStr, ch: [other, e > 0 ? `x ${op} ${N(-ans)}` : `x ${flip} ${N(-ans)}`, e > 0 ? `x ${flip} ${N(-ans)}` : `x ${op} ${N(-ans)}`], hint: '負の数で両辺をわると、不等号の向きが変わるよ…', exp: `${ex([[e, 'x']])} ${op} ${N(d - b)} より ${ansStr}${e < 0 ? '（負の数でわったので不等号の向きが変わる）' : ''}` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const pairs = [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7], [2, 6], [3, 6], [5, 6], [6, 7]];
        const [a, b] = R.pick(pairs);
        const s = sqrtSimp(a * b);
        const ans = `${a + b} + ${2 * s.k === 1 ? '' : 2 * s.k}√${s.r}`;
        return M({ tag: '根号の計算', q: `次の式を計算しなさい。\n(√${a} + √${b})²`, a: ans, ch: [`${a + b}`, `${a + b} + √${a * b}`, `${a * b} + ${2 * s.k}√${s.r}`], hint: '(a + b)² = a² + 2ab + b² を使おう…', exp: `${a} + 2√${a * b} + ${b} = ${ans}` });
      }
      const r = R.pick([2, 3, 5]); let k1, k2, k3, c;
      do { k1 = R.int(1, 5); k2 = R.int(1, 5); k3 = R.int(1, 5); c = k1 + k2 - k3; } while (c === 0 || k1 === k2 || k3 === k1 || k3 === k2);
      const show = kk => (kk === 1 ? '' : kk) + '√' + r;
      const ans = c === 1 ? `√${r}` : c === -1 ? `${MI}√${r}` : `${N(c)}√${r}`;
      return M({ tag: '根号の計算', q: `次の式を計算しなさい。\n√${k1 * k1 * r} + √${k2 * k2 * r} ${MI} √${k3 * k3 * r}`, a: ans, ch: [`${N(k1 + k2 + k3)}√${r}`, `${N(c + 1)}√${r}`, `√${(k1 * k1 + k2 * k2 - k3 * k3) * r}`], hint: '√ の中を「□² × r」の形にして外に出そう…', exp: `${show(k1)} + ${show(k2)} − ${show(k3)} = ${ans}` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const pairs = [[3, 2], [5, 3], [7, 5], [5, 2], [7, 3], [6, 5], [7, 2], [6, 2]];
        const [a, b] = R.pick(pairs);
        return M({ tag: '対称式', q: `x = √${a} + √${b}、y = √${a} ${MI} √${b} のとき、x² + y² の値を求めなさい。`, a: 2 * (a + b), ch: [a + b, 4 * a, 2 * (a - b), 4 * (a + b)], hint: 'x² + y² = (x + y)² − 2xy を使おう…', exp: `x + y = 2√${a}、xy = ${a} − ${b} = ${a - b}。x² + y² = 4·${a} − 2·${a - b} = ${2 * (a + b)}` });
      }
      const t = R.int(3, 7);
      return M({ tag: '対称式', q: `x + ⟦1|x⟧ = ${t} のとき、x² + ⟦1|x²⟧ の値を求めなさい。`, a: t * t - 2, ch: [t * t, t * t + 2, 2 * t], hint: '(x + 1/x)² = x² + 2 + 1/x² だよ…', exp: `x² + 1/x² = (x + 1/x)² − 2 = ${t * t} − 2 = ${t * t - 2}` });
    }
    if (k === 8) {
      let ab; do { ab = R.int(10, 98); } while (ab % 11 === 0);
      const s = String(ab);
      return M({ tag: '循環小数', q: `循環小数 0.${s}${s}${s}…（${s} のくり返し）を分数で表しなさい。`, a: fd(ab, 99), ch: [fd(ab, 100), fd(ab, 90), fd(ab + 1, 99), fd(ab, 999)], hint: 'x = 0.' + s + s + '… とおいて、100x − x を考えよう…', exp: `100x − x = ${ab} より 99x = ${ab}。x = ${fd(ab, 99)}` });
    }
    const p = R.int(-4, 3), q = p + R.int(2, 6);
    const a1 = R.int(2, 4), b1 = R.int(-6, 6), c1 = a1 * p + b1;
    const a2 = R.pick([2, 3, 5]), b2 = R.int(-6, 6), c2 = a2 * q + b2;
    if (m % 2 === 0) {
      return M({ tag: '連立不等式', q: `連立不等式 ${lin(a1, b1)} > ${N(c1)}、${lin(a2, b2)} ≦ ${N(c2)} を同時に満たす整数 x の個数を求めなさい。`, a: q - p, ch: [q - p + 1, q - p - 1, q - p + 2], hint: 'それぞれ解いて、共通部分を数直線で考えよう…', exp: `x > ${N(p)} かつ x ≦ ${N(q)}。整数は ${N(p + 1)} から ${N(q)} までの ${q - p} 個` });
    }
    return M({ tag: '連立不等式', q: `連立不等式 ${lin(a1, b1)} > ${N(c1)}、${lin(a2, b2)} ≦ ${N(c2)} を解きなさい。`, a: `${N(p)} < x ≦ ${N(q)}`, ch: [`${N(p)} ≦ x < ${N(q)}`, `x < ${N(p)}`, `x ≦ ${N(q)}`], hint: 'それぞれの不等式を解いて、共通部分をとろう…', exp: `1つ目から x > ${N(p)}、2つ目から x ≦ ${N(q)}。共通部分は ${N(p)} < x ≦ ${N(q)}` });
  });

  const NS = ['必要条件であるが十分条件でない', '十分条件であるが必要条件でない', '必要十分条件である', '必要条件でも十分条件でもない'];
  const NSP = [
    ['x = 2', 'x² = 4', 1, 'x = 2 ⇒ x² = 4 は真。x² = 4 ⇒ x = 2 は偽（x = −2）'],
    ['x² = 9', 'x = 3', 0, 'x = 3 ⇒ x² = 9 は真。逆は偽（x = −3）'],
    ['x > 3', 'x > 1', 1, 'x > 3 ⇒ x > 1 は真。x > 1 ⇒ x > 3 は偽（x = 2）'],
    ['x > 1', 'x > 3', 0, 'x > 3 ⇒ x > 1 は真なので、p は q の必要条件'],
    ['xy = 0', 'x = 0', 0, 'x = 0 ⇒ xy = 0 は真。xy = 0 ⇒ x = 0 は偽（x = 1, y = 0）'],
    ['x = 0 かつ y = 0', 'x² + y² = 0', 2, '実数なら x² + y² = 0 ⇔ x = y = 0'],
    ['四角形が正方形', '四角形がひし形', 1, '正方形はすべてひし形。ひし形は正方形とは限らない'],
    ['四角形が長方形', '四角形が正方形', 0, '正方形はすべて長方形なので、q ⇒ p が真'],
    ['x + y > 0', 'x > 0 かつ y > 0', 0, 'q ⇒ p は真。p ⇒ q は偽（x = 3, y = −1）'],
    ['|x| < 1', 'x < 1', 1, '|x| < 1 ⇒ x < 1 は真。逆は偽（x = −5）'],
    ['n は 6 の倍数', 'n は 3 の倍数', 1, '6 の倍数は 3 の倍数。3 の倍数は 6 の倍数とは限らない（n = 3）'],
    ['x² > 0', 'x > 0', 0, 'x > 0 ⇒ x² > 0 は真。x² > 0 ⇒ x > 0 は偽（x = −1）'],
    ['△ABC が正三角形', '△ABC の3つの角が等しい', 2, '正三角形 ⇔ 3つの角が等しい'],
    ['x と y がともに有理数', 'x + y が有理数', 1, '逆は偽（x = √2, y = −√2）'],
    ['a = b', 'a² = b²', 1, '逆は偽（a = 1, b = −1）'],
    ['x = 1 または x = 2', 'x² − 3x + 2 = 0', 2, 'x² − 3x + 2 = (x − 1)(x − 2) = 0 ⇔ x = 1 または x = 2'],
    ['x ≦ 2', 'x < 2', 0, 'x < 2 ⇒ x ≦ 2 は真。x ≦ 2 ⇒ x < 2 は偽（x = 2）'],
    ['整数 n が奇数', 'n² が奇数', 2, 'n が奇数 ⇔ n² が奇数'],
    ['x > 2', 'x² > 4', 1, '逆は偽（x = −3）'],
    ['ac = bc', 'a = b', 0, 'a = b ⇒ ac = bc は真。逆は偽（c = 0 のとき）'],
    ['x > 0 かつ y > 0', 'xy > 0', 1, '逆は偽（x = −1, y = −1）'],
    ['x² + y² < 1', '|x| < 1', 1, 'x² + y² < 1 なら x² < 1。逆は偽（x = 0, y = 2）']
  ];
  const IFP = [
    ['x = 3', 'x ≠ 3', 'x² = 9', 'x² ≠ 9'],
    ['x > 2', 'x ≦ 2', 'x > 1', 'x ≦ 1'],
    ['n が 4 の倍数', 'n が 4 の倍数でない', 'n が偶数', 'n が奇数'],
    ['a = 0 かつ b = 0', 'a ≠ 0 または b ≠ 0', 'ab = 0', 'ab ≠ 0'],
    ['△ABC が正三角形', '△ABC が正三角形でない', '△ABC が二等辺三角形', '△ABC が二等辺三角形でない'],
    ['x < 1', 'x ≧ 1', 'x < 2', 'x ≧ 2'],
    ['n² が偶数', 'n² が奇数', 'n が偶数', 'n が奇数'],
    ['x = 1 かつ y = 2', 'x ≠ 1 または y ≠ 2', 'x + y = 3', 'x + y ≠ 3']
  ];
  const CEX = [
    ['x² = 4 ならば x = 2', 'x = −2', ['x = 2', 'x = 4', 'x = 0']],
    ['x² > 1 ならば x > 1', 'x = −2', ['x = 2', 'x = 1', 'x = 0']],
    ['xy > 0 ならば x > 0', 'x = −1, y = −1', ['x = 1, y = 1', 'x = 1, y = −1', 'x = 0, y = 2']],
    ['x + y が偶数ならば、x も y も偶数', 'x = 1, y = 3', ['x = 2, y = 4', 'x = 2, y = 3', 'x = 0, y = 0']],
    ['n が素数ならば、n は奇数', 'n = 2', ['n = 3', 'n = 9', 'n = 1']],
    ['x > 1 ならば x² > 4', 'x = 2', ['x = 3', 'x = 0', 'x = −3']],
    ['a² = b² ならば a = b', 'a = 1, b = −1', ['a = 1, b = 1', 'a = 2, b = 4', 'a = 0, b = 0']],
    ['x が有理数、y が無理数ならば、xy は無理数', 'x = 0, y = √2', ['x = 1, y = √2', 'x = 2, y = π', 'x = 1, y = 1']],
    ['四角形の4つの辺が等しいならば、その四角形は正方形', '1つの角が60°のひし形', ['正方形', '長方形', '台形']]
  ];
  const NEG = [
    ['すべての実数 x について x² ≧ 0', 'ある実数 x について x² < 0', ['すべての実数 x について x² < 0', 'ある実数 x について x² ≧ 0', 'すべての実数 x について x² ≦ 0']],
    ['ある自然数 n について n² = 2n', 'すべての自然数 n について n² ≠ 2n', ['ある自然数 n について n² ≠ 2n', 'すべての自然数 n について n² = 2n', 'ある自然数 n について n² < 2n']],
    ['x > 2 かつ y > 2', 'x ≦ 2 または y ≦ 2', ['x ≦ 2 かつ y ≦ 2', 'x < 2 または y < 2', 'x > 2 または y > 2']],
    ['x = 1 または y = 1', 'x ≠ 1 かつ y ≠ 1', ['x ≠ 1 または y ≠ 1', 'x = 1 かつ y = 1', 'x ≠ 1 かつ y = 1']],
    ['0 < x < 1', 'x ≦ 0 または x ≧ 1', ['x < 0 または x > 1', 'x ≦ 0 かつ x ≧ 1', '0 ≦ x ≦ 1']],
    ['すべての x について x + 1 > x', 'ある x について x + 1 ≦ x', ['すべての x について x + 1 ≦ x', 'ある x について x + 1 > x', 'すべての x について x + 1 < x']],
    ['ある x について x² − 2x + 2 ≦ 0', 'すべての x について x² − 2x + 2 > 0', ['ある x について x² − 2x + 2 > 0', 'すべての x について x² − 2x + 2 ≦ 0', 'ある x について x² − 2x + 2 < 0']]
  ];
  const SETC = [
    ['√2 が無理数であることを証明するとき、よく使う証明法はどれか。', '背理法', ['数学的帰納法', '具体例を1つ示す', '場合の数で数える']],
    ['命題「p ならば q」が真のとき、必ず真になるものはどれか。', '対偶「q でないならば p でない」', ['逆「q ならば p」', '裏「p でないならば q でない」', '逆と裏の両方']],
    ['命題が偽であることを示すには、どうすればよいか。', '反例を1つ示せばよい', ['すべての場合を調べる', '対偶が真であることを示す', '逆が偽であることを示す']],
    ['集合 A の要素がすべて集合 B の要素であるとき、記号でどう表すか。', 'A ⊂ B', ['A ∈ B', 'B ⊂ A', 'A ∩ B = ∅']],
    ['要素を1つももたない集合を何というか。', '空集合', ['全体集合', '部分集合', '補集合']],
    ['「n² が偶数ならば n は偶数」を、「n が奇数ならば n² は奇数」を示して証明する方法を何というか。', '対偶を利用した証明', ['背理法', '数学的帰納法', '反例']],
    ['有理数の説明として正しいものはどれか。', '整数 m と 0 でない整数 n で ⟦m|n⟧ と表せる数', ['小数で表せる数', '√ を使わずに書ける数', '正の数と 0']]
  ];
  reg('h-m1-set', 10, 60, (k, m, R) => {
    if (k === 0) {
      const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const A = R.sample(U, R.int(4, 5)), B = R.sample(U, R.int(4, 5));
      const inter = A.filter(x => B.includes(x)), uni = uniq(A.concat(B)), Ac = U.filter(x => !A.includes(x));
      const AcB = Ac.filter(x => B.includes(x));
      const t = m % 3;
      const ask = ['A ∩ B', 'A ∪ B', 'A の補集合 ∩ B'][t], ans = [inter, uni, AcB][t];
      return C({ tag: '集合', q: `全体集合 U = {1, 2, 3, …, 10} の部分集合 A = ${setStr(A)}、B = ${setStr(B)} について、${ask} を求めなさい。`, a: setStr(ans), ch: [setStr(inter), setStr(uni), setStr(AcB), setStr(Ac), setStr(B.filter(x => !A.includes(x)))], hint: '∩ は「どちらにも入っている」、∪ は「少なくとも一方に入っている」…', exp: `${ask} = ${setStr(ans)}` });
    }
    if (k === 1) {
      const [a, b] = R.pick([[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7]]);
      const n = R.pick([50, 60, 100, 120, 200]);
      const na = Math.floor(n / a), nb = Math.floor(n / b), nab = Math.floor(n / (a * b));
      if (m % 2 === 0) return M({ tag: '要素の個数', q: `1 から ${n} までの整数のうち、${a} の倍数または ${b} の倍数であるものは何個あるか。`, a: na + nb - nab, ch: [na + nb, nab, na + nb + nab], hint: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B) だよ…', exp: `${na} + ${nb} − ${nab} = ${na + nb - nab}（${a * b} の倍数を2回数えないようにひく）` });
      return M({ tag: '要素の個数', q: `1 から ${n} までの整数のうち、${a} の倍数でも ${b} の倍数でもないものは何個あるか。`, a: n - (na + nb - nab), ch: [na + nb - nab, n - na - nb, n - nab], hint: 'まず「a の倍数または b の倍数」の個数を求めて、全体からひこう…', exp: `${a} または ${b} の倍数は ${na} + ${nb} − ${nab} = ${na + nb - nab} 個。${n} − ${na + nb - nab} = ${n - (na + nb - nab)}` });
    }
    if (k === 2) {
      const [p, q, ans, why] = NSP[(m * 3 + 1) % NSP.length];
      return C({ tag: '必要条件・十分条件', q: `x, y, n は実数または整数とする。\np：${p}、q：${q}\np は q であるための何か。`, a: NS[ans], ch: NS, hint: '「p ⇒ q」が真なら、p は q の十分条件、q は p の必要条件…', exp: why + `。よって p は q であるための${NS[ans]}。` });
    }
    if (k === 3) {
      const [p, np, q, nq] = IFP[m % IFP.length];
      const forms = { 逆: `${q} ならば ${p}`, 裏: `${np} ならば ${nq}`, 対偶: `${nq} ならば ${np}` };
      const which = ['逆', '裏', '対偶'][(m + Math.floor(m / IFP.length)) % 3];
      return C({ tag: '逆・裏・対偶', q: `命題「${p} ならば ${q}」の${which}はどれか。`, a: forms[which], ch: Object.values(forms).concat([`${p} ならば ${q}`]), hint: '逆は入れかえ、裏は否定、対偶は入れかえて否定…', exp: `逆：${forms.逆}\n裏：${forms.裏}\n対偶：${forms.対偶}` });
    }
    if (k === 4) {
      const [s, a, ch] = CEX[m % CEX.length];
      return C({ tag: '反例', q: `命題「${s}」は偽である。反例として正しいものはどれか。`, a, ch, hint: '仮定は満たすのに、結論が成り立たない例をさがそう…', exp: `${a} のとき、仮定は成り立つが結論が成り立たない。` });
    }
    if (k === 5) {
      const [s, a, ch] = NEG[m % NEG.length];
      return C({ tag: '命題の否定', q: `「${s}」の否定はどれか。`, a, ch, hint: '「すべて」と「ある」、「かつ」と「または」が入れかわるよ…', exp: `否定は「${a}」。` });
    }
    if (k === 6) {
      const a = R.int(15, 30), b = R.int(12, 28), ab = R.int(4, Math.min(a, b) - 3), n = R.pick([50, 60, 80, 100].filter(x => x >= a + b - ab + 3));
      return M({ tag: 'ド・モルガンの法則', q: `全体集合 U の要素が ${n} 個、n(A) = ${a}、n(B) = ${b}、n(A ∩ B) = ${ab} のとき、「A の補集合 ∩ B の補集合」の要素の個数を求めなさい。`, a: n - (a + b - ab), ch: [n - a - b, a + b - ab, n - ab], hint: 'A の補集合 ∩ B の補集合 は、A ∪ B の補集合と同じ（ド・モルガンの法則）…', exp: `n(A ∪ B) = ${a} + ${b} − ${ab} = ${a + b - ab}。${n} − ${a + b - ab} = ${n - (a + b - ab)}` });
    }
    if (k === 7) {
      const n = R.int(3, 7);
      return M({ tag: '部分集合の個数', q: `要素が ${n} 個の集合の部分集合は、空集合と自分自身もふくめて何個あるか。`, a: 2 ** n, ch: [2 ** n - 1, n * n, 2 * n, 2 ** (n + 1)], hint: '1つ1つの要素について「入れる・入れない」の2通り…', exp: `2 を ${n} 回かけて 2${sup(n)} = ${2 ** n} 個` });
    }
    if (k === 8) {
      const a1 = R.int(-6, -1), b1 = a1 + R.int(2, 4), a2 = b1 + R.int(2, 4), b2 = a2 + R.int(2, 4);
      const inter = `${N(b1)} ≦ x ≦ ${N(a2)}`, uni = `${N(a1)} < x < ${N(b2)}`;
      const t = m % 2;
      return C({ tag: '集合と不等式', q: `A = {x | ${N(a1)} < x ≦ ${N(a2)}}、B = {x | ${N(b1)} ≦ x < ${N(b2)}} のとき、${t ? 'A ∪ B' : 'A ∩ B'} を求めなさい。`, a: t ? `{x | ${uni}}` : `{x | ${inter}}`, ch: [`{x | ${inter}}`, `{x | ${uni}}`, `{x | ${N(b1)} < x < ${N(a2)}}`, `{x | ${N(a1)} ≦ x ≦ ${N(b2)}}`], hint: '数直線に A と B をかいて考えよう…端の点が入るかどうかに注意…', exp: `A ∩ B = {x | ${inter}}、A ∪ B = {x | ${uni}}` });
    }
    const [q, a, ch] = SETC[m % SETC.length];
    return C({ tag: '命題と証明', q, a, ch, hint: '命題と証明のことばを思い出そう…', exp: `答え：${a}` });
  });

  reg('h-m1-quad', 10, 60, (k, m, R) => {
    const a = R.pick([1, 1, -1, 2, -2, 3]), p = R.nz(-5, 5), q = R.int(-6, 6);
    const f = ex([[a, 'x²'], [-2 * a * p, 'x'], [a * p * p + q, '']]);
    if (k === 0) return M({ tag: '頂点', q: `放物線 y = ${f} の頂点の座標を求めなさい。`, a: pt(p, q), ch: [pt(-p, q), pt(p, -q), pt(q, p), pt(-p, -q)], hint: '平方完成して y = a(x − p)² + q の形にしよう…', exp: `y = ${a === 1 ? '' : a === -1 ? MI : N(a)}(x ${p > 0 ? MI : '+'} ${Math.abs(p)})² ${q < 0 ? MI : '+'} ${Math.abs(q)} より、頂点は ${pt(p, q)}` });
    if (k === 1) return M({ tag: '軸', q: `放物線 y = ${f} の軸の方程式を求めなさい。`, a: `x = ${N(p)}`, ch: [`x = ${N(-p)}`, `x = ${N(q)}`, `x = ${N(2 * p)}`, `x = ${N(-q)}`], hint: '平方完成すると軸がわかるよ…', exp: `頂点は ${pt(p, q)} なので、軸は x = ${N(p)}` });
    if (k === 2) {
      const s = R.int(-4, 2), t = s + R.int(2, 5), c = R.int(-5, 5);
      const g = x => x * x - 2 * p * x + c;
      const inR = p >= s && p <= t;
      const mn = inR ? g(p) : Math.min(g(s), g(t)), mx = Math.max(g(s), g(t));
      const ask = m % 2 === 0;
      return M({ tag: '最大・最小', q: `関数 y = ${ex([[1, 'x²'], [-2 * p, 'x'], [c, '']])}（${N(s)} ≦ x ≦ ${N(t)}）の${ask ? '最小値' : '最大値'}を求めなさい。`, a: ask ? mn : mx, ch: [g(s), g(t), g(p), g(p) - 1].filter(v => v !== (ask ? mn : mx)), hint: '軸 x = ' + N(p) + ' が範囲の中にあるかどうかを見よう…', exp: `軸は x = ${N(p)}。${inR ? '軸は範囲の中にある。' : '軸は範囲の外にある。'}x = ${N(s)} のとき ${N(g(s))}、x = ${N(t)} のとき ${N(g(t))}${inR ? `、x = ${N(p)} のとき ${N(g(p))}` : ''}。${ask ? '最小値' : '最大値'}は ${N(ask ? mn : mx)}` });
    }
    if (k === 3) {
      let b = R.nz(-6, 6), c;
      if (m % 3 === 0) { b = 2 * R.nz(-3, 3); c = b * b / 4; } else c = R.int(-8, 10);
      const D = b * b - 4 * c, ans = D > 0 ? '2個' : D === 0 ? '1個' : '0個';
      return C({ tag: '判別式', q: `放物線 y = ${ex([[1, 'x²'], [b, 'x'], [c, '']])} と x 軸の共有点の個数を求めなさい。`, a: ans, ch: ['0個', '1個', '2個', '3個'], hint: '判別式 D = b² − 4ac の符号で決まるよ…', exp: `D = ${b * b} ${4 * c < 0 ? '+' : '−'} ${Math.abs(4 * c)} = ${N(D)}${D > 0 ? ' > 0 なので2個' : D === 0 ? ' なので1個（接する）' : ' < 0 なので0個'}` });
    }
    if (k === 4) {
      let b, c, d; do { b = R.nz(-4, 4); c = R.int(-6, 6); d = b * b - c; } while (d <= 1 || Number.isInteger(Math.sqrt(d)));
      const rt = sqrtStr(d);
      return M({ tag: '解の公式', q: `二次方程式 ${ex([[1, 'x²'], [2 * b, 'x'], [c, '']])} = 0 を解きなさい。`, a: `x = ${N(-b)} ± ${rt}`, ch: [`x = ${N(b)} ± ${rt}`, `x = ${N(-b)} ± ${d}`, `x = ${N(-2 * b)} ± ${rt}`], hint: 'x の係数が偶数のときは、x = −b′ ± √(b′² − ac) が使えるよ…', exp: `x = ${N(-b)} ± √(${b * b} − (${N(c)})) = ${N(-b)} ± ${rt}` });
    }
    if (k === 5) {
      let al = R.int(-5, 3), be = al + R.int(1, 6);
      const e = ex([[1, 'x²'], [-(al + be), 'x'], [al * be, '']]);
      const t = m % 4, ops = ['<', '>', '≦', '≧'], op = ops[t];
      const inside = t === 0 ? `${N(al)} < x < ${N(be)}` : t === 2 ? `${N(al)} ≦ x ≦ ${N(be)}` : null;
      const outside = t === 1 ? `x < ${N(al)}, ${N(be)} < x` : t === 3 ? `x ≦ ${N(al)}, ${N(be)} ≦ x` : null;
      const ans = inside || outside;
      return C({ tag: '二次不等式', q: `二次不等式 ${e} ${op} 0 を解きなさい。`, a: ans, ch: [`${N(al)} < x < ${N(be)}`, `x < ${N(al)}, ${N(be)} < x`, `${N(al)} ≦ x ≦ ${N(be)}`, `x ≦ ${N(al)}, ${N(be)} ≦ x`, `${N(-be)} < x < ${N(-al)}`], hint: '左辺を因数分解して、グラフが x 軸より上か下かを考えよう…', exp: `${al === 0 ? `x(${lin(1, -be)})` : be === 0 ? `x(${lin(1, -al)})` : `(${lin(1, -al)})(${lin(1, -be)})`} ${op} 0 より ${ans}` });
    }
    if (k === 6) {
      const A = R.pick([1, 2, 3, -1, -2]), P = R.nz(-4, 4), Q = R.nz(-5, 5);
      const vf = (pp, qq) => `y = ${A === 1 ? '' : A === -1 ? MI : N(A)}(x ${pp > 0 ? MI : '+'} ${Math.abs(pp)})² ${qq < 0 ? MI : '+'} ${Math.abs(qq)}`;
      return C({ tag: '平行移動', q: `放物線 y = ${A === 1 ? '' : A === -1 ? MI : N(A)}x² を、x 軸方向に ${N(P)}、y 軸方向に ${N(Q)} だけ平行移動した放物線の式はどれか。`, a: vf(P, Q), ch: [vf(-P, Q), vf(P, -Q), vf(-P, -Q)], hint: 'x 軸方向に p 動かすと x が x − p に変わるよ…', exp: `頂点が (0, 0) から ${pt(P, Q)} に移るので ${vf(P, Q)}` });
    }
    if (k === 7) {
      const A = R.nz(-3, 3), P = R.int(-3, 3), Q = R.int(-5, 5), r = P + R.nz(-2, 2), s = A * (r - P) ** 2 + Q;
      return M({ tag: '二次関数の決定', q: `頂点が ${pt(P, Q)} で、点 ${pt(r, s)} を通る放物線を y = a(x − p)² + q と表すとき、a の値を求めなさい。`, a: A, ch: [-A, A + 1, A * 2, s - Q], hint: 'y = a(x − p)² + q に頂点と通る点を代入しよう…', exp: `${N(s)} = a(${N(r)} − (${N(P)}))² + (${N(Q)}) より ${N(s - Q)} = ${(r - P) ** 2}a。a = ${N(A)}` });
    }
    if (k === 8) {
      let al = R.int(-6, 4), be = al + R.int(1, 7);
      return M({ tag: 'x 軸との共有点', q: `放物線 y = ${ex([[1, 'x²'], [-(al + be), 'x'], [al * be, '']])} と x 軸の共有点の x 座標を求めなさい。`, a: `x = ${N(al)}, ${N(be)}`, cmp: 'set', ch: [`x = ${N(-al)}, ${N(-be)}`, `x = ${N(al)}`, `x = ${N(al + be)}, ${N(al * be)}`], hint: 'y = 0 として二次方程式を解こう…', exp: `(${lin(1, -al)})(${lin(1, -be)}) = 0 より x = ${N(al)}, ${N(be)}` });
    }
    const b = R.nz(-5, 5);
    if (m % 2 === 0) return M({ tag: '重解の条件', q: `二次方程式 ${ex([[1, 'x²'], [2 * b, 'x']])} + k = 0 が重解をもつような定数 k の値を求めなさい。`, a: b * b, ch: [-b * b, 2 * b, 4 * b * b], hint: '判別式 D = 0 のとき重解…', exp: `D/4 = ${b * b} − k = 0 より k = ${b * b}` });
    return M({ tag: '常に成り立つ不等式', q: `すべての実数 x について ${ex([[1, 'x²'], [2 * b, 'x']])} + k > 0 が成り立つような定数 k の値の範囲を求めなさい。`, a: `k > ${b * b}`, ch: [`k < ${b * b}`, `k ≧ ${b * b}`, `k > ${N(-b * b)}`], hint: 'グラフが x 軸より常に上にある条件 → 判別式 D < 0…', exp: `D/4 = ${b * b} − k < 0 より k > ${b * b}` });
  });

  const TV = {
    sin: { 0: '0', 30: '⟦1|2⟧', 45: '⟦1|√2⟧', 60: '⟦√3|2⟧', 90: '1', 120: '⟦√3|2⟧', 135: '⟦1|√2⟧', 150: '⟦1|2⟧', 180: '0' },
    cos: { 0: '1', 30: '⟦√3|2⟧', 45: '⟦1|√2⟧', 60: '⟦1|2⟧', 90: '0', 120: MI + '⟦1|2⟧', 135: MI + '⟦1|√2⟧', 150: MI + '⟦√3|2⟧', 180: MI + '1' },
    tan: { 0: '0', 30: '⟦1|√3⟧', 45: '1', 60: '√3', 120: MI + '√3', 135: MI + '1', 150: MI + '⟦1|√3⟧', 180: '0' }
  };
  const TVALL = uniq(Object.values(TV.sin).concat(Object.values(TV.cos), Object.values(TV.tan)));
  const ALT = { '⟦1|√2⟧': ['√2/2'], [MI + '⟦1|√2⟧']: ['-√2/2'], '⟦1|√3⟧': ['√3/3'], [MI + '⟦1|√3⟧']: ['-√3/3'] };
  reg('h-m1-trig', 10, 60, (k, m, R) => {
    if (k === 0) {
      const fn = R.pick(['sin', 'cos', 'tan']); const angs = Object.keys(TV[fn]); const t = R.pick(angs);
      const a = TV[fn][t];
      return C({ tag: '三角比の値', q: `${fn} ${t}° の値を求めなさい。`, a, ch: R.shuffle(TVALL.filter(v => v !== a)).slice(0, 5), hint: '単位円や、30°・45°・60° の直角三角形を思い出そう…', exp: `${fn} ${t}° = ${a}` });
    }
    if (k === 1) {
      const [x, y, r] = R.pick([[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17], [24, 7, 25]]);
      const obt = m % 3 === 2;
      const ask = m % 2 === 0 ? 'cos' : 'tan';
      const ans = ask === 'cos' ? fd(obt ? -x : x, r) : fd(obt ? -y : y, x);
      return M({ tag: '三角比の相互関係', q: `${obt ? '90° < θ < 180°' : '0° < θ < 90°'} で sin θ = ${fd(y, r)} のとき、${ask} θ の値を求めなさい。`, a: ans, acc: [], ch: [fd(obt ? x : -x, r), fd(y, x), fd(x, y), fd(obt ? y : -y, x), fd(x, r)], hint: 'sin²θ + cos²θ = 1 を使おう…θ が鈍角なら cos θ は負…', exp: `cos²θ = 1 − ${fd(y * y, r * r)} = ${fd(x * x, r * r)}。cos θ = ${fd(obt ? -x : x, r)}、tan θ = sin θ / cos θ = ${fd(obt ? -y : y, x)}` });
    }
    if (k === 2) {
      const b = R.int(2, 8), c = R.int(2, 8), A = R.pick([60, 120]);
      const a2 = A === 60 ? b * b + c * c - b * c : b * b + c * c + b * c;
      const wrong = A === 60 ? b * b + c * c + b * c : b * b + c * c - b * c;
      return M({ tag: '余弦定理', q: `△ABC で b = ${b}、c = ${c}、A = ${A}° のとき、a を求めなさい。`, a: sqrtStr(a2), ch: [sqrtStr(wrong), sqrtStr(b * b + c * c), String(b + c), sqrtStr(a2 + 1)], hint: 'a² = b² + c² − 2bc cos A だよ…', exp: `a² = ${b * b} + ${c * c} − 2·${b}·${c}·cos ${A}° = ${a2}。a = ${sqrtStr(a2)}` });
    }
    if (k === 3) {
      const A = R.pick([30, 45, 60, 90, 120, 135, 150]), Rr = R.int(2, 9);
      const side = A === 30 || A === 150 ? String(Rr) : A === 45 || A === 135 ? rad(Rr, 1, 2) : A === 60 || A === 120 ? rad(Rr, 1, 3) : String(2 * Rr);
      if (m % 2 === 0) return M({ tag: '正弦定理', q: `△ABC で a = ${side}、A = ${A}° のとき、外接円の半径 R を求めなさい。`, a: Rr, ch: [2 * Rr, rad(Rr, 1, 2), rad(Rr, 1, 3), Rr + 1], hint: '⟦a|sin A⟧ = 2R（正弦定理）…', exp: `2R = ${side} ÷ sin ${A}° = ${2 * Rr}。R = ${Rr}` });
      return M({ tag: '正弦定理', q: `△ABC の外接円の半径が ${Rr}、A = ${A}° のとき、辺 a の長さを求めなさい。`, a: side, ch: [String(Rr), String(2 * Rr), rad(2 * Rr, 1, 3), rad(2 * Rr, 1, 2), rad(Rr, 1, 3)], hint: 'a = 2R sin A だよ…', exp: `a = 2·${Rr}·sin ${A}° = ${side}` });
    }
    if (k === 4) {
      const A = R.pick([30, 45, 60, 90, 120, 135, 150]), b = R.int(2, 9), c = R.int(2, 9);
      const S = A === 30 || A === 150 ? fd(b * c, 4) : A === 90 ? fd(b * c, 2) : A === 45 || A === 135 ? rad(b * c, 4, 2) : rad(b * c, 4, 3);
      return M({ tag: '三角形の面積', q: `△ABC で b = ${b}、c = ${c}、A = ${A}° のとき、面積 S を求めなさい。`, a: S, ch: [fd(b * c, 2), String(b * c), rad(b * c, 4, 3), rad(b * c, 4, 2), fd(b * c, 4)], hint: 'S = ⟦1|2⟧bc sin A だよ…', exp: `S = ⟦1|2⟧·${b}·${c}·sin ${A}° = ${S}` });
    }
    if (k === 5) {
      const [a, b, c, A] = R.pick([[7, 5, 8, 60], [7, 3, 8, 60], [7, 3, 5, 120], [13, 7, 8, 120], [13, 8, 15, 60], [19, 5, 16, 120], [14, 6, 10, 120], [5, 3, 4, 90], [13, 5, 12, 90]]);
      const cosv = A === 60 ? '⟦1|2⟧' : A === 120 ? MI + '⟦1|2⟧' : '0';
      return M({ tag: '余弦定理（角）', q: `△ABC で a = ${a}、b = ${b}、c = ${c} のとき、角 A の大きさを求めなさい。`, a: `${A}°`, ch: ['30°', '45°', '60°', '90°', '120°', '135°', '150°'], hint: 'cos A = ⟦b² + c² − a²|2bc⟧ を計算しよう…', exp: `cos A = (${b * b} + ${c * c} − ${a * a}) ÷ ${2 * b * c} = ${cosv}。A = ${A}°` });
    }
    if (k === 6) {
      const [p, q] = R.pick([[1, 2], [1, 3], [2, 3], [1, 5], [3, 4], [1, 4], [2, 5], [4, 5]]);
      const ans = fd(p * p - q * q, 2 * q * q);
      return M({ tag: 'sin θ + cos θ', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin θ cos θ の値を求めなさい。`, a: ans, ch: [fd(p * p + q * q, 2 * q * q), fd(p * p - q * q, q * q), fd(q * q - p * p, 2 * q * q)], hint: '両辺を2乗して、sin²θ + cos²θ = 1 を使おう…', exp: `1 + 2 sin θ cos θ = ${fd(p * p, q * q)} より sin θ cos θ = ${ans}` });
    }
    if (k === 7) {
      const t = R.pick([2, 3, 4]), s = 1 + t * t;
      const ask = m % 2 === 0;
      const cosA = `⟦1|√${s}⟧`, sinA = `⟦${t}|√${s}⟧`;
      return C({ tag: '1 + tan²θ', q: `0° < θ < 90° で tan θ = ${t} のとき、${ask ? 'cos θ' : 'sin θ'} の値を求めなさい。`, a: ask ? cosA : sinA, ch: [ask ? sinA : cosA, `⟦1|${s}⟧`, `⟦${t}|${s}⟧`, `⟦1|${t}⟧`], hint: '1 + tan²θ = ⟦1|cos²θ⟧ を使おう…', exp: `⟦1|cos²θ⟧ = 1 + ${t * t} = ${s} より cos θ = ${cosA}、sin θ = tan θ cos θ = ${sinA}` });
    }
    if (k === 8) {
      const ph = R.pick([100, 110, 130, 140, 160, 170]), fn = R.pick(['sin', 'cos', 'tan']), b = 180 - ph;
      const ans = fn === 'sin' ? `sin ${b}°` : `${MI}${fn} ${b}°`;
      return C({ tag: '180° − θ の三角比', q: `${fn} ${ph}° を、0° から 90° までの角の三角比で表しなさい。`, a: ans, ch: [`sin ${b}°`, `${MI}sin ${b}°`, `cos ${b}°`, `${MI}cos ${b}°`, `tan ${b}°`, `${MI}tan ${b}°`], hint: 'sin(180° − θ) = sin θ、cos(180° − θ) = −cos θ、tan(180° − θ) = −tan θ…', exp: `${fn} ${ph}° = ${fn}(180° − ${b}°) = ${ans}` });
    }
    const [a, b, c, r] = R.pick([[3, 4, 5, 1], [5, 12, 13, 2], [8, 15, 17, 3], [7, 24, 25, 3], [6, 8, 10, 2], [9, 12, 15, 3], [20, 21, 29, 6]]);
    return M({ tag: '内接円の半径', q: `3辺の長さが ${a}、${b}、${c} の直角三角形の内接円の半径 r を求めなさい。`, a: r, ch: [r + 1, fd(a * b, 2), fd(c, 2)], hint: '面積 S = ⟦1|2⟧r(a + b + c) を使おう…', exp: `S = ⟦1|2⟧ × ${a} × ${b} = ${a * b / 2}。${a * b / 2} = ⟦1|2⟧ × r × ${a + b + c} より r = ${r}` });
  });

  reg('h-m1-data', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.pick([5, 6, 8]), mean = R.int(55, 80); let v, last;
      do { v = Array.from({ length: n - 1 }, () => R.int(mean - 20, mean + 20)); last = mean * n - v.reduce((s, x) => s + x, 0); } while (last < 30 || last > 100);
      v.push(last);
      const avg = v.reduce((s, x) => s + x, 0) / n;
      return M({ tag: '平均値', q: `次のデータの平均値を求めなさい。\n${v.join('、')}`, a: dec(avg), ch: [dec(avg + 1), dec(avg - 1), dec(sortN(v)[Math.floor(n / 2)])], hint: '合計 ÷ 個数…', exp: `合計 ${v.reduce((s, x) => s + x, 0)} ÷ ${n} = ${dec(avg)}` });
    }
    if (k === 1) {
      const n = R.pick([7, 8, 10]); const v = Array.from({ length: n }, () => R.int(1, 30)); const s = sortN(v);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      return M({ tag: '中央値', q: `次のデータの中央値を求めなさい。\n${v.join('、')}`, a: dec(med), ch: [dec(s[Math.floor(n / 2)] + 1), dec(v.reduce((a, b) => a + b, 0) / n), dec(s[Math.floor(n / 2) - 1])], hint: '小さい順に並べて、真ん中の値を見よう…個数が偶数なら真ん中2つの平均…', exp: `並べると ${s.join('、')}。中央値は ${dec(med)}` });
    }
    if (k === 2) {
      const mu = R.int(5, 20); let d;
      do { d = Array.from({ length: 4 }, () => R.int(-4, 4)); d.push(-d.reduce((a, b) => a + b, 0)); } while (Math.abs(d[4]) > 5 || d.every(x => x === 0));
      const v = d.map(x => mu + x); const varr = d.reduce((s, x) => s + x * x, 0) / 5;
      return M({ tag: '分散', q: `次の5個のデータの分散を求めなさい。\n${v.join('、')}`, a: dec(varr), ch: [dec(varr * 5 / 4), String(d.reduce((s, x) => s + x * x, 0)), dec(varr + 1)], hint: '平均を出して、（値 − 平均）² の平均を求めよう…', exp: `平均は ${mu}。偏差は ${d.map(N).join('、')}。偏差の2乗の合計 ${d.reduce((s, x) => s + x * x, 0)} ÷ 5 = ${dec(varr)}` });
    }
    if (k === 3) {
      const P = R.pick([[-2, -2, 2, 2], [-3, -1, 1, 3], [-2, 0, 0, 2], [-4, 0, 0, 4], [-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3], [-4, -2, 0, 2, 4], [-6, -2, 0, 2, 6], [-3, -3, -3, 3, 3, 3], [-1, -1, -1, 1, 1, 1]]);
      const mu = R.int(10, 50); const v = R.shuffle(P).map(x => mu + x); const varr = P.reduce((s, x) => s + x * x, 0) / P.length;
      return M({ tag: '標準偏差', q: `次のデータの標準偏差を求めなさい。\n${v.join('、')}`, a: sqrtStr(varr), ch: [String(varr), sqrtStr(varr + 1), sqrtStr(varr * 2)], hint: '標準偏差 = √分散…', exp: `平均は ${mu}、分散は ${varr}。標準偏差は ${sqrtStr(varr) === `√${varr}` ? '' : `√${varr} = `}${sqrtStr(varr)}` });
    }
    if (k === 4) {
      const n = R.pick([8, 9]); const s = sortN(Array.from({ length: n }, () => R.int(1, 40)));
      const h = Math.floor(n / 2); const lo = s.slice(0, h), hi = s.slice(n - h);
      const md = a => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
      const q1 = md(lo), q3 = md(hi);
      return M({ tag: '四分位範囲', q: `次のデータの四分位範囲を求めなさい。\n${s.join('、')}`, a: dec(q3 - q1), ch: [dec(s[n - 1] - s[0]), dec(q3), dec((q3 - q1) / 2)], hint: '四分位範囲 = 第3四分位数 − 第1四分位数…', exp: `第1四分位数 ${dec(q1)}、第3四分位数 ${dec(q3)}。${dec(q3)} − ${dec(q1)} = ${dec(q3 - q1)}` });
    }
    if (k === 5) {
      const [r, ans] = R.pick([[0.92, '強い正の相関がある'], [0.85, '強い正の相関がある'], [-0.9, '強い負の相関がある'], [-0.86, '強い負の相関がある'], [0.03, 'ほとんど相関がない'], [-0.05, 'ほとんど相関がない'], [0.4, '弱い正の相関がある'], [-0.38, '弱い負の相関がある']]);
      return C({ tag: '相関係数', q: `2つの変量 x, y の相関係数が ${N(r)} であった。x と y の関係として最も適切なものはどれか。`, a: ans, ch: ['強い正の相関がある', '強い負の相関がある', 'ほとんど相関がない', '弱い正の相関がある', '弱い負の相関がある'], hint: '相関係数は −1 から 1。1 に近いほど強い正、−1 に近いほど強い負の相関…', exp: `r = ${N(r)} なので「${ans}」` });
    }
    if (k === 6) {
      const sx = R.int(2, 10), sy = R.int(2, 10), r = R.pick([0.2, 0.4, 0.5, 0.6, 0.8, -0.5, -0.8, -0.4]);
      const sxy = +(r * sx * sy).toFixed(2);
      return M({ tag: '相関係数の計算', q: `変量 x, y の標準偏差がそれぞれ ${sx}、${sy}、共分散が ${N(sxy)} のとき、相関係数を求めなさい。`, a: dec(r), ch: [dec(-r), dec(sxy / sx), dec(r / 2)], hint: '相関係数 r = ⟦共分散|(x の標準偏差)(y の標準偏差)⟧…', exp: `r = ${N(sxy)} ÷ (${sx} × ${sy}) = ${dec(r)}` });
    }
    if (k === 7) {
      const a = R.nz(-4, 5), b = R.int(-10, 10), mx = R.int(10, 60), vx = R.pick([4, 9, 16, 25]);
      const t = m % 3;
      if (t === 0) return M({ tag: '変量の変換', q: `変量 x の平均値が ${mx} のとき、y = ${lin(a, b)} で定まる変量 y の平均値を求めなさい。`, a: a * mx + b, ch: [a * mx, mx + b, a * mx - b], hint: 'y = ax + b なら、平均も a 倍して b をたす…', exp: `${a} × ${mx} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a * mx + b)}` });
      if (t === 1) return M({ tag: '変量の変換', q: `変量 x の分散が ${vx} のとき、y = ${lin(a, b)} で定まる変量 y の分散を求めなさい。`, a: a * a * vx, ch: [Math.abs(a) * vx, a * a * vx + b, a * vx + b], hint: '分散は a² 倍になり、b をたしても変わらない…', exp: `${a}² × ${vx} = ${a * a * vx}` });
      return M({ tag: '変量の変換', q: `変量 x の標準偏差が ${Math.sqrt(vx)} のとき、y = ${lin(a, b)} で定まる変量 y の標準偏差を求めなさい。`, a: Math.abs(a) * Math.sqrt(vx), ch: [a * a * Math.sqrt(vx), a * Math.sqrt(vx) + b, Math.sqrt(vx)].filter(x => x !== Math.abs(a) * Math.sqrt(vx)), hint: '標準偏差は |a| 倍…', exp: `|${N(a)}| × ${Math.sqrt(vx)} = ${Math.abs(a) * Math.sqrt(vx)}` });
    }
    if (k === 8) {
      const q1 = R.int(20, 40), iqr = 2 * R.int(4, 12), q3 = q1 + iqr;
      const up = m % 2 === 0;
      return M({ tag: '外れ値', q: `第1四分位数が ${q1}、第3四分位数が ${q3} のデータで、「(第1四分位数) − 1.5 ×（四分位範囲）以下、または (第3四分位数) + 1.5 ×（四分位範囲）以上」の値を外れ値とする。${up ? '上側' : '下側'}の外れ値の基準となる値を求めなさい。`, a: up ? q3 + 1.5 * iqr : q1 - 1.5 * iqr, ch: up ? [q3 + iqr, q3 + 2 * iqr, q3 + 1.5 * q1] : [q1 - iqr, q1 - 2 * iqr, q1 - 0.5 * iqr], hint: '四分位範囲 = Q3 − Q1 から始めよう…', exp: `四分位範囲は ${iqr}。${up ? `${q3} + 1.5 × ${iqr} = ${N(q3 + 1.5 * iqr)}` : `${q1} − 1.5 × ${iqr} = ${N(q1 - 1.5 * iqr)}`}` });
    }
    const T = [
      ['ある主張が正しいかどうかを、確率をもとに判断する方法を何というか。', '仮説検定', ['標本調査', '全数調査', '相関']],
      ['「表と裏の出る確率は等しい」という仮説のもとで、実際の結果が起こる確率が基準の5%より小さかった。どう判断するか。', '仮説は正しくなかったと判断する', ['仮説は正しいと判断する', '何も判断できない', '基準を10%に変える']],
      ['実際の結果が起こる確率が基準の5%より大きかった。どう判断するか。', '仮説が正しくないとはいえない', ['仮説は正しくないと判断する', '仮説は必ず正しい', '基準を1%に変える']],
      ['データの散らばりの大きさを表す値はどれか。', '標準偏差', ['平均値', '中央値', '最頻値']],
      ['2つの変量の間に、一方が増えるともう一方も増える傾向があることを何というか。', '正の相関', ['負の相関', '外れ値', '分散']]
    ];
    if (m % 2 === 0) { const n = R.int(4, 8); return M({ tag: '仮説検定', q: `表と裏が出る確率がどちらも ⟦1|2⟧ のコインを ${n} 回投げるとき、${n} 回とも表が出る確率を求めなさい。`, a: fd(1, 2 ** n), ch: [fd(1, 2 * n), fd(1, 2 ** (n - 1)), fd(n, 2 ** n)], hint: '⟦1|2⟧ を何回かけるかな…', exp: `(⟦1|2⟧)${sup(n)} = ${fd(1, 2 ** n)}` }); }
    const [q, a, ch] = T[Math.floor(m / 2) % T.length];
    return C({ tag: '仮説検定・データ', q, a, ch, hint: 'データの分析のことばを思い出そう…', exp: `答え：${a}` });
  });

  // ================= 数学A =================
  const CENTERS = [['3つの辺の垂直二等分線の交点', '外心'], ['3つの内角の二等分線の交点', '内心'], ['3つの中線の交点', '重心'], ['3つの頂点から対辺に引いた垂線の交点', '垂心'], ['外接円の中心', '外心'], ['内接円の中心', '内心'], ['1つの内角の二等分線と、他の2つの外角の二等分線の交点', '傍心']];
  const POLY = [['正四面体', 4, 6, 4], ['立方体（正六面体）', 8, 12, 6], ['正八面体', 6, 12, 8], ['正十二面体', 20, 30, 12], ['正二十面体', 12, 30, 20], ['三角柱', 6, 9, 5], ['五角柱', 10, 15, 7], ['四角錐', 5, 8, 5], ['六角錐', 7, 12, 7], ['六角柱', 12, 18, 8]];
  reg('h-ma-geo', 10, 60, (k, m, R) => {
    if (k === 0) {
      let a, b, c, t;
      for (let tr = 0; tr < 40; tr++) {
        b = R.int(3, 12); c = R.int(3, 12); if (b === c) continue;
        t = (b + c) / gcd(c, b + c); const cand = []; for (let x = t; x < b + c; x += t) if (x > Math.abs(b - c)) cand.push(x);
        if (cand.length) { a = R.pick(cand); break; }
      }
      if (!a) { b = 6; c = 3; a = 6; }
      const bd = a * c / (b + c);
      return M({ tag: '角の二等分線と比', q: `△ABC で AB = ${c}、AC = ${b}、BC = ${a} とする。∠A の二等分線と辺 BC の交点を D とするとき、BD の長さを求めなさい。`, a: dec(bd), ch: [dec(a * b / (b + c)), dec(a / 2), dec(bd + 1)], hint: 'BD : DC = AB : AC だよ…', exp: `BD : DC = ${c} : ${b} より BD = ${a} × ⟦${c}|${b + c}⟧ = ${dec(bd)}` });
    }
    if (k === 1) {
      const t = R.int(2, 9), askAG = m % 2 === 0;
      return M({ tag: '重心', q: `△ABC の重心を G、辺 BC の中点を M とする。AM = ${3 * t} のとき、${askAG ? 'AG' : 'GM'} の長さを求めなさい。`, a: askAG ? 2 * t : t, ch: askAG ? [t, fd(3 * t, 2), 3 * t] : [2 * t, fd(3 * t, 2), 3 * t], hint: '重心は中線を 2 : 1 に内分するよ…', exp: `AG : GM = 2 : 1 より AG = ${2 * t}、GM = ${t}` });
    }
    if (k === 2) {
      const [d, n] = CENTERS[m % CENTERS.length];
      if (Math.floor(m / CENTERS.length) % 2 === 0) return C({ tag: '三角形の五心', q: `三角形の「${d}」を何というか。`, a: n, ch: ['外心', '内心', '重心', '垂心', '傍心'], hint: '外心・内心・重心・垂心・傍心のちがいを整理しよう…', exp: `${d}は${n}。` });
      return C({ tag: '三角形の五心', q: `三角形の${n}の説明として正しいものはどれか。`, a: d, ch: CENTERS.filter(x => x[1] !== n).map(x => x[0]), hint: '名前と作り方をセットで覚えよう…', exp: `${n}は「${d}」。` });
    }
    if (k === 3) {
      const x = R.int(55, 125);
      if (m % 2 === 0) return M({ tag: '円に内接する四角形', q: `円に内接する四角形 ABCD で ∠A = ${x}° のとき、∠C の大きさを求めなさい。`, a: `${180 - x}°`, ch: [`${x}°`, `${360 - x}°`, `${90 - Math.floor(x / 2)}°`], hint: '円に内接する四角形の向かい合う角の和は 180°…', exp: `∠A + ∠C = 180° より ∠C = ${180 - x}°` });
      return M({ tag: '円に内接する四角形', q: `円に内接する四角形 ABCD で ∠A = ${x}° のとき、頂点 C における外角の大きさを求めなさい。`, a: `${x}°`, ch: [`${180 - x}°`, `${2 * x > 180 ? 360 - 2 * x : 2 * x}°`, `${90}°`], hint: '内接四角形の外角は、それととなり合う内角の対角に等しい…', exp: `∠C = ${180 - x}° なので外角は ${x}°（∠A と等しい）` });
    }
    if (k === 4) {
      const x = R.int(25, 80);
      return M({ tag: '接弦定理', q: `円に点 A で接する直線 AT と弦 AB のつくる角 ∠BAT が ${x}° である。∠BAT の内側にある弧 AB に対する円周角 ∠ACB の大きさを求めなさい（C は弧 AB 以外の円周上の点）。`, a: `${x}°`, ch: [`${2 * x}°`, `${180 - x}°`, `${90 - x}°`], hint: '接線と弦のつくる角は、その角の内部にある弧に対する円周角に等しい（接弦定理）…', exp: `接弦定理より ∠ACB = ∠BAT = ${x}°` });
    }
    if (k === 5) {
      if (m % 2 === 0) {
        let pa, pb, pc, pd; do { pa = R.int(2, 9); pb = R.int(2, 12); pc = R.int(2, 9); pd = pa * pb / pc; } while (!Number.isInteger(pd) || pc === pa || pd > 30);
        return M({ tag: '方べきの定理', q: `円の2つの弦 AB、CD が点 P で交わっている。PA = ${pa}、PB = ${pb}、PC = ${pc} のとき、PD の長さを求めなさい。`, a: pd, ch: [pa + pb - pc, pc * pb / pa, pd + 1].map(v => dec(v)), hint: 'PA · PB = PC · PD（方べきの定理）…', exp: `${pa} × ${pb} = ${pc} × PD より PD = ${pd}` });
      }
      let a, b, c, pd; do { a = R.int(2, 8); b = R.int(2, 10); c = R.int(2, 9); pd = a * (a + b) / c; } while (!Number.isInteger(pd) || pd <= c || pd > 40);
      return M({ tag: '方べきの定理', q: `円の外の点 P から引いた2本の直線が、円とそれぞれ A, B および C, D で交わる（PA < PB、PC < PD）。PA = ${a}、AB = ${b}、PC = ${c} のとき、PD の長さを求めなさい。`, a: pd, ch: [dec(a * b / c), dec(pd - c), dec(pd + 1)], hint: 'PA · PB = PC · PD。PB = PA + AB だよ…', exp: `PB = ${a + b}。${a} × ${a + b} = ${c} × PD より PD = ${pd}` });
    }
    if (k === 6) {
      const pa = R.int(2, 9), ab = R.int(1, 12), pb = pa + ab;
      return M({ tag: '接線と方べき', q: `円の外の点 P から円に引いた接線の接点を T、P を通る直線が円と A, B で交わる（PA < PB）。PA = ${pa}、AB = ${ab} のとき、PT の長さを求めなさい。`, a: sqrtStr(pa * pb), ch: [sqrtStr(pa * ab), String(pa + ab), sqrtStr(pa * pb + 1)], hint: 'PT² = PA · PB…', exp: `PT² = ${pa} × ${pb} = ${pa * pb}。PT = ${sqrtStr(pa * pb)}` });
    }
    if (k === 7) {
      const thm = m % 2 === 0 ? 'チェバ' : 'メネラウス';
      let p, q, r, s; do { p = R.int(1, 5); q = R.int(1, 5); r = R.int(1, 5); s = R.int(1, 5); } while (gcd(p, q) !== 1 || gcd(r, s) !== 1 || (thm === 'メネラウス' && r === s));
      const A = q * s, B = p * r, g = gcd(A, B);
      const setting = thm === 'チェバ' ? `△ABC の内部の点 O と頂点を結ぶ直線が、辺 BC、CA、AB と交わる点をそれぞれ D、E、F とする` : `直線 ℓ が △ABC の辺 AB、CA とそれぞれ点 F、E で交わり、辺 BC の延長と点 D で交わる`;
      return M({ tag: thm + 'の定理', q: `${setting}。AF : FB = ${p} : ${q}、BD : DC = ${r} : ${s} のとき、CE : EA を求めなさい。`, a: `${A / g} : ${B / g}`, ch: [`${B / g} : ${A / g}`, `${p * s} : ${q * r}`, `${q * r} : ${p * s}`], hint: `⟦AF|FB⟧ · ⟦BD|DC⟧ · ⟦CE|EA⟧ = 1（${thm}の定理）…`, exp: `⟦${p}|${q}⟧ · ⟦${r}|${s}⟧ · ⟦CE|EA⟧ = 1 より ⟦CE|EA⟧ = ⟦${A}|${B}⟧。CE : EA = ${A / g} : ${B / g}` });
    }
    if (k === 8) {
      const [nm, v, e, f] = POLY[m % POLY.length]; const t = Math.floor(m / POLY.length) % 3;
      const ask = ['頂点', '辺', '面'][t], ans = [v, e, f][t];
      const given = [['辺', e], ['面', f]], given2 = [['頂点', v], ['面', f]], given3 = [['頂点', v], ['辺', e]];
      const gv = [given, given2, given3][t];
      return M({ tag: 'オイラーの多面体定理', q: `${nm}は、${gv[0][0]}の数が ${gv[0][1]}、${gv[1][0]}の数が ${gv[1][1]} である。${ask}の数を求めなさい。`, a: ans, ch: [ans + 2, ans - 2, ans + 1], hint: '（頂点の数）−（辺の数）+（面の数）= 2…', exp: `${v} − ${e} + ${f} = 2 より、${ask}の数は ${ans}` });
    }
    if (m % 2 === 0) {
      const b = R.int(2, 9), c = R.int(2, 9);
      return M({ tag: '三角形の成立条件', q: `3辺の長さが ${b}、${c}、x である三角形が存在するような x の値の範囲を求めなさい。`, a: `${Math.abs(b - c)} < x < ${b + c}`, ch: [`${Math.abs(b - c)} ≦ x ≦ ${b + c}`, `0 < x < ${b + c}`, `x > ${Math.abs(b - c)}`], hint: '|b − c| < a < b + c…', exp: `${Math.abs(b - c)} < x < ${b + c}` });
    }
    const [a, b, c] = R.pick([[4, 5, 6], [5, 12, 13], [4, 5, 7], [6, 8, 10], [3, 5, 7], [5, 6, 7], [2, 3, 4], [7, 24, 25], [6, 7, 8], [5, 5, 8]]);
    const d = c * c - (a * a + b * b); const ans = d < 0 ? '鋭角三角形' : d === 0 ? '直角三角形' : '鈍角三角形';
    return C({ tag: '三角形の形', q: `3辺の長さが ${a}、${b}、${c} の三角形は、どんな三角形か。`, a: ans, ch: ['鋭角三角形', '直角三角形', '鈍角三角形'], hint: 'いちばん長い辺 c について、c² と a² + b² を比べよう…', exp: `${c}² = ${c * c}、${a}² + ${b}² = ${a * a + b * b}。${d < 0 ? 'c² < a² + b² なので鋭角三角形' : d === 0 ? 'c² = a² + b² なので直角三角形' : 'c² > a² + b² なので鈍角三角形'}` });
  });

  const GROUPS = [
    ['6人を2人ずつ3つの組に分ける（組に区別はない）', 15, '₆C₂ × ₄C₂ ÷ 3! = 15 × 6 ÷ 6 = 15'],
    ['6人を A, B, C の3つの部屋に2人ずつ入れる', 90, '₆C₂ × ₄C₂ × ₂C₂ = 15 × 6 × 1 = 90'],
    ['4人を2人ずつ2つの組に分ける（組に区別はない）', 3, '₄C₂ ÷ 2! = 6 ÷ 2 = 3'],
    ['8人を4人ずつ2つの組に分ける（組に区別はない）', 35, '₈C₄ ÷ 2! = 70 ÷ 2 = 35'],
    ['6人を3人ずつ2つの組に分ける（組に区別はない）', 10, '₆C₃ ÷ 2! = 20 ÷ 2 = 10'],
    ['9人を3人ずつ3つの組に分ける（組に区別はない）', 280, '₉C₃ × ₆C₃ ÷ 3! = 84 × 20 ÷ 6 = 280'],
    ['9人を4人、3人、2人の3つの組に分ける', 1260, '₉C₄ × ₅C₃ = 126 × 10 = 1260'],
    ['7人を3人と4人の2つの組に分ける', 35, '₇C₃ = 35']
  ];
  const subN = n => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('');
  reg('h-ma-prob', 12, 72, (k, m, R) => {
    if (k === 0) { const n = R.int(5, 9), r = R.int(2, 4); return M({ tag: '順列', q: `異なる ${n} 個のものから ${r} 個を選んで1列に並べる方法は何通りあるか。`, a: nPr(n, r), ch: [nCr(n, r), n ** r, nPr(n, r - 1)], hint: `${subN(n)}P${subN(r)} = ${n} × ${n - 1} × …（${r}個）…`, exp: `${subN(n)}P${subN(r)} = ${Array.from({ length: r }, (_, j) => n - j).join(' × ')} = ${nPr(n, r)}` }); }
    if (k === 1) { const n = R.int(6, 12), r = R.int(2, 4); return M({ tag: '組合せ', q: `${n} 人の中から ${r} 人の委員を選ぶ方法は何通りあるか。`, a: nCr(n, r), ch: [nPr(n, r), nCr(n, r - 1), nCr(n, r) * 2], hint: `${subN(n)}C${subN(r)} = ⟦${subN(n)}P${subN(r)}|${r}!⟧…`, exp: `${subN(n)}C${subN(r)} = ${nPr(n, r)} ÷ ${fact(r)} = ${nCr(n, r)}` }); }
    if (k === 2) {
      const n = R.int(4, 8);
      if (m % 2 === 0) return M({ tag: '円順列', q: `${n} 人が円形のテーブルのまわりに座る方法は何通りあるか（回転して同じになるものは同じとみなす）。`, a: fact(n - 1), ch: [fact(n), fact(n - 1) / 2, fact(n - 2)], hint: '1人を固定して、残りを並べよう…', exp: `(${n} − 1)! = ${fact(n - 1)}` });
      return M({ tag: 'じゅず順列', q: `色の異なる ${n} 個の玉を糸でつないで首かざりを作る方法は何通りあるか（回転や裏返しで同じになるものは同じとみなす）。`, a: fact(n - 1) / 2, ch: [fact(n - 1), fact(n) / 2, fact(n - 2)], hint: '円順列を、裏返しの分の2でわろう…', exp: `(${n} − 1)! ÷ 2 = ${fact(n - 1) / 2}` });
    }
    if (k === 3) {
      if (m % 2 === 0) { const n = R.int(3, 7); return M({ tag: '重複順列', q: `${n} 人を A、B の2つの部屋に分ける方法は何通りあるか（全員が同じ部屋でもよい）。`, a: 2 ** n, ch: [2 ** n - 2, n * 2, 2 ** (n - 1)], hint: '1人ずつ「A か B」の2通り…', exp: `2${sup(n)} = ${2 ** n}` }); }
      const d = R.int(3, 5), L = R.int(3, 4); return M({ tag: '重複順列', q: `1 から ${d} までの数字を使って、${L} けたの整数をつくる。同じ数字を何回使ってもよいとき、整数は何個できるか。`, a: d ** L, ch: [nPr(d, Math.min(L, d)), L ** d, d * L], hint: '各けたに' + d + '通りずつ入れられる…', exp: `${d}${sup(L)} = ${d ** L}` });
    }
    if (k === 4) {
      const p = R.int(2, 3), q = R.int(1, 3), r = R.int(1, 2), n = p + q + r;
      const w = 'a'.repeat(p) + 'b'.repeat(q) + 'c'.repeat(r);
      return M({ tag: '同じものを含む順列', q: `${w.split('').join('、')} の ${n} 文字を1列に並べる方法は何通りあるか。`, a: fact(n) / (fact(p) * fact(q) * fact(r)), ch: [fact(n), fact(n) / fact(p), nCr(n, p)], hint: '⟦n!|p! q! r!⟧ を使おう…', exp: `⟦${n}!|${p}! ${q}! ${r}!⟧ = ${fact(n) / (fact(p) * fact(q) * fact(r))}` });
    }
    if (k === 5) {
      const a = R.int(2, 5), b = R.int(2, 4);
      if (m % 2 === 0) return M({ tag: '最短経路', q: `東へ ${a} 区画、北へ ${b} 区画の碁盤の目の道で、南西の角 A から北東の角 B まで遠回りしないで行く道順は何通りあるか。`, a: nCr(a + b, a), ch: [nPr(a + b, a), a * b, nCr(a + b, a) + 1], hint: '→ を ' + a + ' 個、↑ を ' + b + ' 個並べる方法…', exp: `${subN(a + b)}C${subN(a)} = ${nCr(a + b, a)}` });
      const c = R.int(1, 3), d = R.int(1, 3);
      return M({ tag: '最短経路', q: `碁盤の目の道で、A から P までは東へ ${a} 区画・北へ ${b} 区画、P から B までは東へ ${c} 区画・北へ ${d} 区画である。A から P を通って B まで遠回りしないで行く道順は何通りあるか。`, a: nCr(a + b, a) * nCr(c + d, c), ch: [nCr(a + b, a) + nCr(c + d, c), nCr(a + b + c + d, a + c), nCr(a + b, a)], hint: 'A → P と P → B の道順をかけよう…', exp: `${nCr(a + b, a)} × ${nCr(c + d, c)} = ${nCr(a + b, a) * nCr(c + d, c)}` });
    }
    if (k === 6) { const [q, a, e] = GROUPS[m % GROUPS.length]; return M({ tag: '組分け', q: `${q}方法は何通りあるか。`, a, ch: [a * 2, a * 6, Math.round(a / 2) || 1], hint: '組に区別がないときは、組の数の階乗でわるよ…', exp: e }); }
    if (k === 7) {
      const s = R.int(3, 11); const cnt = 6 - Math.abs(7 - s);
      return M({ tag: 'さいころの確率', q: `2個のさいころを同時に投げるとき、出た目の和が ${s} になる確率を求めなさい。`, a: fd(cnt, 36), ch: [fd(cnt + 1, 36), fd(1, 6), fd(cnt, 12), fd(s, 36)], hint: '36通りのうち、和が ' + s + ' になる組を数えよう…', exp: `和が ${s} になるのは ${cnt} 通り。${fd(cnt, 36)}` });
    }
    if (k === 8) {
      if (m % 2 === 0) { const n = R.int(4, 6), kk = R.int(1, n - 1); return M({ tag: '反復試行', q: `1枚の硬貨を ${n} 回投げるとき、表がちょうど ${kk} 回出る確率を求めなさい。`, a: fd(nCr(n, kk), 2 ** n), ch: [fd(1, 2 ** n), fd(kk, n), fd(nCr(n, kk), 2 ** (n - 1))], hint: 'ₙCₖ (⟦1|2⟧)ⁿ を使おう…', exp: `${subN(n)}C${subN(kk)} × (⟦1|2⟧)${sup(n)} = ${nCr(n, kk)} ÷ ${2 ** n} = ${fd(nCr(n, kk), 2 ** n)}` }); }
      const n = R.int(3, 4), kk = R.int(1, 2);
      const num = nCr(n, kk) * 5 ** (n - kk), den = 6 ** n;
      return M({ tag: '反復試行', q: `1個のさいころを ${n} 回投げるとき、6 の目がちょうど ${kk} 回出る確率を求めなさい。`, a: fd(num, den), ch: [fd(5 ** (n - kk), den), fd(kk, 6), fd(nCr(n, kk), den)], hint: 'ₙCₖ (⟦1|6⟧)ᵏ (⟦5|6⟧)ⁿ⁻ᵏ…', exp: `${subN(n)}C${subN(kk)} × (⟦1|6⟧)${sup(kk)} × (⟦5|6⟧)${sup(n - kk)} = ${fd(num, den)}` });
    }
    if (k === 9) {
      if (m % 2 === 0) { const n = R.int(2, 3); return M({ tag: '余事象', q: `1個のさいころを ${n} 回投げるとき、少なくとも1回は 6 の目が出る確率を求めなさい。`, a: fd(6 ** n - 5 ** n, 6 ** n), ch: [fd(5 ** n, 6 ** n), fd(n, 6), fd(1, 6 ** n)], hint: '「1回も 6 が出ない」確率を 1 からひこう…', exp: `1 − (⟦5|6⟧)${sup(n)} = ${fd(6 ** n - 5 ** n, 6 ** n)}` }); }
      const n = R.int(3, 5); return M({ tag: '余事象', q: `${n} 枚の硬貨を同時に投げるとき、少なくとも1枚は表が出る確率を求めなさい。`, a: fd(2 ** n - 1, 2 ** n), ch: [fd(1, 2 ** n), fd(1, 2), fd(n, 2 ** n)], hint: '「すべて裏」の確率を 1 からひこう…', exp: `1 − ${fd(1, 2 ** n)} = ${fd(2 ** n - 1, 2 ** n)}` });
    }
    if (k === 10) {
      const r = R.int(3, 7), w = R.int(2, 6);
      return M({ tag: '条件付き確率', q: `袋の中に赤玉 ${r} 個、白玉 ${w} 個が入っている。A が1個取り出し、もとにもどさずに B が1個取り出す。A が赤玉を取り出したとき、B も赤玉を取り出す条件付き確率を求めなさい。`, a: fd(r - 1, r + w - 1), ch: [fd(r, r + w), fd(r - 1, r + w), fd(r * (r - 1), (r + w) * (r + w - 1))], hint: 'A が赤を取ったあと、袋に残っている玉を考えよう…', exp: `残りは赤 ${r - 1} 個、全部で ${r + w - 1} 個。${fd(r - 1, r + w - 1)}` });
    }
    if (m % 2 === 0) { const u = R.pick([10, 50, 100]); return M({ tag: '期待値', q: `1個のさいころを投げて、出た目の数の ${u} 倍の金額（円）をもらえるゲームがある。もらえる金額の期待値を求めなさい（単位は円）。`, a: dec(3.5 * u), ch: [dec(3 * u), dec(6 * u), dec(4 * u)], hint: '（金額）×（確率）をすべてたそう…', exp: `(1 + 2 + … + 6) × ${u} × ⟦1|6⟧ = ${dec(3.5 * u)}円` }); }
    const p1 = R.pick([1000, 2000, 5000]), n1 = 1, p2 = R.pick([100, 200, 500]), n2 = R.int(2, 5), tot = R.pick([20, 25, 50]);
    const E = (p1 * n1 + p2 * n2) / tot;
    return M({ tag: '期待値', q: `${tot} 本のくじのうち、${p1} 円の当たりが ${n1} 本、${p2} 円の当たりが ${n2} 本で、残りははずれ（0円）である。1本引くときにもらえる金額の期待値を求めなさい（単位は円）。`, a: dec(E), ch: [dec((p1 + p2) / 2), dec((p1 + p2) / tot), dec(E * 2)], hint: '（金額）×（確率）をすべてたそう…', exp: `${p1} × ⟦1|${tot}⟧ + ${p2} × ⟦${n2}|${tot}⟧ = ${dec(E)}円` });
  });

  reg('h-ma-int', 10, 60, (k, m, R) => {
    if (k === 0) {
      let g, x, y; do { g = R.int(7, 37); x = R.int(7, 60); y = R.int(7, 60); } while (gcd(x, y) !== 1 || x === y);
      const a = g * x, b = g * y;
      return M({ tag: 'ユークリッドの互除法', q: `${a} と ${b} の最大公約数を求めなさい。`, a: g, ch: [g * 2, a * b / g, Math.abs(a - b)], hint: '大きい方を小さい方でわった余りで、くり返しわっていこう…', exp: `互除法をくり返すと最大公約数は ${g}（${a} = ${g} × ${x}、${b} = ${g} × ${y}）` });
    }
    if (k === 1) {
      let g, x, y; do { g = R.int(2, 12); x = R.int(2, 15); y = R.int(2, 15); } while (gcd(x, y) !== 1 || x === y);
      return M({ tag: '最小公倍数', q: `${g * x} と ${g * y} の最小公倍数を求めなさい。`, a: g * x * y, ch: [g * g * x * y, g, g * x + g * y], hint: '最小公倍数 =（2数の積）÷（最大公約数）…', exp: `最大公約数は ${g}。${g * x} × ${g * y} ÷ ${g} = ${g * x * y}` });
    }
    if (k === 2) {
      let a, b, c, n; do { a = R.int(1, 4); b = R.int(0, 3); c = R.int(0, 2); n = 2 ** a * 3 ** b * 5 ** c; } while (n > 5000 || n < 24);
      const parts = [`2${sup(a)}`].concat(b ? [`3${sup(b)}`] : [], c ? [`5${sup(c)}`] : []).join(' × ').replace(/¹/g, '');
      return M({ tag: '約数の個数', q: `${n} の正の約数の個数を求めなさい。`, a: (a + 1) * (b + 1) * (c + 1), ch: [a * b * c || a + b + c, (a + 1) * (b + 1) * (c + 1) - 1, a + b + c + 1], hint: '素因数分解して、（指数 + 1）をかけ合わせよう…', exp: `${n} = ${parts}。(${a} + 1)(${b} + 1)(${c} + 1) = ${(a + 1) * (b + 1) * (c + 1)}` });
    }
    if (k === 3) {
      const a = R.int(1, 4), b = R.int(1, 2), n = 2 ** a * 3 ** b;
      const S = (2 ** (a + 1) - 1) * (3 ** (b + 1) - 1) / 2;
      return M({ tag: '約数の総和', q: `${n} の正の約数の総和を求めなさい。`, a: S, ch: [S - n, S + 1, (a + 1) * (b + 1)], hint: '(1 + 2 + … + 2ᵃ)(1 + 3 + … + 3ᵇ) を計算しよう…', exp: `${n} = 2${sup(a)} × 3${sup(b)}。(${Array.from({ length: a + 1 }, (_, j) => 2 ** j).join(' + ')})(${Array.from({ length: b + 1 }, (_, j) => 3 ** j).join(' + ')}) = ${S}` });
    }
    if (k === 4) {
      const v = R.int(9, 120), s = v.toString(2);
      return M({ tag: 'n進法', q: `2進法で表された数 ${s}₍₂₎ を10進法で表しなさい。`, a: v, ch: [v + 1, parseInt(s, 3), v * 2], hint: '右から 1、2、4、8、… の位だよ…', exp: `${s.split('').map((d, j) => d === '1' ? 2 ** (s.length - 1 - j) : null).filter(x => x !== null).join(' + ')} = ${v}` });
    }
    if (k === 5) {
      const base = R.pick([2, 3, 5]), v = R.int(10, base === 2 ? 60 : 120), s = v.toString(base);
      return M({ tag: 'n進法', q: `10進法で表された数 ${v} を ${base} 進法で表しなさい。`, a: s, ch: [(v + 1).toString(base), s.split('').reverse().join(''), (v - 1).toString(base)], hint: `${base} でわった余りを下から読もう…`, exp: `${v} を ${base} でわり続けて、余りを下から並べると ${s}₍${subN(base)}₎` });
    }
    if (k === 6) {
      let a, b; do { a = R.int(2, 9); b = R.int(2, 9); } while (gcd(a, b) !== 1 || a === b);
      const x0 = R.int(-3, 3), y0 = R.int(-3, 3), c = a * x0 + b * y0;
      const sol = (X, Y, p, q) => `x = ${p > 0 ? `${p}k` : `${MI}${-p}k`}${X === 0 ? '' : X > 0 ? ` + ${X}` : ` ${MI} ${-X}`}、y = ${q > 0 ? `${q}k` : `${MI}${-q}k`}${Y === 0 ? '' : Y > 0 ? ` + ${Y}` : ` ${MI} ${-Y}`}`;
      const ans = sol(x0, y0, b, -a);
      return C({ tag: '一次不定方程式', q: `方程式 ${a}x + ${b}y = ${N(c)} の整数解をすべて求めなさい（k は整数）。`, a: ans, ch: [sol(x0, y0, a, -b), sol(y0, x0, b, -a), sol(x0, y0, -b, -a)], hint: '1組の解を見つけて、引き算して ax + by = 0 の形にしよう…', exp: `x = ${N(x0)}、y = ${N(y0)} が1組の解。${a}(x − ${pr(N(x0))}) = −${b}(y − ${pr(N(y0))}) より ${ans}` });
    }
    if (k === 7) {
      const a = R.int(2, 9), md = R.pick([3, 4, 5, 7, 10]), n = R.int(20, 99);
      let r = 1; for (let j = 0; j < n; j++) r = (r * a) % md;
      return M({ tag: '余り（合同式）', q: md === 10 ? `${a}${sup(n)} の一の位の数を求めなさい。` : `${a}${sup(n)} を ${md} でわった余りを求めなさい。`, a: r, ch: [(r + 1) % md, (r + 2) % md, (a % md)].filter(v => v !== r).concat([md === 10 ? (r + 5) % 10 : md - 1 === r ? 0 : md - 1]), hint: md === 10 ? '一の位だけをかけていくと、くり返しがあらわれるよ…' : `${a} の累乗を ${md} でわった余りの、くり返しを見つけよう…`, exp: `${a} の累乗の余りは周期的にくり返す。${a}${sup(n)} の余りは ${r}` });
    }
    if (k === 8) {
      let a, b, c, d, n; do { a = R.int(1, 4); b = R.int(0, 3); c = R.int(0, 2); d = R.int(0, 1); n = 2 ** a * 3 ** b * 5 ** c * 7 ** d; } while (n > 5000 || n < 30 || b + c + d === 0);
      const show = (A, B, Cc, D) => [[2, A], [3, B], [5, Cc], [7, D]].filter(x => x[1]).map(([p, e]) => e === 1 ? String(p) : p + sup(e)).join(' × ');
      return C({ tag: '素因数分解', q: `${n} を素因数分解しなさい。`, a: show(a, b, c, d), ch: [show(a + 1, b, c, d), show(a, b + 1, c, d), show(Math.max(1, a - 1), b, c + 1, d), show(a, b, c, d + 1)], hint: '小さい素数から順にわっていこう…', exp: `${n} = ${show(a, b, c, d)}` });
    }
    if (m % 2 === 0) {
      const md = R.pick([5, 6, 7, 9]), r1 = R.int(1, md - 1), r2 = R.int(1, md - 1), ask = R.chance(0.5);
      const ans = ask ? (r1 + r2) % md : (r1 * r2) % md;
      return M({ tag: '余りの性質', q: `整数 a を ${md} でわると ${r1} 余り、整数 b を ${md} でわると ${r2} 余る。${ask ? 'a + b' : 'ab'} を ${md} でわった余りを求めなさい。`, a: ans, ch: [ask ? r1 + r2 : r1 * r2, (ans + 1) % md, (ans + md - 1) % md].filter(v => v !== ans), hint: '余りどうしを計算して、もう一度 ' + md + ' でわろう…', exp: `${ask ? `${r1} + ${r2} = ${r1 + r2}` : `${r1} × ${r2} = ${r1 * r2}`} を ${md} でわった余りは ${ans}` });
    }
    const d1 = R.int(1, 9), d3 = R.int(0, 9), d4 = R.int(0, 9); const s = d1 + d3 + d4; const x = (9 - s % 9) % 9;
    return M({ tag: '倍数の判定', q: `4けたの整数 ${d1}□${d3}${d4} が 9 の倍数になるとき、□に入る数を求めなさい（0〜8 とする）。`, a: x, ch: [(x + 3) % 9, (x + 1) % 9, (x + 5) % 9], hint: '9 の倍数は、各位の数の和が 9 の倍数…', exp: `${d1} + □ + ${d3} + ${d4} = ${s} + □ が 9 の倍数になるので □ = ${x}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
  SG.HS_MA = { COUNT, M, C, rad, rpoly, rterm, sup, pw, lin, pr, fact, nCr, nPr, dec, pt, reg, subN, sp, sb, pe, pf, pacc, cx, rn, cxr, pk, uniq };
})(SG);
