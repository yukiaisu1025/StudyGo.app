/* Study Go — 小学生：小3〜小6の基礎（問題の追加は elem2.js）
   国語・算数・英語・理科・社会。単元は catalog.js の grade 7（小学生） */
(function (SG) {
  'use strict';
  const MG = SG.mathGen = SG.mathGen || {};
  const KG = SG.kokuGen = SG.kokuGen || {};
  const EG = SG.engGen = SG.engGen || {};
  const SCG = SG.sciGen = SG.sciGen || {};
  const SOG = SG.socGen = SG.socGen || {};
  const EL = SG.ELEM = SG.ELEM || {};

  const uniq = a => Array.from(new Set(a));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => a / gcd(a, b) * b;
  const num = v => String(+(+v).toFixed(6)); // 小数の誤差をなくす
  const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `⟦${n}|${d}⟧`; };
  const fr = (n, d) => `⟦${n}|${d}⟧`; // 約分しないで表示
  // d と約分できない分子（lo〜hi）を選ぶ
  const cop = (R, d, lo, hi) => { const c = []; for (let n = lo; n <= hi; n++) if (gcd(n, d) === 1) c.push(n); return c.length ? R.pick(c) : lo; };
  const clean = (a, ch) => uniq((ch || []).map(String)).filter(c => c !== String(a) && !/NaN|Infinity|undefined|^-|⟦0\||\|0⟧|\|1⟧/.test(c));
  // 算数の問題（数字キーパッドで答える）
  // まちがいの選択肢が3つに足りないときは、答えに近い数で足す
  const pad = (a, ch) => {
    a = String(a); const v = Number(a), add = c => { if (ch.length < 3 && c !== a && !ch.includes(c)) ch.push(c); };
    if (/^\d+(\.\d+)?$/.test(a)) {
      const d = (a.split('.')[1] || '').length; if (!d) ch = ch.filter(c => !/\.\d/.test(c));
      const st = d ? Math.pow(10, -d) : v >= 1000 && v % 100 === 0 ? 100 : v >= 100 && v % 10 === 0 ? 10 : 1;
      [1, -1, 2, -2, 10, 3].forEach(k => { const x = v + k * st; if (x > 0) add(num(x)); });
    } else { const f = /^⟦(\d+)\|(\d+)⟧$/.exec(a); if (f) [[+f[1] + 1, +f[2]], [+f[1], +f[2] + 1], [+f[1] + 2, +f[2]]].forEach(([n, dd]) => add(frac(n, dd))); const r = /^(\d+):(\d+)$/.exec(a.replace(/\s/g, '')); if (r) [[+r[1] + 1, +r[2]], [+r[1], +r[2] + 1]].forEach(x => add(x.join(a.includes(' ') ? ' : ' : ':'))); }
    return ch;
  };
  const M = o => Object.assign({}, o, { inp: 'math', a: String(o.a), ch: o.ch ? pad(o.a, clean(o.a, o.ch)) : undefined });
  // 選ぶだけの問題
  const C = o => Object.assign({ mode: 'choice' }, o, { a: String(o.a), ch: clean(o.a, o.ch) });

  // ================= 算数 =================
  // 整数の計算（小3〜小5）
  MG['e-ma-calc'] = function (i, R) {
    const k = i % 10, m = Math.floor(i / 10);
    if (k === 0) {
      const a = R.int(128, 879), b = R.int(135, 899), s = a + b;
      return M({ tag: 'たし算', q: `${a} + ${b} を計算しなさい。`, a: s, ch: [s + 10, s - 10, s + 100], hint: '一の位から順に、くり上がりに気をつけて計算しよう…', exp: `${a} + ${b} = ${s}` });
    }
    if (k === 1) {
      const a = R.int(1203, 9504), b = R.int(168, 987), d = a - b;
      return M({ tag: 'ひき算', q: `${a} − ${b} を計算しなさい。`, a: d, ch: [d + 10, d - 10, d + 100], hint: 'くり下がりに気をつけよう…', exp: `${a} − ${b} = ${d}` });
    }
    if (k === 2) {
      const a = R.int(102, 989), b = R.int(3, 9), p = a * b;
      return M({ tag: 'かけ算', q: `${a} × ${b} を計算しなさい。`, a: p, ch: [p + 10, p - 10, p + 100], hint: '一の位から順にかけて、くり上がりをたそう…', exp: `${a} × ${b} = ${p}` });
    }
    if (k === 3) {
      const a = R.int(13, 98), b = R.int(12, 49), p = a * b;
      return M({ tag: '2けたのかけ算', q: `${a} × ${b} を計算しなさい。`, a: p, ch: [a * (b % 10) + a * Math.floor(b / 10), p + 10, p - 10], hint: `${a} × ${b % 10} と ${a} × ${Math.floor(b / 10) * 10} をたそう…`, exp: `${a} × ${b % 10} = ${a * (b % 10)}、${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}。あわせて ${p}` });
    }
    if (k === 4) {
      const b = R.int(2, 9), q = R.int(12, 99), a = b * q;
      return M({ tag: 'わり算', q: `${a} ÷ ${b} を計算しなさい。`, a: q, ch: [q + 1, q - 1, q + 10], hint: `${b}の段の九九を使おう…`, exp: `${b} × ${q} = ${a} だから、${a} ÷ ${b} = ${q}` });
    }
    if (k === 5) {
      const b = R.int(3, 9), q = R.int(3, 12), r = R.int(1, b - 1), a = b * q + r;
      if (m % 2 === 0) return M({ tag: 'あまりのあるわり算', q: `${a} ÷ ${b} = ${q} あまり □\n□に入る数を答えなさい。`, a: r, ch: [r + 1, b, r - 1], hint: 'あまりは、わる数より小さくなるよ…', exp: `${b} × ${q} = ${b * q}、${a} − ${b * q} = ${r}。${a} ÷ ${b} = ${q} あまり ${r}` });
      return M({ tag: 'あまりのあるわり算', q: `${a} ÷ ${b} = □ あまり ${r}\n□に入る数を答えなさい。`, a: q, ch: [q + 1, q - 1, q + 2], hint: `${b}の段で、${a}をこえない数をさがそう…`, exp: `${b} × ${q} = ${b * q}、あまりは ${r}。${a} ÷ ${b} = ${q} あまり ${r}` });
    }
    if (k === 6) {
      const b = R.int(12, 38), q = R.int(3, 29), a = b * q;
      return M({ tag: '2けたでわるわり算', q: `${a} ÷ ${b} を計算しなさい。`, a: q, ch: [q + 1, q - 1, q + 10], hint: '商の見当をつけて、たしかめよう…', exp: `${b} × ${q} = ${a} だから、答えは ${q}` });
    }
    if (k === 7) {
      const t = m % 4;
      if (t === 0) { const a = R.int(2, 30), b = R.int(2, 9), c = R.int(2, 9); return M({ tag: '計算のじゅんじょ', q: `${a} + ${b} × ${c} を計算しなさい。`, a: a + b * c, ch: [(a + b) * c, a + b + c], hint: 'かけ算をたし算より先に計算するよ…', exp: `${b} × ${c} = ${b * c} を先に計算して、${a} + ${b * c} = ${a + b * c}` }); }
      if (t === 1) { const a = R.int(2, 15), b = R.int(2, 15), c = R.int(2, 9); return M({ tag: '計算のじゅんじょ', q: `(${a} + ${b}) × ${c} を計算しなさい。`, a: (a + b) * c, ch: [a + b * c, a * c + b], hint: '（　）の中を先に計算するよ…', exp: `${a} + ${b} = ${a + b}、${a + b} × ${c} = ${(a + b) * c}` }); }
      if (t === 2) { const c = R.int(2, 9), q = R.int(2, 9), b = c * q, a = R.int(q + 5, 60); return M({ tag: '計算のじゅんじょ', q: `${a} − ${b} ÷ ${c} を計算しなさい。`, a: a - q, ch: [(a - b) / c, a - b], hint: 'わり算をひき算より先に計算するよ…', exp: `${b} ÷ ${c} = ${q} を先に計算して、${a} − ${q} = ${a - q}` }); }
      const a = R.int(3, 12), b = R.int(3, 9), c = R.int(2, 6), d = R.int(2, 5); return M({ tag: '計算のじゅんじょ', q: `${a} × ${b} − ${c} × ${d} を計算しなさい。`, a: a * b - c * d, ch: [(a * b - c) * d, a * (b - c) * d], hint: 'かけ算を先に2つとも計算しよう…', exp: `${a * b} − ${c * d} = ${a * b - c * d}` });
    }
    if (k === 8) {
      if (m % 2 === 0) {
        const n = R.int(1012, 9987), ans = Math.round(n / 100) * 100;
        return M({ tag: '概数（四捨五入）', q: `${n} を四捨五入して、百の位までの概数にしなさい。`, a: ans, ch: [Math.floor(n / 100) * 100, Math.ceil(n / 100) * 100, Math.round(n / 1000) * 1000, Math.round(n / 10) * 10], hint: '十の位の数字を見て、0〜4なら切り捨て、5〜9なら切り上げるよ…', exp: `十の位は ${Math.floor(n / 10) % 10} だから、${ans}` });
      }
      const n = R.int(10123, 98765), ans = Math.round(n / 1000) * 1000;
      return M({ tag: '概数（四捨五入）', q: `${n} を四捨五入して、千の位までの概数にしなさい。`, a: ans, ch: [Math.floor(n / 1000) * 1000, Math.ceil(n / 1000) * 1000, Math.round(n / 100) * 100, Math.round(n / 10000) * 10000], hint: '百の位の数字を見て、四捨五入しよう…', exp: `百の位は ${Math.floor(n / 100) % 10} だから、${ans}` });
    }
    const t = m % 2;
    if (t === 0) {
      const [a, b] = R.pick([[4, 6], [6, 8], [3, 5], [8, 12], [6, 9], [4, 10], [9, 12], [10, 15], [6, 15], [12, 18], [5, 6], [8, 10], [3, 7], [4, 14]]);
      const l = lcm(a, b);
      return M({ tag: '最小公倍数', q: `${a} と ${b} の最小公倍数を答えなさい。`, a: l, ch: [a * b, l * 2, gcd(a, b)], hint: `${b}の倍数を順に書いて、${a}でわり切れる数をさがそう…`, exp: `${a}の倍数：${[1, 2, 3, 4].map(x => a * x).join('、')}…　${b}の倍数：${[1, 2, 3].map(x => b * x).join('、')}…　いちばん小さい共通の数は ${l}` });
    }
    const [a, b] = R.pick([[12, 18], [16, 24], [15, 25], [18, 27], [24, 36], [14, 21], [20, 30], [28, 42], [9, 15], [32, 48], [12, 20], [18, 30]]);
    const g = gcd(a, b);
    return M({ tag: '最大公約数', q: `${a} と ${b} の最大公約数を答えなさい。`, a: g, ch: [lcm(a, b), g / 2 === Math.floor(g / 2) ? g / 2 : g + 1, g * 2], hint: `${a}の約数を書き出して、${b}をわり切れる数をさがそう…`, exp: `${a}と${b}の公約数のうち、いちばん大きい数は ${g}` });
  };

  // 小数と分数（小4〜小6）
  MG['e-ma-frac'] = function (i, R) {
    const k = i % 10, m = Math.floor(i / 10);
    if (k === 0) {
      const a = R.int(101, 899) / 100, b = R.int(11, 89) / 10, s = num(a + b);
      return M({ tag: '小数のたし算', q: `${a} + ${b} を計算しなさい。`, a: s, ch: [num(a + b / 10), num(a + b + 0.1), num(a + b - 1)], hint: '小数点の位置をそろえて計算しよう…', exp: `位をそろえて、${a} + ${b} = ${s}` });
    }
    if (k === 1) {
      const a = R.int(31, 99) / 10, b = R.int(101, 299) / 100, d = num(a - b);
      return M({ tag: '小数のひき算', q: `${a} − ${b} を計算しなさい。`, a: d, ch: [num(a - b + 0.1), num(a - b / 10), num(a - b - 0.1)], hint: `${a} を ${a.toFixed(2)} と考えて、位をそろえよう…`, exp: `${a.toFixed(2)} − ${b} = ${d}` });
    }
    if (k === 2) {
      const a = R.int(12, 98) / 10, b = R.int(3, 9), p = num(a * b);
      return M({ tag: '小数×整数', q: `${a} × ${b} を計算しなさい。`, a: p, ch: [num(a * b * 10), num(a * b / 10), num(a * b + 1)], hint: `${Math.round(a * 10)} × ${b} を計算して、小数点をうとう…`, exp: `${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b} → ${p}` });
    }
    if (k === 3) {
      const a = R.int(12, 49) / 10, b = R.int(2, 9) / 10, p = num(a * b);
      return M({ tag: '小数×小数', q: `${a} × ${b} を計算しなさい。`, a: p, ch: [num(a * b * 10), num(a * b / 10), num(a * b + 0.1)], hint: '整数とみて計算し、小数点より下のけた数の合計だけ小数点を左にうつそう…', exp: `${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}。小数点より下は2けただから ${p}` });
    }
    if (k === 4) {
      const b = R.int(2, 9); let q = R.int(12, 99) / 10; if (Number.isInteger(q * b)) q = num(q + 0.1) * 1; const a = num(q * b);
      return M({ tag: '小数÷整数', q: `${a} ÷ ${b} を計算しなさい。`, a: num(q), ch: [num(q * 10), num(q / 10), num(q + 1)], hint: '商の小数点は、わられる数の小数点にそろえてうつよ…', exp: `${a} ÷ ${b} = ${num(q)}` });
    }
    if (k === 5) {
      const d = R.int(5, 12);
      if (m % 2 === 0) {
        const n1 = cop(R, d, 1, d - 2), n2 = cop(R, d, 1, d - 1 - n1);
        return M({ tag: '分数のたし算（分母が同じ）', q: `${fr(n1, d)} + ${fr(n2, d)} を計算しなさい。（約分できるときは約分しよう）`, a: frac(n1 + n2, d), ch: [fr(n1 + n2, d * 2), frac(n1 + n2 + 1, d), frac(n1 * n2, d)], hint: '分母はそのままで、分子どうしをたすよ…', exp: `${fr(n1, d)} + ${fr(n2, d)} = ${fr(n1 + n2, d)}${gcd(n1 + n2, d) > 1 ? ` = ${frac(n1 + n2, d)}` : ''}` });
      }
      const n1 = cop(R, d, 3, d - 1), n2 = cop(R, d, 1, n1 - 1);
      return M({ tag: '分数のひき算（分母が同じ）', q: `${fr(n1, d)} − ${fr(n2, d)} を計算しなさい。（約分できるときは約分しよう）`, a: frac(n1 - n2, d), ch: [frac(n1 - n2 + 1, d), fr(n1 - n2, d * 2), frac(n1 + n2, d)], hint: '分母はそのままで、分子どうしをひくよ…', exp: `${fr(n1, d)} − ${fr(n2, d)} = ${fr(n1 - n2, d)}${gcd(n1 - n2, d) > 1 ? ` = ${frac(n1 - n2, d)}` : ''}` });
    }
    if (k === 6) {
      const ds = [2, 3, 4, 5, 6, 8, 9, 10, 12];
      let d1 = R.pick(ds), d2 = R.pick(ds); if (d1 === d2) d2 = d1 === 12 ? 4 : ds[ds.indexOf(d1) + 1];
      const n1 = cop(R, d1, 1, d1 - 1), n2 = cop(R, d2, 1, d2 - 1);
      const L = lcm(d1, d2), A = n1 * L / d1, B = n2 * L / d2;
      if (m % 2 === 0 || A === B) {
        return M({ tag: '分数のたし算（通分）', q: `${fr(n1, d1)} + ${fr(n2, d2)} を計算しなさい。（約分して答えよう。仮分数でもよい）`, a: frac(A + B, L), ch: [frac(n1 + n2, d1 + d2), frac(A + B + 1, L), frac(n1 + n2, L)], hint: `分母を ${L} にそろえて（通分して）からたそう…`, exp: `${fr(A, L)} + ${fr(B, L)} = ${fr(A + B, L)}${gcd(A + B, L) > 1 ? ` = ${frac(A + B, L)}` : ''}` });
      }
      const [P, Q, p1, p2, q1, q2] = A > B ? [A, B, n1, d1, n2, d2] : [B, A, n2, d2, n1, d1];
      return M({ tag: '分数のひき算（通分）', q: `${fr(p1, p2)} − ${fr(q1, q2)} を計算しなさい。（約分して答えよう）`, a: frac(P - Q, L), ch: [p1 > q1 && p2 > q2 ? frac(p1 - q1, p2 - q2) : frac(P - Q + 1, L), frac(P - Q + 2, L), frac(P + Q, L)], hint: `分母を ${L} にそろえて（通分して）からひこう…`, exp: `${fr(P, L)} − ${fr(Q, L)} = ${fr(P - Q, L)}${gcd(P - Q, L) > 1 ? ` = ${frac(P - Q, L)}` : ''}` });
    }
    if (k === 7) {
      const d = R.int(3, 9), n = cop(R, d, 1, d - 1), c = R.int(2, 6);
      if (m % 2 === 0) return M({ tag: '分数×整数', q: `${fr(n, d)} × ${c} を計算しなさい。（約分して答えよう。仮分数でもよい）`, a: frac(n * c, d), ch: [frac(n, d * c), frac(n * c, d * c), frac(n + c, d)], hint: '分子に整数をかけるよ…', exp: `${fr(n, d)} × ${c} = ${fr(n * c, d)}${gcd(n * c, d) > 1 ? ` = ${frac(n * c, d)}` : ''}` });
      return M({ tag: '分数÷整数', q: `${fr(n, d)} ÷ ${c} を計算しなさい。（約分して答えよう）`, a: frac(n, d * c), ch: [frac(n * c, d), frac(n, d + c), frac(n + c, d * c)], hint: '分母に整数をかけるよ…', exp: `${fr(n, d)} ÷ ${c} = ${fr(n, d * c)}${gcd(n, d * c) > 1 ? ` = ${frac(n, d * c)}` : ''}` });
    }
    if (k === 8) {
      const b = R.int(2, 9), a = cop(R, b, 1, b - 1), d = R.int(2, 9), c = cop(R, d, 1, d - 1);
      if (m % 2 === 0) return M({ tag: '分数×分数', q: `${fr(a, b)} × ${fr(c, d)} を計算しなさい。（約分して答えよう）`, a: frac(a * c, b * d), ch: [frac(a * d, b * c), frac(a + c, b + d), frac(a * c, b + d)], hint: '分母どうし、分子どうしをかけるよ…', exp: `${fr(a, b)} × ${fr(c, d)} = ${fr(a * c, b * d)}${gcd(a * c, b * d) > 1 ? ` = ${frac(a * c, b * d)}` : ''}` });
      return M({ tag: '分数÷分数', q: `${fr(a, b)} ÷ ${fr(c, d)} を計算しなさい。（約分して答えよう。仮分数でもよい）`, a: frac(a * d, b * c), ch: [frac(a * c, b * d), frac(b * c, a * d), frac(a * d + 1, b * c)], hint: 'わる数の分母と分子を入れかえて、かけ算にするよ…', exp: `${fr(a, b)} × ${fr(d, c)} = ${fr(a * d, b * c)}${gcd(a * d, b * c) > 1 ? ` = ${frac(a * d, b * c)}` : ''}` });
    }
    const P = [[1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 5, 0.2], [2, 5, 0.4], [3, 5, 0.6], [4, 5, 0.8], [1, 8, 0.125], [3, 8, 0.375], [1, 10, 0.1], [7, 10, 0.7], [9, 20, 0.45], [7, 20, 0.35], [3, 25, 0.12]];
    const [n, d, v] = P[m % P.length];
    if ((i >> 1) % 2 === 0) return M({ tag: '分数を小数に', q: `${fr(n, d)} を小数で表しなさい。`, a: num(v), ch: [num(v * 10), num(v / 10), num(d / n / 10)], hint: '分子 ÷ 分母 を計算しよう…', exp: `${n} ÷ ${d} = ${num(v)}` });
    return M({ tag: '小数を分数に', q: `${num(v)} を分数で表しなさい。（約分して答えよう）`, a: frac(n, d), ch: P.filter(x => x[2] !== v).sort((x, y) => Math.abs(x[2] - v) - Math.abs(y[2] - v)).slice(0, 3).map(x => frac(x[0], x[1])), hint: `${num(v)} = ⟦${Math.round(v * 1000)}|1000⟧ として約分しよう…`, exp: `${num(v)} = ${frac(n, d)}` });
  };

  // 図形と量（面積・体積・角・単位）
  MG['e-ma-shape'] = function (i, R) {
    const k = i % 10, m = Math.floor(i / 10);
    if (k === 0) {
      const a = R.int(4, 15); let b = R.int(3, 14); if (b === a) b++;
      return M({ tag: '長方形の面積', q: `たて ${b}cm、横 ${a}cm の長方形の面積は何cm²ですか。`, a: a * b, ch: [2 * (a + b), a + b, a * b * 2], hint: '長方形の面積 ＝ たて × 横…', exp: `${b} × ${a} = ${a * b}（cm²）` });
    }
    if (k === 1) {
      const a = R.int(3, 20);
      if (m % 2 === 0) return M({ tag: '正方形の面積', q: `1辺が ${a}cm の正方形の面積は何cm²ですか。`, a: a * a, ch: [4 * a, a * 2, a * a * 2], hint: '正方形の面積 ＝ 1辺 × 1辺…', exp: `${a} × ${a} = ${a * a}（cm²）` });
      return M({ tag: '正方形のまわりの長さ', q: `1辺が ${a}cm の正方形のまわりの長さは何cmですか。`, a: 4 * a, ch: [a * a, 2 * a, 3 * a], hint: '4つの辺の長さは、みんな同じだよ…', exp: `${a} × 4 = ${4 * a}（cm）` });
    }
    if (k === 2) {
      let b = R.int(4, 16), h = R.int(3, 12); if ((b * h) % 2) b++;
      return M({ tag: '三角形の面積', q: `底辺 ${b}cm、高さ ${h}cm の三角形の面積は何cm²ですか。`, a: b * h / 2, ch: [b * h, b + h, b * h / 4 === Math.floor(b * h / 4) ? b * h / 4 : b * h / 2 + 1], hint: '三角形の面積 ＝ 底辺 × 高さ ÷ 2…', exp: `${b} × ${h} ÷ 2 = ${b * h / 2}（cm²）` });
    }
    if (k === 3) {
      const b = R.int(4, 15), h = R.int(3, 12);
      return M({ tag: '平行四辺形の面積', q: `底辺 ${b}cm、高さ ${h}cm の平行四辺形の面積は何cm²ですか。`, a: b * h, ch: [(b * h) % 2 ? b * h + 1 : b * h / 2, b + h, 2 * (b + h)], hint: '平行四辺形の面積 ＝ 底辺 × 高さ…', exp: `${b} × ${h} = ${b * h}（cm²）` });
    }
    if (k === 4) {
      const u = R.int(2, 8), l = R.int(u + 2, 14); let h = R.int(2, 10); if (((u + l) * h) % 2) h++;
      return M({ tag: '台形の面積', q: `上底 ${u}cm、下底 ${l}cm、高さ ${h}cm の台形の面積は何cm²ですか。`, a: (u + l) * h / 2, ch: [(u + l) * h, u * l * h / 2 === Math.floor(u * l * h / 2) ? u * l * h / 2 : u * l * h, (u + l) * h / 2 + h], hint: '台形の面積 ＝（上底 ＋ 下底）× 高さ ÷ 2…', exp: `(${u} + ${l}) × ${h} ÷ 2 = ${(u + l) * h / 2}（cm²）` });
    }
    if (k === 5) {
      const r = R.int(1, 10);
      if (m % 2 === 0) return M({ tag: '円の面積', q: `半径 ${r}cm の円の面積は何cm²ですか。（円周率は 3.14）`, a: num(r * r * 3.14), ch: [num(r * 2 * 3.14), num(r * 3.14), num(r * r * 3.14 * 2)], hint: '円の面積 ＝ 半径 × 半径 × 3.14…', exp: `${r} × ${r} × 3.14 = ${num(r * r * 3.14)}（cm²）` });
      const d = r * 2;
      return M({ tag: '円周の長さ', q: `直径 ${d}cm の円の円周の長さは何cmですか。（円周率は 3.14）`, a: num(d * 3.14), ch: [num(r * 3.14), num(r * r * 3.14), num(d * 2 * 3.14)], hint: '円周 ＝ 直径 × 3.14…', exp: `${d} × 3.14 = ${num(d * 3.14)}（cm）` });
    }
    if (k === 6) {
      if (m % 3 === 2) { const a = R.int(2, 9); return M({ tag: '立方体の体積', q: `1辺が ${a}cm の立方体の体積は何cm³ですか。`, a: a * a * a, ch: [a * a, a * a * 6, a * 3], hint: '立方体の体積 ＝ 1辺 × 1辺 × 1辺…', exp: `${a} × ${a} × ${a} = ${a * a * a}（cm³）` }); }
      const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 12);
      return M({ tag: '直方体の体積', q: `たて ${a}cm、横 ${b}cm、高さ ${c}cm の直方体の体積は何cm³ですか。`, a: a * b * c, ch: [2 * (a * b + b * c + c * a), a * b + c, a + b + c], hint: '直方体の体積 ＝ たて × 横 × 高さ…', exp: `${a} × ${b} × ${c} = ${a * b * c}（cm³）` });
    }
    if (k === 7) {
      if (m % 2 === 0) {
        const A = R.int(30, 85), B = R.int(25, 150 - A), x = 180 - A - B;
        return M({ tag: '三角形の角', q: `三角形の2つの角が ${A}° と ${B}° のとき、残りの角は何度ですか。`, a: x, ch: [360 - A - B, A + B, 180 - A], hint: '三角形の3つの角の和は 180° だよ…', exp: `180 − ${A} − ${B} = ${x}（°）` });
      }
      let A = 90, B = 90, Cc = 90, x = 90;
      for (let t = 0; t < 30; t++) { A = R.int(60, 125); B = R.int(55, 130); Cc = R.int(50, 120); x = 360 - A - B - Cc; if (x >= 45 && x <= 150) break; }
      if (x < 45 || x > 150) { A = 80; B = 100; Cc = 95; x = 85; }
      return M({ tag: '四角形の角', q: `四角形の3つの角が ${A}°、${B}°、${Cc}° のとき、残りの角は何度ですか。`, a: x, ch: [x + 10, x - 10, 180 - A - B + Cc > 0 && 180 - A - B + Cc !== x ? 180 - A - B + Cc : x + 20], hint: '四角形の4つの角の和は 360° だよ…', exp: `360 − ${A} − ${B} − ${Cc} = ${x}（°）` });
    }
    if (k === 8) {
      const T = [
        ['m', 'cm', 100, [2, 3, 4, 5, 7], 1], ['km', 'm', 1000, [2, 3, 5, 6], 1], ['kg', 'g', 1000, [2, 3, 4, 5], 1], ['L', 'dL', 10, [2, 3, 4, 6], 1],
        ['L', 'mL', 1000, [1, 2, 3], 1], ['cm', 'mm', 10, [4, 6, 8, 12], 1], ['時間', '分', 60, [2, 3, 4], 1], ['分', '秒', 60, [2, 3, 5], 1],
        ['m²', 'cm²', 10000, [1, 2, 3], 1], ['cm', 'm', 100, [300, 500, 250, 120], 0], ['g', 'kg', 1000, [3000, 2500, 1500], 0], ['mL', 'L', 1000, [2000, 1500, 4000], 0]
      ];
      const [f, t, r, vs, up] = T[m % T.length]; const v = R.pick(vs); const a = up ? v * r : num(v / r);
      return M({ tag: '単位のかんさん', q: `${v}${f} ＝ □${t}　□に入る数を答えなさい。`, a, ch: up ? [v * r / 10, v * r * 10, v * 10] : [num(v / r * 10), num(v / r / 10), v * r], hint: `1${up ? f : t} ＝ ${r}${up ? t : f} だよ…`, exp: `1${up ? f : t} ＝ ${r}${up ? t : f} だから、${v}${f} ＝ ${a}${t}`, acc: [] });
    }
    const t = m % 3;
    if (t === 0) { const A = R.int(10, 70) * 2; const x = (180 - A) / 2; return M({ tag: '二等辺三角形の角', q: `二等辺三角形で、頂点の角が ${A}° のとき、底角の1つは何度ですか。`, a: x, ch: [180 - A, A / 2, x + 10], hint: '二等辺三角形の2つの底角は等しいよ…', exp: `(180 − ${A}) ÷ 2 = ${x}（°）` }); }
    if (t === 1) { const n = R.pick(i < 100 ? [5, 6, 8] : [9, 10, 12]); const nm = { 5: '正五角形', 6: '正六角形', 8: '正八角形', 9: '正九角形', 10: '正十角形', 12: '正十二角形' }[n]; const x = (n - 2) * 180 / n; return M({ tag: '正多角形の角', q: `${nm}の1つの角の大きさは何度ですか。`, a: x, ch: [360 / n, (n - 2) * 180, x - 10], hint: `${nm}は三角形 ${n - 2} 個に分けられるよ…`, exp: `角の和は 180 × ${n - 2} = ${(n - 2) * 180}°。${(n - 2) * 180} ÷ ${n} = ${x}（°）` }); }
    const A = R.int(20, 160); return M({ tag: '直線と角', q: `一直線を2つの角に分けました。1つが ${A}° のとき、もう1つは何度ですか。`, a: 180 - A, ch: [360 - A, 90 - A > 0 ? 90 - A : A + 10, A], hint: '一直線の角は 180° だよ…', exp: `180 − ${A} = ${180 - A}（°）` });
  };

  // 割合・速さ・平均・比（小5〜小6）
  MG['e-ma-ratio'] = function (i, R) {
    const k = i % 10, m = Math.floor(i / 10);
    if (k === 0) {
      const a = R.int(52, 95), b = R.int(48, 96), c = R.int(50, 98); let d = R.int(46, 94); const s0 = a + b + c + d; d -= s0 % 4; const s = a + b + c + d;
      return M({ tag: '平均', q: `4回のテストの点数は、${a}点、${b}点、${c}点、${d}点でした。平均は何点ですか。`, a: s / 4, ch: [s, s / 4 + 1, Math.round(s / 3)], hint: '平均 ＝ 合計 ÷ 個数…', exp: `(${a} + ${b} + ${c} + ${d}) ÷ 4 = ${s} ÷ 4 = ${s / 4}（点）` });
    }
    if (k === 1) {
      const B = R.pick([20, 25, 40, 50, 80, 200]), r = R.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), P = num(B * r);
      if (!Number.isInteger(B * r)) return MG['e-ma-ratio'](i + 10, R);
      return M({ tag: '割合', q: `定員 ${B}人のバスに ${P}人が乗っています。乗っている人数は、定員の何倍ですか。（割合を小数で答えよう）`, a: num(r), ch: [num(B / P), num(r * 10), num(1 - r)], hint: '割合 ＝ くらべる量 ÷ もとにする量…', exp: `${P} ÷ ${B} = ${num(r)}` });
    }
    if (k === 2) {
      const B = R.pick([200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000]), X = R.pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
      const v = B * X / 100; if (!Number.isInteger(v)) return MG['e-ma-ratio'](i + 10, R);
      return M({ tag: '百分率', q: `${B}円の ${X}% は何円ですか。`, a: v, ch: [B - v, B * X / 10, v + 10], hint: `${X}% は ${num(X / 100)} 倍のことだよ…`, exp: `${B} × ${num(X / 100)} = ${v}（円）` });
    }
    if (k === 3) {
      const B = R.pick([400, 500, 600, 800, 1000, 1200, 1500, 2000, 3000]), X = R.pick([10, 20, 25, 30, 40, 50]);
      const v = B * (100 - X) / 100; if (!Number.isInteger(v)) return MG['e-ma-ratio'](i + 10, R);
      return M({ tag: '割引', q: `${B}円の品物が ${X}%引きで売られています。代金は何円ですか。`, a: v, ch: [B * X / 100, B - X, v + 100], hint: `${X}%引きは、もとの ${100 - X}% のねだんだよ…`, exp: `${B} × ${num((100 - X) / 100)} = ${v}（円）` });
    }
    if (k === 4) {
      const v = R.int(6, 16) * 5, t = R.int(2, 5), d = v * t;
      return M({ tag: '速さ', q: `${d}km の道のりを ${t}時間で走る自動車の速さは、時速何kmですか。`, a: v, ch: [d * t, v + 5, v - 5], hint: '速さ ＝ 道のり ÷ 時間…', exp: `${d} ÷ ${t} = ${v}（時速 ${v}km）` });
    }
    if (k === 5) {
      const v = R.int(6, 18) * 5, t = R.int(4, 25), d = v * t;
      return M({ tag: '道のり', q: `分速 ${v}m で ${t}分間歩くと、何m進みますか。`, a: d, ch: [d + v, d - v, v + t], hint: '道のり ＝ 速さ × 時間…', exp: `${v} × ${t} = ${d}（m）` });
    }
    if (k === 6) {
      const v = R.int(8, 16) * 5, t = R.int(2, 6), d = v * t;
      return M({ tag: '時間', q: `時速 ${v}km の電車が ${d}km 進むのに、何時間かかりますか。`, a: t, ch: [t + 1, t - 1, d * v], hint: '時間 ＝ 道のり ÷ 速さ…', exp: `${d} ÷ ${v} = ${t}（時間）` });
    }
    if (k === 7) {
      const P = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [5, 6], [3, 7], [4, 7], [5, 8]];
      const [p, q] = P[m % P.length]; const g = R.int(2, 9); const a = p * g, b = q * g;
      return M({ tag: '比を簡単にする', q: `${a} : ${b} を、いちばん簡単な整数の比にしなさい。`, a: `${p}:${q}`, ch: [`${q}:${p}`, `${p + 1}:${q + 1}`, g % 2 === 0 ? `${a / 2}:${b / 2}` : `${p * 2}:${q * 2}`], hint: `どちらも ${g} でわれるよ…`, exp: `${a} : ${b} の両方を ${g} でわって、${p} : ${q}` });
    }
    if (k === 8) {
      const [p, q] = R.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]]); const g = R.int(2, 8);
      return M({ tag: '比の利用', q: `${p} : ${q} ＝ ${p * g} : □　□に入る数を答えなさい。`, a: q * g, ch: [q + g, p * g, q * g + q], hint: `${p} を ${g} 倍すると ${p * g} だね…`, exp: `${q} × ${g} = ${q * g}` });
    }
    if (m % 2 === 0) {
      const A = R.pick([2, 3, 4, 5, 6, 8]), u = R.int(6, 30) * 10;
      return M({ tag: '単位量あたりの大きさ', q: `${A}m で ${A * u}円 のリボンがあります。1m あたりのねだんは何円ですか。`, a: u, ch: [A * u * A, u + 10, A * u - A], hint: '1m あたり ＝ 代金 ÷ 長さ…', exp: `${A * u} ÷ ${A} = ${u}（円）` });
    }
    const A = R.pick([2, 3, 4, 5, 6, 8]), u = R.int(12, 90) * 10;
    return M({ tag: '人口密度', q: `面積が ${A}km² の町に ${A * u}人が住んでいます。1km² あたりの人口（人口密度）は何人ですか。`, a: u, ch: [A * u * A, u + 10, u * 10], hint: '人口密度 ＝ 人口 ÷ 面積…', exp: `${A * u} ÷ ${A} = ${u}（人）` });
  };

  Object.assign(EL, { uniq, gcd, frac, fr, num, clean, M, C });
})(SG);

