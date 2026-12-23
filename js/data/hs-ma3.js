/* Study Go — 高校数学：数学Ⅲ・数学C
   hs-ma.js の道具（SG.HS_MA）を使う。問題数は COUNT で決まる */
(function (SG) {
  'use strict';
  const H = SG.HS_MA; if (!H) return;
  const { COUNT, M, C, rad, rpoly, lin, nCr, dec, pt, reg, sp, sb, pe, pf, pacc, cx, rn, cxr, pk } = H;
  const { gcd, F, N, P, fd, ex, sqrtStr } = SG;
  const MI = SG.MINUS;
  const isSq = n => n >= 0 && Number.isInteger(Math.sqrt(n));
  const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const ffd = f => fd(f.n, f.d);
  const others = (pool, a, R, n) => R.shuffle(pool.filter(x => x !== a)).slice(0, n || 3);
  // π の分数倍（入力用の書き方つき）
  const piq = (n, d) => ({ a: pf(n, d), acc: pacc(n, d) });

  // ================= 数学Ⅲ =================
  // 極限
  const ELIM = [
    ['n → ∞ のとき、(1 + ⟦1|n⟧)ⁿ', 'e'], ['n → ∞ のとき、(1 + ⟦2|n⟧)ⁿ', 'e²'], ['n → ∞ のとき、(1 − ⟦1|n⟧)ⁿ', '⟦1|e⟧'], ['n → ∞ のとき、(1 + ⟦3|n⟧)ⁿ', 'e³'],
    ['n → ∞ のとき、(1 + ⟦1|2n⟧)ⁿ', '√e'], ['x → 0 のとき、⟦eˣ − 1|x⟧', '1'], ['x → 0 のとき、⟦log(1 + x)|x⟧', '1'], ['x → 0 のとき、(1 + 2x) の ⟦1|x⟧ 乗', 'e²']
  ];
  const EV = ['e', 'e²', 'e³', '1', '⟦1|e⟧', '√e', '0', '∞'];
  reg('h-m3-lim', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a = R.nz(-5, 6), b = R.int(-5, 5), c = R.int(-5, 5), d = R.nz(1, 5), e = R.int(-5, 5);
      if (m % 3 === 2) return M({ tag: '数列の極限', q: `n → ∞ のとき、⟦${ex([[a, 'n'], [b, '']])}|${ex([[d, 'n²'], [e, '']])}⟧ の極限値を求めなさい。`, a: '0', ch: [fd(a, d), fd(b, e || 1), '1'], hint: '分母の最高次の項 n² で、分母・分子をわろう…', exp: `分母・分子を n² でわると、分子 → 0、分母 → ${d} なので 0` });
      return M({ tag: '数列の極限', q: `n → ∞ のとき、⟦${ex([[a, 'n²'], [b, 'n'], [c, '']])}|${ex([[d, 'n²'], [e, 'n']])}⟧ の極限値を求めなさい。`, a: fd(a, d), ch: [fd(d, a), fd(b, e || 1), fd(c, d), '0'], hint: '分母の最高次の項 n² で、分母・分子をわろう…', exp: `分母・分子を n² でわると、分子 → ${N(a)}、分母 → ${d} なので ${fd(a, d)}` });
    }
    if (k === 1) {
      const a = R.nz(-6, 8);
      if (m % 2 === 0) return M({ tag: '数列の極限（無理式）', q: `n → ∞ のとき、√(${ex([[1, 'n²'], [a, 'n']])}) − n の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '分子の有理化：⟦(√A − n)(√A + n)|√A + n⟧ …', exp: `有理化すると ⟦${ex([[a, 'n']])}|√(${ex([[1, 'n²'], [a, 'n']])}) + n⟧。分母・分子を n でわると ${fd(a, 2)}` });
      let b; do { b = R.int(-6, 8); } while (b === a);
      return M({ tag: '数列の極限（無理式）', q: `n → ∞ のとき、√(${ex([[1, 'n²'], [a, 'n']])}) − √(${ex([[1, 'n²'], [b, 'n']])}) の極限値を求めなさい。`, a: fd(a - b, 2), ch: [a - b, fd(a + b, 2), fd(b - a, 2), '0'], hint: '分子の有理化をしよう…', exp: `有理化すると ⟦${ex([[a - b, 'n']])}|√(…) + √(…)⟧。分母・分子を n でわると ${fd(a - b, 2)}` });
    }
    if (k === 2) {
      let a, b; do { a = R.int(2, 5); b = R.int(2, 5); } while (a === b);
      const ans = a > b ? a : 1;
      return M({ tag: '数列の極限（指数）', q: `n → ∞ のとき、⟦${a}${sp('n+1')} + ${b}ⁿ|${a}ⁿ + ${b}ⁿ⟧ の極限値を求めなさい。`, a: ans, ch: [a > b ? 1 : a, b, a + b, 0], hint: `大きいほうの ${Math.max(a, b)}ⁿ で分母・分子をわろう…`, exp: a > b ? `分母・分子を ${a}ⁿ でわると、(⟦${b}|${a}⟧)ⁿ → 0 なので、分子 → ${a}、分母 → 1。極限値は ${a}` : `分母・分子を ${b}ⁿ でわると、(⟦${a}|${b}⟧)ⁿ → 0 なので、分子 → 1、分母 → 1。極限値は 1` });
    }
    if (k === 3) {
      if (m % 3 === 2) {
        const ab = R.int(1, 98), g = gcd(ab, 99), dig = String(ab).padStart(2, '0');
        if (ab % 11 === 0) return null;
        return M({ tag: '循環小数', q: `循環小数 0.${dig}${dig}${dig}…（${dig} のくり返し）を分数で表しなさい。`, a: fd(ab, 99), ch: [fd(ab, 100), fd(ab, 90), fd(ab + 1, 99)], hint: 'x = 0.${dig}${dig}… とおいて、100x − x を考えよう…'.replace('${dig}${dig}', dig + dig), exp: `100x − x = ${ab} より x = ⟦${ab}|99⟧${g > 1 ? ' = ' + fd(ab, 99) : ''}` });
      }
      const [p, q] = R.pick([[1, 2], [1, 3], [-1, 2], [2, 3], [-1, 3], [1, 4], [3, 4], [-2, 3], [1, 5]]), a = R.nz(-4, 6);
      const t2 = F(a * p, q), t3 = F(a * p * p, q * q);
      return M({ tag: '無限等比級数', q: `無限等比級数 ${N(a)} + ${t2.n < 0 ? '(' + ffd(t2) + ')' : ffd(t2)} + ${t3.n < 0 ? '(' + ffd(t3) + ')' : ffd(t3)} + … の和を求めなさい。`, a: fd(a * q, q - p), ch: [fd(a * q, q + p), fd(a, q - p), fd(a * p, q - p)], hint: '公比 r が |r| < 1 のとき、和は ⟦a|1 − r⟧ …', exp: `初項 ${N(a)}、公比 ${fd(p, q)}（|r| < 1 なので収束）。和は ${N(a)} ÷ {1 − ${p < 0 ? '(' + fd(p, q) + ')' : fd(p, q)}} = ${fd(a * q, q - p)}` });
    }
    if (k === 4) {
      const d = R.pick([1, 2, 3]), inf = m % 2 === 0;
      const term = j => `⟦1|${j}·${j + d}⟧`;
      if (inf) {
        let s = F(0, 1); for (let j = 1; j <= d; j++) s = fadd(s, F(1, j)); s = F(s.n, s.d * d);
        return M({ tag: '無限級数', q: `無限級数 ${term(1)} + ${term(2)} + ${term(3)} + … の和を求めなさい。`, a: ffd(s), ch: [fd(1, d + 1), fd(s.n, s.d * 2), fd(s.n + s.d, s.d)], hint: `⟦1|k(k + ${d})⟧ = ⟦1|${d}⟧(⟦1|k⟧ − ⟦1|k + ${d}⟧) と部分分数に分けよう…`.replace('⟦1|1⟧', '1 × '), exp: `部分分数に分けると、消えずに残るのは ${d === 1 ? '1 だけ。和は 1' : `⟦1|${d}⟧(${Array.from({ length: d }, (_, j) => j === 0 ? '1' : `⟦1|${j + 1}⟧`).join(' + ')}) = ${ffd(s)}`}` });
      }
      const n = R.int(5, 20);
      return M({ tag: '無限級数', q: `${term(1)} + ${term(2)} + ${term(3)} + … + ${term(n)} を計算しなさい。`, a: d === 1 ? fd(n, n + 1) : (() => { let s = F(0, 1); for (let j = 1; j <= n; j++) s = fadd(s, F(1, j * (j + d))); return ffd(s); })(), ch: [fd(n, n + d), fd(1, n + d), fd(n + 1, n + 2)], hint: `⟦1|k(k + ${d})⟧ = ⟦1|${d}⟧(⟦1|k⟧ − ⟦1|k + ${d}⟧) と部分分数に分けよう…`, exp: `部分分数に分けて、となりどうしで消し合うと ${d === 1 ? `1 − ⟦1|${n + 1}⟧ = ${fd(n, n + 1)}` : (() => { let s = F(0, 1); for (let j = 1; j <= n; j++) s = fadd(s, F(1, j * (j + d))); return ffd(s); })()}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) { const a = R.nz(-4, 4); let s; do { s = R.int(-5, 5); } while (s === a); return M({ tag: '関数の極限', q: `x → ${N(a)} のとき、⟦${ex([[1, 'x²'], [-(a + s), 'x'], [a * s, '']])}|${lin(1, -a)}⟧ の極限値を求めなさい。`, a: a - s, ch: [a + s, s - a, 0], hint: '分子を因数分解して、x − a を約分しよう…', exp: `⟦(${lin(1, -a)})(${lin(1, -s)})|${lin(1, -a)}⟧ = ${lin(1, -s)} → ${N(a)} ${s < 0 ? '+' : '−'} ${Math.abs(s)} = ${N(a - s)}` }); }
      if (t === 1) { const a = R.nz(-3, 3); return M({ tag: '関数の極限', q: `x → ${N(a)} のとき、⟦x³ ${a < 0 ? '+' : '−'} ${Math.abs(a ** 3)}|${lin(1, -a)}⟧ の極限値を求めなさい。`, a: 3 * a * a, ch: [a * a, 2 * a * a, a ** 3], hint: 'x³ − a³ = (x − a)(x² + ax + a²) …', exp: `x² ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x + ${a * a} → ${3 * a * a}` }); }
      const q = R.int(1, 4), p = R.int(-3, 6); const c = q * q - p;
      return M({ tag: '関数の極限', q: `x → ${N(c)} のとき、⟦√(${lin(1, p)}) − ${q}|${lin(1, -c)}⟧ の極限値を求めなさい。`, a: fd(1, 2 * q), ch: [fd(1, q), String(2 * q), fd(q, 2)], hint: '分子を有理化しよう（√A + q をかける）…', exp: `⟦(${lin(1, p)}) − ${q * q}|(${lin(1, -c)})(√(${lin(1, p)}) + ${q})⟧ = ⟦1|√(${lin(1, p)}) + ${q}⟧ → ${fd(1, 2 * q)}` });
    }
    if (k === 6) {
      const a = R.int(1, 6), b = R.int(1, 6), t = m % 4;
      if (t === 0) return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦sin ${a === 1 ? '' : a}x|${b === 1 ? '' : b}x⟧ の極限値を求めなさい。`, a: fd(a, b), ch: [fd(b, a), String(a * b), '1', '0'], hint: 'x → 0 のとき ⟦sin x|x⟧ → 1 …', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${a}|${b}⟧ → ${fd(a, b)}` });
      if (t === 1) { if (a === b) return null; return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦sin ${a === 1 ? '' : a}x|sin ${b === 1 ? '' : b}x⟧ の極限値を求めなさい。`, a: fd(a, b), ch: [fd(b, a), '1', '0'], hint: '⟦sin ax|ax⟧ と ⟦bx|sin bx⟧ を作ろう…', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${b}x|sin ${b}x⟧ × ⟦${a}|${b}⟧ → ${fd(a, b)}` }); }
      if (t === 2) return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦1 − cos ${a === 1 ? '' : a}x|x²⟧ の極限値を求めなさい。`, a: fd(a * a, 2), ch: [String(a * a), fd(a, 2), '0'], hint: '分母・分子に 1 + cos ax をかけると sin² が出てくる…', exp: `⟦sin²${a}x|x²(1 + cos ${a}x)⟧ → ${a * a} × ⟦1|2⟧ = ${fd(a * a, 2)}` });
      return M({ tag: '三角関数の極限', q: `x → 0 のとき、⟦tan ${a === 1 ? '' : a}x|x⟧ の極限値を求めなさい。`, a, ch: [fd(1, a), '1', '0'], hint: 'tan ax = ⟦sin ax|cos ax⟧ …', exp: `⟦sin ${a}x|${a}x⟧ × ⟦${a}|cos ${a}x⟧ → ${a}` });
    }
    if (k === 7) {
      const [q, a] = ELIM[(m + R.int(0, 7)) % ELIM.length];
      return C({ tag: 'e に関する極限', q: `${q} の極限値を求めなさい。`, a, ch: others(EV, a, R), hint: 'n → ∞ のとき (1 + ⟦1|n⟧)ⁿ → e。形を合わせよう…', exp: `答えは ${a}` });
    }
    if (k === 8) {
      const t = m % 3, a = R.nz(-6, 8);
      if (t === 0) { const c = R.nz(1, 4), b = R.int(-5, 5), d = R.int(-5, 5); return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、⟦${ex([[a, 'x²'], [b, '']])}|${ex([[c, 'x²'], [d, 'x']])}⟧ の極限値を求めなさい。`, a: fd(a, c), ch: [fd(c, a), fd(b, d || 1), '0'], hint: '分母・分子を x² でわろう…', exp: `分母・分子を x² でわると → ${fd(a, c)}` }); }
      if (t === 1) return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、x{√(${ex([[1, 'x²'], [a, '']])}) − x} の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '{ } の中を有理化しよう…', exp: `⟦${ex([[a, 'x']])}|√(x² ${a < 0 ? '−' : '+'} ${Math.abs(a)}) + x⟧ → ${fd(a, 2)}` });
      return M({ tag: '関数の極限（x → ∞）', q: `x → ∞ のとき、√(${ex([[1, 'x²'], [a, 'x']])}) − x の極限値を求めなさい。`, a: fd(a, 2), ch: [a, fd(-a, 2), '0'], hint: '有理化しよう…', exp: `⟦${ex([[a, 'x']])}|√(…) + x⟧ → ${fd(a, 2)}` });
    }
    let r, L; do { r = R.nz(-3, 4); L = R.nz(-4, 5); } while (r - L === r);
    const s = r - L, a = -(r + s), b = r * s;
    return M({ tag: '極限値から係数の決定', q: `x → ${N(r)} のとき、⟦x² + ax + b|${lin(1, -r)}⟧ の極限値が ${N(L)} となるように、定数 a, b の値を定めなさい。`, a: `a = ${N(a)}, b = ${N(b)}`, cmp: 'xy', ch: [`a = ${N(-a)}, b = ${N(b)}`, `a = ${N(a)}, b = ${N(-b)}`, `a = ${N(b)}, b = ${N(a)}`], hint: '分母 → 0 なので、分子 → 0 が必要。まず b を a で表そう…', exp: `分子 → 0 より ${N(r * r)} ${r < 0 ? '−' : '+'} ${Math.abs(r)}a + b = 0。このとき分子 = (${lin(1, -r)})(x ${a + r < 0 ? '−' : '+'} … ) となり、極限値 ${N(r)} + (${N(r)} + a) = ${N(L)} より a = ${N(a)}、b = ${N(b)}`.replace(/\(x [−+] … \)/, `(${lin(1, -s)})`) });
  });

  // 微分法
  const DBAS = [['sin x', 'cos x'], ['cos x', MI + 'sin x'], ['tan x', '⟦1|cos²x⟧'], ['eˣ', 'eˣ'], ['log x', '⟦1|x⟧'], ['√x', '⟦1|2√x⟧'], ['⟦1|x⟧', MI + '⟦1|x²⟧'], ['2ˣ', '2ˣ log 2'], ['e²ˣ', '2e²ˣ'], ['sin 2x', '2 cos 2x'], ['cos 3x', MI + '3 sin 3x'], ['log 2x', '⟦1|x⟧']];
  const DPROD = [
    ['x eˣ', '(x + 1)eˣ', ['eˣ', 'x eˣ', '(x − 1)eˣ']], ['x² eˣ', '(x² + 2x)eˣ', ['2x eˣ', '(x² + 1)eˣ', '(x² − 2x)eˣ']], ['x sin x', 'sin x + x cos x', ['cos x', 'sin x − x cos x', 'x cos x']],
    ['x cos x', 'cos x − x sin x', [MI + 'sin x', 'cos x + x sin x', MI + 'x sin x']], ['x log x', 'log x + 1', ['⟦1|x⟧', 'log x', 'x + log x']], ['x² log x', '2x log x + x', ['2x log x', '⟦2|x⟧', 'x log x + 2x']],
    ['eˣ sin x', 'eˣ(sin x + cos x)', ['eˣ cos x', 'eˣ(sin x − cos x)', 'eˣ(cos x − sin x)']], ['eˣ cos x', 'eˣ(cos x − sin x)', [MI + 'eˣ sin x', 'eˣ(cos x + sin x)', 'eˣ(sin x − cos x)']], ['x e⁻ˣ', '(1 − x)e⁻ˣ', ['e⁻ˣ', '(x − 1)e⁻ˣ', '(1 + x)e⁻ˣ']]
  ];
  const DEXT = [
    ['f(x) = x e⁻ˣ', '極大値', '⟦1|e⟧', 'x = 1'], ['f(x) = x log x', '極小値', MI + '⟦1|e⟧', 'x = ⟦1|e⟧'], ['f(x) = ⟦log x|x⟧', '極大値', '⟦1|e⟧', 'x = e'], ['f(x) = x² e⁻ˣ', '極大値', '⟦4|e²⟧', 'x = 2'],
    ['f(x) = x + ⟦4|x⟧（x > 0）', '極小値', '4', 'x = 2'], ['f(x) = eˣ − x', '極小値', '1', 'x = 0'], ['f(x) = x − log x', '極小値', '1', 'x = 1'], ['f(x) = x − 2√x', '極小値', MI + '1', 'x = 1'], ['f(x) = ⟦x|x² + 1⟧', '極大値', '⟦1|2⟧', 'x = 1']
  ];
  const DEV = ['⟦1|e⟧', MI + '⟦1|e⟧', 'e', '1', '⟦4|e²⟧', '4', '0', MI + '1', '⟦1|2⟧', '2'];
  reg('h-m3-diff', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [f, d] = DBAS[(m + R.int(0, 11)) % DBAS.length];
      return C({ tag: '導関数の公式', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: others(H.uniq(DBAS.map(x => x[1])), d, R, 4).map(x => `y′ = ${x}`), hint: '基本的な関数の導関数を思い出そう…', exp: `(${f})′ = ${d}` });
    }
    if (k === 1) {
      const a = R.int(2, 4), b = R.nz(-5, 5);
      if (m % 2 === 0) {
        const n = R.int(2, 5), in_ = lin(a, b), pw = e => (e === 1 ? `(${in_})` : `(${in_})${sp(e)}`);
        return C({ tag: '合成関数の微分', q: `関数 y = (${in_})${sp(n)} を微分しなさい。`, a: `y′ = ${n * a}${pw(n - 1)}`, ch: [`y′ = ${n}${pw(n - 1)}`, `y′ = ${n * a}${pw(n)}`, `y′ = ${a}${pw(n - 1)}`], hint: '{f(g(x))}′ = f′(g(x))・g′(x) …', exp: `y′ = ${n}${pw(n - 1)} × ${a} = ${n * a}${pw(n - 1)}` });
      }
      const t = R.int(0, 3), bb = Math.abs(b), in_ = lin(a, t >= 2 ? bb : b);
      const items = [[`sin(${in_})`, `${a} cos(${in_})`, [`cos(${in_})`, `${MI}${a} cos(${in_})`, `${a} sin(${in_})`]], [`e${sp(a + 'x')}`, `${a}e${sp(a + 'x')}`, [`e${sp(a + 'x')}`, `${a}xe${sp(a + 'x')}`, `e${sp((a - 1) + 'x')}`]], [`log(${in_})`, `⟦${a}|${in_}⟧`, [`⟦1|${in_}⟧`, `⟦${a}|x⟧`, `${a} log(${in_})`]], [`√(${in_})`, `⟦${a}|2√(${in_})⟧`, [`⟦1|2√(${in_})⟧`, `⟦${a}|√(${in_})⟧`, `2√(${in_})`]]];
      const [f, d, w] = items[t];
      return C({ tag: '合成関数の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: w.map(x => `y′ = ${x}`), hint: '中身の微分 g′(x) をかけ忘れないように…', exp: `y′ = ${d}` });
    }
    if (k === 2) {
      const [f, d, w] = DPROD[(m + R.int(0, 8)) % DPROD.length];
      return C({ tag: '積の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${d}`, ch: w.map(x => `y′ = ${x}`), hint: '(fg)′ = f′g + fg′ …', exp: `積の微分法より y′ = ${d}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        let a, c; do { a = R.int(-5, 5); c = R.nz(-5, 5); } while (a === c);
        const p = R.int(1, 3), num = p * c - a, den = `(${lin(1, c)})²`;
        const f = `⟦${lin(p, a)}|${lin(1, c)}⟧`;
        return C({ tag: '商の微分', q: `関数 y = ${f} を微分しなさい。`, a: `y′ = ${num < 0 ? MI : ''}⟦${Math.abs(num)}|${den}⟧`, ch: [`y′ = ${num < 0 ? '' : MI}⟦${Math.abs(num)}|${den}⟧`, `y′ = ⟦${p}|${lin(1, c)}⟧`, `y′ = ⟦${Math.abs(p * c + a) || 1}|${den}⟧`], hint: '(⟦f|g⟧)′ = ⟦f′g − fg′|g²⟧ …', exp: `y′ = ⟦${p}(${lin(1, c)}) − (${lin(p, a)})|${den}⟧ = ${num < 0 ? MI : ''}⟦${Math.abs(num)}|${den}⟧` });
      }
      const it = R.pick([['⟦log x|x⟧', '⟦1 − log x|x²⟧', ['⟦1|x²⟧', '⟦log x − 1|x²⟧', '⟦1 + log x|x²⟧']], ['⟦eˣ|x⟧', '⟦(x − 1)eˣ|x²⟧', ['⟦eˣ|x²⟧', '⟦(x + 1)eˣ|x²⟧', '⟦(1 − x)eˣ|x²⟧']], ['⟦x|eˣ⟧', '⟦1 − x|eˣ⟧', ['⟦x − 1|eˣ⟧', '⟦1|eˣ⟧', '⟦1 + x|eˣ⟧']], ['⟦1|x² + 1⟧', MI + '⟦2x|(x² + 1)²⟧', ['⟦2x|(x² + 1)²⟧', MI + '⟦1|(x² + 1)²⟧', '⟦1|2x⟧']]]);
      return C({ tag: '商の微分', q: `関数 y = ${it[0]} を微分しなさい。`, a: `y′ = ${it[1]}`, ch: it[2].map(x => `y′ = ${x}`), hint: '(⟦f|g⟧)′ = ⟦f′g − fg′|g²⟧ …', exp: `商の微分法より y′ = ${it[1]}` });
    }
    if (k === 4) {
      const a = R.int(1, 3), b = R.nz(-3, 3), n = R.int(2, 4), p = R.int(-1, 2), v = n * a * (a * p + b) ** (n - 1);
      return M({ tag: '微分係数', q: `関数 f(x) = (${lin(a, b)})${sp(n)} について、f′(${N(p)}) を求めなさい。`, a: v, ch: [n * (a * p + b) ** (n - 1), (a * p + b) ** n, v + a], hint: 'f′(x) = n・a(ax + b)ⁿ⁻¹ …', exp: `f′(x) = ${n * a}(${lin(a, b)})${n - 1 === 1 ? '' : sp(n - 1)} より f′(${N(p)}) = ${n * a} × ${P(a * p + b)}${n - 1 === 1 ? '' : sp(n - 1)} = ${N(v)}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) { const p = R.int(1, 4), s = R.chance(0.5) ? 1 : -1, pp = p * s; const eq = `y = ${rpoly([[-1, pp * pp, 'x'], [2, pp, '']])}`; return C({ tag: '接線の方程式', q: `曲線 y = ⟦1|x⟧ 上の点 (${N(pp)}, ${fd(1, pp)}) における接線の方程式を求めなさい。`, a: eq, ch: [`y = ${rpoly([[1, pp * pp, 'x'], [2, pp, '']])}`, `y = ${rpoly([[-1, pp * pp, 'x'], [1, pp, '']])}`, `y = ${rpoly([[-1, pp, 'x'], [2, pp, '']])}`], hint: 'y′ = −⟦1|x²⟧ で傾きを求めよう…', exp: `傾きは ${fd(-1, pp * pp)}。y − ${P(fd(1, pp))} = ${fd(-1, pp * pp)}(x − ${P(pp)}) より ${eq}`.replace(/− \(−([^)]*)\)/g, '+ $1') }); }
      if (t === 1) { const p = R.int(1, 4); const eq = `y = ${rpoly([[1, 2 * p, 'x'], [p, 2, '']])}`; return C({ tag: '接線の方程式', q: `曲線 y = √x 上の点 (${p * p}, ${p}) における接線の方程式を求めなさい。`, a: eq, ch: [`y = ${rpoly([[1, p, 'x'], [p, 2, '']])}`, `y = ${rpoly([[1, 2 * p, 'x'], [p, 1, '']])}`, `y = ${rpoly([[1, 2 * p, 'x'], [-p, 2, '']])}`], hint: 'y′ = ⟦1|2√x⟧ …', exp: `傾きは ⟦1|2√${p * p}⟧ = ${fd(1, 2 * p)}。y − ${p} = ${fd(1, 2 * p)}(x − ${p * p}) より ${eq}` }); }
      const it = R.pick([['y = eˣ', 'x = 0', 'y = x + 1', ['y = x', 'y = ex', 'y = x − 1']], ['y = log x', 'x = 1', 'y = x − 1', ['y = x + 1', 'y = x', 'y = ex − 1']], ['y = sin x', 'x = 0', 'y = x', ['y = x + 1', 'y = −x', 'y = 1']], ['y = log x', 'x = e', 'y = ⟦1|e⟧x', ['y = ex', 'y = ⟦1|e⟧x + 1', 'y = x − e']], ['y = eˣ', 'x = 1', 'y = ex', ['y = x + e', 'y = ex + 1', 'y = ex − e']], ['y = cos x', 'x = ⟦π|2⟧', 'y = −x + ⟦π|2⟧', ['y = x − ⟦π|2⟧', 'y = −x', 'y = −x − ⟦π|2⟧']]]);
      return C({ tag: '接線の方程式', q: `曲線 ${it[0]} の、${it[1]} の点における接線の方程式を求めなさい。`, a: it[2].replace('−', MI), ch: it[3].map(x => x.replace(/−/g, MI)), hint: '接線：y − f(a) = f′(a)(x − a) …', exp: `答えは ${it[2]}` });
    }
    if (k === 6) {
      const [f, kind, v, at] = DEXT[(m + R.int(0, 8)) % DEXT.length];
      return C({ tag: '極値', q: `関数 ${f} の${kind}を求めなさい。`, a: v, ch: others(DEV, v, R), hint: 'f′(x) = 0 となる x を求め、増減表をかこう…', exp: `${at} で${kind} ${v} をとる。` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const a = R.int(1, 3), c = R.int(-5, 5);
        return M({ tag: '変曲点', q: `曲線 y = ${ex([[1, 'x⁴'], [-6 * a * a, 'x²'], [c, '']])} の変曲点の x 座標をすべて求めなさい。`, a: `x = ±${a}`, cmp: 'set', ch: [`x = ±${a * 2}`, `x = ${a}`, `x = 0, ±${a}`], hint: 'y″ = 0 となり、その前後で y″ の符号が変わる点…', exp: `y″ = 12x² − ${12 * a * a} = 12(x + ${a})(x − ${a})。x = ±${a} の前後で y″ の符号が変わる。` });
      }
      const a = R.nz(-3, 3), b = R.int(-4, 4), c = R.int(-4, 4), p = R.int(-2, 3), v = 6 * a * p + 2 * b;
      return M({ tag: '第2次導関数', q: `関数 f(x) = ${ex([[a, 'x³'], [b, 'x²'], [c, 'x']])} について、f″(${N(p)}) を求めなさい。`, a: v, ch: [3 * a * p * p + 2 * b * p + c, 6 * a * p + b, -v], hint: 'f′(x) を求めて、もう一度微分しよう…', exp: `f″(x) = ${ex([[6 * a, 'x'], [2 * b, '']])} より f″(${N(p)}) = ${N(v)}` });
    }
    if (k === 8) {
      const b = R.int(-6, 3), c = R.int(-5, 9), t = R.int(1, 4), vel = m % 2 === 0;
      const v = 3 * t * t + 2 * b * t + c, a = 6 * t + 2 * b;
      return M({ tag: '速度と加速度', q: `数直線上を動く点 P の時刻 t における座標が x = ${ex([[1, 't³'], [b, 't²'], [c, 't']])} であるとき、t = ${t} における P の${vel ? '速度' : '加速度'}を求めなさい。`, a: vel ? v : a, ch: vel ? [t ** 3 + b * t * t + c * t, a, v + 2] : [v, 6 * t, a + 2], hint: '速度 v = ⟦dx|dt⟧、加速度 α = ⟦dv|dt⟧ …', exp: `v = ${ex([[3, 't²'], [2 * b, 't'], [c, '']])}、α = ${ex([[6, 't'], [2 * b, '']])}。t = ${t} で ${vel ? '速度 ' + N(v) : '加速度 ' + N(a)}` });
    }
    const it = R.pick([[2, '1.01²', 0.01], [3, '1.01³', 0.01], [5, '1.002⁵', 0.002], [4, '1.003⁴', 0.003], [0.5, '√1.04', 0.04], [0.5, '√1.02', 0.02], [1 / 3, '∛1.03', 0.03], [1 / 3, '∛1.06', 0.06], [10, '1.001¹⁰', 0.001], [0.5, '√0.98', -0.02]]);
    const [n, disp, h] = it, v = dec(1 + n * h);
    return M({ tag: '1次の近似式', q: `1次の近似式 (1 + x)ᵖ ≒ 1 + px（|x| が小さいとき）を使って、${disp} の近似値を求めなさい。`, a: v, ch: [dec(1 + h), dec(1 + 2 * n * h), dec(1 - n * h)], hint: '(1 + x)ᵖ ≒ 1 + px …', exp: `${disp} = (1 ${h < 0 ? '−' : '+'} ${Math.abs(h)}) の ${n === 0.5 ? '⟦1|2⟧' : n === 1 / 3 ? '⟦1|3⟧' : n} 乗 ≒ 1 ${h < 0 ? '−' : '+'} ${dec(Math.abs(n * h))} = ${v}` });
  });

  // 積分法
  const IBAS = [['eˣ', 'eˣ + C'], ['⟦1|x⟧', 'log|x| + C'], ['cos x', 'sin x + C'], ['sin x', MI + 'cos x + C'], ['⟦1|cos²x⟧', 'tan x + C'], ['√x', '⟦2|3⟧x√x + C'], ['2ˣ', '⟦2ˣ|log 2⟧ + C'], ['e²ˣ', '⟦1|2⟧e²ˣ + C'], ['⟦1|x²⟧', MI + '⟦1|x⟧ + C'], ['cos 2x', '⟦1|2⟧sin 2x + C'], ['sin 3x', MI + '⟦1|3⟧cos 3x + C'], ['⟦1|2x + 1⟧', '⟦1|2⟧log|2x + 1| + C']];
  const IPART = [['∫₀¹ x eˣ dx', '1'], ['∫₀^π x sin x dx', 'π'], ['∫₁ᵉ log x dx', '1'], ['x cos x を 0 から ⟦π|2⟧ まで積分した値', '⟦π|2⟧ − 1'], ['∫₁ᵉ x log x dx', '⟦e² + 1|4⟧'], ['∫₀¹ x e⁻ˣ dx', '1 − ⟦2|e⟧'], ['x sin x を 0 から ⟦π|2⟧ まで積分した値', '1']];
  const IPV = ['1', 'π', '⟦π|2⟧ − 1', '⟦e² + 1|4⟧', '1 − ⟦2|e⟧', '⟦π|2⟧', 'e − 1', '2', '0', '⟦e²|4⟧', '⟦π|2⟧ + 1'];
  const IDEF = [['cos x を 0 から ⟦π|2⟧ まで積分した値', '1'], ['sin x を 0 から π まで積分した値', '2'], ['∫₁ᵉ ⟦1|x⟧ dx', '1'], ['∫₀¹ eˣ dx', 'e − 1'], ['⟦1|cos²x⟧ を 0 から ⟦π|4⟧ まで積分した値', '1'], ['sin 2x を 0 から ⟦π|2⟧ まで積分した値', '1'], ['eˣ を 0 から log 2 まで積分した値', '1'], ['∫₀¹ e²ˣ dx', '⟦e² − 1|2⟧']];
  const IDV = ['1', '2', 'e − 1', '⟦e² − 1|2⟧', 'e', '0', '⟦1|2⟧', 'π', 'e + 1'];
  reg('h-m3-int', 10, 60, (k, m, R) => {
    if (k === 0) {
      const [f, a] = IBAS[(m + R.int(0, 11)) % IBAS.length];
      return C({ tag: '不定積分の公式', q: `不定積分 ∫ ${f} dx を求めなさい（C は積分定数）。`, a, ch: others(IBAS.map(x => x[1]), a, R), hint: '微分すると中身にもどるものを選ぼう…', exp: `∫ ${f} dx = ${a}` });
    }
    if (k === 1) {
      const t = m % 3;
      if (t === 0) { const b = R.int(1, 3); return M({ tag: '定積分', q: `定積分 ∫₀${sp(b * b)} √x dx を求めなさい。`, a: fd(2 * b ** 3, 3), ch: [fd(b ** 3, 3), fd(b * b, 2), fd(2 * b * b, 3)], hint: '∫ √x dx = ⟦2|3⟧x√x + C …', exp: `[⟦2|3⟧x√x]₀${sp(b * b)} = ⟦2|3⟧ × ${b * b} × ${b} = ${fd(2 * b ** 3, 3)}` }); }
      if (t === 1) { const a = R.int(2, 6); return M({ tag: '定積分', q: `定積分 ∫₁${sp(a)} ⟦1|x²⟧ dx を求めなさい。`, a: fd(a - 1, a), ch: [fd(1, a), fd(a + 1, a), fd(a * a - 1, a * a)], hint: '∫ ⟦1|x²⟧ dx = −⟦1|x⟧ + C …', exp: `[−⟦1|x⟧]₁${sp(a)} = −⟦1|${a}⟧ + 1 = ${fd(a - 1, a)}` }); }
      const [q, a] = IDEF[(m + R.int(0, 7)) % IDEF.length];
      return C({ tag: '定積分', q: `${/^∫/.test(q) ? '定積分 ' + q : q} を求めなさい。`, a, ch: others(IDV, a, R), hint: '原始関数を求めて、上端 − 下端 …', exp: `答えは ${a}` });
    }
    if (k === 2) {
      if (m % 2 === 0) {
        const a = R.int(1, 3), b = R.int(1, 3), n = R.int(2, 4), num = (a + b) ** (n + 1) - b ** (n + 1), den = a * (n + 1);
        return M({ tag: '置換積分', q: `定積分 ∫₀¹ (${lin(a, b)})${sp(n)} dx を求めなさい。`, a: fd(num, den), ch: [fd(num, n + 1), fd((a + b) ** (n + 1), den), fd(num, a * n)], hint: `∫(ax + b)ⁿ dx = ⟦1|a⟧ × ⟦(ax + b)ⁿ⁺¹|n + 1⟧ + C …`, exp: `[⟦(${lin(a, b)})${sp(n + 1)}|${den}⟧]₀¹ = ⟦${(a + b) ** (n + 1)} − ${b ** (n + 1)}|${den}⟧ = ${fd(num, den)}` });
      }
      const n = R.int(1, 4), num = 2 ** (n + 1) - 1, den = 2 * (n + 1);
      return M({ tag: '置換積分', q: `定積分 ∫₀¹ x(x² + 1)${n === 1 ? '' : sp(n)} dx を求めなさい。`, a: fd(num, den), ch: [fd(num, n + 1), fd(2 ** (n + 1), den), fd(num, 2 * n)], hint: 'x² + 1 = t とおくと、2x dx = dt …', exp: `t = x² + 1 とおくと ∫₁² ⟦1|2⟧t${n === 1 ? '' : sp(n)} dt = [⟦t${sp(n + 1)}|${den}⟧]₁² = ${fd(num, den)}` });
    }
    if (k === 3) {
      const [q, a] = IPART[(m + R.int(0, 6)) % IPART.length];
      return C({ tag: '部分積分', q: `${/^∫/.test(q) ? '定積分 ' + q : q} を求めなさい。`, a, ch: others(IPV, a, R), hint: '∫ f g′ dx = fg − ∫ f′g dx …', exp: `部分積分法で計算すると ${a}` });
    }
    if (k === 4) {
      if (m % 3 === 2) { const kk = R.int(1, 4); return M({ tag: '面積', q: `曲線 y = ⟦1|x⟧ と x 軸、2直線 x = 1、x = e${sp(kk)} で囲まれた部分の面積を求めなさい。`, a: kk, ch: [kk + 1, `e${sp(kk)}`, kk * 2], hint: '∫ ⟦1|x⟧ dx = log x …', exp: `⟦1|x⟧ を 1 から e${sp(kk)} まで積分すると、log e${sp(kk)} − log 1 = ${kk}` }); }
      const pool = [[[1, 2], 'y = √x'], [[1, 1], 'y = x'], [[2, 1], 'y = x²'], [[3, 1], 'y = x³'], [[4, 1], 'y = x⁴']];
      const [A, B] = R.sample(pool, 2).sort((p, q) => p[0][0] / p[0][1] - q[0][0] / q[0][1]);
      const ia = F(A[0][1], A[0][0] + A[0][1]), ib = F(B[0][1], B[0][0] + B[0][1]), ar = F(ia.n * ib.d - ib.n * ia.d, ia.d * ib.d);
      return M({ tag: '面積', q: `0 ≦ x ≦ 1 の範囲で、2つの曲線 ${A[1]} と ${B[1]} で囲まれた部分の面積を求めなさい。`, a: ffd(ar), ch: [ffd(fadd(ia, ib)), ffd(ia), ffd(ib)], hint: '0 ≦ x ≦ 1 では、指数の小さいほうが上にある…', exp: `∫₀¹ {(${A[1].slice(4)}) − (${B[1].slice(4)})} dx = ${ffd(ia)} − ${ffd(ib)} = ${ffd(ar)}` });
    }
    if (k === 5) {
      const a = R.int(1, 3), t = m % 4;
      if (t === 3) { const r = R.int(1, 4); const v = piq(4 * r ** 3, 3); return M({ tag: '回転体の体積', q: `円 x² + y² = ${r * r} を x 軸のまわりに1回転してできる立体（球）の体積を求めなさい。`, a: v.a, acc: v.acc, ch: [pf(4 * r * r, 1), pf(2 * r ** 3, 3), pf(r ** 3, 1)], hint: 'V = π∫₋ᵣʳ (r² − x²) dx …', exp: `V = π∫ (${r * r} − x²) dx（${MI}${r} から ${r} まで）= ${v.a}` }); }
      const [num, den, f] = [[a ** 3, 3, 'y = x'], [a ** 5, 5, 'y = x²'], [a * a, 2, 'y = √x']][t];
      const v = piq(num, den);
      return M({ tag: '回転体の体積', q: `曲線 ${f}（0 ≦ x ≦ ${a}）と x 軸、直線 x = ${a} で囲まれた部分を、x 軸のまわりに1回転してできる立体の体積を求めなさい。`, a: v.a, acc: v.acc, ch: [pf(num, den * 2), pf(num, 1), pf(num * 2, den)], hint: 'V = π∫ y² dx …', exp: `V = π∫₀${sp(a)} ${['x²', 'x⁴', 'x'][t]} dx = ${v.a}` });
    }
    if (k === 6) {
      const p = R.int(1, 4);
      if (m % 2 === 0) return M({ tag: '区分求積法', q: `n → ∞ のとき、⟦1|n⟧{(⟦1|n⟧)${sp(p)} + (⟦2|n⟧)${sp(p)} + … + (⟦n|n⟧)${sp(p)}} の極限値を求めなさい。`.replace(/\)¹/g, ')'), a: fd(1, p + 1), ch: [fd(1, p), fd(p, p + 1), '1'], hint: '⟦1|n⟧Σ f(⟦k|n⟧) → ∫₀¹ f(x) dx …', exp: `∫₀¹ x${p === 1 ? '' : sp(p)} dx = ${fd(1, p + 1)}` });
      const pp = R.int(1, 3), num = 2 ** (pp + 1) - 1;
      return M({ tag: '区分求積法', q: `n → ∞ のとき、⟦1|n⟧{(1 + ⟦1|n⟧)${sp(pp)} + (1 + ⟦2|n⟧)${sp(pp)} + … + (1 + ⟦n|n⟧)${sp(pp)}} の極限値を求めなさい。`.replace(/\)¹/g, ')'), a: fd(num, pp + 1), ch: [fd(1, pp + 1), fd(2 ** (pp + 1), pp + 1), fd(num, pp)], hint: '⟦1|n⟧Σ f(1 + ⟦k|n⟧) → ∫₁² f(x) dx …', exp: `∫₁² x${pp === 1 ? '' : sp(pp)} dx = ⟦${2 ** (pp + 1)} − 1|${pp + 1}⟧ = ${fd(num, pp + 1)}` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const a = R.nz(-3, 4), b = R.int(-5, 5), c = R.int(-5, 5), lo = R.int(0, 2);
        const ft = ex([[a, 't²'], [b, 't'], [c, '']]), fx = ex([[a, 'x²'], [b, 'x'], [c, '']]);
        return M({ tag: '微分と積分の関係', q: `⟦d|dx⟧ ∫${sb(lo)}${sp('x')} (${ft}) dt を計算しなさい。`, a: fx, ch: [ex([[2 * a, 'x'], [b, '']]), ex([[a, 'x²'], [b, 'x']]), rpoly([[a, 3, 'x³'], [b, 2, 'x²'], [c, 1, 'x']])], hint: '⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) …', exp: `⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) より ${fx}` });
      }
      const it = R.pick([['cos t', 'cos x', ['sin x', MI + 'sin x', 'cos t']], ['log t', 'log x', ['⟦1|x⟧', 'x log x − x', 'log t']], ['eᵗ²', 'eˣ²', ['2xeˣ²', 'eˣ', 'eᵗ²']], ['sin t', 'sin x', [MI + 'cos x', 'cos x', 'sin t']]]);
      const f = it[0];
      return C({ tag: '微分と積分の関係', q: `⟦d|dx⟧ ∫₁${sp('x')} ${f} dt を計算しなさい。`, a: it[1], ch: it[2], hint: '⟦d|dx⟧ ∫ₐˣ f(t) dt = f(x) …', exp: `f(t) の t を x にかえて ${it[1]}` });
    }
    if (k === 8) {
      const a = R.int(1, 3), p = R.nz(-3, 3), q = R.int(-3, 3), r = R.int(-4, 4), s = R.int(-4, 4);
      const num = 2 * (q * a ** 3 + 3 * s * a), den = 3;
      return M({ tag: '偶関数・奇関数の定積分', q: `定積分 ∫${sb(N(-a))}${sp(a)} (${ex([[p, 'x³'], [q, 'x²'], [r, 'x'], [s, '']])}) dx を求めなさい。`, a: fd(num, den), ch: [fd(num / 2, den), fd(num + 6, den), '0'], hint: '奇関数（x³, x）の部分は 0、偶関数の部分は 2∫₀ᵃ …', exp: `奇関数の部分は 0。2∫₀${sp(a)} (${ex([[q, 'x²'], [s, '']])}) dx = ${fd(num, den)}` });
    }
    const c = R.int(1, 3), T = c + R.int(1, 3), a = R.int(1, 2), dist = m % 2 === 0;
    const dn = a * (c * c + (T - c) ** 2), disp = a * (T * T - 2 * c * T);
    return M({ tag: '道のり', q: `数直線上を動く点 P の時刻 t における速度が v = ${a === 1 ? `t − ${c}` : `${a}(t − ${c})`} で表される。t = 0 から t = ${T} までの、P の${dist ? '動いた道のり' : '位置の変化量（移動後の座標 − 移動前の座標）'}を求めなさい。`, a: dist ? fd(dn, 2) : fd(disp, 2), ch: dist ? [fd(disp, 2), fd(a * T * T, 2), fd(dn + 2, 2)] : [fd(dn, 2), fd(-disp, 2), fd(a * T * T, 2)], hint: dist ? '道のりは ∫|v| dt（v の符号が変わるところで分ける）…' : '位置の変化量は ∫ v dt …', exp: dist ? `v は t = ${c} で符号が変わる。∫₀${sp(c)} (−v) dt + ∫${sb(c)}${sp(T)} v dt = ${fd(a * c * c, 2)} + ${fd(a * (T - c) ** 2, 2)} = ${fd(dn, 2)}` : `∫₀${sp(T)} ${a === 1 ? '' : a}(t − ${c}) dt = ${fd(disp, 2)}` });
  });

  // ================= 数学C =================
  const VA = 'a⃗', VB = 'b⃗', VC = 'c⃗';
  const vec = (x, y, z) => (z === undefined ? `(${N(x)}, ${N(y)})` : `(${N(x)}, ${N(y)}, ${N(z)})`);
  const ANG = [[[1, 2], [3, 1], 45], [[2, 1], [1, 3], 45], [[1, -2], [3, -1], 45], [[2, -1], [-1, 3], 135], [[1, 2], [-3, -1], 135], [[2, 3], [-3, 2], 90], [[1, 4], [4, -1], 90], [[1, 0], [1, 1], 45], [[1, 1], [-1, 0], 135], [[3, 1], [1, 2], 45], [[1, 3], [-1, -2], 135]];
  reg('h-mc-vec', 10, 60, (k, m, R) => {
    if (k === 0) {
      const a1 = R.int(-4, 4), a2 = R.int(-4, 4), b1 = R.int(-4, 4), b2 = R.int(-4, 4), p = R.nz(-3, 3), q = R.nz(-3, 3);
      const x = p * a1 + q * b1, y = p * a2 + q * b2;
      return M({ tag: 'ベクトルの成分', q: `${VA} = ${vec(a1, a2)}、${VB} = ${vec(b1, b2)} のとき、${ex([[p, VA], [q, VB]])} を成分で表しなさい。`, a: vec(x, y), cmp: 'xy', ch: [vec(p * a1 - q * b1, p * a2 - q * b2), vec(y, x), vec(x + 1, y)], hint: '成分ごとに計算しよう…', exp: `(${p * a1 === 0 ? 0 : N(p * a1)} ${q * b1 < 0 ? '−' : '+'} ${Math.abs(q * b1)}, ${N(p * a2)} ${q * b2 < 0 ? '−' : '+'} ${Math.abs(q * b2)}) = ${vec(x, y)}` });
    }
    if (k === 1) {
      const a1 = R.int(-4, 4), a2 = R.int(-4, 4), b1 = R.int(-4, 4), b2 = R.int(-4, 4), p = R.nz(-2, 2), q = R.nz(-2, 2);
      const x = p * a1 + q * b1, y = p * a2 + q * b2, s = x * x + y * y; if (!s) return null;
      return M({ tag: 'ベクトルの大きさ', q: `${VA} = ${vec(a1, a2)}、${VB} = ${vec(b1, b2)} のとき、|${ex([[p, VA], [q, VB]])}| を求めなさい。`, a: sqrtStr(s), ch: [String(Math.abs(x) + Math.abs(y)), String(s), sqrtStr(s + 1)], hint: `(x, y) の大きさは √(x² + y²) …`, exp: `${ex([[p, VA], [q, VB]])} = ${vec(x, y)}。大きさは √(${x * x} + ${y * y}) = ${sqrtStr(s)}` });
    }
    if (k === 2) {
      const three = m % 2 === 1, a = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)], b = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)];
      const n = three ? 3 : 2, dot = a.slice(0, n).reduce((s, v, j) => s + v * b[j], 0);
      return M({ tag: '内積', q: `${VA} = ${three ? vec(...a) : vec(a[0], a[1])}、${VB} = ${three ? vec(...b) : vec(b[0], b[1])} のとき、内積 ${VA}・${VB} を求めなさい。`, a: dot, ch: [-dot, dot + 1, a.slice(0, n).reduce((s, v, j) => s + v + b[j], 0)], hint: '(a₁, a₂)・(b₁, b₂) = a₁b₁ + a₂b₂ …', exp: `${a.slice(0, n).map((v, j) => `${P(v)} × ${P(b[j])}`).join(' + ')} = ${N(dot)}` });
    }
    if (k === 3) {
      if (m % 2 === 0) {
        const [a, b, deg] = ANG[R.int(0, ANG.length - 1)];
        return M({ tag: 'ベクトルのなす角', q: `${VA} = ${vec(...a)}、${VB} = ${vec(...b)} のなす角 θ を求めなさい（0° ≦ θ ≦ 180°）。`, a: `${deg}°`, ch: [45, 60, 90, 120, 135, 150, 30].filter(x => x !== deg).slice(0, 4).map(x => x + '°'), hint: 'cos θ = ⟦a⃗・b⃗||a⃗||b⃗|⟧ …', exp: `${VA}・${VB} = ${N(a[0] * b[0] + a[1] * b[1])}、|${VA}| = ${sqrtStr(a[0] ** 2 + a[1] ** 2)}、|${VB}| = ${sqrtStr(b[0] ** 2 + b[1] ** 2)}。cos θ = ${['⟦1|√2⟧', '0', MI + '⟦1|√2⟧'][[45, 90, 135].indexOf(deg)]} より θ = ${deg}°` });
      }
      const deg = R.pick([60, 120, 45, 135, 30, 150]); let A, Bs, D;
      if (deg === 60 || deg === 120) { let a, b; do { a = R.int(1, 6); b = R.int(1, 6); } while ((a * b) % 2); A = a; Bs = String(b); D = (deg === 60 ? 1 : -1) * a * b / 2; }
      else if (deg === 45 || deg === 135) { A = R.int(1, 5); Bs = '√2'; D = (deg === 45 ? 1 : -1) * A; }
      else { A = 2 * R.int(1, 3); Bs = '√3'; D = (deg === 30 ? 1 : -1) * A / 2 * 3; }
      return M({ tag: 'ベクトルのなす角', q: `|${VA}| = ${A}、|${VB}| = ${Bs}、${VA}・${VB} = ${N(D)} のとき、${VA} と ${VB} のなす角 θ を求めなさい（0° ≦ θ ≦ 180°）。`, a: `${deg}°`, ch: [30, 45, 60, 90, 120, 135, 150].filter(x => x !== deg && x !== 180 - deg).slice(0, 3).concat([180 - deg]).map(x => x + '°'), hint: 'cos θ = ⟦a⃗・b⃗||a⃗||b⃗|⟧ …', exp: `cos θ = ⟦${N(D)}|${A} × ${Bs}⟧ = ${{ 60: '⟦1|2⟧', 120: MI + '⟦1|2⟧', 45: '⟦1|√2⟧', 135: MI + '⟦1|√2⟧', 30: '⟦√3|2⟧', 150: MI + '⟦√3|2⟧' }[deg]} より θ = ${deg}°` });
    }
    if (k === 4) {
      const A = R.int(1, 5), B = R.int(1, 5), D = R.int(-A * B + 1, A * B - 1), t = m % 3;
      const [nm, s, form] = [[`|${VA} + ${VB}|`, A * A + 2 * D + B * B, `|${VA}|² + 2${VA}・${VB} + |${VB}|²`], [`|${VA} − ${VB}|`, A * A - 2 * D + B * B, `|${VA}|² − 2${VA}・${VB} + |${VB}|²`], [`|2${VA} − ${VB}|`, 4 * A * A - 4 * D + B * B, `4|${VA}|² − 4${VA}・${VB} + |${VB}|²`]][t];
      if (s <= 0) return null;
      return M({ tag: 'ベクトルの大きさと内積', q: `|${VA}| = ${A}、|${VB}| = ${B}、${VA}・${VB} = ${N(D)} のとき、${nm} を求めなさい。`, a: sqrtStr(s), ch: [String(s), sqrtStr(A * A + B * B), String(t === 0 ? A + B : Math.abs(A - B) || A + B + 1)], hint: `${nm}² を展開しよう…`, exp: `${nm}² = ${form} = ${s} より ${nm} = ${sqrtStr(s)}` });
    }
    if (k === 5) {
      let p, q, r; do { p = R.nz(-4, 4); q = R.nz(-4, 4); r = R.nz(-6, 6); } while ((p * q) % r !== 0);
      const kk = -p * q / r;
      return M({ tag: 'ベクトルの垂直', q: `${VA} = (${N(p)}, k)、${VB} = ${vec(q, r)} が垂直になるように、k の値を定めなさい。`, a: kk, ch: [-kk, fd(r, q), kk + 1], hint: '垂直 ⇔ 内積 = 0 …', exp: `${VA}・${VB} = ${ex([[p * q, ''], [r, 'k']])} = 0 より k = ${N(kk)}` });
    }
    if (k === 6) {
      let p, q, r; do { p = R.nz(-4, 4); q = R.nz(-4, 4); r = R.nz(-6, 6); } while ((p * r) % q !== 0);
      const kk = p * r / q;
      return M({ tag: 'ベクトルの平行', q: `${VA} = (${N(p)}, k)、${VB} = ${vec(q, r)} が平行になるように、k の値を定めなさい。`, a: kk, ch: [-kk, -p * q / r === kk ? kk + 2 : fd(-p * q, r), kk + 1], hint: `平行 ⇔ ${VA} = t${VB} となる実数 t がある（a₁b₂ − a₂b₁ = 0）…`, exp: `${N(p)} × ${P(r)} − k × ${P(q)} = 0 より k = ${N(kk)}` });
    }
    if (k === 7) {
      const t = m % 3;
      if (t === 2) return C({ tag: '位置ベクトル', q: `3点 A(${VA})、B(${VB})、C(${VC}) を頂点とする △ABC の重心 G の位置ベクトルを求めなさい。`, a: `⟦${VA} + ${VB} + ${VC}|3⟧`, ch: [`${VA} + ${VB} + ${VC}`, `⟦${VA} + ${VB} + ${VC}|2⟧`, `⟦${VA} + ${VB}|2⟧ + ${VC}`], hint: '重心は3頂点の平均…', exp: `重心 G は ⟦${VA} + ${VB} + ${VC}|3⟧` });
      let mm, nn; do { mm = R.int(1, 5); nn = R.int(1, 5); } while (gcd(mm, nn) !== 1 || (t === 1 && mm === nn));
      const ext = t === 1, den = ext ? mm - nn : mm + nn;
      const fm = (x, y, d) => rpoly([[x, d, VA], [y, d, VB]]);
      const ans = fm(ext ? -nn : nn, mm, den);
      return C({ tag: '位置ベクトル', q: `2点 A(${VA})、B(${VB}) を結ぶ線分 AB を ${mm} : ${nn} に${ext ? '外分' : '内分'}する点 P の位置ベクトルを求めなさい。`, a: ans, ch: [fm(ext ? -mm : mm, nn, ext ? nn - mm : den), fm(ext ? nn : -nn, mm, mm + nn), fm(mm, nn, mm + nn) === ans ? fm(1, 1, 2) : fm(mm, nn, mm + nn)], hint: ext ? `外分点は ⟦−n a⃗ + m b⃗|m − n⟧ …` : `内分点は ⟦n a⃗ + m b⃗|m + n⟧ …`, exp: `${ext ? `⟦−${nn}${VA} + ${mm}${VB}|${mm} − ${nn}⟧` : `⟦${nn}${VA} + ${mm}${VB}|${mm} + ${nn}⟧`} = ${ans}`.replace(/⟦−1a⃗/, '⟦−a⃗').replace(/⟦1a⃗/, '⟦a⃗').replace(/\+ 1b⃗/, '+ b⃗') });
    }
    if (k === 8) {
      const a = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)];
      if (m % 2 === 0) { const s = a[0] ** 2 + a[1] ** 2 + a[2] ** 2; if (!s) return null; return M({ tag: '空間ベクトル', q: `空間のベクトル ${VA} = ${vec(...a)} の大きさを求めなさい。`, a: sqrtStr(s), ch: [String(Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2])), String(s), sqrtStr(s + 1)], hint: '|a⃗| = √(a₁² + a₂² + a₃²) …', exp: `√(${a.map(v => v * v).join(' + ')}) = ${sqrtStr(s)}` }); }
      const b = [R.int(-4, 4), R.int(-4, 4), R.int(-4, 4)], s = a.reduce((t, v, j) => t + (v - b[j]) ** 2, 0); if (!s) return null;
      return M({ tag: '空間の2点間の距離', q: `2点 A${vec(...a)}、B${vec(...b)} 間の距離を求めなさい。`, a: sqrtStr(s), ch: [String(a.reduce((t, v, j) => t + Math.abs(v - b[j]), 0)), String(s), sqrtStr(s + 2)], hint: 'AB = √{(x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²} …', exp: `AB = √(${a.map((v, j) => (v - b[j]) ** 2).join(' + ')}) = ${sqrtStr(s)}` });
    }
    const P3 = () => [R.int(-5, 5), R.int(-5, 5), R.int(-5, 5)];
    if (m % 2 === 0) {
      let A, B, Cc; do { A = P3(); B = P3(); Cc = P3(); } while ([0, 1, 2].some(j => (A[j] + B[j] + Cc[j]) % 3 !== 0));
      const g = [0, 1, 2].map(j => (A[j] + B[j] + Cc[j]) / 3);
      return M({ tag: '重心の座標', q: `空間の3点 A${vec(...A)}、B${vec(...B)}、C${vec(...Cc)} を頂点とする △ABC の重心 G の座標を求めなさい。`, a: vec(...g), cmp: 'xy', ch: [vec(...g.map(v => -v)), vec(...[0, 1, 2].map(j => A[j] + B[j] + Cc[j])), vec(g[1], g[0], g[2])], hint: '重心は (⟦x₁ + x₂ + x₃|3⟧, …) …', exp: `G = (${[0, 1, 2].map(j => `⟦${N(A[j] + B[j] + Cc[j])}|3⟧`).join(', ')}) = ${vec(...g)}` });
    }
    let A, B; do { A = P3(); B = P3(); } while ([0, 1, 2].some(j => (A[j] + B[j]) % 2 !== 0) || A.join() === B.join());
    const mid = [0, 1, 2].map(j => (A[j] + B[j]) / 2);
    return M({ tag: '中点の座標', q: `空間の2点 A${vec(...A)}、B${vec(...B)} を結ぶ線分 AB の中点の座標を求めなさい。`, a: vec(...mid), cmp: 'xy', ch: [vec(...[0, 1, 2].map(j => A[j] + B[j])), vec(...[0, 1, 2].map(j => (B[j] - A[j]) / 2)).replace(/\.5/g, '.5'), vec(...mid.map(v => -v))], hint: '中点は (⟦x₁ + x₂|2⟧, …) …', exp: `(${[0, 1, 2].map(j => `⟦${N(A[j] + B[j])}|2⟧`).join(', ')}) = ${vec(...mid)}` });
  });

  // 平面上の曲線と複素数平面
  const ARGS = [[1, 1, 1, 1, 45], [-1, 1, 1, 1, 135], [-1, 1, -1, 1, 225], [1, 1, -1, 1, 315], [1, 1, 1, 3, 60], [-1, 1, 1, 3, 120], [-1, 1, -1, 3, 240], [1, 1, -1, 3, 300], [1, 3, 1, 1, 30], [-1, 3, 1, 1, 150], [-1, 3, -1, 1, 210], [1, 3, -1, 1, 330], [0, 1, 1, 1, 90], [-1, 1, 0, 1, 180], [0, 1, -1, 1, 270]];
  const COSH = { 0: [2, 1], 30: [1, 3], 45: [1, 2], 60: [1, 1], 90: [0, 1], 120: [-1, 1], 135: [-1, 2], 150: [-1, 3], 180: [-2, 1], 210: [-1, 3], 225: [-1, 2], 240: [-1, 1], 270: [0, 1], 300: [1, 1], 315: [1, 2], 330: [1, 3] };
  const cosH = d => { const [c, r] = COSH[d]; return [d === 210 || d === 150 ? -1 : c, r]; };
  const sinH = d => cosH((d + 270) % 360);
  reg('h-mc-curve', 10, 60, (k, m, R) => {
    if (k === 0) {
      const p = R.nz(-4, 4), xy = m % 2 === 0, foc = m % 4 < 2;
      const eqs = xy ? `y² = ${ex([[4 * p, 'x']])}` : `x² = ${ex([[4 * p, 'y']])}`;
      if (foc) return M({ tag: '放物線', q: `放物線 ${eqs} の焦点の座標を求めなさい。`, a: xy ? pt(p, 0) : pt(0, p), cmp: 'xy', ch: [xy ? pt(-p, 0) : pt(0, -p), xy ? pt(4 * p, 0) : pt(0, 4 * p), xy ? pt(0, p) : pt(p, 0)], hint: xy ? '放物線 y² = 4px の焦点は (p, 0) …' : '放物線 x² = 4py の焦点は (0, p) …', exp: `${eqs} = 4・${P(p)}・${xy ? 'x' : 'y'} より焦点は ${xy ? pt(p, 0) : pt(0, p)}` });
      const v = xy ? 'x' : 'y';
      return M({ tag: '放物線', q: `放物線 ${eqs} の準線の方程式を求めなさい。`, a: `${v} = ${N(-p)}`, ch: [`${v} = ${N(p)}`, `${v} = ${N(-4 * p)}`, `${v} = ${N(-2 * p)}`], hint: xy ? '放物線 y² = 4px の準線は x = −p …' : '放物線 x² = 4py の準線は y = −p …', exp: `p = ${N(p)} より準線は ${v} = ${N(-p)}` });
    }
    if (k === 1) {
      const [a, b] = R.pick([[5, 4], [5, 3], [13, 12], [13, 5], [3, 2], [4, 2], [3, 1], [4, 3], [10, 6], [10, 8]]), sw = R.chance(0.4);
      const A2 = sw ? b * b : a * a, B2 = sw ? a * a : b * b, c = sqrtStr(a * a - b * b), eq = `⟦x²|${A2}⟧ + ⟦y²|${B2}⟧ = 1`;
      if (m % 3 === 2) return M({ tag: '楕円', q: `楕円 ${eq} の長軸の長さを求めなさい。`, a: 2 * a, ch: [2 * b, a, a * a], hint: '長軸の長さは 2 ×（大きいほうの半径）…', exp: `長軸の半分は ${a} なので、長さは ${2 * a}` });
      const fm = (s, y) => (y ? `(0, ${s}), (0, ${MI}${s})` : `(${s}, 0), (${MI}${s}, 0)`);
      return C({ tag: '楕円', q: `楕円 ${eq} の焦点の座標を求めなさい。`, a: fm(c, sw), ch: [fm(c, !sw), fm(sqrtStr(a * a + b * b), sw), fm(String(a), sw)], hint: '焦点は長軸上にあり、c = √(a² − b²) …', exp: `√(${a * a} − ${b * b}) = ${c} より、焦点は ${fm(c, sw)}` });
    }
    if (k === 2) {
      const a = R.int(1, 5), b = R.int(1, 5), eq = `⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1`.replace('⟦x²|1⟧', 'x²').replace('⟦y²|1⟧', 'y²');
      if (m % 2 === 0) { const c = sqrtStr(a * a + b * b), fm = s => `(${s}, 0), (${MI}${s}, 0)`; return C({ tag: '双曲線', q: `双曲線 ${eq} の焦点の座標を求めなさい。`, a: fm(c), ch: [fm(sqrtStr(Math.abs(a * a - b * b)) || '1'), `(0, ${c}), (0, ${MI}${c})`, fm(String(a + b))].filter(x => x !== fm(c)), hint: '双曲線の焦点は c = √(a² + b²) …', exp: `√(${a * a} + ${b * b}) = ${c} より、焦点は ${fm(c)}` }); }
      if (a === b && R.chance(0.5)) return null;
      const sl = (n, d) => { const f = F(n, d); return f.n === f.d ? 'x' : `${fd(f.n, f.d)}x`; };
      return C({ tag: '双曲線', q: `双曲線 ${eq} の漸近線の方程式を求めなさい。`, a: `y = ±${sl(b, a)}`, ch: H.uniq([`y = ±${sl(a, b)}`, `y = ±${sl(b * b, a * a)}`, `y = ${sl(b, a)}`, `y = ±${sl(2 * b, a)}`, `y = ±${sl(b, 2 * a)}`]).filter(x => x !== `y = ±${sl(b, a)}`).slice(0, 3), hint: '⟦x²|a²⟧ − ⟦y²|b²⟧ = 1 の漸近線は y = ±⟦b|a⟧x …', exp: `y = ±${fd(b, a)}x`.replace('±1x', '±x') });
    }
    if (k === 3) {
      const a = R.int(-6, 6), b = R.nz(-6, 6), t = m % 3;
      if (t === 0) return M({ tag: '複素数の絶対値', q: `複素数 ${cx(a, b)} の絶対値を求めなさい。`, a: sqrtStr(a * a + b * b), ch: [String(Math.abs(a) + Math.abs(b)), String(a * a + b * b), sqrtStr(Math.abs(a * a - b * b) || 2)], hint: '|a + bi| = √(a² + b²) …', exp: `√(${a * a} + ${b * b}) = ${sqrtStr(a * a + b * b)}` });
      const c = R.int(-4, 4), d = R.nz(-4, 4), s1 = a * a + b * b, s2 = c * c + d * d;
      if (t === 1) return M({ tag: '複素数の絶対値', q: `z = ${cx(a, b)}、w = ${cx(c, d)} のとき、|zw| を求めなさい。`, a: sqrtStr(s1 * s2), ch: [sqrtStr(s1 + s2), String(s1 * s2), sqrtStr(s1 * s2 + 1)], hint: '|zw| = |z||w| …', exp: `|z| = ${sqrtStr(s1)}、|w| = ${sqrtStr(s2)} より |zw| = ${sqrtStr(s1 * s2)}` });
      return M({ tag: '2点間の距離', q: `複素数平面上の2点 A(${cx(a, b)})、B(${cx(c, d)}) 間の距離を求めなさい。`, a: sqrtStr((a - c) ** 2 + (b - d) ** 2), ch: [sqrtStr(s1 + s2), String(Math.abs(a - c) + Math.abs(b - d)), String((a - c) ** 2 + (b - d) ** 2)], hint: '距離は |β − α| …', exp: `|(${cx(c, d)}) − (${cx(a, b)})| = |${cx(c - a, d - b)}| = ${sqrtStr((a - c) ** 2 + (b - d) ** 2)}` });
    }
    if (k === 4) {
      const [ac, ar, bc, br, deg] = ARGS[R.int(0, ARGS.length - 1)], s = R.int(1, 3);
      const z = cxr(ac * s, ar, bc * s, br), mod2 = ac * ac * ar + bc * bc * br, r = rad(s, 1, mod2);
      if (m % 2 === 0) { const v = piq(deg, 180); return C({ tag: '偏角', q: `複素数 ${z} の偏角 θ を求めなさい（0 ≦ θ < 2π）。`, a: `θ = ${v.a}`, ch: [pf(180 - deg, 180), pf((deg + 180) % 360, 180), pf((360 - deg) % 360, 180), pf((deg + 90) % 360, 180)].filter(x => x !== v.a).slice(0, 3).map(x => `θ = ${x}`), hint: '複素数平面に点をとって、実軸の正の向きからの角を考えよう…', exp: `|z| = ${r}。偏角は ${v.a}` }); }
      const fm = (rr, d) => `${rr === '1' ? '' : rr}(cos ${pf(d, 180)} + i sin ${pf(d, 180)})`;
      return C({ tag: '極形式', q: `複素数 ${z} を極形式で表しなさい（偏角 θ は 0 ≦ θ < 2π）。`, a: fm(r, deg), ch: [fm(r, (deg + 180) % 360), fm(String(s * mod2) === r ? String(s) : String(s * mod2), deg), fm(r, (360 - deg) % 360)].filter(x => x !== fm(r, deg)), hint: 'r = |z|、θ は偏角…', exp: `|z| = ${r}、偏角 ${pf(deg, 180)} より ${fm(r, deg)}` });
    }
    if (k === 5) {
      const t = m % 3;
      if (t === 0) {
        const n = R.int(2, 10); let re = 1, im = 0; for (let j = 0; j < n; j++) { const nr = re - im, ni = re + im; re = nr; im = ni; }
        return M({ tag: 'ド・モアブルの定理', q: `(1 + i)${sp(n)} を計算しなさい。`, a: cx(re, im), ch: [cx(-re, im), cx(re, -im), cx(2 ** n, 0) === cx(re, im) ? cx(-(2 ** n), 0) : cx(2 ** n, 0)], hint: `1 + i = √2(cos ⟦π|4⟧ + i sin ⟦π|4⟧) …`, exp: `(√2)${sp(n)}(cos ${pf(n, 4)} + i sin ${pf(n, 4)}) = ${cx(re, im)}` });
      }
      if (t === 1) {
        const n = R.int(2, 6), d = (60 * n) % 360, [cc] = cosH(d), [scc, sr] = sinH(d);
        const re = 2 ** (n - 1) * cc, imc = 2 ** (n - 1) * scc;
        const ans = cxr(re, 1, imc, sr === 1 ? 1 : 3);
        return C({ tag: 'ド・モアブルの定理', q: `(1 + √3 i)${sp(n)} を計算しなさい。`, a: ans, ch: [cxr(-re, 1, imc, sr === 1 ? 1 : 3), cxr(re, 1, -imc, sr === 1 ? 1 : 3), cxr(2 ** n, 1, 0, 1) === ans ? cxr(-(2 ** n), 1, 0, 1) : cxr(2 ** n, 1, 0, 1), cxr(re, 1, imc, 1)].filter(x => x !== ans), hint: '1 + √3 i = 2(cos ⟦π|3⟧ + i sin ⟦π|3⟧) …', exp: `2${sp(n)}(cos ${pf(n, 3)} + i sin ${pf(n, 3)}) = ${ans}` });
      }
      const kk = R.pick([3, 4, 6, 8, 12]), n = kk / 2 * R.pick([1, 2, 3]) / (kk % 2 ? 1 : 1);
      const nn = Math.round(n), tot = (nn / kk) % 2, v = Math.abs(tot) < 1e-9 ? '1' : Math.abs(tot - 0.5) < 1e-9 ? 'i' : Math.abs(tot - 1) < 1e-9 ? MI + '1' : Math.abs(tot - 1.5) < 1e-9 ? MI + 'i' : null;
      if (!v || !Number.isInteger(n)) return null;
      return C({ tag: 'ド・モアブルの定理', q: `(cos ${pf(1, kk)} + i sin ${pf(1, kk)})${sp(nn)} を計算しなさい。`, a: v, ch: ['1', 'i', MI + '1', MI + 'i'].filter(x => x !== v), hint: '(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ …', exp: `cos ${pf(nn, kk)} + i sin ${pf(nn, kk)} = ${v}` });
    }
    if (k === 6) {
      const a = R.nz(-5, 5), b = R.nz(-5, 5), t = R.int(0, 3);
      const res = [[-b, a], [b, -a], [-a, -b], [a - b, a + b]][t], how = ['⟦π|2⟧ 回転', MI + '⟦π|2⟧ 回転', 'π 回転', '⟦π|4⟧ 回転して √2 倍'][t], mul = ['i', MI + 'i', MI + '1', '1 + i'][t];
      return M({ tag: '複素数平面と回転', q: `複素数平面上で、点 z = ${cx(a, b)} を原点のまわりに ${how}した点を表す複素数を求めなさい。`, a: cx(...res), ch: [cx(res[1], res[0]), cx(-res[0], -res[1]), cx(b, a)], hint: `${how.replace('回転', '')}の回転は、${mul} をかけること…`, exp: `(${cx(a, b)}) × (${mul}) = ${cx(...res)}` });
    }
    if (k === 7) {
      const a = R.int(-6, 6), b = R.nz(-6, 6), t = m % 3;
      if (t === 0) return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z z̄ の値を求めなさい（z̄ は z の共役複素数）。`, a: a * a + b * b, ch: [a * a - b * b, 2 * a, sqrtStr(a * a + b * b)], hint: 'z z̄ = |z|² = a² + b² …', exp: `(${cx(a, b)})(${cx(a, -b)}) = ${a * a} + ${b * b} = ${a * a + b * b}` });
      if (t === 1) return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z + z̄ の値を求めなさい（z̄ は z の共役複素数）。`, a: 2 * a, ch: [cx(0, 2 * b), a * a + b * b, -2 * a], hint: 'z̄ = a − bi …', exp: `(${cx(a, b)}) + (${cx(a, -b)}) = ${N(2 * a)}` });
      return M({ tag: '共役複素数', q: `z = ${cx(a, b)} のとき、z − z̄ を求めなさい（z̄ は z の共役複素数）。`, a: cx(0, 2 * b), ch: [String(2 * a), cx(0, -2 * b), cx(2 * a, 2 * b)], hint: 'z̄ = a − bi …', exp: `(${cx(a, b)}) − (${cx(a, -b)}) = ${cx(0, 2 * b)}` });
    }
    if (k === 8) {
      let a, b, c, d; do { a = R.int(-6, 6); b = R.int(-6, 6); c = R.int(-6, 6); d = R.int(-6, 6); } while ((a + c) % 2 || (b + d) % 2 || (a === c && b === d));
      return M({ tag: '中点', q: `複素数平面上の2点 A(${cx(a, b)})、B(${cx(c, d)}) を結ぶ線分 AB の中点を表す複素数を求めなさい。`, a: cx((a + c) / 2, (b + d) / 2), ch: [cx(a + c, b + d), cx((c - a) / 2, (d - b) / 2), cx((b + d) / 2, (a + c) / 2)], hint: '中点は ⟦α + β|2⟧ …', exp: `⟦(${cx(a, b)}) + (${cx(c, d)})|2⟧ = ${cx((a + c) / 2, (b + d) / 2)}` });
    }
    const t = m % 3;
    if (t === 0) {
      const a = R.int(2, 5); let b; do { b = R.int(1, 5); } while (b === a);
      const fm = (A, B) => `⟦x²|${A}⟧ + ⟦y²|${B}⟧ = 1`;
      return C({ tag: '媒介変数表示', q: `媒介変数表示 x = ${a} cos θ、y = ${b === 1 ? '' : b + ' '}sin θ で表される曲線の方程式を求めなさい。`, a: fm(a * a, b * b), ch: [fm(a, b), fm(b * b, a * a), `⟦x²|${a * a}⟧ − ⟦y²|${b * b}⟧ = 1`], hint: 'cos²θ + sin²θ = 1 を使おう…', exp: `cos θ = ⟦x|${a}⟧、sin θ = ⟦y|${b}⟧ を cos²θ + sin²θ = 1 に代入して ${fm(a * a, b * b)}`.replace('⟦y|1⟧', 'y') });
    }
    if (t === 1) {
      const p = R.nz(-3, 3), q = R.int(-4, 4), ans = `y = ${ex([[1, 'x²'], [-2 * p, 'x'], [p * p + q, '']])}`;
      return M({ tag: '媒介変数表示', q: `媒介変数表示 x = ${lin(1, p, 't')}、y = ${ex([[1, 't²'], [q, '']])} で表される曲線の方程式を、y = (x の式) の形で求めなさい。`, a: ans, ch: [`y = ${ex([[1, 'x²'], [2 * p, 'x'], [p * p + q, '']])}`, `y = ${ex([[1, 'x²'], [-2 * p, 'x'], [q, '']])}`, `y = ${ex([[1, 'x²'], [-p, 'x'], [p * p + q, '']])}`], hint: 't を消去しよう（t = x の式）…', exp: `t = ${lin(1, -p)} を代入して y = (${lin(1, -p)})² ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${ans.slice(4)}` });
    }
    const r = R.pick([2, 4, 6]), deg = R.pick([30, 45, 60, 120, 135, 150, 210, 240, 300, 315, 330]);
    const [cc, cr] = cosH(deg), [sc, sr] = sinH(deg), h = r / 2;
    const ans = `(${rn(h * cc, cr)}, ${rn(h * sc, sr)})`;
    return C({ tag: '極座標', q: `極座標が (${r}, ${pf(deg, 180)}) である点の直交座標を求めなさい。`, a: ans, ch: [`(${rn(h * sc, sr)}, ${rn(h * cc, cr)})`, `(${rn(-h * cc, cr)}, ${rn(h * sc, sr)})`, `(${rn(h * cc, cr)}, ${rn(-h * sc, sr)})`].filter(x => x !== ans), hint: 'x = r cos θ、y = r sin θ …', exp: `x = ${r} cos ${pf(deg, 180)} = ${rn(h * cc, cr)}、y = ${r} sin ${pf(deg, 180)} = ${rn(h * sc, sr)}` });
  });

  Object.keys(COUNT).forEach(id => { if (SG.UNIT[id]) SG.UNIT[id].n = COUNT[id]; });
})(SG);
