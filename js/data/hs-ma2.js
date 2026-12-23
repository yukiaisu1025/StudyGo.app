/* Study Go — 高校数学：数学Ⅱ・数学B
   hs-ma.js の道具（SG.HS_MA）を使う。問題数は COUNT で決まる */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H) return;
  const { COUNT, M, C, rad, rpoly, lin, fact, nCr, nPr, dec, pt, reg, subN, sp, sb, pe, pf, pacc, cx, pk } = H;
  const { gcd, F, N, P, fd, ex, sqrtStr } = SG;
  const MI = SG.MINUS;
  const sgn = (v, s) => (v < 0 ? ' − ' : ' + ') + (s === undefined ? Math.abs(v) : s);
  const sq = (v, a) => (a === 0 ? v + '²' : `(${lin(1, -a, v)})²`);
  const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));

  // ================= 数学Ⅱ =================
  // 式と証明
  reg('h-m2-poly', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.int(4, 7), a = R.nz(-3, 3), r = R.int(1, n - 1), c = nCr(n, r) * a ** (n - r);
      return M({ tag: '二項定理', q: `(${lin(1, a)})${sp(n)} を展開したときの ${pe('x', r)} の係数を求めなさい。`, a: c, ch: [nCr(n, r), nCr(n, r) * a ** r, -c], hint: `一般項は ${subN(n)}Cᵣ xʳ・${P(a)}${sp('n')}⁻ʳ だよ…`, exp: `${pe('x', r)} の項は ${subN(n)}C${subN(r)} ${pe('x', r)}・${pe(P(a), n - r)}。係数は ${nCr(n, r)} × ${N(a ** (n - r))} = ${N(c)}` });
    }
    if (k === 1) {
      const n = R.int(3, 6), a = R.int(2, 3), b = R.nz(-2, 2), r = R.int(1, n - 1), c = nCr(n, r) * a ** r * b ** (n - r);
      return M({ tag: '二項定理', q: `(${lin(a, b)})${sp(n)} を展開したときの ${pe('x', r)} の係数を求めなさい。`, a: c, ch: [nCr(n, r) * a ** r, nCr(n, r) * b ** (n - r), -c, nCr(n, r) * a * b], hint: `(${a}x)ʳ と ${P(b)} の残りの個数の累乗をかける…`, exp: `${subN(n)}C${subN(r)} × ${pe(String(a), r)} × ${pe(P(b), n - r)} = ${nCr(n, r)} × ${a ** r} × ${N(b ** (n - r))} = ${N(c)}` });
    }
    if (k === 2) {
      const p = R.int(-4, 4), q = R.int(-6, 6), r0 = R.int(-8, 8), a = R.nz(-3, 3);
      const Pf = x => x ** 3 + p * x * x + q * x + r0;
      return M({ tag: '剰余の定理', q: `整式 P(x) = ${ex([[1, 'x³'], [p, 'x²'], [q, 'x'], [r0, '']])} を ${lin(1, -a)} でわった余りを求めなさい。`, a: Pf(a), ch: [Pf(-a), Pf(a) + 2, r0], hint: `x − a でわった余りは P(a) だよ（剰余の定理）…`, exp: `剰余の定理より、余りは P(${N(a)}) = ${N(Pf(a))}` });
    }
    if (k === 3) {
      const p = R.int(-4, 4), q = R.int(-6, 6), a = R.nz(-3, 3), v = a ** 3 + p * a * a + q * a, kk = -v;
      return M({ tag: '因数定理', q: `整式 ${ex([[1, 'x³'], [p, 'x²'], [q, 'x']])} + k が ${lin(1, -a)} でわり切れるとき、定数 k の値を求めなさい。`, a: kk, ch: [-kk, kk + 1, kk - 2], hint: `x − a でわり切れる ⇔ P(a) = 0（因数定理）…`, exp: `P(${N(a)}) = ${N(v)} + k = 0 より k = ${N(kk)}` });
    }
    if (k === 4) {
      const p = R.int(-4, 4), q = R.int(-6, 6), r0 = R.int(-8, 8), a = R.nz(-3, 3);
      const div = c => { const b1 = p + c, b0 = q + c * b1, rem = r0 + c * b0; return [b1, b0, rem]; };
      const [b1, b0, rem] = div(a), [w1, w0, wr] = div(-a);
      const fm = (x1, x0, rr) => `商 ${ex([[1, 'x²'], [x1, 'x'], [x0, '']])}、余り ${N(rr)}`;
      return C({ tag: '整式の割り算', q: `${ex([[1, 'x³'], [p, 'x²'], [q, 'x'], [r0, '']])} を ${lin(1, -a)} でわったときの商と余りを求めなさい。`, a: fm(b1, b0, rem), ch: [fm(w1, w0, wr), fm(b1, b0, -rem), fm(b1, b0 + 1, rem), fm(p, q, r0)], hint: '筆算（または組立除法）で、x³ の項から順にわっていこう…', exp: `組立除法より ${fm(b1, b0, rem)}` });
    }
    if (k === 5) {
      const c = R.int(1, 3), p = R.int(-5, 5), q = R.int(-6, 6), A = p + 2 * c, B = q - c * c + A * c;
      const ans = `a = ${N(A)}, b = ${N(B)}`;
      return M({ tag: '恒等式', q: `等式 ${ex([[1, 'x²'], [p, 'x'], [q, '']])} = ${sq('x', c)} + a(${lin(1, -c)}) + b が x についての恒等式となるように、定数 a, b の値を定めなさい。`, a: ans, cmp: 'xy', ch: [`a = ${N(A)}, b = ${N(B + 1)}`, `a = ${N(p - 2 * c)}, b = ${N(B)}`, `a = ${N(B)}, b = ${N(A)}`, `a = ${N(-A)}, b = ${N(B)}`], hint: '右辺を展開して、両辺の係数を比べよう…', exp: `右辺 = ${ex([[1, 'x²'], [-2 * c, 'x'], [c * c, '']])} + ax ${MI} ${c}a + b = x² + (a ${MI} ${2 * c})x + (${c * c} ${MI} ${c}a + b)。係数を比べて a = ${N(A)}、b = ${N(B)}` });
    }
    if (k === 6) {
      const a = R.int(1, 4), b = R.int(1, 9), ans = sqrtStr(4 * a * b);
      const ax = (a === 1 ? '' : a) + 'x';
      return M({ tag: '相加平均と相乗平均', q: `x > 0 のとき、${ax} + ⟦${b}|x⟧ の最小値を求めなさい。`, a: ans, ch: [sqrtStr(a * b), String(a + b), sqrtStr(4 * a * b + 4), String(2 * a * b)], hint: 'A > 0, B > 0 のとき A + B ≧ 2√(AB) …', exp: `相加平均と相乗平均の関係より ${ax} + ⟦${b}|x⟧ ≧ 2√(${ax} × ⟦${b}|x⟧) = 2√${a * b}${ans === '2√' + a * b ? '' : ' = ' + ans}（等号は ${ax} = ⟦${b}|x⟧ のとき）` });
    }
    if (k === 7) {
      const vals = R.shuffle([-3, -2, -1, 1, 2, 3]); const u = vals[0], v = vals[1];
      const p = R.nz(-4, 4), q = R.int(-5, 5), A = p * u + q, B = p * v + q;
      return M({ tag: '余りの決定', q: `整式 P(x) を ${lin(1, -u)} でわると余りが ${N(A)}、${lin(1, -v)} でわると余りが ${N(B)} である。P(x) を (${lin(1, -u)})(${lin(1, -v)}) でわった余りを求めなさい。`, a: lin(p, q), ch: [lin(q, p), lin(-p, q), lin(p, -q), lin(A, B)], hint: '2次式でわった余りは1次以下。ax + b とおいて P(u), P(v) を考えよう…', exp: `余りを ax + b とおくと、P(${N(u)}) = ${ex([[u, 'a'], [1, 'b']])} = ${N(A)}、P(${N(v)}) = ${ex([[v, 'a'], [1, 'b']])} = ${N(B)}。これを解いて a = ${N(p)}、b = ${N(q)}` });
    }
    if (k === 8) {
      const vals = R.shuffle([-3, -2, -1, 1, 2, 3, 4]); const a = vals[0], b = vals[1];
      const den = `(${lin(1, -a)})(${lin(1, -b)})`;
      const fr = (num, neg) => (neg ? MI : '') + `⟦${num}|${den}⟧`;
      if (m % 2 === 0) {
        const d = a - b;
        return C({ tag: '分数式の計算', q: `次の計算をしなさい。\n⟦1|${lin(1, -a)}⟧ − ⟦1|${lin(1, -b)}⟧`, a: fr(Math.abs(d), d < 0), ch: [fr(Math.abs(d), d > 0), fr(lin(2, -a - b), false), fr('1', false)], hint: '通分して分子を計算しよう…', exp: `通分すると ⟦(${lin(1, -b)}) − (${lin(1, -a)})|${den}⟧ = ${fr(Math.abs(d), d < 0)}` });
      }
      return C({ tag: '分数式の計算', q: `次の計算をしなさい。\n⟦1|${lin(1, -a)}⟧ + ⟦1|${lin(1, -b)}⟧`, a: fr(lin(2, -a - b), false), ch: [fr(Math.abs(a - b), false), fr('2', false), fr(lin(2, a + b), false)], hint: '通分して分子を計算しよう…', exp: `通分すると ⟦(${lin(1, -b)}) + (${lin(1, -a)})|${den}⟧ = ${fr(lin(2, -a - b), false)}` });
    }
    if (m % 2 === 0) {
      const n = R.int(4, 9);
      return M({ tag: '二項係数の和', q: `${subN(n)}C₀ + ${subN(n)}C₁ + ${subN(n)}C₂ + … + ${subN(n)}C${subN(n)} の値を求めなさい。`, a: 2 ** n, ch: [2 ** n - 1, n * n, 2 ** (n + 1)], hint: '(1 + x)ⁿ の展開式で x = 1 とおくと…', exp: `(1 + 1)${sp(n)} = ${2 ** n}` });
    }
    let p, q, r, n; do { n = R.int(4, 7); p = R.int(1, n - 2); q = R.int(1, n - p - 1); r = n - p - q; } while (r < 1);
    const v = fact(n) / (fact(p) * fact(q) * fact(r));
    return M({ tag: '多項定理', q: `(a + b + c)${sp(n)} を展開したときの ${pe('a', p)}${pe('b', q)}${pe('c', r)} の係数を求めなさい。`, a: v, ch: [nCr(n, p), fact(n), fact(n) / (fact(p) * fact(q)), v * 2], hint: '係数は ⟦n!|p! q! r!⟧ だよ…', exp: `⟦${n}!|${p}! ${q}! ${r}!⟧ = ${v}` });
  });

  // 複素数と方程式
  const OMG = ['1', 'ω', 'ω²'];
  const OMS = { '00': '2', '01': MI + 'ω²', '02': MI + 'ω', '11': '2ω', '12': MI + '1', '22': '2ω²' };
  reg('h-m2-cplx', 10, 60, (k, m, R) => {
    if (k === 0) {
      const n = R.int(5, 60), v = ['1', 'i', MI + '1', MI + 'i'][n % 4];
      return C({ tag: '虚数単位の累乗', q: `i${sp(n)} の値を求めなさい。`, a: v, ch: ['1', 'i', MI + '1', MI + 'i'].filter(x => x !== v), hint: 'i² = −1、i⁴ = 1 だよ…', exp: `i⁴ = 1。${n} を 4 でわった余りは ${n % 4} なので、i${sp(n)} = ${n % 4 === 0 ? '(i⁴)' + sp(n / 4) + ' = 1' : 'i' + (n % 4 === 1 ? '' : sp(n % 4)) + ' = ' + v}` });
    }
    if (k === 1) {
      const a = R.nz(-4, 5), b = R.nz(-4, 4), c = R.nz(-4, 5), d = R.nz(-4, 4);
      if (m % 3 === 0) {
        const plus = R.chance(0.5), re = plus ? a + c : a - c, im = plus ? b + d : b - d;
        if (re === 0 && im === 0) return null;
        return M({ tag: '複素数の計算', q: `次の計算をしなさい。\n(${cx(a, b)}) ${plus ? '+' : '−'} (${cx(c, d)})`, a: cx(re, im), ch: [cx(plus ? a - c : a + c, im), cx(re, plus ? b - d : b + d), cx(-re, im)], hint: '実部どうし、虚部どうしを計算しよう…', exp: `実部 ${N(re)}、虚部 ${N(im)} より ${cx(re, im)}` });
      }
      const re = a * c - b * d, im = a * d + b * c;
      return M({ tag: '複素数の計算', q: `次の計算をしなさい。\n(${cx(a, b)})(${cx(c, d)})`, a: cx(re, im), ch: [cx(a * c + b * d, im), cx(re, a * d - b * c), cx(a * c, b * d), cx(-re, im)], hint: '展開して i² = −1 とおきかえよう…', exp: `${N(a * c)} ${a * d < 0 ? '−' : '+'} ${Math.abs(a * d)}i ${b * c < 0 ? '−' : '+'} ${Math.abs(b * c)}i ${b * d < 0 ? '−' : '+'} ${Math.abs(b * d)}i² = ${cx(re, im)}` });
    }
    if (k === 2) {
      const p = R.nz(-3, 3), q = R.nz(-3, 3), c = R.nz(-3, 3), d = R.nz(-3, 3);
      const n1 = p * c - q * d, n2 = p * d + q * c;
      if (n1 === 0 && n2 === 0) return null;
      return M({ tag: '複素数の割り算', q: `次の計算をしなさい。\n⟦${cx(n1, n2)}|${cx(c, d)}⟧`, a: cx(p, q), ch: [cx(q, p), cx(p, -q), cx(-p, q), cx(n1, n2)], hint: `分母と分子に、分母の共役な複素数 ${cx(c, -d)} をかけよう…`, exp: `分母と分子に ${cx(c, -d)} をかけると、分母は ${c * c + d * d}、分子は ${cx(p * (c * c + d * d), q * (c * c + d * d))}。よって ${cx(p, q)}` });
    }
    if (k === 3) {
      const h = R.int(-3, 3), s = R.pick([1, 2, 3, 4, 5, 8, 9]), c = h * h + s, b = 2 * h;
      const im = sqrtStr(s), ims = im === '1' ? '' : (/√/.test(im) ? im + ' ' : im);
      const root = (hh, z) => `x = ${hh === 0 ? '' : N(-hh) + ' '}± ${z}i`;
      const ans = root(h, ims);
      return C({ tag: '虚数解', q: `2次方程式 ${ex([[1, 'x²'], [b, 'x'], [c, '']])} = 0 を解きなさい。`, a: ans, ch: [root(-h, ims), `x = ${h === 0 ? '' : N(-h) + ' '}± ${im === '1' ? '1' : im}`, root(h, s === 1 ? '2' : String(s) + ' '), root(h, sqrtStr(s + 1) === '1' ? '' : sqrtStr(s + 1) + ' ')], hint: '解の公式で、√ の中が負なら i を使って表そう…', exp: `x = ${N(-h)} ± √(${N(h * h - c)}) = ${ans.slice(4)}` });
    }
    if (k === 4) {
      if (m % 3 === 2) {
        let r1, r2; do { r1 = R.int(-4, 5); r2 = R.int(-4, 5); } while (r1 === r2 || r1 + r2 === 0);
        const s = r1 + r2, p = r1 * r2;
        return M({ tag: '判別式', q: `2次方程式 x² − 2kx + ${ex([[s, 'k'], [-p, '']])} = 0 が重解をもつとき、定数 k の値を求めなさい。`, a: `k = ${N(Math.min(r1, r2))}, ${N(Math.max(r1, r2))}`, cmp: 'set', ch: [`k = ${N(-r1)}, ${N(-r2)}`, `k = ${N(s)}, ${N(p)}`, `k = ${N(r1)}`], hint: '重解 ⇔ 判別式 D = 0（D/4 = k² − (定数項)）…', exp: `⟦D|4⟧ = k² − (${ex([[s, 'k'], [-p, '']])}) = ${ex([[1, 'k²'], [-s, 'k'], [p, '']])} = (${lin(1, -r1, 'k')})(${lin(1, -r2, 'k')}) = 0 より k = ${N(r1)}, ${N(r2)}` });
      }
      const t = R.int(2, 6), c = t * t;
      if (m % 3 === 0) return M({ tag: '判別式', q: `2次方程式 x² + kx + ${c} = 0 が虚数解をもつような、定数 k の値の範囲を求めなさい。`, a: `${MI}${2 * t} < k < ${2 * t}`, ch: [`k < ${MI}${2 * t}, ${2 * t} < k`, `${MI}${t} < k < ${t}`, `${MI}${2 * t} ≦ k ≦ ${2 * t}`], hint: '虚数解 ⇔ 判別式 D < 0 …', exp: `D = k² − ${4 * c} < 0 より ${MI}${2 * t} < k < ${2 * t}` });
      return C({ tag: '判別式', q: `2次方程式 x² + kx + ${c} = 0 が異なる2つの実数解をもつような、定数 k の値の範囲を求めなさい。`, a: `k < ${MI}${2 * t}, ${2 * t} < k`, ch: [`${MI}${2 * t} < k < ${2 * t}`, `k < ${MI}${t}, ${t} < k`, `k ≦ ${MI}${2 * t}, ${2 * t} ≦ k`], hint: '異なる2つの実数解 ⇔ 判別式 D > 0 …', exp: `D = k² − ${4 * c} > 0 より k < ${MI}${2 * t}, ${2 * t} < k` });
    }
    if (k === 5) {
      const a = R.int(1, 3), b = R.nz(-7, 7), c = R.nz(-6, 6);
      const S = F(-b, a), Pp = F(c, a), base = `α + β = ${fd(-b, a)}、αβ = ${fd(c, a)}`;
      const eq = `2次方程式 ${ex([[a, 'x²'], [b, 'x'], [c, '']])} = 0 の2つの解を α, β とするとき、`;
      const t = m % 4;
      if (t === 0) return M({ tag: '解と係数の関係', q: eq + 'α + β の値を求めなさい。', a: fd(-b, a), ch: [fd(b, a), fd(c, a), fd(-c, a)], hint: 'α + β = −⟦b|a⟧ …', exp: base });
      if (t === 1) return M({ tag: '解と係数の関係', q: eq + 'αβ の値を求めなさい。', a: fd(c, a), ch: [fd(-c, a), fd(-b, a), fd(b, a)], hint: 'αβ = ⟦c|a⟧ …', exp: base });
      if (t === 2) { const n = S.n * S.n * Pp.d - 2 * Pp.n * S.d * S.d, d = S.d * S.d * Pp.d; return M({ tag: '解と係数の関係', q: eq + 'α² + β² の値を求めなさい。', a: fd(n, d), ch: [fd(S.n * S.n, S.d * S.d), fd(n + 4 * Pp.n * S.d * S.d, d), fd(-n, d)], hint: 'α² + β² = (α + β)² − 2αβ …', exp: `${base}。α² + β² = (α + β)² − 2αβ = ${fd(n, d)}` }); }
      return M({ tag: '解と係数の関係', q: eq + '⟦1|α⟧ + ⟦1|β⟧ の値を求めなさい。', a: fd(-b, c), ch: [fd(b, c), fd(c, -b), fd(-b * c, a * a)], hint: '⟦1|α⟧ + ⟦1|β⟧ = ⟦α + β|αβ⟧ …', exp: `${base}。⟦1|α⟧ + ⟦1|β⟧ = ⟦α + β|αβ⟧ = ${fd(-b, c)}` });
    }
    if (k === 6) {
      const t = m % 3; let S, Pp, two;
      if (t === 0) { let r, s; do { r = R.int(-6, 6); s = R.int(-6, 6); } while (r === s || r + s === 0 || r * s === 0); S = r + s; Pp = r * s; two = `${N(r)}, ${N(s)}`; }
      else if (t === 1) { const p = R.nz(-4, 4), q = R.pick([2, 3, 5, 6, 7]); S = 2 * p; Pp = p * p - q; two = `${N(p)} + √${q}, ${N(p)} − √${q}`; }
      else { const p = R.nz(-4, 4), q = R.int(1, 4); S = 2 * p; Pp = p * p + q * q; two = `${cx(p, q)}, ${cx(p, -q)}`; }
      const fm = (s, pp) => `${ex([[1, 'x²'], [-s, 'x'], [pp, '']])} = 0`;
      return M({ tag: '2数を解とする方程式', q: `2つの数 ${two} を解とする2次方程式を1つ求めなさい（x² の係数は 1）。`, a: fm(S, Pp), ch: [fm(-S, Pp), fm(S, -Pp), fm(Pp, S)], hint: '2数の和と積を求めて、x² −（和）x +（積）= 0 …', exp: `和 = ${N(S)}、積 = ${N(Pp)} より ${fm(S, Pp)}` });
    }
    if (k === 7) {
      if (m % 3 === 2) {
        const a = R.int(1, 3);
        const cr = a === 2 ? `${MI}1 ± √3 i` : `⟦${MI}${a} ± ${a === 1 ? '' : a}√3 i|2⟧`;
        const wr = a === 2 ? `1 ± √3 i` : `⟦${a} ± ${a === 1 ? '' : a}√3 i|2⟧`;
        return C({ tag: '高次方程式', q: `方程式 x³ = ${a ** 3} を解きなさい。`, a: `x = ${a}, ${cr}`, ch: [`x = ${a}`, `x = ${a}, ${wr}`, `x = ±${a}`, `x = ${a}, ${MI}${a} ± √3 i`], hint: `x³ − ${a ** 3} = (x − ${a})(x² + ${a === 1 ? '' : a}x + ${a * a}) と因数分解しよう…`, exp: `(x − ${a})(${ex([[1, 'x²'], [a, 'x'], [a * a, '']])}) = 0 より x = ${a}, ${cr}` });
      }
      let rs; do { rs = R.sample([-3, -2, -1, 1, 2, 3, 4], 3); } while (!rs.some(x => Math.abs(x) === 1));
      const [r1, r2, r3] = rs, s1 = r1 + r2 + r3, s2 = r1 * r2 + r2 * r3 + r3 * r1, s3 = r1 * r2 * r3;
      const srt = rs.slice().sort((x, y) => x - y), ans = `x = ${srt.map(N).join(', ')}`;
      return M({ tag: '高次方程式', q: `方程式 ${ex([[1, 'x³'], [-s1, 'x²'], [s2, 'x'], [-s3, '']])} = 0 を解きなさい。`, a: ans, cmp: 'set', ch: [`x = ${srt.map(x => N(-x)).reverse().join(', ')}`, `x = ${srt.slice(0, 2).map(N).join(', ')}`, `x = ${N(srt[0])}, ${N(srt[1])}, ${N(srt[2] + 1)}`], hint: '因数定理で、x = ±1, ±2, … を代入して 0 になるものを探そう…', exp: `(${lin(1, -srt[0])})(${lin(1, -srt[1])})(${lin(1, -srt[2])}) = 0 と因数分解できるので ${ans}` });
    }
    if (k === 8) {
      let a, b; do { a = R.int(2, 20); b = R.int(2, 20); } while (a === b);
      const ra = a % 3, rb = b % 3, key = [ra, rb].sort().join(''), v = OMS[key];
      return C({ tag: 'ω の計算', q: `ω を方程式 x³ = 1 の虚数解の1つとするとき、ω${sp(a)} + ω${sp(b)} の値を求めなさい。`, a: v, ch: Object.values(OMS).filter(x => x !== v).concat(['0']).slice(0, 5), hint: 'ω³ = 1、ω² + ω + 1 = 0 を使おう…', exp: `ω³ = 1 より ω${sp(a)} = ${OMG[ra]}、ω${sp(b)} = ${OMG[rb]}。ω² + ω + 1 = 0 も使うと ${v}` });
    }
    const b = R.int(1, 5), d = R.nz(-4, 4);
    if (m % 2 === 0) {
      let c; do { c = R.nz(-5, 5); } while ((b * c) % d !== 0);
      const a = b * c / d;
      return M({ tag: '複素数の相等', q: `(a + ${b === 1 ? '' : b}i)(${cx(c, -d)}) が実数となるような実数 a の値を求めなさい。`, a, ch: [-a, a + 1, b * c], hint: '展開して、虚部 = 0 とおこう…', exp: `展開すると (${ex([[c, 'a'], [b * d, '']])}) + (${ex([[b * c, ''], [-d, 'a']])})i。虚部 = 0 より a = ${N(a)}` });
    }
    let c; do { c = R.nz(-5, 5); } while ((b * d) % c !== 0);
    const a = -b * d / c;
    return M({ tag: '複素数の相等', q: `(a + ${b === 1 ? '' : b}i)(${cx(c, -d)}) が純虚数となるような実数 a の値を求めなさい。`, a, ch: [-a, a + 1, b * d], hint: '純虚数 ⇔ 実部 = 0（虚部 ≠ 0）…', exp: `展開すると (${ex([[c, 'a'], [b * d, '']])}) + (${ex([[b * c, ''], [-d, 'a']])})i。実部 = 0 より a = ${N(a)}（このとき虚部は 0 でない）` });
  });

  // 図形と方程式
  const LINEPAIRS = [[3, 4], [4, 3], [4, -3], [3, -4], [5, 12], [12, 5], [1, 1], [1, -1], [1, 2], [2, 1], [1, 3], [2, -1]];
  reg('h-m2-coord', 10, 60, (k, m, R) => {
    if (k === 0) {
      let x1, y1, x2, y2; do { x1 = R.int(-5, 5); y1 = R.int(-5, 5); x2 = R.int(-5, 6); y2 = R.int(-5, 6); } while (x1 === x2 && y1 === y2);
      const dx = x2 - x1, dy = y2 - y1, d2 = dx * dx + dy * dy;
      return M({ tag: '2点間の距離', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} の間の距離を求めなさい。`, a: sqrtStr(d2), ch: [String(Math.abs(dx) + Math.abs(dy)), sqrtStr(d2 + 2), String(d2)], hint: 'AB = √{(x₂ − x₁)² + (y₂ − y₁)²} …', exp: `AB = √(${dx * dx} + ${dy * dy}) = √${d2}${sqrtStr(d2) !== '√' + d2 ? ' = ' + sqrtStr(d2) : ''}` });
    }
    if (k === 1) {
      const ext = m % 2 === 1; let mm, nn, x1, y1, x2, y2, px, py, tries = 0;
      do {
        mm = R.int(1, 4); nn = R.int(1, 4); x1 = R.int(-5, 5); y1 = R.int(-5, 5); x2 = R.int(-5, 6); y2 = R.int(-5, 6); tries++;
        const den = ext ? mm - nn : mm + nn; if (den === 0 || gcd(mm, nn) !== 1) { px = NaN; continue; }
        px = ((ext ? -nn : nn) * x1 + mm * x2) / den; py = ((ext ? -nn : nn) * y1 + mm * y2) / den;
      } while ((!Number.isInteger(px) || !Number.isInteger(py) || (x1 === x2 && y1 === y2) || (ext && mm === nn)) && tries < 200);
      const alt = [];
      const dIn = mm + nn, dEx = mm - nn;
      const ix = (nn * x1 + mm * x2) / dIn, iy = (nn * y1 + mm * y2) / dIn;
      if (ext && Number.isInteger(ix) && Number.isInteger(iy)) alt.push(pt(ix, iy));
      if (!ext && dEx && Number.isInteger((-nn * x1 + mm * x2) / dEx) && Number.isInteger((-nn * y1 + mm * y2) / dEx)) alt.push(pt((-nn * x1 + mm * x2) / dEx, (-nn * y1 + mm * y2) / dEx));
      alt.push(pt(-px, py), pt(px, -py), pt(py, px));
      const kind = ext ? '外分' : '内分';
      return M({ tag: kind + '点', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} を結ぶ線分 AB を ${mm} : ${nn} に${kind}する点の座標を求めなさい。`, a: pt(px, py), cmp: 'xy', ch: alt, hint: ext ? `${mm} : ${nn} に外分する点は ⟦−${nn}A + ${mm}B|${mm} − ${nn}⟧ …` : `${mm} : ${nn} に内分する点は ⟦${nn}A + ${mm}B|${mm} + ${nn}⟧ …`, exp: ext ? `x = ⟦${MI}${nn} × ${P(x1)} + ${mm} × ${P(x2)}|${mm} − ${nn}⟧ = ${N(px)}、y = ⟦${MI}${nn} × ${P(y1)} + ${mm} × ${P(y2)}|${mm} − ${nn}⟧ = ${N(py)}` : `x = ⟦${nn} × ${P(x1)} + ${mm} × ${P(x2)}|${mm} + ${nn}⟧ = ${N(px)}、y = ⟦${nn} × ${P(y1)} + ${mm} × ${P(y2)}|${mm} + ${nn}⟧ = ${N(py)}` });
    }
    if (k === 2) {
      const [sn, sd] = R.pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [3, 2]]);
      const b = R.int(-5, 5); let x1, x2; do { x1 = sd * R.int(-3, 3); x2 = sd * R.int(-3, 3); } while (x1 === x2);
      const y = x => sn * x / sd + b;
      const eq = (n, d, bb) => `y = ${rpoly([[n, d, 'x'], [bb, 1, '']])}`;
      const acc = sd === 1 ? [] : [`y = ${sn < 0 ? '-' : ''}${Math.abs(sn) === 1 ? '' : Math.abs(sn)}x/${sd}${b ? (b < 0 ? '-' : '+') + Math.abs(b) : ''}`];
      return M({ tag: '直線の方程式', q: `2点 ${pt(x1, y(x1))}、${pt(x2, y(x2))} を通る直線の方程式を求めなさい。`, a: eq(sn, sd, b), acc, ch: [eq(-sn, sd, b), eq(sn, sd, -b), eq(sd, sn, b)], hint: `傾き = ⟦y₂ − y₁|x₂ − x₁⟧ を求めて、y − y₁ = m(x − x₁) …`, exp: `傾きは ${x2 > x1 ? `⟦${N(y(x2) - y(x1))}|${x2 - x1}⟧` : `⟦${N(y(x1) - y(x2))}|${x1 - x2}⟧`} = ${fd(sn, sd)}。${eq(sn, sd, b)}` });
    }
    if (k === 3) {
      const [a, b] = pk(LINEPAIRS, m + R.int(0, 11)); const s = a * a + b * b;
      let p, q, c, v; do { p = R.int(-4, 4); q = R.int(-4, 4); c = R.int(-9, 9); v = a * p + b * q + c; } while (v === 0);
      const av = Math.abs(v), ans = isSq(s) ? fd(av, Math.sqrt(s)) : rad(av, s, s);
      return M({ tag: '点と直線の距離', q: `点 ${pt(p, q)} と直線 ${ex([[a, 'x'], [b, 'y'], [c, '']])} = 0 の距離を求めなさい。`, a: ans, ch: [String(av), fd(av, s), isSq(s) ? fd(av + 1, Math.sqrt(s)) : rad(av + 1, s, s)], hint: 'd = ⟦|ax₁ + by₁ + c||√(a² + b²)⟧ …', exp: `d = ⟦|${N(v)}||√${s}⟧ = ${ans}` });
    }
    if (k === 4) {
      const a = R.int(-4, 4), b = R.int(-4, 4), r = R.int(1, 6);
      if (m % 2 === 0) {
        const fm = (aa, bb, rr) => `${sq('x', aa)} + ${sq('y', bb)} = ${rr}`;
        return C({ tag: '円の方程式', q: `中心が点 ${pt(a, b)}、半径が ${r} の円の方程式を求めなさい。`, a: fm(a, b, r * r), ch: [fm(-a, -b, r * r), fm(a, b, r), fm(b, a, r * r), fm(-a, b, r * r)], hint: '中心 (a, b)、半径 r の円は (x − a)² + (y − b)² = r² …', exp: fm(a, b, r * r) });
      }
      const p = -2 * a, q = -2 * b, s = a * a + b * b - r * r;
      if (p === 0 && q === 0) return null;
      const fm = (x, y, rr) => `中心 ${pt(x, y)}、半径 ${rr}`;
      return C({ tag: '円の方程式', q: `円 ${ex([[1, 'x²'], [1, 'y²'], [p, 'x'], [q, 'y'], [s, '']])} = 0 の中心と半径を求めなさい。`, a: fm(a, b, r), ch: [fm(-a, -b, r), fm(a, b, r * r), fm(p, q, r), fm(b, a, r)], hint: 'x、y それぞれについて平方完成しよう…', exp: `${sq('x', a)} + ${sq('y', b)} = ${r * r} より ${fm(a, b, r)}` });
    }
    if (k === 5) {
      const [sn, sd] = R.pick([[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [1, 2], [-1, 3], [2, 3]]);
      const par = m % 2 === 0, p = R.int(-4, 4), q = R.int(-4, 4), c = R.int(-5, 5);
      const [tn, td] = par ? [sn, sd] : [-sd * Math.sign(sn), Math.abs(sn)];
      const bn = q * td - tn * p, bd = td, bf = F(bn, bd);
      const eq = `y = ${rpoly([[tn, td, 'x'], [bn, bd, '']])}`;
      const wrong1 = `y = ${rpoly([[par ? -sd * Math.sign(sn) : sn, par ? Math.abs(sn) : sd, 'x'], [bn, bd, '']])}`;
      const wrong2 = `y = ${rpoly([[tn, td, 'x'], [-bn, bd, '']])}`, wrong3 = `y = ${rpoly([[tn, td, 'x'], [q, 1, '']])}`;
      const o = { tag: par ? '平行な直線' : '垂直な直線', q: `点 ${pt(p, q)} を通り、直線 y = ${rpoly([[sn, sd, 'x'], [c, 1, '']])} に${par ? '平行' : '垂直'}な直線の方程式を求めなさい。`, a: eq, ch: [wrong1, wrong2, wrong3], hint: par ? '平行な直線は傾きが等しい…' : '垂直な2直線は、傾きの積が −1 …', exp: `傾きは ${fd(tn, td)}。y − ${P(q)} = ${fd(tn, td)}(x − ${P(p)}) より ${eq}` };
      return (td === 1 && bf.d === 1) ? M(o) : C(o);
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const [a, b] = R.pick([[3, 4], [4, 3], [3, -4], [4, -3]]), r = R.int(1, 5), t = R.int(0, 2);
        const c = t === 0 ? 5 * r : t === 1 ? 5 * r - R.int(1, 4) : 5 * r + R.int(1, 4);
        const ans = ['1個', '2個', '0個（共有点なし）'][t];
        return C({ tag: '円と直線の位置関係', q: `円 x² + y² = ${r * r} と直線 ${ex([[a, 'x'], [b, 'y']])} = ${c} の共有点の個数を求めなさい。`, a: ans, ch: ['1個', '2個', '0個（共有点なし）', '3個'].filter(x => x !== ans), hint: '円の中心と直線の距離 d と、半径 r を比べよう…', exp: `中心 (0, 0) と直線の距離は d = ⟦${c}|5⟧、半径は ${r}。${t === 0 ? 'd = r なので接する（1個）' : t === 1 ? 'd < r なので2点で交わる（2個）' : 'd > r なので共有点はない'}` });
      }
      const s = R.int(1, 3), r = R.int(1, 4), w = 1 + s * s;
      const ans = `k = ±${rad(r, 1, w)}`;
      return C({ tag: '円の接線の条件', q: `円 x² + y² = ${r * r} と直線 y = ${s === 1 ? '' : s}x + k が接するとき、定数 k の値を求めなさい。`, a: ans, ch: [`k = ±${r}`, `k = ±${r * w}`, `k = ±${rad(r, 1, s * s)}`.replace('±' + MI, '±'), `k = ${rad(r, 1, w)}`], hint: '円の中心と直線の距離 = 半径 …', exp: `直線 ${s === 1 ? '' : s}x − y + k = 0 と原点の距離は ⟦|k||√${w}⟧。これが ${r} に等しいので |k| = ${rad(r, 1, w)}` });
    }
    if (k === 7) {
      let x1, y1; do { x1 = R.int(-4, 4); y1 = R.int(-4, 4); } while (x1 === 0 && y1 === 0);
      const r2 = x1 * x1 + y1 * y1, fm = (a, b, c) => `${ex([[a, 'x'], [b, 'y']])} = ${N(c)}`;
      const ch = [fm(y1, x1, r2), fm(x1, y1, sqrtStr(r2) === String(Math.sqrt(r2)) ? Math.sqrt(r2) : r2 * 2), fm(x1, -y1, r2), fm(-x1, -y1, r2)];
      return C({ tag: '円の接線', q: `円 x² + y² = ${r2} 上の点 ${pt(x1, y1)} における接線の方程式を求めなさい。`, a: fm(x1, y1, r2), ch, hint: '円 x² + y² = r² 上の点 (x₁, y₁) における接線は x₁x + y₁y = r² …', exp: `x₁x + y₁y = r² に x₁ = ${N(x1)}、y₁ = ${N(y1)}、r² = ${r2} を代入して ${fm(x1, y1, r2)}` });
    }
    if (k === 8) {
      let x1, y1, x2, y2, A, B, Cc; do { x1 = R.int(-4, 4); y1 = R.int(-4, 4); x2 = R.int(-4, 4); y2 = R.int(-4, 4); A = 2 * (x2 - x1); B = 2 * (y2 - y1); Cc = x2 * x2 + y2 * y2 - x1 * x1 - y1 * y1; } while (A === 0 && B === 0);
      let g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(Cc)) || 1; if (A < 0 || (A === 0 && B < 0)) g = -g;
      A /= g; B /= g; Cc /= g;
      const fm = (a, b, c) => `${ex([[a, 'x'], [b, 'y']])} = ${N(c)}`;
      return C({ tag: '軌跡', q: `2点 A${pt(x1, y1)}、B${pt(x2, y2)} から等しい距離にある点 P の軌跡の方程式を求めなさい。`, a: fm(A, B, Cc), ch: [fm(A, B, -Cc), fm(B, A, Cc), fm(A, -B, Cc), fm(-B, A, Cc)], hint: 'P(x, y) として AP² = BP² を整理しよう（線分 AB の垂直二等分線）…', exp: `AP² = BP² を整理すると ${fm(A, B, Cc)}（線分 AB の垂直二等分線）` });
    }
    const p = R.int(1, 5), q = R.int(1, 5), [u, v] = pk([[1, 1], [3, 2], [2, 3], [4, 3], [3, 4]], m + R.int(0, 4));
    const obj = ex([[u, 'x'], [v, 'y']]), ans = u * p + v * q;
    return M({ tag: '領域と最大・最小', q: `x、y が4つの不等式 x ≧ 0、y ≧ 0、x + 2y ≦ ${p + 2 * q}、2x + y ≦ ${2 * p + q} を満たすとき、${obj} の最大値を求めなさい。`, a: ans, ch: [fd(u * (2 * p + q), 2), fd(v * (p + 2 * q), 2), u * p + v * q + 1], hint: '領域の頂点での値を調べよう…（2直線の交点がカギ）', exp: `領域は4点 (0, 0)、(${fd(2 * p + q, 2)}, 0)、(${p}, ${q})、(0, ${fd(p + 2 * q, 2)}) を頂点とする四角形。${obj} = k が点 (${p}, ${q}) を通るとき最大で ${ans}` });
  });

  // 三角関数
  const SINV = { 0: '0', 30: '⟦1|2⟧', 45: '⟦√2|2⟧', 60: '⟦√3|2⟧', 90: '1', 120: '⟦√3|2⟧', 135: '⟦√2|2⟧', 150: '⟦1|2⟧', 180: '0', 210: MI + '⟦1|2⟧', 225: MI + '⟦√2|2⟧', 240: MI + '⟦√3|2⟧', 270: MI + '1', 300: MI + '⟦√3|2⟧', 315: MI + '⟦√2|2⟧', 330: MI + '⟦1|2⟧' };
  const TANV = { 0: '0', 30: '⟦1|√3⟧', 45: '1', 60: '√3', 120: MI + '√3', 135: MI + '1', 150: MI + '⟦1|√3⟧', 180: '0', 210: '⟦1|√3⟧', 225: '1', 240: '√3', 300: MI + '√3', 315: MI + '1', 330: MI + '⟦1|√3⟧' };
  const TRV = fn => { const o = {}; Object.keys(SINV).forEach(d => { d = +d; if (fn === 'sin') o[d] = SINV[d]; else if (fn === 'cos') o[d] = SINV[(d + 90) % 360]; else if (d in TANV) o[d] = TANV[d]; }); return o; };
  const VSC = H.uniq(Object.values(SINV)), VT = H.uniq(Object.values(TANV));
  const ADD = [
    ['sin', 75, '⟦√6 + √2|4⟧', 'sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30°'],
    ['cos', 75, '⟦√6 − √2|4⟧', 'cos(45° + 30°) = cos 45° cos 30° − sin 45° sin 30°'],
    ['sin', 15, '⟦√6 − √2|4⟧', 'sin(45° − 30°) = sin 45° cos 30° − cos 45° sin 30°'],
    ['cos', 15, '⟦√6 + √2|4⟧', 'cos(45° − 30°) = cos 45° cos 30° + sin 45° sin 30°'],
    ['sin', 105, '⟦√6 + √2|4⟧', 'sin(60° + 45°) = sin 60° cos 45° + cos 60° sin 45°'],
    ['cos', 105, '⟦√2 − √6|4⟧', 'cos(60° + 45°) = cos 60° cos 45° − sin 60° sin 45°'],
    ['tan', 75, '2 + √3', 'tan(45° + 30°) = ⟦tan 45° + tan 30°|1 − tan 45° tan 30°⟧'],
    ['tan', 15, '2 − √3', 'tan(45° − 30°) = ⟦tan 45° − tan 30°|1 + tan 45° tan 30°⟧'],
    ['sin', 165, '⟦√6 − √2|4⟧', 'sin(120° + 45°) = sin 120° cos 45° + cos 120° sin 45°'],
    ['cos', 165, MI + '⟦√6 + √2|4⟧', 'cos(120° + 45°) = cos 120° cos 45° − sin 120° sin 45°']
  ];
  const ADDV = ['⟦√6 + √2|4⟧', '⟦√6 − √2|4⟧', '⟦√2 − √6|4⟧', MI + '⟦√6 + √2|4⟧', '⟦√3 + 1|2⟧', '⟦√3 − 1|2⟧'];
  const ADDT = ['2 + √3', '2 − √3', MI + '2 − √3', '√3 − 2', '1 + √3', '⟦√3 + 1|2⟧'];
  const TRIP = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  const GOU = [['√3 sin θ + cos θ', 2, '', 30], ['sin θ + cos θ', '√2', '', 45], ['sin θ − cos θ', '√2', '', -45], ['sin θ + √3 cos θ', 2, '', 60], ['sin θ − √3 cos θ', 2, '', -60], ['√3 sin θ − cos θ', 2, '', -30], [MI + 'sin θ + cos θ', '√2', '', 135], [MI + '√3 sin θ + cos θ', 2, '', 150], [MI + 'sin θ − √3 cos θ', 2, '', -120]];
  const gform = (r, deg) => `${r} sin(θ ${deg < 0 ? '−' : '+'} ${pf(Math.abs(deg), 180)})`;
  const TINEQ = [
    ['sin θ > ⟦1|2⟧', '⟦π|6⟧ < θ < ⟦5π|6⟧'], ['sin θ < ⟦1|2⟧', '0 ≦ θ < ⟦π|6⟧, ⟦5π|6⟧ < θ < 2π'], ['cos θ > ⟦1|2⟧', '0 ≦ θ < ⟦π|3⟧, ⟦5π|3⟧ < θ < 2π'],
    ['cos θ ≦ ' + MI + '⟦1|2⟧', '⟦2π|3⟧ ≦ θ ≦ ⟦4π|3⟧'], ['sin θ ≧ ⟦√2|2⟧', '⟦π|4⟧ ≦ θ ≦ ⟦3π|4⟧'], ['sin θ < 0', 'π < θ < 2π'], ['cos θ < 0', '⟦π|2⟧ < θ < ⟦3π|2⟧'],
    ['sin θ ≦ ' + MI + '⟦√3|2⟧', '⟦4π|3⟧ ≦ θ ≦ ⟦5π|3⟧'], ['cos θ ≧ ⟦√3|2⟧', '0 ≦ θ ≦ ⟦π|6⟧, ⟦11π|6⟧ ≦ θ < 2π'], ['tan θ > 1', '⟦π|4⟧ < θ < ⟦π|2⟧, ⟦5π|4⟧ < θ < ⟦3π|2⟧']
  ];
  reg('h-m2-trig', 10, 60, (k, m, R) => {
    if (k === 0) {
      const deg = R.pick([15, 18, 30, 36, 45, 60, 72, 75, 90, 105, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
      if (m % 2 === 0) return M({ tag: '弧度法', q: `${deg}° を弧度法で表しなさい。`, a: pf(deg, 180), acc: pacc(deg, 180), ch: [pf(deg, 360), pf(deg * 2, 180), pf(180, deg), pf(deg + 30, 180)], hint: '180° = π ラジアン …', exp: `${deg}° = ${deg} × ⟦π|180⟧ = ${pf(deg, 180)}` });
      return M({ tag: '弧度法', q: `${pf(deg, 180)} を度数法で表しなさい。`, a: `${deg}°`, ch: [`${deg * 2}°`, `${N(180 - deg)}°`, `${deg + 30}°`], hint: 'π ラジアン = 180° …', exp: `${pf(deg, 180)} = ${pf(deg, 180).replace('π', '')}${/⟦/.test(pf(deg, 180)) ? '' : ''} × 180° = ${deg}°`.replace(/= [^=]* × 180°/, `= ${fd(deg, 180)} × 180°`) });
    }
    if (k === 1) {
      const fn = R.pick(['sin', 'cos', 'tan']), tb = TRV(fn), d = +R.pick(Object.keys(tb)), j = R.pick([0, 0, 1, -1]);
      const th = pf(d + 360 * j, 180), v = tb[d], pool = fn === 'tan' ? VT : VSC;
      return C({ tag: '三角関数の値', q: `${fn} ${th === '0' ? '0' : th.startsWith(MI) ? '(' + th + ')' : th} の値を求めなさい。`, a: v, ch: R.shuffle(pool.filter(x => x !== v)).slice(0, 5), hint: '単位円で、動径の位置を考えよう…', exp: `${th} の動径は ${d}° の動径と同じ。${fn} ${d}° = ${v}` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const [fn, deg, v, how] = ADD[R.int(0, ADD.length - 1)];
        return C({ tag: '加法定理', q: `加法定理を使って、${fn} ${deg}° の値を求めなさい。`, a: v, ch: R.shuffle((fn === 'tan' ? ADDT : ADDV).filter(x => x !== v)).slice(0, 4), hint: '75° = 45° + 30° のように、知っている角の和や差に分けよう…', exp: `${how} = ${v}` });
      }
      const [a1, a2, c1] = R.pick(TRIP); let b1, b2, c2; do { [b1, b2, c2] = R.pick(TRIP); } while (b1 === a1 && c2 === c1); const t = R.int(0, 3);
      const nm = ['sin(α + β)', 'cos(α + β)', 'sin(α − β)', 'cos(α − β)'][t];
      const num = [a1 * b2 + a2 * b1, a2 * b2 - a1 * b1, a1 * b2 - a2 * b1, a2 * b2 + a1 * b1][t], den = c1 * c2;
      const form = ['sin α cos β + cos α sin β', 'cos α cos β − sin α sin β', 'sin α cos β − cos α sin β', 'cos α cos β + sin α sin β'][t];
      const wrongs = [a1 * b2 + a2 * b1, a2 * b2 - a1 * b1, a1 * b2 - a2 * b1, a2 * b2 + a1 * b1].filter(x => x !== num).map(x => fd(x, den));
      return M({ tag: '加法定理', q: `0 < α < ⟦π|2⟧、0 < β < ⟦π|2⟧ で、sin α = ${fd(a1, c1)}、cos β = ${fd(b2, c2)} のとき、${nm} の値を求めなさい。`, a: fd(num, den), ch: wrongs, hint: `${nm} = ${form} …`, exp: `cos α = ${fd(a2, c1)}、sin β = ${fd(b1, c2)}。${nm} = ${form} = ${fd(num, den)}` });
    }
    if (k === 3) {
      const [y, x, r] = R.pick(TRIP), obt = m % 3 === 2, cx_ = obt ? -x : x, t = R.int(0, 2);
      const rng = obt ? '⟦π|2⟧ < α < π' : '0 < α < ⟦π|2⟧';
      const vals = [fd(2 * y * cx_, r * r), fd(cx_ * cx_ - y * y, r * r), fd(2 * y * cx_, cx_ * cx_ - y * y)];
      const nm = ['sin 2α', 'cos 2α', 'tan 2α'][t];
      const form = ['2 sin α cos α', 'cos²α − sin²α', '⟦2 tan α|1 − tan²α⟧'][t];
      if (t === 2 && cx_ * cx_ === y * y) return null;
      return M({ tag: '2倍角の公式', q: `${rng} で sin α = ${fd(y, r)} のとき、${nm} の値を求めなさい。`, a: vals[t], ch: vals.filter((_, j) => j !== t).concat([fd(-2 * y * cx_, r * r), fd(2 * y, r)]), hint: `${nm} = ${form} …`, exp: `cos α = ${fd(cx_, r)}。${nm} = ${form} = ${vals[t]}` });
    }
    if (k === 4) {
      if (m % 2 === 0) {
        let a, b; do { a = R.nz(-5, 5); b = R.nz(-5, 5); } while (Math.abs(a) === Math.abs(b) && R.chance(0.5));
        const mx = m % 4 === 0, s2 = a * a + b * b, v = sqrtStr(s2);
        return M({ tag: '三角関数の合成', q: `関数 y = ${ex([[a, 'sin θ'], [b, 'cos θ']])} の${mx ? '最大値' : '最小値'}を求めなさい。`, a: mx ? v : MI + v, ch: [mx ? MI + v : v, String(Math.abs(a) + Math.abs(b)), mx ? String(s2) : MI + s2], hint: 'a sin θ + b cos θ = √(a² + b²) sin(θ + α) と合成しよう…', exp: `y = √${s2} sin(θ + α) と合成できるので、${mx ? '最大値は ' + v : '最小値は ' + MI + v}` });
      }
      const [ex_, r, , deg] = pk(GOU, m + R.int(0, 8)), ans = gform(r, deg);
      const wr = [gform(r, -deg), gform(r === 2 ? '√2' : 2, deg), gform(r, deg > 0 ? 90 - deg : -90 - deg), gform(r, deg + (deg > 0 ? -15 : 15) * 2)];
      return C({ tag: '三角関数の合成', q: `${ex_} を r sin(θ + α) の形に変形しなさい（r > 0、−π < α ≦ π）。`, a: ans, ch: wr, hint: 'r = √(a² + b²)。点 (a, b) の偏角が α …', exp: `r = ${r}、α = ${pf(deg, 180)} より ${ans}` });
    }
    if (k === 5) {
      const fn = R.pick(['sin', 'cos', 'tan']), tb = TRV(fn);
      const vals = H.uniq(Object.values(tb)).filter(v => Object.keys(tb).filter(d => tb[d] === v).length === 2);
      const v = R.pick(vals), sols = Object.keys(tb).filter(d => tb[d] === v).map(Number).sort((x, y) => x - y);
      const fmS = ds => `θ = ${ds.map(d => pf(d, 180)).join(', ')}`;
      const other = R.pick(vals.filter(x => x !== v)), so = Object.keys(tb).filter(d => tb[d] === other).map(Number).sort((x, y) => x - y);
      const neg = v.startsWith(MI) ? v.slice(1) : MI + v, sn = Object.keys(tb).filter(d => tb[d] === neg).map(Number).sort((x, y) => x - y);
      const ch = [fmS(so), fmS([sols[0]]), sn.length ? fmS(sn) : fmS(sols.map(d => (d + 90) % 360).sort((x, y) => x - y))];
      return C({ tag: '三角方程式', q: `0 ≦ θ < 2π のとき、方程式 ${fn} θ = ${v} を解きなさい。`, a: fmS(sols), ch, hint: '単位円をかいて、条件に合う動径を2つ探そう…', exp: `単位円より ${fmS(sols)}` });
    }
    if (k === 6) {
      const fn = R.pick(['sin', 'cos', 'tan']), kk = R.int(2, 6), amp = R.pick([1, 2, 3]);
      const per = fn === 'tan' ? [1, kk] : [2, kk];
      return M({ tag: '周期', q: `関数 y = ${amp === 1 ? '' : amp + ' '}${fn} ${kk}θ の正の周期のうち最小のものを求めなさい。`, a: pf(per[0], per[1]), acc: pacc(per[0], per[1]), ch: [pf(per[0] * 2, per[1]), pf(per[0] * kk, 1), pf(per[0], per[1] * 2), pf(2 * amp, kk)], hint: fn === 'tan' ? 'tan θ の周期は π。tan kθ の周期は ⟦π|k⟧ …' : `${fn} θ の周期は 2π。${fn} kθ の周期は ⟦2π|k⟧ …`, exp: `周期は ${fn === 'tan' ? '⟦π|' + kk + '⟧' : '⟦2π|' + kk + '⟧'} = ${pf(per[0], per[1])}` });
    }
    if (k === 7) {
      const q = R.int(2, 5); let p; do { p = R.nz(-q + 1, q - 1); } while (gcd(Math.abs(p), q) !== 1);
      const sn = p * p - q * q, sd = 2 * q * q;
      if (m % 2 === 0) return M({ tag: '三角関数の式の値', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin θ cos θ の値を求めなさい。`, a: fd(sn, sd), ch: [fd(p * p, q * q), fd(-sn, sd), fd(p * p + q * q, sd)], hint: '両辺を2乗して、sin²θ + cos²θ = 1 を使おう…', exp: `両辺を2乗すると 1 + 2 sin θ cos θ = ${fd(p * p, q * q)}。sin θ cos θ = ${fd(sn, sd)}` });
      const s = F(sn, sd), vn = p * (s.d - s.n), vd = q * s.d;
      return M({ tag: '三角関数の式の値', q: `sin θ + cos θ = ${fd(p, q)} のとき、sin³θ + cos³θ の値を求めなさい。`, a: fd(vn, vd), ch: [fd(p * p * p, q * q * q), fd(p * (s.d + s.n), vd), fd(-vn, vd)], hint: 'sin³θ + cos³θ = (sin θ + cos θ)(1 − sin θ cos θ) …', exp: `sin θ cos θ = ${fd(sn, sd)}。sin³θ + cos³θ = ${fd(p, q)} × (1 ${sn < 0 ? '+' : '−'} ${fd(Math.abs(sn), sd)}) = ${fd(vn, vd)}` });
    }
    if (k === 8) {
      const q = R.int(2, 5); let p; do { p = R.nz(-q + 1, q - 1); } while (gcd(Math.abs(p), q) !== 1);
      const t = m % 3;
      if (t === 0) return M({ tag: '2倍角・半角の公式', q: `cos θ = ${fd(p, q)} のとき、cos 2θ の値を求めなさい。`, a: fd(2 * p * p - q * q, q * q), ch: [fd(2 * p, q), fd(q * q - 2 * p * p, q * q), fd(p * p, q * q)], hint: 'cos 2θ = 2cos²θ − 1 …', exp: `cos 2θ = 2 × ${fd(p * p, q * q)} − 1 = ${fd(2 * p * p - q * q, q * q)}` });
      if (t === 1) return M({ tag: '2倍角・半角の公式', q: `sin θ = ${fd(p, q)} のとき、cos 2θ の値を求めなさい。`, a: fd(q * q - 2 * p * p, q * q), ch: [fd(2 * p * p - q * q, q * q), fd(2 * p, q), fd(q * q - p * p, q * q)], hint: 'cos 2θ = 1 − 2sin²θ …', exp: `cos 2θ = 1 − 2 × ${fd(p * p, q * q)} = ${fd(q * q - 2 * p * p, q * q)}` });
      return M({ tag: '2倍角・半角の公式', q: `cos θ = ${fd(p, q)} のとき、sin²⟦θ|2⟧ の値を求めなさい。`, a: fd(q - p, 2 * q), ch: [fd(q + p, 2 * q), fd(q - p, q), fd(p * p, q * q)], hint: 'sin²⟦θ|2⟧ = ⟦1 − cos θ|2⟧ …', exp: `sin²⟦θ|2⟧ = ⟦1 − cos θ|2⟧ = ${fd(q - p, 2 * q)}` });
    }
    const it = TINEQ[R.int(0, TINEQ.length - 1)];
    return C({ tag: '三角不等式', q: `0 ≦ θ < 2π のとき、不等式 ${it[0]} を解きなさい。`, a: it[1], ch: R.shuffle(TINEQ.filter(x => x[1] !== it[1]).map(x => x[1])).slice(0, 3), hint: '単位円で、まず等号が成り立つ θ を求めよう…', exp: `単位円より ${it[1]}` });
  });

  // 指数関数・対数関数
  const DIGL = { 2: 0.3010, 3: 0.4771, 6: 0.7782, 5: 0.6990 };
  const CMP = [
    [['√2', '∛4', '⁴√8'], '√2 < ∛4 < ⁴√8'], [['√3', '∛9', '⁴√27'], '√3 < ∛9 < ⁴√27'], [['log₂ 3', 'log₄ 8', '1'], '1 < log₄ 8 < log₂ 3'],
    [['2³⁰', '3²⁰', '10⁹'], '10⁹ < 2³⁰ < 3²⁰'], [['(⟦1|2⟧)⁻³', '4', '√32'], '4 < √32 < (⟦1|2⟧)⁻³'], [['log₃ 5', '⟦3|2⟧', 'log₉ 20'], 'log₉ 20 < log₃ 5 < ⟦3|2⟧'],
    [['⁶√6', '√2', '∛3'], '⁶√6 < √2 < ∛3'], [['0.5²', '0.5⁻¹', '0.5⁰'], '0.5² < 0.5⁰ < 0.5⁻¹']
  ];
  reg('h-m2-exp', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [c, q] = R.pick([[2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4]]);
      let p; do { p = R.nz(-3, 3); } while (p % q === 0);
      const base = c ** q, val = p > 0 ? String(c ** p) : fd(1, c ** -p);
      const ex_ = p < 0 ? `(${MI}⟦${-p}|${q}⟧)` : `⟦${p}|${q}⟧`;
      return M({ tag: '指数の計算', q: `${base} の ${ex_} 乗の値を求めなさい。`, a: val, ch: [p > 0 ? fd(1, c ** p) : String(c ** -p), String(c ** (Math.abs(p) + 1)), fd(base * p, q).replace(/^[−-]/, ''), String(c * Math.abs(p))], hint: `${base} = ${c}${sp(q)} と表してから、指数法則を使おう…`, exp: `${base} = ${c}${sp(q)} より、${c}${sp(q)} の ${ex_} 乗 = ${c}${sp(N(p))} = ${val}` });
    }
    if (k === 1) {
      const four = m % 3 === 2, e = four ? 4 : 3, c = four ? R.int(2, 3) : R.int(2, 6), tot = c ** e;
      const divs = []; for (let d = 2; d < tot; d++) if (tot % d === 0 && Math.round(d ** (1 / e)) ** e !== d && Math.round((tot / d) ** (1 / e)) ** e !== tot / d) divs.push(d);
      if (!divs.length) return null;
      const a = R.pick(divs), b = tot / a, rt = four ? '⁴√' : '∛';
      return M({ tag: '累乗根', q: `${rt}${a} × ${rt}${b} を計算しなさい。`, a: c, ch: [c * c, a + b, c + 1], hint: `${rt}a × ${rt}b = ${rt}(ab) …`, exp: `${rt}${a} × ${rt}${b} = ${rt}${tot} = ${rt}(${c}${sp(e)}) = ${c}` });
    }
    if (k === 2) {
      const p = R.pick([2, 3, 5]), lim = { 2: 9, 3: 6, 5: 4 }[p], u = R.int(1, p === 5 ? 2 : 3);
      let v; do { v = R.int(-3, lim); } while (v === 0 || v === u);
      const xs = v > 0 ? String(p ** v) : `⟦1|${p ** -v}⟧`;
      return M({ tag: '対数の値', q: `log${sb(p ** u)} ${xs} の値を求めなさい。`, a: fd(v, u), ch: [fd(u, v), String(v), fd(-v, u), String(p ** v / u)], hint: `log_a M = p ⇔ aᵖ = M。${p ** u} と ${v > 0 ? p ** v : p ** -v} を ${p} の累乗で表そう…`, exp: `${u === 1 ? '' : `${p ** u} = ${pe(String(p), u)}、`}${xs} = ${p}${sp(N(v))} より、値は ${fd(v, u)}` });
    }
    if (k === 3) {
      const t = m % 3;
      if (t === 0) {
        const a = R.pick([6, 10, 12, 15, 14, 20]), kk = R.pick([2, 3]), tot = a ** kk;
        const isPow = x => { let y = x; while (y % a === 0) y /= a; return y === 1; };
        const divs = []; for (let d = 2; d * d <= tot * 4 && d < tot; d++) if (tot % d === 0 && !isPow(d) && !isPow(tot / d) && tot / d <= 1000 && d < tot / d) divs.push(d);
        if (!divs.length) return null;
        const x = R.pick(divs), y = tot / x;
        return M({ tag: '対数の計算', q: `log${sb(a)} ${x} + log${sb(a)} ${y} を計算しなさい。`, a: kk, ch: [kk + 1, x + y, kk * 2], hint: 'log_a M + log_a N = log_a MN …', exp: `log${sb(a)} (${x} × ${y}) = log${sb(a)} ${tot} = ${kk}` });
      }
      if (t === 1) {
        const a = R.pick([2, 3, 5]), x = R.pick([3, 5, 6, 7, 10, 11].filter(v => v % a !== 0 || v === 6 && a !== 2 && a !== 3)), kk = R.int(1, 3);
        if (a ** kk * x > 600) return null;
        return M({ tag: '対数の計算', q: `log${sb(a)} ${a ** kk * x} − log${sb(a)} ${x} を計算しなさい。`, a: kk, ch: [kk + 1, a ** kk, kk * x], hint: 'log_a M − log_a N = log_a ⟦M|N⟧ …', exp: `log${sb(a)} ⟦${a ** kk * x}|${x}⟧ = log${sb(a)} ${a ** kk} = ${kk}` });
      }
      const a = R.pick([2, 3, 5]), mm = R.pick([2, 3]); let tt; do { tt = R.pick([2, 3, 5, 7]); } while (tt === a);
      if ((a * tt) ** 1 > 50 || tt ** mm > 400) return null;
      return M({ tag: '対数の計算', q: `${mm} log${sb(a)} ${a * tt} − log${sb(a)} ${tt ** mm} を計算しなさい。`, a: mm, ch: [mm + 1, mm * 2, a], hint: 'k log_a M = log_a Mᵏ にまとめよう…', exp: `log${sb(a)} ${a * tt}${sp(mm)} − log${sb(a)} ${tt ** mm} = log${sb(a)} ⟦${(a * tt) ** mm}|${tt ** mm}⟧ = log${sb(a)} ${a ** mm} = ${mm}` });
    }
    if (k === 4) {
      const [a, b] = R.sample([2, 3, 5], 2);
      if (m % 2 === 0) {
        const mm = R.int(1, a === 5 || b === 5 ? 2 : 3), nn = R.int(1, a === 5 || b === 5 ? 2 : 3);
        if (mm === 1 && nn === 1) return null;
        return M({ tag: '底の変換', q: `log${sb(a)} ${b ** mm} × log${sb(b)} ${a ** nn} を計算しなさい。`, a: mm * nn, ch: [mm + nn, fd(mm, nn), mm * nn + 1], hint: 'log_a b = ⟦log_c b|log_c a⟧ で底をそろえよう…', exp: `⟦${mm === 1 ? '' : mm + ' '}log ${b}|log ${a}⟧ × ⟦${nn === 1 ? '' : nn + ' '}log ${a}|log ${b}⟧ = ${mm * nn}` });
      }
      const u = R.int(0, 3), v = R.int(1, 2); if (u === 0 && v === 1) return null;
      const x = a ** u * b ** v; if (x > 600) return null;
      return M({ tag: '対数の計算', q: `log${sb(a)} ${b} = t とするとき、log${sb(a)} ${x} を t を使って表しなさい。`, a: ex([[v, 't'], [u, '']]), ch: [ex([[u, 't'], [v, '']]), ex([[v + u, 't']]), ex([[v, 't'], [u + 1, '']])], hint: `${x} = ${[u ? pe(String(a), u) : '', pe(String(b), v)].filter(Boolean).join(' × ')} と分けよう…`, exp: `${x} = ${[u ? pe(String(a), u) : '', pe(String(b), v)].filter(Boolean).join(' × ')} より log${sb(a)} ${x} = ${u ? u + ' + ' : ''}${v === 1 ? '' : v + ' '}log${sb(a)} ${b} = ${ex([[v, 't'], [u, '']])}` });
    }
    if (k === 5) {
      if (m % 3 === 2) {
        const u = R.int(1, 3), A = 2 ** u, b = R.int(1, 4), co = b - A, cst = -A * b;
        const mid = co === 0 ? '' : `${co < 0 ? ' − ' : ' + '}${Math.abs(co) === 1 ? '' : Math.abs(co) + '·'}2ˣ`;
        return M({ tag: '指数方程式', q: `方程式 4ˣ${mid} ${cst < 0 ? '−' : '+'} ${Math.abs(cst)} = 0 を解きなさい。`, a: `x = ${u}`, ch: [`x = ${A}`, `x = ${u + 1}`, `x = ${u}, ${MI}${b}`], hint: '2ˣ = t（t > 0）とおくと、t の2次方程式になる…', exp: `2ˣ = t とおくと t² ${co === 0 ? '' : (co < 0 ? '− ' : '+ ') + (Math.abs(co) === 1 ? '' : Math.abs(co)) + 't '}− ${A * b} = 0、(t − ${A})(t + ${b}) = 0。t > 0 より t = ${A}、x = ${u}` });
      }
      const r = R.pick([2, 3, 5]), u = R.int(1, r === 5 ? 2 : 3), c = R.int(-2, 2);
      let w; do { w = R.int(-3, r === 2 ? 7 : 4); } while (w === 0);
      const B = r ** u, T = w > 0 ? String(r ** w) : `⟦1|${r ** -w}⟧`;
      const exs = 'x' + (c === 0 ? '' : (c > 0 ? '+' : '−') + Math.abs(c));
      const xv = F(w - u * c, u);
      return M({ tag: '指数方程式', q: `方程式 ${B}${sp(exs)} = ${T} を解きなさい。`, a: `x = ${fd(xv.n, xv.d)}`, ch: [`x = ${fd(w + u * c, u)}`, `x = ${fd(w, u)}`, `x = ${fd(-(w - u * c), u)}`], hint: `両辺を ${r} の累乗で表して、指数を比べよう…`, exp: `${pe(String(r), u)}${u === 1 ? '' : ''} の (${exs}) 乗 = ${r}${sp(N(w))} より ${u === 1 ? '' : u}(${lin(1, c)}) = ${N(w)}。x = ${fd(xv.n, xv.d)}` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const a = R.pick([2, 3, 5]), kk = R.int(1, a === 2 ? 5 : 3), c = R.nz(-5, 5);
        return M({ tag: '対数方程式', q: `方程式 log${sb(a)} (${lin(1, c)}) = ${kk} を解きなさい。`, a: `x = ${N(a ** kk - c)}`, ch: [`x = ${N(a ** kk + c)}`, `x = ${N(a * kk - c)}`, `x = ${N(kk ** a - c)}`], hint: 'log_a M = k ⇔ M = aᵏ …（真数 > 0 も確認）', exp: `${lin(1, c)} = ${a}${sp(kk)} = ${a ** kk} より x = ${N(a ** kk - c)}（真数は正なので適する）` });
      }
      const [a, kk] = R.pick([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [2, 5], [5, 2]]), tot = a ** kk;
      const opts = []; for (let r = 2; r <= tot; r++) if (tot % r === 0 && r - tot / r > 0) opts.push(r);
      if (!opts.length) return null;
      const r = R.pick(opts), s = tot / r, d = r - s;
      return M({ tag: '対数方程式', q: `方程式 log${sb(a)} x + log${sb(a)} (x − ${d}) = ${kk} を解きなさい。`, a: `x = ${r}`, ch: [`x = ${r}, ${MI}${s}`, `x = ${MI}${s}`, `x = ${r + 1}`], hint: '真数条件を確認してから、左辺を1つの log にまとめよう…', exp: `真数条件より x > ${d}。x(x − ${d}) = ${tot} より (x − ${r})(x + ${s}) = 0。x > ${d} より x = ${r}` });
    }
    if (k === 7) {
      const [items, ans] = CMP[R.int(0, CMP.length - 1)];
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(j => items[j]).join(' < ')).filter(s => s !== ans);
      return C({ tag: '大小比較', q: `${items.join('、')} を小さい順に並べなさい。`, a: ans, ch: R.shuffle(perms).slice(0, 3), hint: '底をそろえて指数を比べる、または累乗して比べよう…', exp: `比べると ${ans}` });
    }
    if (k === 8) {
      const b = R.pick([2, 3, 2, 3, 6]), L = DIGL[b]; let n, f, real;
      for (let t = 0; t < 30; t++) { n = R.int(15, 60); const pw = (BigInt(b) ** BigInt(n)).toString(); real = pw.length; f = Math.floor(n * L); if (f + 1 === real && Math.abs(n * L - Math.round(n * L)) > 0.02) break; real = 0; }
      if (!real) return null;
      const lg = b === 6 ? 'log₁₀ 2 = 0.3010、log₁₀ 3 = 0.4771' : `log₁₀ ${b} = ${L.toFixed(4)}`;
      if (m % 2 === 0) return M({ tag: '桁数', q: `${b}${sp(n)} は何桁の整数か。ただし、${lg} とする。`, a: real, ch: [real - 1, real + 1, f + 2], hint: `log₁₀ ${b}${sp(n)} を計算して、10ᵏ ≦ N < 10ᵏ⁺¹ の形にしよう…`, exp: `log₁₀ ${b}${sp(n)} = ${n} × ${L.toFixed(4)} = ${(n * L).toFixed(4)}。10${sp(f)} ≦ ${b}${sp(n)} < 10${sp(f + 1)} より ${real} 桁` });
      return M({ tag: '小数首位', q: `(⟦1|${b}⟧)${sp(n)} を小数で表すと、小数第何位に初めて 0 でない数字が現れるか。ただし、${lg} とする。`, a: real, ch: [real - 1, real + 1, f + 2], hint: `log₁₀ (⟦1|${b}⟧)${sp(n)} = −${n} log₁₀ ${b} …`, exp: `log₁₀ (⟦1|${b}⟧)${sp(n)} = ${MI}${(n * L).toFixed(4)}。10${sp(N(-(f + 1)))} ≦ (⟦1|${b}⟧)${sp(n)} < 10${sp(N(-f))} より 小数第 ${real} 位` });
    }
    if (m % 2 === 0) {
      const r = R.pick([2, 3]), u = R.int(1, 2), inv = R.chance(0.5); let w; do { w = R.int(-3, r === 2 ? 6 : 4); } while (w === 0);
      const gt = R.chance(0.5), Bs = inv ? `(⟦1|${r ** u}⟧)` : String(r ** u), T = w > 0 ? String(r ** w) : `⟦1|${r ** -w}⟧`;
      const flip = inv, op = (gt !== flip) ? '>' : '<', v = fd(inv ? -w : w, u), opp = op === '>' ? '<' : '>';
      return M({ tag: '指数不等式', q: `不等式 ${Bs}ˣ ${gt ? '>' : '<'} ${T} を解きなさい。`, a: `x ${op} ${v}`, ch: [`x ${opp} ${v}`, `x ${op} ${fd(inv ? w : -w, u)}`, `x ${opp} ${fd(inv ? w : -w, u)}`], hint: inv ? '底が 1 より小さいときは、不等号の向きが逆になる…' : '底が 1 より大きいので、指数の大小と同じ向き…', exp: `両辺を ${r} の累乗で表すと ${r} の ${inv ? MI : ''}${u === 1 ? '' : u}x 乗 ${gt ? '>' : '<'} ${r}${sp(N(w))}。${inv ? MI : ''}${u === 1 ? '' : u}x ${gt ? '>' : '<'} ${N(w)} より x ${op} ${v}` });
    }
    const a = R.pick([2, 3]), kk = R.int(1, a === 2 ? 5 : 3), c = R.int(-3, 3);
    if (c === 0) return M({ tag: '対数不等式', q: `不等式 log${sb(a)} x < ${kk} を解きなさい。`, a: `0 < x < ${a ** kk}`, ch: [`x < ${a ** kk}`, `0 < x < ${a * kk}`, `x > ${a ** kk}`], hint: '真数条件 x > 0 を忘れずに…', exp: `真数条件 x > 0。log${sb(a)} x < log${sb(a)} ${a ** kk} より x < ${a ** kk}。よって 0 < x < ${a ** kk}` });
    return M({ tag: '対数不等式', q: `不等式 log${sb(a)} (${lin(1, -c)}) < ${kk} を解きなさい。`, a: `${N(c)} < x < ${N(c + a ** kk)}`, ch: [`x < ${N(c + a ** kk)}`, `${N(c)} < x < ${N(a ** kk - c)}`, `0 < x < ${N(c + a ** kk)}`], hint: '真数条件 x − c > 0 も合わせて考えよう…', exp: `真数条件より x > ${N(c)}。${lin(1, -c)} < ${a ** kk} より x < ${N(c + a ** kk)}。よって ${N(c)} < x < ${N(c + a ** kk)}` });
  });

  // 微分法・積分法
  const intg = (lo, hi, f, v) => `∫${sb(N(lo))}${sp(N(hi))} (${f}) d${v || 'x'}`;
  reg('h-m2-calc', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.nz(-3, 4), b = R.int(-5, 5), c = R.int(-6, 6), d = R.int(-6, 6);
      const ans = ex([[3 * a, 'x²'], [2 * b, 'x'], [c, '']]);
      return M({ tag: '導関数', q: `関数 f(x) = ${ex([[a, 'x³'], [b, 'x²'], [c, 'x'], [d, '']])} の導関数 f′(x) を求めなさい。`, a: ans, ch: [ex([[a, 'x²'], [b, 'x'], [c, '']]), ex([[3 * a, 'x²'], [2 * b, 'x'], [c + d, '']]), ex([[3 * a, 'x²'], [b, 'x'], [c, '']])], hint: '(xⁿ)′ = nxⁿ⁻¹、定数の微分は 0 …', exp: `f′(x) = ${ans}` });
    }
    if (k === 1) {
      const a = R.nz(-3, 3), b = R.int(-5, 5), c = R.int(-5, 5), p = R.nz(-3, 3), cub = m % 2 === 1;
      const v = cub ? 3 * a * p * p + 2 * b * p + c : 2 * a * p + b;
      const f = cub ? ex([[a, 'x³'], [b, 'x²'], [c, 'x']]) : ex([[a, 'x²'], [b, 'x'], [c, '']]);
      const fx = cub ? a * p ** 3 + b * p * p + c * p : a * p * p + b * p + c;
      return M({ tag: '微分係数', q: `関数 f(x) = ${f} について、x = ${N(p)} における微分係数 f′(${N(p)}) を求めなさい。`, a: v, ch: [fx, -v, v + 2], hint: 'まず導関数 f′(x) を求めて、x = ' + N(p) + ' を代入しよう…', exp: `f′(x) = ${cub ? ex([[3 * a, 'x²'], [2 * b, 'x'], [c, '']]) : ex([[2 * a, 'x'], [b, '']])} より f′(${N(p)}) = ${N(v)}` });
    }
    if (k === 2) {
      const a = R.nz(-2, 2), b = R.int(-4, 4), c = R.int(-4, 4), p = R.int(-2, 3), cub = m % 2 === 1;
      const f = cub ? ex([[1, 'x³'], [b, 'x'], [c, '']]) : ex([[a, 'x²'], [b, 'x'], [c, '']]);
      const y0 = cub ? p ** 3 + b * p + c : a * p * p + b * p + c, s = cub ? 3 * p * p + b : 2 * a * p + b, n0 = y0 - s * p;
      const eq = (ss, nn) => `y = ${ex([[ss, 'x'], [nn, '']])}`;
      return M({ tag: '接線の方程式', q: `曲線 y = ${f} 上の点 ${pt(p, y0)} における接線の方程式を求めなさい。`, a: eq(s, n0), ch: [eq(s, y0), eq(-s, y0 + s * p), eq(s, -n0)], hint: '接線の傾きは f′(a)。y − f(a) = f′(a)(x − a) …', exp: `y′ = ${cub ? ex([[3, 'x²'], [b, '']]) : ex([[2 * a, 'x'], [b, '']])} より傾きは ${N(s)}。y − ${P(y0)} = ${N(s)}(x − ${P(p)}) より ${eq(s, n0)}` });
    }
    if (k === 3) {
      let p, q; do { p = R.int(-2, 2); q = R.int(-1, 3); } while (p >= q);
      const c = R.int(-5, 5), B = -3 * (p + q), Cc = 6 * p * q, f = x => 2 * x ** 3 + B * x * x + Cc * x + c, mx = m % 2 === 0;
      return M({ tag: '極値', q: `関数 f(x) = ${ex([[2, 'x³'], [B, 'x²'], [Cc, 'x'], [c, '']])} の${mx ? '極大値' : '極小値'}を求めなさい。`, a: mx ? f(p) : f(q), ch: [mx ? f(q) : f(p), mx ? p : q, (mx ? f(p) : f(q)) + 2], hint: 'f′(x) = 0 となる x を求め、増減表をかこう…', exp: `f′(x) = 6${p === 0 ? `x(${lin(1, -q)})` : q === 0 ? `x(${lin(1, -p)})` : `(${lin(1, -p)})(${lin(1, -q)})`}。x = ${N(p)} で極大値 ${N(f(p))}、x = ${N(q)} で極小値 ${N(f(q))}` });
    }
    if (k === 4) {
      const a = R.nz(-3, 4) * (R.chance(0.5) ? 3 : 1), b = R.int(-6, 6), c = R.int(-6, 6);
      const ans = rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]) + ' + C';
      return C({ tag: '不定積分', q: `不定積分 ∫(${ex([[a, 'x²'], [b, 'x'], [c, '']])}) dx を求めなさい（C は積分定数）。`, a: ans, ch: [ex([[2 * a, 'x'], [b, '']]) + ' + C', rpoly([[a, 1, 'x³'], [b, 1, 'x²'], [c, 1, 'x']]) + ' + C', rpoly([[a, 3, 'x³'], [b, 1, 'x²'], [c, 1, 'x']]) + ' + C', rpoly([[a, 2, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]) + ' + C'], hint: '∫xⁿ dx = ⟦1|n + 1⟧xⁿ⁺¹ + C …', exp: `∫(${ex([[a, 'x²'], [b, 'x'], [c, '']])}) dx = ${ans}` });
    }
    if (k === 5) {
      const a = R.nz(-3, 3) * (R.chance(0.6) ? 3 : 1), b = R.int(-4, 4) * 2, c = R.int(-5, 5); let lo, hi; do { lo = R.int(-2, 1); hi = R.int(0, 3); } while (lo >= hi);
      const num = 2 * a * (hi ** 3 - lo ** 3) + 3 * b * (hi * hi - lo * lo) + 6 * c * (hi - lo);
      const Fs = rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']]);
      return M({ tag: '定積分', q: `定積分 ${intg(lo, hi, ex([[a, 'x²'], [b, 'x'], [c, '']]))} を求めなさい。`, a: fd(num, 6), ch: [fd(-num, 6), fd(num + 6, 6), fd(2 * a * hi ** 3 + 3 * b * hi * hi + 6 * c * hi, 6)], hint: '原始関数 F(x) を求めて F(上端) − F(下端) …', exp: `[${Fs}]${sb(N(lo))}${sp(N(hi))} = ${fd(num, 6)}` });
    }
    if (k === 6) {
      let al, be; do { al = R.int(-3, 2); be = R.int(-1, 4); } while (al >= be);
      const w = be - al;
      if (m % 2 === 0) {
        const a = R.pick([1, -1, 2, -2, 3]);
        return M({ tag: '面積', q: `放物線 y = ${ex([[a, 'x²'], [-a * (al + be), 'x'], [a * al * be, '']])} と x 軸で囲まれた部分の面積を求めなさい。`, a: fd(Math.abs(a) * w ** 3, 6), ch: [fd(Math.abs(a) * w ** 3, 3), fd(Math.abs(a) * w ** 2, 2), fd(Math.abs(a) * w ** 3 + 6, 6)], hint: `∫ᵅᵝ (x − α)(x − β) dx = −⟦1|6⟧(β − α)³ …`, exp: `x 軸との交点は x = ${N(al)}, ${N(be)}。面積は ⟦${Math.abs(a) === 1 ? '' : Math.abs(a)}|6⟧ × ${w}³ = ${fd(Math.abs(a) * w ** 3, 6)}`.replace('⟦|6⟧', '⟦1|6⟧') });
      }
      const mm = al + be, nn = -al * be;
      return M({ tag: '面積', q: `放物線 y = x² と直線 y = ${ex([[mm, 'x'], [nn, '']])} で囲まれた部分の面積を求めなさい。`, a: fd(w ** 3, 6), ch: [fd(w ** 3, 3), fd(w ** 2, 2), fd(w ** 3 + 6, 6)], hint: '交点の x 座標 α, β を求めて、⟦1|6⟧(β − α)³ …', exp: `交点の x 座標は ${N(al)}, ${N(be)}。面積は ⟦1|6⟧ × ${w}³ = ${fd(w ** 3, 6)}` });
    }
    if (k === 7) {
      const a = R.int(1, 2), c = R.int(-3, 3), lo = R.int(-3, -1), hi = R.int(1, 4), f = x => x ** 3 - 3 * a * a * x + c;
      const cands = [lo, hi].concat([-a, a].filter(x => x > lo && x < hi)), vals = cands.map(f), mx = m % 2 === 0;
      const ans = mx ? Math.max(...vals) : Math.min(...vals);
      return M({ tag: '最大・最小', q: `関数 f(x) = ${ex([[1, 'x³'], [-3 * a * a, 'x'], [c, '']])}（${N(lo)} ≦ x ≦ ${hi}）の${mx ? '最大値' : '最小値'}を求めなさい。`, a: ans, ch: [mx ? Math.min(...vals) : Math.max(...vals), f(mx ? -a : a), ans + 1], hint: '極値と、区間の両端の値を比べよう…', exp: `${[-a, a].filter(x => x > lo && x < hi).length ? '極値は ' + [-a, a].filter(x => x > lo && x < hi).map(x => `f(${N(x)}) = ${N(f(x))}`).join('、') + '。' : ''}両端は f(${N(lo)}) = ${N(f(lo))}、f(${hi}) = ${N(f(hi))}。${mx ? '最大値' : '最小値'}は ${N(ans)}` });
    }
    if (k === 8) {
      const t = R.int(1, 3), s = 3 * t;
      if (m % 2 === 0) return C({ tag: '増減と導関数', q: `関数 f(x) = x³ + ax² + ${3 * t * t}x が常に増加するような、定数 a の値の範囲を求めなさい。`, a: `${MI}${s} ≦ a ≦ ${s}`, ch: [`${MI}${s} < a < ${s}`, `a ≦ ${MI}${s}, ${s} ≦ a`, `${MI}${t} ≦ a ≦ ${t}`], hint: 'f′(x) ≧ 0 がつねに成り立つ ⇔ f′(x) = 0 の判別式 D ≦ 0 …', exp: `f′(x) = 3x² + 2ax + ${3 * t * t}。⟦D|4⟧ = a² − ${9 * t * t} ≦ 0 より ${MI}${s} ≦ a ≦ ${s}` });
      return C({ tag: '増減と導関数', q: `関数 f(x) = x³ + ax² + ${3 * t * t}x が極値をもつような、定数 a の値の範囲を求めなさい。`, a: `a < ${MI}${s}, ${s} < a`, ch: [`${MI}${s} < a < ${s}`, `a ≦ ${MI}${s}, ${s} ≦ a`, `a < ${MI}${t}, ${t} < a`], hint: '極値をもつ ⇔ f′(x) = 0 が異なる2つの実数解をもつ（D > 0）…', exp: `f′(x) = 3x² + 2ax + ${3 * t * t}。⟦D|4⟧ = a² − ${9 * t * t} > 0 より a < ${MI}${s}, ${s} < a` });
    }
    const a = R.int(1, 3), p = R.nz(-5, 5), kk = -(a * a + p * a);
    const rhs = `${ex([[1, 'x²'], [p, 'x']])} + k`;
    if (m % 2 === 0) return M({ tag: '定積分で表された関数', q: `等式 ∫${sb(a)}${sp('x')} f(t) dt = ${rhs} を満たす定数 k の値を求めなさい。`, a: kk, ch: [-kk, a * a, kk + p], hint: '両辺に x = ' + a + ' を代入すると、左辺は 0 …', exp: `x = ${a} を代入すると 0 = ${a * a} ${p < 0 ? '−' : '+'} ${Math.abs(p * a)} + k より k = ${N(kk)}` });
    return M({ tag: '定積分で表された関数', q: `等式 ∫${sb(a)}${sp('x')} f(t) dt = ${rhs} を満たす関数 f(x) を求めなさい（k は定数）。`, a: lin(2, p), ch: [lin(1, p), lin(2, -p), ex([[1, 'x²'], [p, 'x']])], hint: '両辺を x で微分すると、左辺は f(x) …', exp: `両辺を x で微分して f(x) = ${lin(2, p)}` });
  });

  // ================= 数学B =================
  const sig = (n, body) => `Σₖ₌₁${sp(n)} (${body})`;
  reg('h-mb-seq', 10, 60, (k, m, R) => {
    if (k === 0) {
      let a, d;
      if (m % 2 === 0) { a = R.int(-8, 10); d = R.nz(-5, 6); }
      else { a = R.int(-8, 10); d = R.nz(-5, 6); }
      const ans = ex([[d, 'n'], [a - d, '']]);
      const q = m % 2 === 0 ? `初項 ${N(a)}、公差 ${N(d)} の等差数列 {aₙ} の一般項を求めなさい。` : `第3項が ${N(a + 2 * d)}、第7項が ${N(a + 6 * d)} である等差数列 {aₙ} の一般項を求めなさい。`;
      return M({ tag: '等差数列', q, a: ans, acc: [`aₙ = ${ans}`], ch: [ex([[d, 'n'], [a, '']]), ex([[a, 'n'], [d - a, '']]), ex([[d, 'n'], [a + d, '']])], hint: 'aₙ = a + (n − 1)d …', exp: m % 2 === 0 ? `aₙ = ${N(a)} + (n − 1) × ${P(d)} = ${ans}` : `4d = ${N(4 * d)} より d = ${N(d)}、a = ${N(a)}。aₙ = ${ans}` });
    }
    if (k === 1) {
      if (m % 3 === 2) {
        const Nn = R.pick([50, 60, 80, 100, 120]), kk = R.pick([3, 4, 6, 7]), t = Math.floor(Nn / kk), s = kk * t * (t + 1) / 2;
        return M({ tag: '等差数列の和', q: `1 から ${Nn} までの整数のうち、${kk} の倍数の和を求めなさい。`, a: s, ch: [t * (t + 1) / 2, kk * t * (t - 1) / 2, s + kk], hint: `${kk}, ${kk * 2}, …, ${kk * t} は初項 ${kk}、公差 ${kk}、項数 ${t} の等差数列…`, exp: `⟦1|2⟧ × ${t} × (${kk} + ${kk * t}) = ${s}` });
      }
      const a = R.int(-5, 10), d = R.nz(-4, 5), n = R.int(8, 20), s = n * (2 * a + (n - 1) * d) / 2;
      return M({ tag: '等差数列の和', q: `初項 ${N(a)}、公差 ${N(d)} の等差数列の、初項から第 ${n} 項までの和を求めなさい。`, a: s, ch: [n * (2 * a + n * d) / 2, s + d, a + (n - 1) * d], hint: 'Sₙ = ⟦1|2⟧n{2a + (n − 1)d} …', exp: `S = ⟦1|2⟧ × ${n} × {2 × ${P(a)} + ${n - 1} × ${P(d)}} = ${N(s)}` });
    }
    if (k === 2) {
      const a = R.nz(-3, 5), r = R.pick([2, 3, -2, -3, 5]);
      const fm = (aa, rr, e) => `${aa === 1 ? '' : aa === -1 ? MI : N(aa) + ' · '}${P(rr)}${sp(e)}`;
      const ans = fm(a, r, 'n−1');
      if (m % 2 === 0) return C({ tag: '等比数列', q: `初項 ${N(a)}、公比 ${N(r)} の等比数列 {aₙ} の一般項を求めなさい。`, a: ans, ch: [fm(a, r, 'n'), fm(r, a, 'n−1'), fm(a, -r, 'n−1')], hint: 'aₙ = arⁿ⁻¹ …', exp: `aₙ = ${ans}` });
      return C({ tag: '等比数列', q: `第2項が ${N(a * r)}、第5項が ${N(a * r ** 4)} である等比数列 {aₙ} の一般項を求めなさい（公比は実数）。`, a: ans, ch: [fm(a, r, 'n'), fm(a * r, r, 'n−1'), fm(r, a, 'n−1')], hint: '第5項 ÷ 第2項 = r³ …', exp: `r³ = ${N(r ** 3)} より r = ${N(r)}、a = ${N(a)}。aₙ = ${ans}` });
    }
    if (k === 3) {
      const a = R.int(1, 5), r = R.pick([2, 3, -2]), n = R.int(4, r === 3 ? 6 : 8), s = a * (r ** n - 1) / (r - 1);
      return M({ tag: '等比数列の和', q: `初項 ${a}、公比 ${N(r)} の等比数列の、初項から第 ${n} 項までの和を求めなさい。`, a: s, ch: [a * (r ** (n + 1) - 1) / (r - 1), a * r ** (n - 1), a * (r ** n - 1)], hint: 'Sₙ = ⟦a(rⁿ − 1)|r − 1⟧ …', exp: `S = ⟦${a}(${P(r)}${sp(n)} − 1)|${N(r)} − 1⟧ = ${N(s)}` });
    }
    if (k === 4) {
      const t = m % 4, n = R.int(5, 20);
      if (t === 0) { const a = R.nz(-3, 4), b = R.int(-5, 5), v = a * n * (n + 1) / 2 + b * n; return M({ tag: 'Σ の計算', q: `${sig(n, lin(a, b, 'k'))} を計算しなさい。`, a: v, ch: [a * n * (n - 1) / 2 + b * n, a * n * (n + 1) / 2 + b, v + a], hint: 'Σk = ⟦1|2⟧n(n + 1)、Σc = cn …', exp: `${N(a)} × ⟦1|2⟧ × ${n} × ${n + 1} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${n} = ${N(v)}`.replace(/^1 × /, '') }); }
      if (t === 1) { const v = n * (n + 1) * (2 * n + 1) / 6; return M({ tag: 'Σ の計算', q: `Σₖ₌₁${sp(n)} k² を計算しなさい。`, a: v, ch: [(n * (n + 1) / 2) ** 2, n * (n + 1) / 2, v + n], hint: 'Σk² = ⟦1|6⟧n(n + 1)(2n + 1) …', exp: `⟦1|6⟧ × ${n} × ${n + 1} × ${2 * n + 1} = ${v}` }); }
      if (t === 2) { const nn = R.int(4, 12), v = nn * (nn + 1) * (nn + 2) / 3; return M({ tag: 'Σ の計算', q: `Σₖ₌₁${sp(nn)} k(k + 1) を計算しなさい。`, a: v, ch: [nn * (nn + 1) * (2 * nn + 1) / 6, v + nn, nn * (nn + 1)], hint: 'k(k + 1) = k² + k と分けよう…', exp: `Σk² + Σk = ${nn * (nn + 1) * (2 * nn + 1) / 6} + ${nn * (nn + 1) / 2} = ${v}` }); }
      const a = R.nz(-3, 4), b = R.int(-4, 4), ans = rpoly([[a, 2, 'n²'], [a + 2 * b, 2, 'n']]);
      return C({ tag: 'Σ の計算', q: `${sig('n', lin(a, b, 'k'))} を n の式で表しなさい。`, a: ans, ch: [rpoly([[a, 2, 'n²'], [2 * b - a, 2, 'n']]), rpoly([[a, 1, 'n²'], [b, 1, 'n']]), rpoly([[a, 2, 'n²'], [a, 2, 'n'], [b, 1, '']])], hint: 'Σk = ⟦1|2⟧n(n + 1)、Σc = cn …', exp: `${a === 1 ? '' : N(a) + ' × '}⟦1|2⟧n(n + 1) ${b < 0 ? '−' : '+'} ${Math.abs(b)}n = ${ans}` });
    }
    if (k === 5) {
      const s = R.int(-3, 5), b = R.int(-2, 4), c = R.nz(1, 3);
      const term = n => s + b * (n - 1) + c * (n - 1) * (n - 2) / 2, seq = [1, 2, 3, 4, 5].map(term);
      if (m % 2 === 0) { const n = R.int(8, 12); return M({ tag: '階差数列', q: `数列 ${seq.map(N).join(', ')}, … の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) + c], hint: '隣どうしの差（階差数列）を調べよう…', exp: `階差数列は ${[1, 2, 3, 4].map(n => N(term(n + 1) - term(n))).join(', ')}, …（公差 ${c} の等差数列）。aₙ = ${N(s)} + Σₖ₌₁ⁿ⁻¹ (${lin(c, b - c, 'k')}) より 第 ${n} 項は ${N(term(n))}` }); }
      const ans = rpoly([[c, 2, 'n²'], [2 * b - 3 * c, 2, 'n'], [s - b + c, 1, '']]);
      return C({ tag: '階差数列', q: `数列 ${seq.map(N).join(', ')}, … の一般項 aₙ を求めなさい。`, a: ans, ch: [rpoly([[c, 2, 'n²'], [2 * b - c, 2, 'n'], [s - b, 1, '']]), rpoly([[c, 1, 'n²'], [b - c, 1, 'n'], [s - b, 1, '']]), rpoly([[c, 2, 'n²'], [2 * b - 3 * c, 2, 'n'], [s, 1, '']])], hint: 'n ≧ 2 のとき aₙ = a₁ + Σₖ₌₁ⁿ⁻¹ bₖ …', exp: `階差数列 bₙ = ${lin(c, b - c, 'n')}。aₙ = ${N(s)} + Σₖ₌₁ⁿ⁻¹ (${lin(c, b - c, 'k')}) = ${ans}（n = 1 でも成り立つ）` });
    }
    if (k === 6) {
      if (m % 2 === 0) {
        const r = R.pick([2, 3]), al = R.nz(-3, 3), c = al * (1 - r); let p; do { p = R.int(-2, 5); } while (p === al);
        const term = n => (p - al) * r ** (n - 1) + al, n = R.int(4, 6);
        return M({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = ${ex([[r, 'aₙ'], [c, '']])} で定まる数列 {aₙ} の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) - al], hint: '順に代入するか、aₙ₊₁ − α = r(aₙ − α) の形にしよう…', exp: `${[2, 3, 4, 5, 6].slice(0, n - 1).map(j => `a${sb(j)} = ${N(term(j))}`).join('、')}` });
      }
      const p = R.int(-3, 5), b = R.nz(1, 3), c = R.int(-3, 3), n = R.int(5, 7);
      const term = nn => p + b * (nn - 1) * nn / 2 + c * (nn - 1);
      return M({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = aₙ + ${lin(b, c, 'n') === 'n' ? 'n' : '(' + lin(b, c, 'n') + ')'} で定まる数列 {aₙ} の第 ${n} 項を求めなさい。`, a: term(n), ch: [term(n - 1), term(n + 1), term(n) + b], hint: '階差数列が ' + lin(b, c, 'n') + ' の数列だよ…', exp: `${[2, 3, 4, 5, 6, 7].slice(0, n - 1).map(j => `a${sb(j)} = ${N(term(j))}`).join('、')}` });
    }
    if (k === 7) {
      const r = R.pick([2, 3]), al = R.nz(-3, 3), c = al * (1 - r); let p; do { p = R.int(-2, 5); } while (p === al);
      const fm = (A, rr, e, B) => `aₙ = ${A === 1 ? '' : A === -1 ? MI : N(A) + ' · '}${rr}${sp(e)}${B === 0 ? '' : (B < 0 ? ' − ' : ' + ') + Math.abs(B)}`;
      const ans = fm(p - al, r, 'n−1', al);
      return C({ tag: '漸化式', q: `a₁ = ${N(p)}、aₙ₊₁ = ${ex([[r, 'aₙ'], [c, '']])} で定まる数列 {aₙ} の一般項を求めなさい。`, a: ans, ch: [fm(p - al, r, 'n', al), fm(p + al, r, 'n−1', -al), fm(p, r, 'n−1', al)], hint: `aₙ₊₁ − α = ${r}(aₙ − α) となる α を求めよう（α = ${r}α ${c < 0 ? '−' : '+'} ${Math.abs(c)}）…`, exp: `α = ${N(al)}。aₙ₊₁ ${al < 0 ? '+' : '−'} ${Math.abs(al)} = ${r}(aₙ ${al < 0 ? '+' : '−'} ${Math.abs(al)})。数列 {aₙ ${al < 0 ? '+' : '−'} ${Math.abs(al)}} は初項 ${N(p - al)}、公比 ${r} の等比数列なので ${ans}` });
    }
    if (k === 8) {
      const t = m % 3;
      if (t === 0) return C({ tag: '数学的帰納法', q: '数学的帰納法で「すべての自然数 n について命題 P(n) が成り立つ」ことを示すとき、n = 1 のとき成り立つことを示したあと、次に示すことは何か。', a: 'n = k のとき成り立つと仮定すると、n = k + 1 のときも成り立つこと', ch: ['n = k + 1 のとき成り立つと仮定すると、n = k のときも成り立つこと', 'n = 2 のときに成り立つこと', 'n がどんな値でも成り立つと仮定すること'], hint: 'ドミノ倒しのイメージ…', exp: '「n = 1 で成り立つ」と「n = k で成り立つなら n = k + 1 でも成り立つ」を示せば、すべての n で成り立つ。' });
      if (t === 1) { let a, b; do { a = R.int(-6, 10); b = R.int(-6, 14); } while ((a + b) % 2 !== 0 || a === b); return M({ tag: '等差中項', q: `3つの数 ${N(a)}, x, ${N(b)} がこの順に等差数列となるとき、x の値を求めなさい。`, a: (a + b) / 2, ch: [b - a, (b - a) / 2, a + b], hint: '等差数列 a, b, c ⇔ 2b = a + c …', exp: `2x = ${N(a)} + ${P(b)} より x = ${N((a + b) / 2)}` }); }
      const g = R.int(2, 6), u = R.int(1, 3); let v; do { v = R.int(1, 4); } while (v === u);
      const a = g * u * u, b = g * v * v, x = g * u * v;
      return M({ tag: '等比中項', q: `3つの数 ${a}, x, ${b} がこの順に等比数列となるとき、正の数 x の値を求めなさい。`, a: x, ch: [(a + b) / 2, a * b, x + 1], hint: '等比数列 a, b, c ⇔ b² = ac …', exp: `x² = ${a} × ${b} = ${a * b}、x > 0 より x = ${x}` });
    }
    const a = R.int(1, 3), b = R.int(-4, 4), Sn = ex([[a, 'n²'], [b, 'n']]), ans = ex([[2 * a, 'n'], [b - a, '']]);
    return M({ tag: '和と一般項', q: `数列 {aₙ} の初項から第 n 項までの和 Sₙ が Sₙ = ${Sn} で表されるとき、一般項 aₙ を求めなさい。`, a: ans, acc: [`aₙ = ${ans}`], ch: [ex([[2 * a, 'n'], [b + a, '']]), ex([[a, 'n'], [b, '']]), ex([[2 * a, 'n'], [b, '']])], hint: 'n ≧ 2 のとき aₙ = Sₙ − Sₙ₋₁、a₁ = S₁ …', exp: `n ≧ 2 のとき aₙ = Sₙ − Sₙ₋₁ = ${ans}。a₁ = S₁ = ${N(a + b)} も満たす。` });
  });

  // 統計的な推測
  const ZT = { 0.5: 0.1915, 1: 0.3413, 1.5: 0.4332, 2: 0.4772, 2.5: 0.4938, 3: 0.4987 };
  const zg = zs => H.uniq(zs).sort((a, b) => a - b).map(z => `P(0 ≦ Z ≦ ${z}) = ${ZT[z].toFixed(4)}`).join('、');
  const d4 = v => String(+v.toFixed(4));
  reg('h-mb-stat', 10, 60, (k, m, R) => {
    if (k === 0) {
      const d = R.pick([4, 5, 6, 8, 10]); let c1, c2, c3; do { c1 = R.int(1, d - 2); c2 = R.int(1, d - c1 - 1); c3 = d - c1 - c2; } while (c3 < 1);
      const xs = R.sample([0, 1, 2, 3, 4, 5, 10], 3).sort((a, b) => a - b), cs = [c1, c2, c3];
      const tbl = `X の値：${xs.join('、')}\n確率　：${cs.map(c => fd(c, d)).join('、')}`;
      const E = F(xs[0] * c1 + xs[1] * c2 + xs[2] * c3, d);
      if (m % 2 === 0) return M({ tag: '期待値', q: `確率変数 X の確率分布が次のようになるとき、X の期待値（平均）を求めなさい。\n${tbl}`, a: fd(E.n, E.d), ch: [fd(xs[0] + xs[1] + xs[2], 3), fd(E.n + E.d, E.d), fd(xs[0] * c3 + xs[1] * c2 + xs[2] * c1, d)], hint: 'E(X) = Σ xₖ pₖ …', exp: `E(X) = ${xs.map((x, j) => `${x} × ${fd(cs[j], d)}`).join(' + ')} = ${fd(E.n, E.d)}` });
      const E2 = F(xs[0] ** 2 * c1 + xs[1] ** 2 * c2 + xs[2] ** 2 * c3, d), Vn = E2.n * E.d * E.d - E.n * E.n * E2.d, Vd = E2.d * E.d * E.d;
      return M({ tag: '分散', q: `確率変数 X の確率分布が次のようになるとき、X の分散を求めなさい。\n${tbl}`, a: fd(Vn, Vd), ch: [fd(E2.n, E2.d), fd(E.n, E.d), fd(Vn + Vd, Vd)], hint: 'V(X) = E(X²) − {E(X)}² …', exp: `E(X) = ${fd(E.n, E.d)}、E(X²) = ${fd(E2.n, E2.d)}。V(X) = ${fd(E2.n, E2.d)} − (${fd(E.n, E.d)})² = ${fd(Vn, Vd)}` });
    }
    if (k === 1) {
      const [pn, pd] = R.pick([[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [3, 4], [2, 5]]), n = pd * R.int(2, 12);
      if (m % 2 === 0) return M({ tag: '二項分布', q: `確率変数 X が二項分布 B(${n}, ${fd(pn, pd)}) に従うとき、X の期待値（平均）を求めなさい。`, a: fd(n * pn, pd), ch: [fd(n * pn * (pd - pn), pd * pd), String(n), fd(n * (pd - pn), pd)], hint: 'B(n, p) の期待値は np …', exp: `E(X) = ${n} × ${fd(pn, pd)} = ${fd(n * pn, pd)}` });
      return M({ tag: '二項分布', q: `確率変数 X が二項分布 B(${n}, ${fd(pn, pd)}) に従うとき、X の分散を求めなさい。`, a: fd(n * pn * (pd - pn), pd * pd), ch: [fd(n * pn, pd), fd(n * pn * pn, pd * pd), fd(n * (pd - pn), pd)], hint: 'B(n, p) の分散は np(1 − p) …', exp: `V(X) = ${n} × ${fd(pn, pd)} × ${fd(pd - pn, pd)} = ${fd(n * pn * (pd - pn), pd * pd)}` });
    }
    if (k === 2) {
      const mu = R.int(-3, 10), s = R.int(1, 5), a = R.nz(-4, 5), b = R.int(-6, 8), t = m % 3;
      const Y = `${lin(a, b, 'X')}`;
      if (t === 0) return M({ tag: '確率変数の変換', q: `確率変数 X の期待値が ${N(mu)} のとき、Y = ${Y} の期待値を求めなさい。`, a: a * mu + b, ch: [a * mu, mu + b, a * mu - b], hint: 'E(aX + b) = aE(X) + b …', exp: `E(Y) = ${a} × ${P(mu)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a * mu + b)}` });
      if (t === 1) return M({ tag: '確率変数の変換', q: `確率変数 X の分散が ${s * s} のとき、Y = ${Y} の分散を求めなさい。`, a: a * a * s * s, ch: [Math.abs(a) * s * s, a * a * s * s + b, a * s * s], hint: 'V(aX + b) = a²V(X) …', exp: `V(Y) = ${P(a)}² × ${s * s} = ${a * a * s * s}` });
      return M({ tag: '確率変数の変換', q: `確率変数 X の標準偏差が ${s} のとき、Y = ${Y} の標準偏差を求めなさい。`, a: Math.abs(a) * s, ch: [a * a * s, Math.abs(a) * s + b, s], hint: 'σ(aX + b) = |a|σ(X) …', exp: `σ(Y) = |${N(a)}| × ${s} = ${Math.abs(a) * s}` });
    }
    if (k === 3) {
      const [ctx, pn, pd] = R.pick([['1個のさいころを投げて 1 の目が出る', 1, 6], ['1枚の硬貨を投げて表が出る', 1, 2], ['1個のさいころを投げて 3 の倍数の目が出る', 1, 3], ['1個のさいころを投げて 2 以下の目が出る', 1, 3]]);
      const n = R.int(3, 5), kk = R.int(1, n - 1), num = nCr(n, kk) * pn ** kk * (pd - pn) ** (n - kk), den = pd ** n;
      return M({ tag: '反復試行の確率', q: `「${ctx}」という試行を ${n} 回くり返すとき、ちょうど ${kk} 回起こる確率を求めなさい。`, a: fd(num, den), ch: [fd(pn ** kk * (pd - pn) ** (n - kk), den), fd(nCr(n, kk), den), fd(num * 2, den)], hint: `${subN(n)}C${subN(kk)} pᵏ(1 − p)ⁿ⁻ᵏ …`, exp: `${subN(n)}C${subN(kk)} × (${fd(pn, pd)})${sp(kk)} × (${fd(pd - pn, pd)})${sp(n - kk)} = ${fd(num, den)}` });
    }
    if (k === 4) {
      const mu = R.pick([50, 60, 100, 160, 170]), s = R.pick([2, 4, 5, 10]), t = m % 3;
      if (t === 0) { const z = R.pick([1, 2, 1.5, 0.5]), x = mu + z * s; return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(X ≧ ${x}) を求めなさい。ただし ${zg([z])} とする。`, a: d4(0.5 - ZT[z]), ch: [d4(ZT[z]), d4(0.5 + ZT[z]), d4(1 - ZT[z])], hint: 'Z = ⟦X − m|σ⟧ で標準化しよう…', exp: `Z = ⟦X − ${mu}|${s}⟧ とおくと P(X ≧ ${x}) = P(Z ≧ ${z}) = 0.5 − ${ZT[z].toFixed(4)} = ${d4(0.5 - ZT[z])}` }); }
      if (t === 1) { const [z1, z2] = R.sample([0.5, 1, 1.5, 2], 2); const lo = mu - z1 * s, hi = mu + z2 * s; return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(${lo} ≦ X ≦ ${hi}) を求めなさい。ただし ${zg([z1, z2])} とする。`, a: d4(ZT[z1] + ZT[z2]), ch: [d4(Math.abs(ZT[z2] - ZT[z1])), d4(1 - ZT[z1] - ZT[z2]), d4(ZT[z2])], hint: '標準化して、Z = 0 の左右に分けよう…', exp: `P(${MI}${z1} ≦ Z ≦ ${z2}) = ${ZT[z1].toFixed(4)} + ${ZT[z2].toFixed(4)} = ${d4(ZT[z1] + ZT[z2])}` }); }
      let z1, z2; do { [z1, z2] = R.sample([0.5, 1, 1.5, 2], 2).sort((a, b) => a - b); } while (z1 >= z2);
      return M({ tag: '正規分布', q: `確率変数 X が正規分布 N(${mu}, ${s}²) に従うとき、P(${mu + z1 * s} ≦ X ≦ ${mu + z2 * s}) を求めなさい。ただし ${zg([z1, z2])} とする。`, a: d4(ZT[z2] - ZT[z1]), ch: [d4(ZT[z2] + ZT[z1]), d4(0.5 - ZT[z1]), d4(ZT[z2])], hint: '標準化すると P(z₁ ≦ Z ≦ z₂) …', exp: `P(${z1} ≦ Z ≦ ${z2}) = ${ZT[z2].toFixed(4)} − ${ZT[z1].toFixed(4)} = ${d4(ZT[z2] - ZT[z1])}` });
    }
    if (k === 5) {
      const n = R.pick([16, 25, 36, 49, 64, 100, 144]), rt = Math.sqrt(n), s = R.int(1, 6) * (R.chance(0.6) ? rt : R.int(1, 4)), mu = R.int(20, 80);
      if (m % 2 === 0) return M({ tag: '標本平均', q: `母平均 ${mu}、母標準偏差 ${s} の母集団から、大きさ ${n} の無作為標本を抽出する。標本平均 X̄ の標準偏差を求めなさい。`, a: fd(s, rt), ch: [fd(s, n), String(s), fd(s * s, n)], hint: 'σ(X̄) = ⟦σ|√n⟧ …', exp: `σ(X̄) = ⟦${s}|√${n}⟧ = ${fd(s, rt)}` });
      return M({ tag: '標本平均', q: `母平均 ${mu}、母標準偏差 ${s} の母集団から、大きさ ${n} の無作為標本を抽出する。標本平均 X̄ の期待値を求めなさい。`, a: mu, ch: [fd(mu, rt), fd(mu, n), mu + s], hint: '標本平均の期待値は母平均と同じ…', exp: `E(X̄) = ${mu}（母平均と等しい）` });
    }
    if (k === 6) {
      const [n, e] = R.pick([[100, 1], [400, 1], [25, 2], [100, 2], [64, 0.5], [36, 1.5], [144, 0.5], [400, 0.5]]), s = e * Math.sqrt(n), xb = R.int(40, 80) + R.pick([0, 0.5]);
      const iv = w => `${d4(xb - w)} ≦ m ≦ ${d4(xb + w)}`;
      return C({ tag: '母平均の推定', q: `ある母集団（母標準偏差 ${s}）から大きさ ${n} の標本を取り出したところ、標本平均は ${xb} であった。母平均 m に対する信頼度 95% の信頼区間を求めなさい。`, a: iv(1.96 * e), ch: [iv(1.96 * s), iv(2.58 * e), iv(0.98 * e)], hint: '信頼度 95% の信頼区間は X̄ ± 1.96 × ⟦σ|√n⟧ …', exp: `1.96 × ⟦${s}|√${n}⟧ = ${d4(1.96 * e)} より ${iv(1.96 * e)}` });
    }
    if (k === 7) {
      const POOL = [
        ['仮説検定で、はじめに立てる「差がない・効果がない」という仮説を何というか。', '帰無仮説', ['対立仮説', '有意水準', '棄却域']],
        ['仮説検定で、帰無仮説に反する「主張したいこと」を表す仮説を何というか。', '対立仮説', ['帰無仮説', '有意水準', '信頼区間']],
        ['帰無仮説を棄却するかどうかの基準となる確率（5% など）を何というか。', '有意水準', ['信頼度', '標準偏差', '期待値']],
        ['帰無仮説が正しいとすると、有意水準より小さい確率でしか起こらないことが起きた。帰無仮説をどうするか。', '棄却する', ['採択して正しいと証明する', 'そのまま正しいと決める', '有意水準を大きくする']],
        ['母集団の一部を取り出して調べ、全体の性質を推測する調査を何というか。', '標本調査', ['全数調査', '仮説検定', '国勢調査']],
        ['母集団から標本を、かたよりなく選ぶ方法を何というか。', '無作為抽出', ['全数調査', '有意抽出', '仮説検定']],
        ['母平均の推定で、標本の大きさ n を大きくすると、信頼区間の幅はどうなるか。', 'せまくなる', ['広くなる', '変わらない', 'ちょうど2倍になる']],
        ['信頼度 95% の信頼区間 X̄ ± 1.96 ⟦σ|√n⟧ で、1.96 は何から決まる数か。', '標準正規分布で P(|Z| ≦ 1.96) = 0.95 となること', ['母平均の値', '標本の大きさ', '有意水準 1%']]
      ];
      const [q, a, ch] = POOL[(m + R.int(0, 7)) % POOL.length];
      return C({ tag: '推定と検定の用語', q, a, ch, hint: '仮説検定と推定のことばを思い出そう…', exp: `答えは「${a}」。` });
    }
    if (k === 8) {
      const c = R.pick([2, 3, 4]), t = m % 3, an = 2, ad = c * c;
      if (t === 0) return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ax（0 ≦ x ≦ ${c}）で表されるとき、定数 a の値を求めなさい。`, a: fd(an, ad), ch: [fd(1, c), fd(1, ad), fd(2, c)], hint: '∫₀ᶜ f(x) dx = 1（全確率は 1）…', exp: `∫₀${sp(c)} ax dx = ${fd(ad, 2)}a = 1 より a = ${fd(an, ad)}` });
      if (t === 1) { const tt = R.int(1, c - 1); return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ${fd(an, ad)}x（0 ≦ x ≦ ${c}）で表されるとき、P(0 ≦ X ≦ ${tt}) を求めなさい。`, a: fd(tt * tt, ad), ch: [fd(tt, c), fd(2 * tt, ad), fd(tt * tt, c)], hint: 'P(a ≦ X ≦ b) = ∫ₐᵇ f(x) dx …', exp: `∫₀${sp(tt)} ${fd(an, ad)}x dx = ${fd(tt * tt, ad)}` }); }
      return M({ tag: '確率密度関数', q: `確率変数 X の確率密度関数が f(x) = ${fd(an, ad)}x（0 ≦ x ≦ ${c}）で表されるとき、X の期待値を求めなさい。`, a: fd(2 * c, 3), ch: [fd(c, 2), fd(c, 3), fd(c * c, 3)], hint: 'E(X) = ∫ x f(x) dx …', exp: `E(X) = ∫₀${sp(c)} x × ${fd(an, ad)}x dx = ${fd(2 * c, 3)}` });
    }
    const [ctx, n, pn, pd, sd] = R.pick([['1枚の硬貨を', 100, 1, 2, 5], ['1枚の硬貨を', 400, 1, 2, 10], ['1枚の硬貨を', 900, 1, 2, 15], ['1個のさいころを', 720, 1, 6, 10], ['1個のさいころを', 180, 1, 6, 5], ['1個のさいころを', 450, 1, 3, 10]]);
    const ev = pd === 2 ? '表が出る' : pd === 6 ? '1 の目が出る' : '3 の倍数の目が出る', mu = n * pn / pd, z = R.pick([1, 2, 1.5]), x = mu + z * sd;
    return M({ tag: '二項分布と正規分布', q: `${ctx} ${n} 回投げるとき、${ev}回数 X が ${x} 回以上となる確率を、正規分布で近似して求めなさい。ただし ${zg([z])} とする。`, a: d4(0.5 - ZT[z]), ch: [d4(ZT[z]), d4(0.5 + ZT[z]), d4(1 - ZT[z])], hint: `X は B(${n}, ${fd(pn, pd)}) に従う。平均 np、標準偏差 √(np(1 − p)) …`, exp: `平均 ${mu}、標準偏差 √(${n} × ${fd(pn, pd)} × ${fd(pd - pn, pd)}) = ${sd}。P(X ≧ ${x}) ≒ P(Z ≧ ${z}) = 0.5 − ${ZT[z].toFixed(4)} = ${d4(0.5 - ZT[z])}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
})(SG);