// ================= 国語（小学生） =================
(function (SG) {
  'use strict';
  const KG = SG.kokuGen = SG.kokuGen || {};
  const { uniq, C } = SG.ELEM;
  const J = o => Object.assign({}, o, { a: String(o.a), ch: uniq((o.ch || []).map(String)).filter(c => c !== String(o.a)) });

  // 小学校で習う漢字：熟語|読み|例文（〔 〕が問題の部分）|書きのまちがい
  const KJ = `安心|あんしん|〔安心〕して夜をすごす。|案心,安新,安信
開始|かいし|試合を〔開始〕する。|関始,開仕,開指
世界|せかい|〔世界〕の国々を調べる。|世海,生界,世介
意見|いけん|自分の〔意見〕を発表する。|意険,以見,意検
期待|きたい|みんなの〔期待〕にこたえる。|期侍,期持,気待
練習|れんしゅう|毎日ピアノを〔練習〕する。|連習,練集,練週
温度|おんど|部屋の〔温度〕をはかる。|温土,音度,温渡
宿題|しゅくだい|夕食の前に〔宿題〕をすませる。|宿第,縮題,宿代
銀行|ぎんこう|〔銀行〕にお金をあずける。|銀交,根行,銀向
病院|びょういん|〔病院〕で薬をもらう。|病員,秒院,病陰
運動|うんどう|毎朝〔運動〕をする。|運働,運導,連動
旅行|りょこう|家族で〔旅行〕に出かける。|旅向,族行,旅考
写真|しゃしん|遠足の〔写真〕をとる。|写新,写信,写心
坂道|さかみち|急な〔坂道〕を上る。|板道,反道,坂通
起きる|おきる|朝早く〔起きる〕。|起る,超きる,記きる
感想|かんそう|本を読んだ〔感想〕を書く。|感相,感走,間想
反対|はんたい|その意見に〔反対〕する。|半対,反体,坂対
登山|とざん|夏休みに〔登山〕をする。|登散,発山,登参
改札|かいさつ|駅の〔改札〕を通る。|改礼,改冊,開札
努力|どりょく|目標に向かって〔努力〕する。|奴力,努方,怒力
必要|ひつよう|旅行に〔必要〕な物をそろえる。|心要,必容,必洋
説明|せつめい|道順をくわしく〔説明〕する。|説名,設明,説命
希望|きぼう|将来に〔希望〕をもつ。|希忘,希亡,気望
協力|きょうりょく|みんなで〔協力〕して作る。|共力,協刀,強力
機械|きかい|工場の〔機械〕を動かす。|機会,気械,機戒
冷たい|つめたい|〔冷たい〕水を飲む。|冷い,令たい,泠たい
結果|けっか|テストの〔結果〕を見る。|結課,決果,結菓
季節|きせつ|〔季節〕が春から夏に変わる。|季説,李節,期節
景色|けしき|山の上から美しい〔景色〕を見る。|景式,影色,景織
失敗|しっぱい|〔失敗〕をおそれずに挑戦する。|失則,矢敗,失杯
健康|けんこう|〔健康〕に気をつける。|建康,健庫,健行
印刷|いんさつ|学級新聞を〔印刷〕する。|印制,印殺,却刷
興味|きょうみ|科学に〔興味〕がある。|興未,与味,興見
経験|けいけん|貴重な〔経験〕をする。|経検,径験,経険
規則|きそく|学校の〔規則〕を守る。|規側,規測,現則
準備|じゅんび|運動会の〔準備〕をする。|準借,順備,準美
責任|せきにん|係の仕事に〔責任〕をもつ。|貴任,責認,積任
資料|しりょう|調べ学習の〔資料〕を集める。|資科,姿料,資量
判断|はんだん|正しく〔判断〕する。|判段,半断,判談
豊か|ゆたか|〔豊か〕な自然にめぐまれる。|豊な,農か,豊たか
確かめる|たしかめる|答えを〔確かめる〕。|確める,確しかめる,碓かめる
貿易|ぼうえき|外国と〔貿易〕をする。|貿益,賀易,貿役
増える|ふえる|町の人口が〔増える〕。|増る,僧える,憎える
宇宙|うちゅう|〔宇宙〕の広さにおどろく。|宇由,字宙,宇注
憲法|けんぽう|日本国〔憲法〕について学ぶ。|健法,憲方,検法
誕生|たんじょう|妹の〔誕生〕日を祝う。|誕正,延生,誕成
尊敬|そんけい|先生を〔尊敬〕する。|尊警,導敬,尊軽
簡単|かんたん|〔簡単〕な問題からとく。|簡短,間単,管単
預ける|あずける|駅に荷物を〔預ける〕。|預る,予ける,領ける
秘密|ひみつ|二人だけの〔秘密〕を守る。|秘蜜,必密,泌密
将来|しょうらい|〔将来〕の夢を話す。|将未,奨来,将末
演奏|えんそう|みんなの前でピアノを〔演奏〕する。|演送,寅奏,演走
署名|しょめい|書類に〔署名〕する。|暑名,著名,署命
臨時|りんじ|〔臨時〕のニュースが流れる。|臨持,隣時,臨次
収納|しゅうのう|〔収納〕スペースを増やす。|収能,集納,収脳
展覧会|てんらんかい|絵の〔展覧会〕を見に行く。|展覧回,展乱会,転覧会`.split('\n').map(l => { const [w, r, s, x] = l.split('|'); return { w, r, s, x: x.split(',') }; });

  const DAK = { か: 'が', き: 'ぎ', く: 'ぐ', け: 'げ', こ: 'ご', さ: 'ざ', し: 'じ', す: 'ず', せ: 'ぜ', そ: 'ぞ', た: 'だ', て: 'で', と: 'ど', は: 'ば', ひ: 'び', ふ: 'ぶ', へ: 'べ', ほ: 'ぼ' };
  const UNDAK = {}; Object.keys(DAK).forEach(k => { UNDAK[DAK[k]] = k; });
  const ROW = {}; ['かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'らりるれろ', 'がぎぐげご', 'ざじずぜぞ', 'ばびぶべぼ'].forEach(r => { [...r].forEach(c => { ROW[c] = r; }); });
  // 読みのまちがい（にごる・のばす・小さい「っ」など）
  function readWrongs(r, R) {
    const out = new Set(); const a = [...r];
    R.shuffle(a.map((c, k) => k)).forEach(k => { const c = a[k]; const t = DAK[c] || UNDAK[c]; if (t && out.size < 2) { const b = a.slice(); b[k] = t; out.add(b.join('')); } });
    if (/ょう|ゅう/.test(r)) out.add(r.replace(/ょう/, 'ょ').replace(/ゅう/, 'ゅ'));
    else if (/ょ|ゅ/.test(r)) out.add(r.replace(/ょ(?!う)/, 'ょう'));
    if (r.includes('っ')) out.add(r.replace('っ', 'つ'));
    out.delete(r); if (out.size < 3 && /[ゃゅょ]/.test(r)) out.add(r.replace(/[ゃゅょ]/, ''));
    if (/えい|けい|せい|てい|めい/.test(r)) out.add(r.replace(/([えけせてめ])い/, '$1'));
    // 同じ行の別の音にかえる（例：かいし → かいさ）
    let guard = 0;
    while (out.size < 3 && guard++ < 30) {
      const ks = a.map((c, k) => k).filter(k => ROW[a[k]] && !(k + 1 < a.length && /[ゃゅょ]/.test(a[k + 1])));
      if (!ks.length) break;
      const k = R.pick(ks); const c = R.pick([...ROW[a[k]]].filter(x => x !== a[k])); const b = a.slice(); b[k] = c; out.add(b.join(''));
    }
    const same = KJ.filter(e => e.r.length === r.length && e.r !== r).map(e => e.r);
    R.shuffle(same).forEach(x => { if (out.size < 3) out.add(x); });
    return [...out].filter(x => x !== r).slice(0, 3);
  }
  SG.ELEM.readWrongs = readWrongs;
  KG['e-ja-kanji'] = function (i, R) {
    const n = KJ.length, e = KJ[i % n];
    if (i < n) return J({ tag: '漢字の読み', inp: 'kana', q: `次の――線部の読みを、ひらがなで答えなさい。\n${e.s}`, a: e.r, ch: readWrongs(e.r, R), hint: `最初の文字は「${e.r[0]}」だよ…`, exp: `${e.w}（${e.r}）` });
    const kata = e.r.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
    return J({ tag: '漢字の書き', mode: 'choice', q: `次の――線部のカタカナを、漢字で書くとどれですか。\n${e.s.replace(`〔${e.w}〕`, `〔${kata}〕`)}`, a: e.w, ch: e.x, hint: '形がにている漢字に気をつけよう…', exp: `${kata} → ${e.w}` });
  };
  KG['e-ja-kanji'].count = KJ.length * 2;

  // 言葉のきまり
  const KOTO = [['さるも木から落ちる', '名人でも失敗することがある'], ['石の上にも三年', 'しんぼう強く続ければ、いつか成功する'], ['急がば回れ', '急ぐときほど、安全で確かな方法をとるほうがよい'], ['ちりも積もれば山となる', '小さなものでも、積み重なれば大きなものになる'],
    ['ねこに小判', '価値がわからない人に、よいものをあたえてもむだである'], ['花よりだんご', '見た目の美しさより、実際に役に立つもののほうがよい'], ['百聞は一見にしかず', '何度も聞くより、一度自分の目で見るほうがよくわかる'], ['七転び八起き', '何度失敗しても、くじけずに立ち上がる'],
    ['早起きは三文の徳', '朝早く起きると、何かよいことがある'], ['馬の耳に念仏', '人の意見や忠告を聞き流して、まったく効き目がない'], ['灯台もと暗し', '身近なことは、かえって気づきにくい'], ['備えあれば憂いなし', 'ふだんから準備しておけば、いざというときも心配がない'],
    ['三人寄れば文殊の知恵', '一人では思いつかなくても、三人集まればよい考えが出る'], ['雨降って地固まる', 'もめごとのあとは、かえって物事がよくまとまる'], ['二兎を追う者は一兎をも得ず', '二つのことを同時にしようとすると、どちらもうまくいかない']];
  const KANYO = [['頭が上がらない', '相手に引け目があって、対等にふるまえない'], ['顔が広い', '知り合いが多い'], ['口がかたい', '秘密をむやみに人に話さない'], ['手を焼く', 'あつかいに困る'], ['目を丸くする', 'おどろいて目を大きく見開く'], ['耳が痛い', '自分の弱点を言われて、聞くのがつらい'],
    ['鼻が高い', 'ほこらしく思う'], ['足を洗う', 'よくない仕事や行いをやめる'], ['首を長くする', '今か今かと待ちこがれる'], ['肩を持つ', '味方をする'], ['手を貸す', '手伝う'], ['歯が立たない', '相手が強すぎて、とてもかなわない']];
  // 主語・述語：[文節の列, 主語の位置, 述語の位置]
  const SV = [[['妹が', '公園で', '元気に', '走る。'], 0, 3], [['大きな', '犬が', '庭で', 'ほえた。'], 1, 3], [['ぼくは', '毎朝', '牛乳を', '飲む。'], 0, 3], [['空が', 'とても', '青い。'], 0, 2], [['この', '花は', 'とても', 'きれいだ。'], 1, 3],
    [['先生が', '黒板に', '字を', '書いた。'], 0, 3], [['きのう', '弟は', '学校を', '休んだ。'], 1, 3], [['白い', '雲が', 'ゆっくり', '流れる。'], 1, 3], [['わたしの', '夢は', '医者だ。'], 1, 2], [['兄も', 'サッカーが', '好きだ。'], 0, 2]];
  // つなぎ言葉（接続語）：[文, 答え, まちがい]
  const CONJ = [['雨がふった。〔　〕、遠足は中止になった。', 'だから', ['しかし', 'それとも', 'ところで']], ['一生けんめい走った。〔　〕、バスに間に合わなかった。', 'しかし', ['だから', 'そして', 'つまり']], ['ご飯にしますか。〔　〕、パンにしますか。', 'それとも', ['だから', 'しかし', 'すると']],
    ['ドアをノックした。〔　〕、中から返事があった。', 'すると', ['しかし', 'それとも', 'なぜなら']], ['顔をあらった。〔　〕、歯をみがいた。', 'そして', ['しかし', 'それとも', 'なぜなら']], ['今日は休みます。〔　〕、熱があるからです。', 'なぜなら', ['だから', 'それとも', 'そして']],
    ['宿題が終わった。〔　〕、テレビを見よう。', 'では', ['しかし', 'なぜなら', 'それとも']], ['父の母、〔　〕祖母は八十さいです。', 'つまり', ['しかし', 'それとも', 'だから']]];
  const BUSHU = [['話・語・読', 'ごんべん'], ['池・海・泳', 'さんずい'], ['林・板・柱', 'きへん'], ['作・休・体', 'にんべん'], ['花・草・茶', 'くさかんむり'], ['空・究・窓', 'あなかんむり'], ['道・近・遠', 'しんにょう'], ['時・明・曜', 'ひへん'], ['紙・線・絵', 'いとへん'], ['持・投・拾', 'てへん'], ['間・開・閉', 'もんがまえ'], ['国・図・園', 'くにがまえ']];
  const TAIGI = [['増加', '減少'], ['賛成', '反対'], ['成功', '失敗'], ['原因', '結果'], ['出発', '到着'], ['安全', '危険'], ['集合', '解散'], ['開始', '終了'], ['前進', '後退'], ['入口', '出口'], ['上流', '下流']];
  const ROMA = [['sakura', 'さくら'], ['tokei', 'とけい'], ['kingyo', 'きんぎょ'], ['kitte', 'きって'], ['tegami', 'てがみ'], ['umibe', 'うみべ'], ['yasai', 'やさい'], ['kaeru', 'かえる'], ['nezumi', 'ねずみ'], ['tanpopo', 'たんぽぽ']];
  const W = [];
  KOTO.forEach(([k, m]) => { W.push(R => J({ tag: 'ことわざ', mode: 'choice', q: `次のことわざの意味として正しいものを選びなさい。\n「${k}」`, a: m, ch: R.sample(KOTO.filter(x => x[0] !== k).map(x => x[1]), 3), hint: 'ことばの様子を思いうかべてみよう…', exp: `${k}：${m}` })); });
  KANYO.forEach(([k, m]) => { W.push(R => J({ tag: '慣用句', mode: 'choice', q: `次の慣用句の意味として正しいものを選びなさい。\n「${k}」`, a: m, ch: R.sample(KANYO.filter(x => x[0] !== k).map(x => x[1]), 3), hint: '体の部分を使った慣用句だよ…', exp: `${k}：${m}` })); });
  SV.forEach(([p, s, v]) => {
    W.push(R => J({ tag: '主語', mode: 'choice', q: `次の文の主語を選びなさい。\n${p.join('　')}`, a: p[s], ch: p.filter((x, k) => k !== s), hint: '「何が・だれが」にあたる言葉だよ…', exp: `主語は「${p[s]}」、述語は「${p[v]}」` }));
    W.push(R => J({ tag: '述語', mode: 'choice', q: `次の文の述語を選びなさい。\n${p.join('　')}`, a: p[v], ch: p.filter((x, k) => k !== v), hint: '「どうする・どんなだ・何だ」にあたる言葉で、文の終わりにあることが多いよ…', exp: `述語は「${p[v]}」、主語は「${p[s]}」` }));
  });
  CONJ.forEach(([s, a, w]) => { W.push(R => J({ tag: 'つなぎ言葉', mode: 'choice', q: `〔　〕に入るつなぎ言葉を選びなさい。\n${s}`, a, ch: w, hint: '前と後ろの文が、どんな関係かを考えよう…', exp: s.replace('〔　〕', `〔${a}〕`) })); });
  BUSHU.forEach(([k, b]) => { W.push(R => J({ tag: '部首', mode: 'choice', q: `次の漢字に共通する部首の名前を選びなさい。\n${k}`, a: b, ch: R.sample(BUSHU.filter(x => x[1] !== b).map(x => x[1]), 3), hint: '漢字のどの部分が同じか見てみよう…', exp: `${k} → ${b}` })); });
  TAIGI.forEach(([a, b], k) => { const [x, y] = k % 2 ? [b, a] : [a, b]; W.push(R => J({ tag: '反対の意味の言葉', mode: 'choice', q: `「${x}」と反対の意味の言葉を選びなさい。`, a: y, ch: R.sample(TAIGI.filter(t => t[0] !== a).map(t => t[k % 2 ? 0 : 1]), 3), hint: '意味が反対になる組み合わせを考えよう…', exp: `${x} ⇔ ${y}` })); });
  ROMA.forEach(([ro, hi]) => {
    W.push(R => J({ tag: 'ローマ字', inp: 'kana', q: `次のローマ字を、ひらがなで書きなさい。\n${ro}`, a: hi, ch: R.sample(ROMA.filter(x => x[1] !== hi).map(x => x[1]), 3), hint: '子音と母音を組み合わせて読もう…', exp: `${ro} → ${hi}` }));
    W.push(R => J({ tag: 'ローマ字', mode: 'choice', q: `「${hi}」をローマ字で書くとどれですか。`, a: ro, ch: R.sample(ROMA.filter(x => x[0] !== ro).map(x => x[0]), 3), hint: 'つまる音（っ）は、次の子音を2つ重ねるよ…', exp: `${hi} → ${ro}` }));
  });
  KG['e-ja-word'] = function (i, R) { return W[i % W.length](R); };
  KG['e-ja-word'].count = W.length;
})(SG);

// ================= 英語（小学生） =================
(function (SG) {
  'use strict';
  const EG = SG.engGen = SG.engGen || {};
  const { uniq } = SG.ELEM;
  const E = o => Object.assign({}, o, { a: String(o.a), ch: uniq((o.ch || []).map(String)).filter(c => c !== String(o.a)) });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // 英単語：分類|英語|日本語（1行ずつ）
  const WD = `色|red|赤
色|blue|青
色|yellow|黄色
色|green|緑
色|black|黒
色|white|白
色|pink|ピンク
色|purple|むらさき
色|brown|茶色
数|one|1
数|three|3
数|five|5
数|seven|7
数|eight|8
数|ten|10
数|eleven|11
数|twelve|12
数|twenty|20
数|fifteen|15
曜日|Sunday|日曜日
曜日|Monday|月曜日
曜日|Tuesday|火曜日
曜日|Wednesday|水曜日
曜日|Thursday|木曜日
曜日|Friday|金曜日
曜日|Saturday|土曜日
月|January|1月
月|February|2月
月|March|3月
月|April|4月
月|May|5月
月|June|6月
月|July|7月
月|August|8月
月|September|9月
月|October|10月
月|November|11月
月|December|12月
動物|dog|犬
動物|cat|ねこ
動物|bird|鳥
動物|rabbit|うさぎ
動物|bear|くま
動物|monkey|さる
動物|elephant|ぞう
動物|fish|魚
動物|horse|馬
動物|lion|ライオン
食べ物|apple|りんご
食べ物|banana|バナナ
食べ物|egg|たまご
食べ物|milk|牛乳
食べ物|bread|パン
食べ物|rice|ご飯
食べ物|water|水
食べ物|cake|ケーキ
食べ物|tomato|トマト
食べ物|orange|オレンジ
学校|book|本
学校|pencil|えんぴつ
学校|eraser|消しゴム
学校|desk|机
学校|teacher|先生
学校|student|生徒
学校|school|学校
学校|music|音楽
学校|math|算数
学校|science|理科
家族|mother|母
家族|father|父
家族|sister|姉・妹
家族|brother|兄・弟
家族|friend|友だち
天気|sunny|晴れの
天気|rainy|雨の
天気|cloudy|くもりの
天気|snowy|雪の
動作|run|走る
動作|swim|泳ぐ
動作|eat|食べる
動作|drink|飲む
動作|study|勉強する
動作|like|好きである
動作|go|行く
動作|sing|歌う
動作|dance|おどる
動作|cook|料理する
様子|big|大きい
様子|small|小さい
様子|happy|うれしい
様子|hot|暑い
様子|cold|寒い
様子|cute|かわいい
様子|fast|速い
様子|new|新しい`.split('\n').map(l => { const [c, en, ja] = l.split('|'); return { c, en, ja }; });
  const pickSame = (w, k, get, R) => { const same = R.shuffle(WD.filter(x => x !== w && x.c === w.c)); const rest = R.shuffle(WD.filter(x => x.c !== w.c)); return uniq(same.concat(rest).map(get)).filter(v => v !== get(w)).slice(0, k); };
  EG['e-en-word'] = function (i, R) {
    const n = WD.length, w = WD[i % n];
    if (i < n) return E({ tag: `英単語（${w.c}）`, mode: 'choice', q: `次の英語の意味を選びなさい。\n${w.en}`, a: w.ja, ch: pickSame(w, 3, x => x.ja, R), hint: `「${w.c}」を表す言葉だよ…`, exp: `${w.en}：${w.ja}` });
    return E({ tag: `英単語（${w.c}）`, inp: 'en', q: `「${w.ja}」を英語で書きなさい。`, a: w.en, ch: pickSame(w, 3, x => x.en, R), hint: `最初の文字は「${w.en[0]}」だよ…`, exp: `${w.ja}：${w.en}` });
  };
  EG['e-en-word'].count = WD.length * 2;

  // 英語の表現：[場面, 英語, [まちがい]]
  const SCENE = [['初めて会った人に「はじめまして」', 'Nice to meet you.', ['See you.', 'Good night.', "I'm sorry."]], ['朝のあいさつ', 'Good morning.', ['Good night.', 'Good evening.', 'Goodbye.']],
    ['お礼を言う', 'Thank you.', ["I'm sorry.", 'Excuse me.', 'Here you are.']], ['あやまる', "I'm sorry.", ['Thank you.', 'Nice to meet you.', "You're welcome."]],
    ['相手の名前をたずねる', "What's your name?", ['How old are you?', 'Where are you from?', 'How are you?']], ['相手の年れいをたずねる', 'How old are you?', ["What's your name?", 'How much is it?', 'What time is it?']],
    ['相手の調子をたずねる', 'How are you?', ['Who are you?', 'How old are you?', 'Where are you?']], ['誕生日をたずねる', 'When is your birthday?', ['What is your birthday?', 'Where is your birthday?', 'How old are you?']],
    ['出身をたずねる', 'Where are you from?', ['What are you from?', 'When are you from?', 'Who are you?']], ['時刻をたずねる', 'What time is it?', ['How much is it?', 'What day is it?', 'How old is it?']],
    ['曜日をたずねる', 'What day is it today?', ['What time is it?', 'What is it?', 'How is it today?']], ['ねだんをたずねる', 'How much is it?', ['How many is it?', 'What time is it?', 'Where is it?']],
    ['場所をたずねる（駅はどこ？）', 'Where is the station?', ['What is the station?', 'Who is the station?', 'When is the station?']], ['物をわたすとき「はい、どうぞ」', 'Here you are.', ['Thank you.', 'Excuse me.', 'Me, too.']],
    ['別れるとき「またね」', 'See you.', ['Nice to meet you.', 'Good morning.', 'Here you are.']], ['友だちをさそう「いっしょにサッカーをしよう」', "Let's play soccer.", ['I play soccer.', 'Do you play soccer?', 'I like soccer.']],
    ['自分ができることを言う「わたしは泳げます」', 'I can swim.', ['I like swim.', 'I am swim.', 'Can I swim?']], ['行きたい国を言う「イタリアに行きたい」', 'I want to go to Italy.', ['I went to Italy.', 'I like Italy.', 'I can go to Italy.']],
    ['なりたいものを言う「医者になりたい」', 'I want to be a doctor.', ['I am a doctor.', 'I like doctors.', 'I can be a doctor.']], ['ほしいものを注文する「ピザがほしいです」', "I'd like pizza.", ['I like pizza.', "I'm pizza.", 'I eat pizza.']]];
  // 質問と答え：[質問, 答え, [まちがい]]
  const QA = [['Do you like dogs?（はい）', 'Yes, I do.', ['Yes, I am.', 'No, I don\'t.', 'Yes, I can.']], ['Can you swim?（いいえ）', "No, I can't.", ['No, I don\'t.', 'Yes, I can.', 'No, I am not.']],
    ['What sport do you like?', 'I like soccer.', ['I am soccer.', 'Yes, I do.', 'I can soccer.']], ['Where do you live?', 'I live in Nara.', ['I am Nara.', 'I like Nara.', 'Yes, I live.']],
    ['When is your birthday?', 'My birthday is May 5th.', ['I am 11 years old.', 'It is sunny.', 'I like May.']], ['How old are you?', "I'm eleven years old.", ["I'm fine, thank you.", 'My name is Ken.', 'I like eleven.']],
    ['How are you?', "I'm fine, thank you.", ["I'm eleven.", 'My name is Yuki.', 'Yes, I am.']], ['What time do you get up?', 'I get up at six.', ['I go to bed at nine.', 'It is Monday.', 'I like six.']],
    ['How is the weather?', "It's sunny.", ['It is Monday.', "It's three o'clock.", 'I like it.']], ['What do you want to be?', 'I want to be a teacher.', ['I like teachers.', 'I am a student.', 'Yes, I do.']]];
  // 英語 → 日本語
  const MEAN = [['Go straight.', 'まっすぐ行ってください。', ['右に曲がってください。', '左に曲がってください。', '止まってください。']], ['Turn right.', '右に曲がってください。', ['左に曲がってください。', 'まっすぐ行ってください。', 'もどってください。']],
    ['Turn left at the corner.', 'その角を左に曲がってください。', ['その角を右に曲がってください。', 'その角まで走ってください。', 'その角で待ってください。']], ["I'm hungry.", 'おなかがすいた。', ['のどがかわいた。', 'ねむい。', 'つかれた。']],
    ['This is my friend, Ken.', 'こちらは友だちのケンです。', ['わたしはケンです。', 'ケンは先生です。', 'こちらはわたしの兄のケンです。']], ['He is good at singing.', '彼は歌うことが得意です。', ['彼は歌うことが好きです。', '彼は歌がへたです。', '彼は歌手です。']],
    ['I went to the beach.', 'わたしは海辺に行きました。', ['わたしは海辺に行きたいです。', 'わたしは海辺が好きです。', 'わたしは海辺に住んでいます。']], ['I enjoyed swimming.', 'わたしは泳ぐことを楽しみました。', ['わたしは泳ぐことが好きです。', 'わたしは泳げます。', 'わたしは泳ぎたいです。']],
    ['It was fun.', '楽しかったです。', ['楽しいです。', '楽しみです。', 'つまらなかったです。']], ['She can play the piano.', '彼女はピアノをひくことができます。', ['彼女はピアノが好きです。', '彼女はピアノをひきました。', '彼女はピアノを持っています。']]];
  // ならべかえ：[日本語, 語の順]
  const ORD = [['わたしはりんごが好きです。', ['I', 'like', 'apples'], '.'], ['あなたは泳げますか。', ['Can', 'you', 'swim'], '?'], ['わたしはテニスをします。', ['I', 'play', 'tennis'], '.'],
    ['あなたはねこが好きですか。', ['Do', 'you', 'like', 'cats'], '?'], ['わたしは日本に住んでいます。', ['I', 'live', 'in', 'Japan'], '.'], ['わたしは先生になりたいです。', ['I', 'want', 'to', 'be', 'a', 'teacher'], '.'],
    ['これはわたしのえんぴつです。', ['This', 'is', 'my', 'pencil'], '.'], ['彼はサッカーが得意です。', ['He', 'is', 'good', 'at', 'soccer'], '.']];
  const T = [];
  SCENE.forEach(([s, a, w]) => T.push(R => E({ tag: '英語の表現', mode: 'choice', q: `次の場面で使う英語として正しいものを選びなさい。\n${s}`, a, ch: w, hint: '場面を思いうかべて考えよう…', exp: `${s} → ${a}` })));
  QA.forEach(([q, a, w]) => T.push(R => E({ tag: '質問と答え', mode: 'choice', q: `次の質問への答えとして正しいものを選びなさい。\n${q}`, a, ch: w, hint: '質問のはじめの言葉（Do / Can / What / Where など）に注目しよう…', exp: `${q.replace(/（.*）/, '')} → ${a}` })));
  MEAN.forEach(([en, ja, w]) => T.push(R => E({ tag: '英語の意味', mode: 'choice', q: `次の英語の意味として正しいものを選びなさい。\n${en}`, a: ja, ch: w, hint: '知っている単語から考えよう…', exp: `${en}：${ja}` })));
  ORD.forEach(([ja, tk, end]) => T.push(R => { const sent = cap(tk.join(' ') + end); const sw = tk.slice(); const k = R.int(0, sw.length - 2); [sw[k], sw[k + 1]] = [sw[k + 1], sw[k]]; return E({ tag: '語のならべかえ', inp: 'en', w: 'order', order: tk.slice(), q: `日本語に合うように、語をならべかえなさい。\n${ja}`, a: sent, ch: [cap(sw.join(' ') + end)], hint: `「${tk[0]}」から始まる文だよ…`, exp: sent }); }));
  EG['e-en-talk'] = function (i, R) { return T[i % T.length](R); };
  EG['e-en-talk'].count = T.length;
})(SG);

// ================= 理科・社会（小学生）の共通 =================
(function (SG) {
  'use strict';
  const { uniq } = SG.ELEM;
  // 知識問題：[問題, 答え, [まちがい], 分野, 解説, 読み（あれば記述でも答えられる）]
  SG.ELEM.facts = function (list) {
    const F = list.map(f => R => {
      const [q, a, ch, tag, exp, acc] = f;
      const o = { q, a: String(a), ch: R.shuffle(uniq(ch.map(String)).filter(c => c !== String(a))).slice(0, 3), tag, exp: exp || `答え：${a}`, hint: f[6] || `「${tag}」で学んだことを思い出そう…` };
      if (acc) { o.inp = 'kana'; o.acc = [].concat(acc); } else o.mode = 'choice';
      return o;
    });
    const g = (i, R) => F[i % F.length](R);
    g.count = F.length; g.list = list;
    return g;
  };
})(SG);

// ================= 理科（小学生） =================
(function (SG) {
  'use strict';
  const SCG = SG.sciGen = SG.sciGen || {};
  const F = SG.ELEM.facts;
  SCG['e-sc-life'] = F([
    ['こん虫の体は、頭・むね・はらの3つに分かれています。あしは何本ありますか。', '6本', ['4本', '8本', '10本'], 'こん虫', 'こん虫のあしは6本で、すべてむねについている。'],
    ['こん虫のあしは、体のどの部分についていますか。', 'むね', ['頭', 'はら', '頭とはら'], 'こん虫', 'こん虫のあしやはねは、むねについている。'],
    ['クモのあしは何本ありますか。', '8本', ['6本', '4本', '10本'], 'こん虫', 'クモはあしが8本で、こん虫のなかまではない。'],
    ['モンシロチョウの育ち方の順番として正しいものはどれですか。', 'たまご → よう虫 → さなぎ → 成虫', ['たまご → さなぎ → よう虫 → 成虫', 'よう虫 → たまご → さなぎ → 成虫', 'たまご → よう虫 → 成虫'], 'こん虫', 'チョウは、さなぎになってから成虫になる。'],
    ['さなぎにならずに成虫になるこん虫はどれですか。', 'バッタ', ['モンシロチョウ', 'カブトムシ', 'テントウムシ'], 'こん虫', 'バッタやトンボ、セミは、さなぎにならない。'],
    ['種子が発芽するのに必要な3つの条件はどれですか。', '水・空気・適当な温度', ['水・日光・肥料', '日光・土・空気', '水・土・肥料'], '植物', '発芽には、水・空気・適当な温度が必要。日光や肥料は、発芽には必要ない。'],
    ['でんぷんがあるかを調べるときに使う薬品はどれですか。', 'ヨウ素液', ['石灰水', 'BTB液', '食塩水'], '植物', 'ヨウ素液は、でんぷんがあると青むらさき色に変わる。', 'ようそえき'],
    ['でんぷんにヨウ素液をつけると、何色に変わりますか。', '青むらさき色', ['赤色', '黄色', '白色'], '植物', 'でんぷん ＋ ヨウ素液 → 青むらさき色。'],
    ['植物の体から、水が水蒸気となって出ていくことを何といいますか。', '蒸散', ['光合成', '呼吸', '発芽'], '植物', '水は主に葉の気こうから水蒸気として出ていく。これを蒸散という。', 'じょうさん'],
    ['植物が日光を受けて、でんぷんをつくるときに取り入れる気体はどれですか。', '二酸化炭素', ['酸素', 'ちっ素', '水素'], '植物', '植物は日光を受けて、二酸化炭素と水からでんぷんをつくり、酸素を出す。'],
    ['花の中で、花粉をつくるところはどこですか。', 'おしべ', ['めしべ', 'がく', '花びら'], '植物', 'おしべの先で花粉がつくられる。'],
    ['めしべの先に花粉がつくことを何といいますか。', '受粉', ['発芽', '蒸散', '成長'], '植物', '受粉すると、めしべのもとがふくらんで実ができる。', 'じゅふん'],
    ['1つの株に、おばなとめばなが別々にさく植物はどれですか。', 'カボチャ', ['アサガオ', 'アブラナ', 'ホウセンカ'], '植物', 'カボチャやヘチマには、おばなとめばながある。'],
    ['メダカのおすとめすの見分け方で、せびれに切れこみがあるのはどちらですか。', 'おす', ['めす', '両方', 'どちらにもない'], '生命', 'おすは、せびれに切れこみがあり、しりびれが平行四辺形に近い形。'],
    ['人の子どもは、母親の体内でおよそ何週間育ってから生まれますか。', '約38週', ['約10週', '約20週', '約52週'], '生命', '人は、母親の子宮の中で約38週育ってから生まれる。'],
    ['母親の体内で、子どもが育つところを何といいますか。', '子宮', ['胃', '心臓', '肺'], '生命', '子どもは子宮の中で育つ。', 'しきゅう'],
    ['子宮の中の子どもと母親をつなぎ、養分などを受け取る管を何といいますか。', 'へそのお', ['気管', '食道', '血管'], '生命', 'たいばんとへそのおを通して、母親から養分を受け取る。'],
    ['吸った空気から、酸素を血液に取り入れるところはどこですか。', '肺', ['心臓', '胃', 'かん臓'], '人の体', '肺で酸素を取り入れ、二酸化炭素を出す。', 'はい'],
    ['血液を全身に送り出す、ポンプのようなはたらきをするところはどこですか。', '心臓', ['肺', 'じん臓', '小腸'], '人の体', '心臓は、規則正しく動いて血液を送り出す。', 'しんぞう'],
    ['食べ物が消化されてできた養分を、主に吸収するところはどこですか。', '小腸', ['大腸', '胃', '食道'], '人の体', '養分は主に小腸で吸収される。', 'しょうちょう'],
    ['血液中の不要なものをこし出して、にょうをつくるところはどこですか。', 'じん臓', ['かん臓', '心臓', '肺'], '人の体', 'じん臓で、にょうがつくられる。'],
    ['口の中で、食べ物の消化を助ける液を何といいますか。', 'だ液', ['胃液', 'あせ', 'にょう'], '人の体', 'だ液は、でんぷんを別のものに変える。', 'だえき'],
    ['ご飯つぶにだ液を混ぜてしばらく置き、ヨウ素液をつけるとどうなりますか。', '色は変わらない', ['青むらさき色になる', '赤色になる', '白くにごる'], '人の体', 'だ液のはたらきで、でんぷんが別のものに変わったため。'],
    ['骨と骨のつなぎ目で、曲げることができるところを何といいますか。', '関節', ['筋肉', '神経', '血管'], '人の体', 'ひじやひざは関節で曲がる。', 'かんせつ'],
    ['うでを曲げるとき、うでの内側の筋肉はどうなりますか。', 'ちぢむ', ['ゆるむ', 'のびる', '変わらない'], '人の体', '内側の筋肉がちぢみ、外側の筋肉がゆるむと、うでが曲がる。'],
    ['生き物どうしの「食べる・食べられる」のつながりを何といいますか。', '食物連鎖', ['光合成', '呼吸', '蒸散'], '生命', '植物 → 草食動物 → 肉食動物 のようにつながっている。', 'しょくもつれんさ'],
    ['植物も動物も、生きるために酸素を取り入れて二酸化炭素を出しています。このはたらきを何といいますか。', '呼吸', ['光合成', '蒸散', '消化'], '生命', '呼吸は、植物も動物も一日中している。', 'こきゅう'],
    ['カエルは、冬の間どのようにしてすごしますか。', '土の中などで冬眠する', ['南の国へわたる', 'さなぎで冬をこす', '水面でたまごを産む'], '季節', 'カエルやヘビは、冬は土の中などでじっとしている（冬眠）。'],
    ['ツバメは、秋から冬になるとどうしますか。', '南の国へわたる', ['土の中で冬眠する', 'さなぎで冬をこす', '木の中でじっとしている'], '季節', 'ツバメは春に日本に来て、秋には南の国へわたる。'],
    ['けんび鏡で観察するとき、はじめは倍率をどうしますか。', 'いちばん低くする', ['いちばん高くする', '中くらいにする', 'どれでもよい'], '観察', 'はじめは低い倍率で、見たいものを真ん中に入れてから倍率を上げる。'],
    ['池や川の水の中にいる、小さな生き物はどれですか。', 'ミジンコ', ['メダカ', 'ザリガニ', 'カエル'], '生命', 'ミジンコやゾウリムシは、メダカの食べ物になる。'],
    ['植物の根から吸い上げられた水の通り道を調べるとき、植物を何にさしておきますか。', '色水', ['食塩水', '石灰水', 'ヨウ素液'], '植物', '色水を吸わせて切ると、水の通り道が赤くそまって見える。']
  ]);
  SCG['e-sc-matter'] = F([
    ['磁石につくものはどれですか。', '鉄のくぎ', ['アルミニウムのかん', '10円玉（銅）', 'ガラスのコップ'], '磁石', '磁石につくのは鉄など。アルミニウムや銅はつかない。'],
    ['磁石の同じ極どうしを近づけると、どうなりますか。', 'しりぞけ合う', ['引き合う', '何も起こらない', 'くっついてはなれない'], '磁石', '同じ極はしりぞけ合い、ちがう極は引き合う。'],
    ['方位磁針のN極は、どの方位をさしますか。', '北', ['南', '東', '西'], '磁石', 'N極は北、S極は南をさして止まる。'],
    ['電気を通すものはどれですか。', '鉄', ['紙', 'プラスチック', 'ゴム'], '電気', '金属は電気を通す。'],
    ['かん電池2個を直列つなぎにすると、1個のときにくらべて豆電球の明るさはどうなりますか。', '明るくなる', ['暗くなる', '変わらない', 'つかなくなる'], '電気', '直列つなぎは、流れる電流が大きくなる。'],
    ['かん電池2個を並列つなぎにすると、1個のときにくらべて豆電球の明るさはどうなりますか。', 'ほとんど変わらない', ['明るくなる', '暗くなる', 'つかなくなる'], '電気', '並列つなぎは、明るさは1個のときとほぼ同じで、長持ちする。'],
    ['かん電池の向きを反対にすると、モーターの回る向きはどうなりますか。', '反対になる', ['変わらない', '止まる', '速くなる'], '電気', '電流の向きが反対になるので、回る向きも反対になる。'],
    ['電磁石を強くする方法はどれですか。', 'コイルの巻き数を増やす', ['コイルの巻き数を減らす', '電流を弱くする', '鉄しんをぬく'], '電気', '巻き数を増やす・電流を大きくすると、電磁石は強くなる。'],
    ['電流を流したときだけ磁石のはたらきをするものはどれですか。', '電磁石', ['棒磁石', 'U字形磁石', '方位磁針'], '電気', '電磁石は、電流を切ると磁石のはたらきがなくなる。', 'でんじしゃく'],
    ['光電池に当てる光を強くすると、モーターの回り方はどうなりますか。', '速くなる', ['おそくなる', '変わらない', '止まる'], '電気', '光が強いほど、光電池の電流は大きくなる。'],
    ['手回し発電機でつくった電気をためることができるものはどれですか。', 'コンデンサー', ['豆電球', '方位磁針', '光電池'], '電気', 'コンデンサーは電気をためることができる。'],
    ['電気を主に熱に変えて利用している道具はどれですか。', '電気ストーブ', ['せん風機', '電子ブザー', 'スピーカー'], '電気', '電気ストーブやアイロンは、電気を熱に変えている。'],
    ['てこで、力を加えるところを何といいますか。', '力点', ['支点', '作用点', '中心'], 'てこ', '支点：ささえるところ、力点：力を加えるところ、作用点：ものに力がはたらくところ。', 'りきてん'],
    ['てこを使うとき、支点から力点までのきょりを長くすると、手ごたえはどうなりますか。', '小さくなる', ['大きくなる', '変わらない', 'なくなる'], 'てこ', '力点を支点から遠ざけるほど、小さな力でものを持ち上げられる。'],
    ['てこの左のうでの目もり4に30gのおもりをつるしました。右のうでの目もり6に何gのおもりをつるすと水平につり合いますか。', '20g', ['30g', '45g', '15g'], 'てこ', '30 × 4 ＝ 120。120 ÷ 6 ＝ 20（g）。'],
    ['てこの左のうでの目もり3に40gのおもりをつるしました。右のうでの目もり2に何gのおもりをつるすと水平につり合いますか。', '60g', ['40g', '20g', '80g'], 'てこ', '40 × 3 ＝ 120。120 ÷ 2 ＝ 60（g）。'],
    ['とじこめた水をおすと、体積はどうなりますか。', '変わらない', ['小さくなる', '大きくなる', 'なくなる'], '空気と水', '空気はおしちぢめられるが、水はおしちぢめられない。'],
    ['とじこめた空気をおすと、体積はどうなりますか。', '小さくなる', ['大きくなる', '変わらない', 'なくなる'], '空気と水', '空気は体積が小さくなるほど、おし返す力が大きくなる。'],
    ['金属を熱すると、体積はどうなりますか。', '大きくなる', ['小さくなる', '変わらない', 'なくなる'], 'ものの温度', '金属も、温めると体積が大きくなる（変化は小さい）。'],
    ['空気・水・金属のうち、温度による体積の変化がいちばん大きいものはどれですか。', '空気', ['水', '金属', 'どれも同じ'], 'ものの温度', '体積の変化は、空気 ＞ 水 ＞ 金属 の順に大きい。'],
    ['金属の温まり方として正しいものはどれですか。', '熱したところから順に温まる', ['上のほうから温まる', '全体が同時に温まる', '下のほうから温まる'], 'ものの温度', '金属は、熱したところから順に熱が伝わる。'],
    ['水や空気の温まり方として正しいものはどれですか。', '温められた部分が上に動いて全体が温まる', ['熱したところから順に温まる', '全体が同時に温まる', '下のほうから順に温まる'], 'ものの温度', '温められた水や空気は上へ動き、全体が温まる。'],
    ['水がふっとうするのは、およそ何℃ですか。', '100℃', ['50℃', '0℃', '200℃'], '水のすがた', '水はおよそ100℃でふっとうする。'],
    ['水がこおり始めるのは何℃ですか。', '0℃', ['100℃', '10℃', '−10℃'], '水のすがた', '水は0℃でこおる。'],
    ['水がこおって氷になると、体積はどうなりますか。', '大きくなる', ['小さくなる', '変わらない', 'なくなる'], '水のすがた', '水は氷になると、体積が大きくなる。'],
    ['水が、ふっとうしなくても水面から水蒸気になって出ていくことを何といいますか。', '蒸発', ['ふっとう', '結ろ', 'ろ過'], '水のすがた', '水たまりがかわくのは、水が蒸発するから。', 'じょうはつ'],
    ['ものが燃えるために必要な気体はどれですか。', '酸素', ['ちっ素', '二酸化炭素', '水素'], 'ものの燃え方', 'ものが燃えるときは、酸素が使われる。', 'さんそ'],
    ['ろうそくが燃えたあと、増えている気体はどれですか。', '二酸化炭素', ['酸素', 'ちっ素', '水素'], 'ものの燃え方', '燃えると酸素が減り、二酸化炭素が増える。石灰水が白くにごる。'],
    ['空気の中に、いちばん多くふくまれている気体はどれですか。', 'ちっ素', ['酸素', '二酸化炭素', '水素'], 'ものの燃え方', '空気は、ちっ素が約78％、酸素が約21％。'],
    ['青色リトマス紙を赤色に変える水よう液は何性ですか。', '酸性', ['アルカリ性', '中性', 'わからない'], '水よう液', '酸性：青→赤、アルカリ性：赤→青。'],
    ['石灰水は何性の水よう液ですか。', 'アルカリ性', ['酸性', '中性', '水よう液ではない'], '水よう液', '石灰水やアンモニア水はアルカリ性。'],
    ['食塩水は何性の水よう液ですか。', '中性', ['酸性', 'アルカリ性', '水よう液ではない'], '水よう液', '食塩水やさとう水は中性。'],
    ['塩酸にアルミニウムを入れると、どうなりますか。', 'あわを出してとける', ['何も変化しない', '白くにごる', '青色に変わる'], '水よう液', '塩酸は、アルミニウムや鉄をとかす。'],
    ['水の温度を上げても、とける量があまり変わらないものはどれですか。', '食塩', ['ミョウバン', 'ホウ酸', 'さとう'], 'もののとけ方', '食塩は、水の温度を上げてもとける量はほとんど変わらない。'],
    ['ろ紙とろうとを使って、固体と液体を分ける方法を何といいますか。', 'ろ過', ['蒸発', 'ふっとう', '発芽'], 'もののとけ方', 'ろ過では、水にとけていないものがろ紙に残る。', 'ろか'],
    ['ふりこが1往復する時間を変えるものはどれですか。', 'ふりこの長さ', ['おもりの重さ', 'ふれはば', '糸の色'], 'ふりこ', '1往復の時間は、ふりこの長さで決まる。'],
    ['ふりこの長さを長くすると、1往復する時間はどうなりますか。', '長くなる', ['短くなる', '変わらない', 'なくなる'], 'ふりこ', 'ふりこが長いほど、ゆっくりふれる。'],
    ['ねん土の形を変えると、重さはどうなりますか。', '変わらない', ['重くなる', '軽くなる', '形によって変わる'], 'ものの重さ', '形を変えても、重さは変わらない。'],
    ['音が出ているものは、どうなっていますか。', 'ふるえている', ['止まっている', '冷たくなっている', '色が変わっている'], '音', '音が出ているものはふるえている。ふるえを止めると音も止まる。'],
    ['虫めがねで日光を集めたとき、光を集めたところを小さくするとどうなりますか。', '明るく、熱くなる', ['暗く、冷たくなる', '暗く、熱くなる', '何も変わらない'], '光', '光を小さく集めるほど、明るく熱くなる。']
  ]);
  SCG['e-sc-earth'] = F([
    ['太陽は、どの方位からのぼって、どの方位にしずみますか。', '東からのぼり、西にしずむ', ['西からのぼり、東にしずむ', '北からのぼり、南にしずむ', '南からのぼり、北にしずむ'], '太陽', '太陽は東からのぼり、南の空の高いところを通って、西にしずむ。'],
    ['太陽が南の空にあるとき、かげはどの方位にできますか。', '北', ['南', '東', '西'], '太陽', 'かげは、太陽と反対側にできる。'],
    ['日なたと日かげで、地面の温度が高いのはどちらですか。', '日なた', ['日かげ', 'どちらも同じ', '時こくによってちがう'], '太陽', '日なたの地面は、日光で温められる。'],
    ['晴れた日、1日のうちで気温が最も高くなるのは何時ごろですか。', '午後2時ごろ', ['正午（12時）', '午前9時ごろ', '午後6時ごろ'], '天気', '地面が温まってから空気が温まるので、午後2時ごろが最も高い。'],
    ['気温のはかり方として正しいものはどれですか。', '地面から1.2〜1.5mの高さで、日光が直接当たらないところではかる', ['地面に温度計を置いてはかる', '日光が直接当たるところではかる', '部屋の中ではかる'], '天気', '風通しがよく、日光が直接当たらないところではかる。'],
    ['空全体を10としたとき、雲の量が9〜10のときの天気は何ですか。', 'くもり', ['晴れ', '雨', '快晴'], '天気', '雲の量が0〜8なら晴れ、9〜10ならくもり。'],
    ['日本付近の天気は、およそどの方位からどの方位へ変わっていきますか。', '西から東', ['東から西', '北から南', '南から北'], '天気', '雲が西から東へ動くので、天気も西から東へ変わる。'],
    ['台風が日本に多く近づくのは、いつごろですか。', '夏から秋', ['冬から春', '春だけ', '冬だけ'], '天気', '台風は夏から秋にかけて多く近づく。'],
    ['夕方、西の空に見える細い月を何といいますか。', '三日月', ['満月', '半月', '新月'], '月', '三日月は、夕方に西の空に見える。', 'みかづき'],
    ['日がしずむころ、東の空からのぼってくる月はどれですか。', '満月', ['三日月', '新月', '下げんの月'], '月', '満月は、太陽と反対側にあるので、夕方に東からのぼる。', 'まんげつ'],
    ['月の光っている側には、何がありますか。', '太陽', ['地球', '星', '雲'], '月', '月は、太陽の光を反射して光っている。'],
    ['月の形の変化（満ち欠け）は、およそ何日でくり返されますか。', '約30日', ['約7日', '約1日', '約365日'], '月', '月の満ち欠けは、約1か月（約30日）でくり返す。'],
    ['夏の大三角をつくる星の組み合わせはどれですか。', 'ベガ・アルタイル・デネブ', ['ベテルギウス・シリウス・プロキオン', 'ベガ・シリウス・リゲル', 'アンタレス・ベガ・デネブ'], '星', 'こと座のベガ、わし座のアルタイル、はくちょう座のデネブ。'],
    ['冬の大三角をつくる星の組み合わせはどれですか。', 'ベテルギウス・シリウス・プロキオン', ['ベガ・アルタイル・デネブ', 'リゲル・ベガ・アンタレス', 'デネブ・シリウス・アルタイル'], '星', 'オリオン座のベテルギウス、おおいぬ座のシリウス、こいぬ座のプロキオン。'],
    ['オリオン座がよく見える季節はいつですか。', '冬', ['春', '夏', '秋'], '星', 'オリオン座は冬の夜空の代表的な星座。'],
    ['北の空の星は、何を中心に回っているように見えますか。', '北極星', ['北斗七星', '月', 'オリオン座'], '星', '北の空の星は、北極星を中心に反時計回りに動いて見える。', 'ほっきょくせい'],
    ['さそり座のアンタレスは、何色に見える星ですか。', '赤色', ['青白色', '黄色', '緑色'], '星', '星には色のちがいがある。アンタレスは赤い1等星。'],
    ['時間がたつと、星座の星のならび方はどうなりますか。', '変わらない', ['変わる', 'ばらばらになる', '毎日ちがう'], '星', '星座は、位置は変わるが、ならび方は変わらない。'],
    ['流れる水が、地面をけずるはたらきを何といいますか。', 'しん食', ['運ぱん', 'たい積', '蒸発'], '流れる水', '流れる水には、しん食・運ぱん・たい積の3つのはたらきがある。', 'しんしょく'],
    ['流れる水が、土や石を運ぶはたらきを何といいますか。', '運ぱん', ['しん食', 'たい積', '蒸発'], '流れる水', '流れが速いほど、運ぱんするはたらきは大きい。', 'うんぱん'],
    ['流れる水が、運んできた土や石を積もらせるはたらきを何といいますか。', 'たい積', ['しん食', '運ぱん', 'ふっとう'], '流れる水', '流れがゆるやかなところでは、たい積が起こりやすい。', 'たいせき'],
    ['川が曲がって流れているところで、流れが速いのはどちらですか。', '外側', ['内側', 'どちらも同じ', '真ん中だけ'], '流れる水', '外側は流れが速く、けずられてがけになりやすい。内側には石や砂が積もる。'],
    ['川の上流の石の特ちょうはどれですか。', '大きくて角ばっている', ['小さくて丸い', '大きくて丸い', '小さくて角ばっている'], '流れる水', '下流に流されるうちに、石は小さく丸くなる。'],
    ['れき・砂・どろのうち、つぶがいちばん大きいものはどれですか。', 'れき', ['砂', 'どろ', 'どれも同じ'], '大地', 'つぶの大きさは、れき ＞ 砂 ＞ どろ。'],
    ['地層の中に見られる、大昔の生き物の体や生活のあとを何といいますか。', '化石', ['地層', '火山灰', 'よう岩'], '大地', '化石から、その地層ができたころのようすがわかる。', 'かせき'],
    ['火山がふん火したときに出るものはどれですか。', 'よう岩や火山灰', ['化石', 'どろだけ', '水だけ'], '大地', '火山のふん火で、よう岩や火山灰がふき出す。'],
    ['大きな地震で、地層や地面にできる「ずれ」を何といいますか。', '断層', ['化石', '地層', '火口'], '大地', '地震によって断層ができることがある。', 'だんそう'],
    ['冷たい水を入れたコップの外側に、水てきがつくのはなぜですか。', '空気中の水蒸気が冷やされて水になったから', ['コップの水がしみ出したから', '雨がふったから', 'コップがとけたから'], '水のゆくえ', '水蒸気が冷やされると、水てきになる（結ろ）。'],
    ['水たまりの水がなくなるのはなぜですか。', '水が蒸発して空気中に出ていったから', ['水が凍ったから', '水が石になったから', '水が空にすい上げられたから'], '水のゆくえ', '水は、ふっとうしなくても蒸発して水蒸気になる。'],
    ['自分で光を出している天体はどれですか。', '太陽', ['月', '地球', '火星'], '宇宙', '太陽は自分で光を出す。月は太陽の光を反射している。'],
    ['1年のうちで、昼の長さが最も長い日はいつですか。', '夏至', ['冬至', '春分', '秋分'], '宇宙', '夏至（6月ごろ）は昼が最も長く、冬至（12月ごろ）は最も短い。', 'げし'],
    ['雨水は、地面をどのように流れますか。', '高いところから低いところへ流れる', ['低いところから高いところへ流れる', 'どこにも流れない', '北から南へだけ流れる'], '流れる水', '水は高いところから低いところへ流れ、低いところに集まる。']
  ]);
})(SG);

// ================= 社会（小学生） =================
(function (SG) {
  'use strict';
  const SOG = SG.socGen = SG.socGen || {};
  const { uniq } = SG.ELEM;
  const F = SG.ELEM.facts;
  const Q = o => Object.assign({ mode: 'choice' }, o, { a: String(o.a), ch: uniq((o.ch || []).map(String)).filter(c => c !== String(o.a)) });
  const KK = ['ア', 'イ', 'ウ', 'エ'];

  // ---------- 地図とくらし ----------
  const MAPF = F([
    ['地図では、ふつう上がどの方位になっていますか。', '北', ['南', '東', '西'], '方位', '地図は、ふつう上が北になるようにかかれている。'],
    ['八方位で、北と東の間の方位を何といいますか。', '北東', ['南東', '北西', '南西'], '方位', '北と東の間は北東、南と西の間は南西。', 'ほくとう'],
    ['八方位で、南と西の間の方位を何といいますか。', '南西', ['北西', '南東', '北東'], '方位', '南と西の間は南西。', 'なんせい'],
    ['等高線の間かくがせまいところは、どんな土地ですか。', 'かたむきが急な土地', ['かたむきがゆるやかな土地', '平らな土地', '海の中'], '地図', '等高線の間かくがせまいほど、かたむきが急。'],
    ['火事のときに電話する番号はどれですか。', '119番', ['110番', '117番', '177番'], 'くらしを守る', '火事や救急は119番、事件や事故は110番。'],
    ['事件や事故のときに電話する番号はどれですか。', '110番', ['119番', '117番', '104番'], 'くらしを守る', '110番は警察につながる。'],
    ['119番の電話を受けて、消防署や病院などに連らくするところはどこですか。', '通信指令センター', ['市役所', '郵便局', '交番'], 'くらしを守る', '通信指令センターが、消防署・病院・警察などに連らくする。'],
    ['家庭から出た燃えるごみは、主にどこで処理されますか。', '清掃工場', ['浄水場', '発電所', '下水処理場'], 'ごみと水', '燃えるごみは清掃工場で燃やされ、灰はうめ立て地へ運ばれる。', 'せいそうこうじょう'],
    ['使い終わったものを、資源にもどして再び利用することを何といいますか。', 'リサイクル', ['リユース', 'リデュース', 'リペア'], 'ごみと水', 'リデュース（減らす）・リユース（くり返し使う）・リサイクル（資源にもどす）を3Rという。'],
    ['ごみになるものを減らすことを何といいますか。', 'リデュース', ['リユース', 'リサイクル', 'リメイク'], 'ごみと水', 'マイバッグを使うなど、ごみを出さない工夫がリデュース。'],
    ['川の水をきれいにして、飲める水にして家庭に送るしせつはどこですか。', '浄水場', ['下水処理場', '清掃工場', 'ダム'], 'ごみと水', '浄水場で、ちんでん・ろ過・消毒をしてきれいな水にする。', 'じょうすいじょう'],
    ['家庭で使った水をきれいにして、川や海にもどすしせつはどこですか。', '下水処理場', ['浄水場', '清掃工場', '発電所'], 'ごみと水', '使った水は下水処理場できれいにしてから川や海にもどす。'],
    ['森林が雨水をたくわえて、少しずつ川に流すことから、森林は何とよばれますか。', '緑のダム', ['緑の工場', '緑の海', '緑の道'], 'ごみと水', '森林は「緑のダム」とよばれ、水をたくわえる。'],
    ['スーパーマーケットで、品物の産地を知るために見るとよいものはどれですか。', '品物のラベル（表示）', ['レジの画面', 'チラシの色', '店の看板'], 'くらし', 'ラベルには、産地やねだん、消費期限などが書かれている。'],
    ['昔の道具で、洗たくをするときに使った板はどれですか。', 'せんたく板', ['かまど', 'いろり', 'ちゃぶ台'], 'くらし', '電気せんたく機が広まる前は、せんたく板とたらいで洗った。']
  ]);
  const SYMN = (SG.maps && SG.maps.SYMN) || {};
  const SYMK = Object.keys(SYMN);
  const SYMHINT = { jinja: '鳥居の形', tera: '卍（まんじ）の形', school: '「文」の字', high: '「文」の字を丸で囲む', post: '昔の役所（逓信省）の「テ」', koban: '警棒を交差させた形', police: '警棒を交差させた形を丸で囲む', fire: '昔の消防の道具「さすまた」', city: '二重丸', library: '開いた本の形', museum: '建物の形', elder: '建物の中につえ', factory: '機械の歯車', light: '灯台を上から見て光が出る形', onsen: '湯つぼと湯けむり', ta: '稲をかり取ったあと', hatake: '植物の芽（ふたば）', cha: '茶の実を割った形' };
  SOG['e-so-map'] = function (i, R) {
    const nS = SYMK.length;
    if (i < nS) {
      const k = SYMK[i]; const nm = SYMN[k];
      return Q({ tag: '地図記号', q: 'この地図記号は何を表していますか。', a: nm, ch: R.sample(SYMK.filter(x => x !== k).map(x => SYMN[x]), 3), fig: { t: 'symbol', s: k }, hint: '記号の形が何に見えるか考えよう…', exp: `${nm}の記号（${SYMHINT[k] || ''}）。` });
    }
    if (i < nS * 2) {
      const k = SYMK[i - nS]; const nm = SYMN[k]; const s = [k].concat(R.sample(SYMK.filter(x => x !== k), 3)); const order = R.shuffle(s); const ans = KK[order.indexOf(k)];
      return Q({ tag: '地図記号', q: `次の地図記号のうち、「${nm}」を表すものを選びなさい。`, a: ans, ch: KK.filter(x => x !== ans), fig: { t: 'symbol', s: order, lab: KK }, hint: `「${nm}」の記号は、${SYMHINT[k] || '形'}がもとになっているよ…`, exp: `${nm}は${ans}（${SYMHINT[k] || ''}）。` });
    }
    return MAPF(i - nS * 2, R);
  };
  SOG['e-so-map'].count = SYMK.length * 2 + MAPF.count;

  // ---------- 都道府県 ----------
  // 都道府県|地方|県庁所在地
  const PREF = `北海道|北海道|札幌市
青森県|東北|青森市
岩手県|東北|盛岡市
宮城県|東北|仙台市
秋田県|東北|秋田市
山形県|東北|山形市
福島県|東北|福島市
茨城県|関東|水戸市
栃木県|関東|宇都宮市
群馬県|関東|前橋市
埼玉県|関東|さいたま市
千葉県|関東|千葉市
東京都|関東|東京（新宿区）
神奈川県|関東|横浜市
新潟県|中部|新潟市
富山県|中部|富山市
石川県|中部|金沢市
福井県|中部|福井市
山梨県|中部|甲府市
長野県|中部|長野市
岐阜県|中部|岐阜市
静岡県|中部|静岡市
愛知県|中部|名古屋市
三重県|近畿|津市
滋賀県|近畿|大津市
京都府|近畿|京都市
大阪府|近畿|大阪市
兵庫県|近畿|神戸市
奈良県|近畿|奈良市
和歌山県|近畿|和歌山市
鳥取県|中国・四国|鳥取市
島根県|中国・四国|松江市
岡山県|中国・四国|岡山市
広島県|中国・四国|広島市
山口県|中国・四国|山口市
徳島県|中国・四国|徳島市
香川県|中国・四国|高松市
愛媛県|中国・四国|松山市
高知県|中国・四国|高知市
福岡県|九州|福岡市
佐賀県|九州|佐賀市
長崎県|九州|長崎市
熊本県|九州|熊本市
大分県|九州|大分市
宮崎県|九州|宮崎市
鹿児島県|九州|鹿児島市
沖縄県|九州|那覇市`.split('\n').map(l => { const [n, r, c] = l.split('|'); return { n, r, c }; });
  const REG = ['北海道', '東北', '関東', '中部', '近畿', '中国・四国', '九州'];
  const base = s => s.replace(/(都|道|府|県|市)$/, '');
  const DIFF = PREF.filter(p => p.n !== '東京都' && base(p.n) !== base(p.c));
  const REGQ = ['岩手県', '秋田県', '栃木県', '群馬県', '千葉県', '新潟県', '石川県', '長野県', '岐阜県', '静岡県', '三重県', '滋賀県', '兵庫県', '奈良県', '鳥取県', '島根県', '広島県', '香川県', '高知県', '佐賀県', '大分県', '宮崎県', '沖縄県', '山梨県'].map(n => PREF.find(p => p.n === n));
  const PREFF = F([
    ['日本でいちばん面積が大きい都道府県はどこですか。', '北海道', ['岩手県', '長野県', '新潟県'], '都道府県', '北海道は日本の面積の約5分の1をしめる。', 'ほっかいどう'],
    ['日本でいちばん面積が小さい都道府県はどこですか。', '香川県', ['大阪府', '東京都', '沖縄県'], '都道府県', '香川県がいちばん小さい（2番目は大阪府）。', 'かがわけん'],
    ['海に面していない県はどれですか。', '奈良県', ['和歌山県', '三重県', '兵庫県'], '都道府県', '海に面していない県は、栃木・群馬・埼玉・山梨・長野・岐阜・滋賀・奈良の8県。'],
    ['海に面していない県はどれですか。', '長野県', ['新潟県', '静岡県', '愛知県'], '都道府県', '長野県は8つの県ととなり合っている。'],
    ['日本の都道府県の数はいくつですか。', '47', ['43', '45', '50'], '都道府県', '1都（東京都）・1道（北海道）・2府（大阪府・京都府）・43県で47。'],
    ['「府」がつく2つの府はどれですか。', '大阪府と京都府', ['大阪府と兵庫県', '京都府と奈良県', '東京都と大阪府'], '都道府県', '府は大阪府と京都府の2つ。'],
    ['日本の首都がある都道府県はどこですか。', '東京都', ['大阪府', '京都府', '神奈川県'], '都道府県', '日本の首都は東京。'],
    ['日本でいちばん南にある県はどこですか。', '沖縄県', ['鹿児島県', '宮崎県', '高知県'], '都道府県', '沖縄県は多くの島からなる、いちばん南の県。', 'おきなわけん']
  ]);
  const PT = [];
  DIFF.forEach(p => {
    PT.push(R => Q({ tag: '県庁所在地', q: `${p.n}の県庁所在地（都道府県庁がある都市）はどこですか。`, a: p.c, ch: R.sample(DIFF.filter(x => x !== p).map(x => x.c), 3), hint: `${p.r}地方にある都市だよ…`, exp: `${p.n}の県庁所在地は${p.c}。` }));
    PT.push(R => Q({ tag: '県庁所在地', q: `${p.c}が県庁所在地の都道府県はどこですか。`, a: p.n, ch: R.sample(PREF.filter(x => x !== p && x.r === p.r).map(x => x.n).concat(R.sample(PREF.filter(x => x.r !== p.r), 3).map(x => x.n)), 3), hint: `${p.r}地方の都道府県だよ…`, exp: `${p.c}は${p.n}の県庁所在地。` }));
  });
  REGQ.forEach(p => PT.push(R => Q({ tag: '地方区分', q: `${p.n}は、どの地方にふくまれますか。`, a: `${p.r}地方`, ch: R.sample(REG.filter(x => x !== p.r), 3).map(x => `${x}地方`), hint: '日本地図を思いうかべてみよう…', exp: `${p.n}は${p.r}地方。` })));
  SOG['e-so-pref'] = function (i, R) { return i < PT.length ? PT[i](R) : PREFF(i - PT.length, R); };
  SOG['e-so-pref'].count = PT.length + PREFF.count;

  // ---------- 日本の国土と産業 ----------
  SOG['e-so-ind'] = F([
    ['日本の国土のうち、山地はおよそどれくらいをしめていますか。', '約4分の3', ['約4分の1', '約2分の1', '約10分の1'], '国土', '日本の国土の約4分の3は山地。'],
    ['日本でいちばん長い川はどれですか。', '信濃川', ['利根川', '石狩川', '最上川'], '国土', '信濃川（長野県・新潟県）がいちばん長い。流域面積がいちばん広いのは利根川。', 'しなのがわ'],
    ['日本でいちばん高い山はどれですか。', '富士山', ['北岳', '浅間山', '阿蘇山'], '国土', '富士山（静岡県・山梨県）は高さ3776m。', 'ふじさん'],
    ['日本でいちばん大きい湖はどれですか。', '琵琶湖', ['霞ケ浦', '猪苗代湖', '浜名湖'], '国土', '琵琶湖は滋賀県にある。', 'びわこ'],
    ['日本の北のはしにある島はどれですか。', '択捉島', ['与那国島', '沖ノ鳥島', '南鳥島'], '国土', '北のはし：択捉島、南のはし：沖ノ鳥島、東のはし：南鳥島、西のはし：与那国島。', 'えとろふとう'],
    ['日本の南のはしにある島はどれですか。', '沖ノ鳥島', ['択捉島', '与那国島', '南鳥島'], '国土', '沖ノ鳥島は、波でけずられないように護岸工事がされている。', 'おきのとりしま'],
    ['冬に日本海側に多くの雪をふらせる風は何ですか。', '北西の季節風', ['南東の季節風', '台風', '偏西風'], '気候', '冬は北西から、夏は南東から季節風がふく。'],
    ['沖縄県の伝統的な家に見られる工夫はどれですか。', '台風に備えて、家のまわりを石垣で囲んでいる', ['雪が落ちやすいように、屋根を急にしている', '寒さを防ぐために、窓を小さくしている', '川の水を引きこむ水路がある'], '気候', '沖縄県は台風が多いので、石垣やしっくいで固めた屋根で家を守る。'],
    ['岐阜県などの低い土地で、洪水から村を守るために堤防で囲んだ地域を何といいますか。', '輪中', ['棚田', '干拓地', '扇状地'], '国土', '輪中では、家を高く盛った土の上に建てる工夫もある。', 'わじゅう'],
    ['米の生産がとくにさかんな地方はどこですか。', '東北地方', ['四国地方', '近畿地方', '関東地方'], '農業', '東北地方や新潟県などで米づくりがさかん。'],
    ['米づくりで、田に水を入れて土をかきまぜ、平らにする作業を何といいますか。', '代かき', ['田植え', '稲かり', 'だっこく'], '農業', '代かきのあとに田植えをする。', 'しろかき'],
    ['寒さに強い、おいしいなど、よい性質をもつ品種をかけ合わせて新しい品種をつくることを何といいますか。', '品種改良', ['転作', '減反', '輪作'], '農業', '品種改良で、コシヒカリなどの品種が生まれた。', 'ひんしゅかいりょう'],
    ['暖かい気候を利用して、野菜などを早く育てて出荷する栽培方法を何といいますか。', '促成栽培', ['抑制栽培', '露地栽培', '水耕栽培'], '農業', '高知県や宮崎県では、ビニールハウスで促成栽培をしている。', 'そくせいさいばい'],
    ['夏でもすずしい高原で、キャベツやレタスを育てている県はどれですか。', '長野県', ['高知県', '宮崎県', '沖縄県'], '農業', '長野県や群馬県の高原では、夏にキャベツやレタスをつくる。'],
    ['日本の食料自給率のうち、ほぼ100％近いものはどれですか。', '米', ['小麦', '大豆', '果物'], '農業', '米はほぼ自給できているが、小麦や大豆は多くを輸入している。'],
    ['たまごからかえした魚や貝を、いけすなどで大きくなるまで育てて出荷する漁業を何といいますか。', '養殖業', ['さいばい漁業', '遠洋漁業', '沖合漁業'], '水産業', '育てて出荷するのが養殖業、育てて海や川に放流するのがさいばい漁業。', 'ようしょくぎょう'],
    ['たまごからかえした稚魚を、ある程度育ててから海や川に放流する漁業を何といいますか。', 'さいばい漁業', ['養殖業', '遠洋漁業', '沿岸漁業'], '水産業', 'さいばい漁業は「つくり育てる漁業」の1つ。', 'さいばいぎょぎょう'],
    ['寒流と暖流がぶつかる、よい漁場になるところを何といいますか。', '潮目', ['大陸だな', '湾', '岬'], '水産業', '潮目にはプランクトンが多く、魚が集まる。', 'しおめ'],
    ['関東地方から九州地方北部にかけて、海ぞいに工業地帯・地域が帯のように連なっているところを何といいますか。', '太平洋ベルト', ['日本海ベルト', '中央ベルト', '工業ライン'], '工業', '太平洋ベルトには、工場や人口が集中している。', 'たいへいようべると'],
    ['工業生産額が日本でいちばん多い工業地帯はどこですか。', '中京工業地帯', ['京浜工業地帯', '阪神工業地帯', '北九州工業地帯'], '工業', '中京工業地帯（愛知県など）は、自動車工業がさかん。', 'ちゅうきょうこうぎょうちたい'],
    ['自動車の生産がとくにさかんな県はどこですか。', '愛知県', ['北海道', '沖縄県', '高知県'], '工業', '愛知県豊田市などに大きな自動車工場がある。'],
    ['自動車工場に、必要な部品をつくって届ける工場を何といいますか。', '関連工場', ['組み立て工場', '清掃工場', '発電所'], '工業', '関連工場は、決められた時間に部品を届ける。'],
    ['原料を輸入して製品をつくり、その製品を輸出する貿易を何といいますか。', '加工貿易', ['自由貿易', '中継貿易', '保護貿易'], '工業', '日本は、資源が少ないので加工貿易で発展してきた。', 'かこうぼうえき'],
    ['石油（原油）を多く産出し、日本も多く輸入している国はどこですか。', 'サウジアラビア', ['オーストラリア', '中国', 'フランス'], '工業', '原油は、サウジアラビアやアラブ首長国連邦など、西アジアの国々から多く輸入している。'],
    ['新聞・テレビ・ラジオなど、多くの人に情報を伝えるものを何といいますか。', 'マスメディア', ['インターネット', 'SNS', 'メール'], '情報', 'マスメディアは、一度に多くの人に情報を伝える。'],
    ['水俣病の原因となった物質はどれですか。', '有機水銀', ['カドミウム', '亜硫酸ガス', '二酸化炭素'], '公害', '水俣病（熊本県・鹿児島県）は、工場から出た有機水銀が原因。'],
    ['四大公害病のうち、富山県の神通川流域で発生したものはどれですか。', 'イタイイタイ病', ['水俣病', '新潟水俣病', '四日市ぜんそく'], '公害', 'イタイイタイ病は、カドミウムが原因。'],
    ['重くて大きな荷物を、外国へ大量に運ぶのに主に使われる輸送方法はどれですか。', '船', ['飛行機', 'トラック', '鉄道'], '工業', '石油や自動車などは、船で大量に運ぶ。'],
    ['森林を育てるために、生長のじゃまになる木を切って、間をあけることを何といいますか。', '間ばつ', ['植林', '下草がり', '枝打ち'], '林業', '間ばつで、残った木に日光が当たり、よく育つ。', 'かんばつ'],
    ['地震や台風などの自然災害に備えて、市町村がつくる、被害の予想を示した地図を何といいますか。', 'ハザードマップ', ['観光マップ', '路線図', '天気図'], '国土', 'ハザードマップで、ひなん場所や危険な場所を確かめておこう。']
  ]);

  // ---------- 日本の歴史 ----------
  const PEOPLE = [['卑弥呼', '邪馬台国の女王として、まじないで国を治めた', 'ひみこ'], ['聖徳太子', '十七条の憲法や冠位十二階を定め、法隆寺を建てた', 'しょうとくたいし'], ['中大兄皇子', '中臣鎌足とともに蘇我氏をたおし、大化の改新を始めた', 'なかのおおえのおうじ'],
    ['聖武天皇', '仏教の力で国を守ろうとして、東大寺に大仏をつくらせた', 'しょうむてんのう'], ['行基', '人々のために橋や池をつくり、大仏づくりに協力した僧', 'ぎょうき'], ['鑑真', '何度も失敗しながら中国（唐）から来日し、唐招提寺を開いた僧', 'がんじん'],
    ['藤原道長', '娘を天皇のきさきにして、大きな力をもった貴族', 'ふじわらのみちなが'], ['紫式部', '『源氏物語』を書いた', 'むらさきしきぶ'], ['清少納言', '『枕草子』を書いた', 'せいしょうなごん'],
    ['平清盛', '武士として初めて太政大臣になり、中国（宋）と貿易をした', 'たいらのきよもり'], ['源頼朝', '鎌倉に幕府を開き、征夷大将軍になった', 'みなもとのよりとも'], ['北条時宗', '元の大軍がせめてきたとき、執権として戦った', 'ほうじょうときむね'],
    ['足利義満', '京都の室町に幕府を置き、金閣を建てた', 'あしかがよしみつ'], ['足利義政', '銀閣を建てた', 'あしかがよしまさ'], ['雪舟', '水墨画（すみ絵）を日本風に完成させた', 'せっしゅう'],
    ['織田信長', '長篠の戦いで鉄砲を使い、安土城を築いて天下統一を進めた', 'おだのぶなが'], ['豊臣秀吉', '検地と刀狩を行い、天下を統一した', 'とよとみひでよし'], ['徳川家康', '関ヶ原の戦いに勝ち、江戸幕府を開いた', 'とくがわいえやす'],
    ['徳川家光', '参勤交代の制度を定めた', 'とくがわいえみつ'], ['杉田玄白', '仲間とオランダ語の医学書をほん訳し、『解体新書』を出版した', 'すぎたげんぱく'], ['伊能忠敬', '全国を歩いて測量し、正確な日本地図をつくった', 'いのうただたか'],
    ['本居宣長', '『古事記伝』を書き、国学を発展させた', 'もとおりのりなが'], ['ペリー', '黒船で浦賀に来航し、日本に開国を求めた', 'ぺりー'], ['坂本龍馬', '薩摩藩と長州藩の同盟の仲立ちをした', 'さかもとりょうま'],
    ['西郷隆盛', '江戸城の明けわたしに関わり、のちに西南戦争を起こした', 'さいごうたかもり'], ['板垣退助', '自由民権運動の中心となった', 'いたがきたいすけ'], ['伊藤博文', '初代の内閣総理大臣となり、憲法づくりの中心となった', 'いとうひろぶみ'],
    ['陸奥宗光', '外国と交しょうして、領事裁判権（治外法権）をなくした', 'むつむねみつ'], ['小村寿太郎', '外国と交しょうして、関税自主権を回復した', 'こむらじゅたろう'], ['野口英世', '黄熱病の研究をした', 'のぐちひでよ'], ['福沢諭吉', '『学問のすゝめ』を書いた', 'ふくざわゆきち']];
  const HF = F([
    ['縄文時代の人々が使っていた、表面に縄目の模様がある土器を何といいますか。', '縄文土器', ['弥生土器', '埴輪', '土偶'], '縄文・弥生', '縄文時代の人々は、狩りや漁、木の実の採集でくらしていた。', 'じょうもんどき'],
    ['弥生時代に大陸から伝わり、各地に広まったものはどれですか。', '米づくり', ['鉄砲', 'キリスト教', 'ガラスの窓'], '縄文・弥生', '米づくりが広まると、むらどうしの争いも起こるようになった。'],
    ['大阪府にある、日本最大の前方後円墳はどれですか。', '大仙古墳', ['吉野ヶ里遺跡', '三内丸山遺跡', '高松塚古墳'], '古墳', '大仙古墳（仁徳天皇陵古墳）は世界遺産にもなっている。', 'だいせんこふん'],
    ['1543年、種子島に伝わったものは何ですか。', '鉄砲', ['キリスト教', '仏教', '米づくり'], '戦国', 'ポルトガル人が乗った船が種子島に着き、鉄砲が伝わった。', 'てっぽう'],
    ['1549年、日本にキリスト教を伝えた人物はだれですか。', 'ザビエル', ['ペリー', 'マルコ・ポーロ', 'コロンブス'], '戦国', 'ザビエルは鹿児島に来て、キリスト教を広めた。'],
    ['江戸時代、大名が1年おきに江戸と領地を行き来した制度を何といいますか。', '参勤交代', ['鎖国', '刀狩', '検地'], '江戸', '参勤交代は、徳川家光が定めた。', 'さんきんこうたい'],
    ['明治時代、江戸を何という名前に改めましたか。', '東京', ['京都', '大阪', '横浜'], '明治', '1868年、江戸は東京と改められた。', 'とうきょう'],
    ['日本国憲法の三つの原則にふくまれないものはどれですか。', '天皇主権', ['国民主権', '基本的人権の尊重', '平和主義'], '現代', '日本国憲法の三つの原則は、国民主権・基本的人権の尊重・平和主義。'],
    ['1964年、アジアで初めて開かれたオリンピックの開催地はどこですか。', '東京', ['大阪', '札幌', '長野'], '現代', '1964年の東京オリンピックに合わせて、新幹線や高速道路がつくられた。']
  ]);
  const ERA = [['卑弥呼が邪馬台国を治める', 1], ['聖徳太子が十七条の憲法を定める', 2], ['東大寺の大仏ができる', 3], ['源頼朝が鎌倉幕府を開く', 4], ['足利義満が金閣を建てる', 5], ['関ヶ原の戦い', 6], ['ペリーが来航する', 7], ['大日本帝国憲法が発布される', 8], ['日本国憲法が公布される', 9]];
  const HT = [];
  PEOPLE.forEach(([nm, d, yomi]) => {
    HT.push(R => ({ tag: '人物', inp: 'kana', q: `次のことをした人物はだれですか。\n${d}`, a: nm, acc: [yomi], ch: R.sample(PEOPLE.filter(x => x[0] !== nm).map(x => x[0]), 3), hint: `読みは「${yomi.slice(0, 2)}」から始まるよ…`, exp: `${nm}（${yomi}）：${d}。` }));
    HT.push(R => Q({ tag: '人物', q: `「${nm}」がしたこととして正しいものを選びなさい。`, a: d, ch: R.sample(PEOPLE.filter(x => x[0] !== nm).map(x => x[1]), 3), hint: 'どの時代の人物か思い出そう…', exp: `${nm}：${d}。` }));
  });
  for (let k = 0; k < 6; k++) HT.push(R => {
    const s = R.sample(ERA, 3); const sorted = s.slice().sort((a, b) => a[1] - b[1]); const order = sorted.map(x => x[0]);
    const wrong = [order.slice().reverse().join('→'), [order[1], order[0], order[2]].join('→'), [order[0], order[2], order[1]].join('→')];
    return { tag: '年代の順番', q: '次のできごとを、古いものから順にならべかえなさい。', a: order.join('→'), order, sep: '→', w: 'order', ch: wrong, hint: 'どの時代のできごとか考えよう…', exp: order.join('→') + '。' };
  });
  SOG['e-so-hist'] = function (i, R) { return i < HT.length ? HT[i](R) : HF(i - HT.length, R); };
  SOG['e-so-hist'].count = HT.length + HF.count;
})(SG);

// 小学生の単元の問題数を、つくった問題の数に合わせる
(function (SG) {
  'use strict';
  const G = { ja: SG.kokuGen, ma: SG.mathGen, en: SG.engGen, sc: SG.sciGen, so: SG.socGen };
  (SG.UNITS || []).forEach(u => { if (!u.elem) return; const g = G[u.sub] && G[u.sub][u.id]; if (g && g.count) u.n = g.count; });
})(SG);
