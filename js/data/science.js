/* Study Go — 理科：問題生成の共通部分
   用語集 G（用語 → 説明／説明 → 用語の2方向）・知識問題 F・計算問題 C を組み合わせて各単元の問題をつくる */
(function (SG) {
  'use strict';
  const SC = SG.SC = SG.SC || {};
  const U = SG.sciGen = SG.sciGen || {};

  // 数値の表示（小数の誤差をなくす）
  const n = (v, k) => String(+(+v).toFixed(k === undefined ? 2 : k));
  SC.n = n;

  // 用語集のテキスト：「用語|よみ|説明|分野|別名1,別名2」を1行ずつ
  function parseG(txt) {
    return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [t, r, d, tag, alt] = l.split('|');
      return { t, r, d, tag, alt: alt ? alt.split(',').map(x => x.trim()).filter(Boolean) : [] };
    });
  }
  SC.parseG = parseG;

  function others(list, cur, get, R, k) {
    const same = R.shuffle(list.filter(x => x !== cur && x.tag === cur.tag));
    const rest = R.shuffle(list.filter(x => x !== cur && x.tag !== cur.tag));
    const out = []; const seen = new Set([get(cur)]);
    for (const x of same.concat(rest)) { const v = get(x); if (seen.has(v)) continue; seen.add(v); out.push(v); if (out.length >= k) break; }
    return out;
  }

  // 計算問題をつくる
  // o: {q, a, unit, ch, tag, exp, hint, fig}
  // （unit は問題の単元IDとして使われるので、単位は un に入れる）
  SC.C = function (o) {
    const q = Object.assign({ inp: 'num' }, o);
    delete q.unit; if (o.unit) q.un = o.unit;
    q.a = String(o.a);
    if (o.ch) q.ch = Array.from(new Set(o.ch.map(String))).filter(c => c !== q.a && !/NaN|undefined|Infinity/.test(c));
    return q;
  };
  // 知識問題：[問題, 答え, [まちがいの選択肢], 分野, 解説, {acc, inp, fig, mode}]
  function fact(f) {
    const [q, a, ch, tag, exp, opt] = f; const o = opt || {};
    const out = { q, a, ch: Array.from(new Set(ch || [])).filter(c => c !== a), tag, exp: exp || '', hint: o.hint || '', mode: o.mode || ((o.acc || o.inp) ? 'any' : 'choice') };
    if (o.acc || o.inp) { out.inp = o.inp || 'kana'; out.acc = o.acc || []; }
    if (o.fig) out.fig = o.fig;
    return out;
  }

  // spec: {G: テキスト, F: [...], C: [関数(R, i)], cr: 計算問題の割合}
  SC.mk = function (spec) {
    const G = parseG(spec.G), F = spec.F || [], C = spec.C || [];
    const r = spec.cr !== undefined ? spec.cr : (C.length ? 0.3 : 0);
    // 用語（用語を答える）と知識問題を交互に並べ、そのあとに用語（説明を選ぶ）を置く
    const slots = [];
    let gi = 0, fi = 0;
    while (gi < G.length || fi < F.length) {
      if (fi >= F.length || (gi < G.length && gi / G.length <= fi / F.length)) slots.push(['g', gi++]);
      else slots.push(['f', fi++]);
    }
    G.forEach((g, k) => slots.push(['r', k]));
    function build(s, R) {
      if (s[0] === 'f') return fact(F[s[1]]);
      const g = G[s[1]];
      if (s[0] === 'g') {
        return {
          q: `${g.d}を何というか。`, a: g.t, acc: [g.r].concat(g.alt), inp: 'kana', ch: others(G, g, x => x.t, R, 3), tag: g.tag,
          hint: `読みは「${g.r.slice(0, 1)}」から始まる言葉だよ…`, exp: `${g.t}（${g.r}）：${g.d}。`
        };
      }
      return {
        q: `「${g.t}」の説明として正しいものを選びなさい。`, a: g.d, ch: others(G, g, x => x.d, R, 3), tag: g.tag, mode: 'choice',
        hint: `「${g.t}」は「${g.r}」と読むよ…`, exp: `${g.t}：${g.d}。`
      };
    }
    const gen = function (i, R) {
      const retry = i >= 2520;
      const isCalc = C.length && (retry ? R.chance(0.65) : Math.floor((i + 1) * r) > Math.floor(i * r));
      if (isCalc || !slots.length) return (retry ? C[R.int(0, C.length - 1)] : C[i % C.length])(R, i);
      const ki = retry ? R.int(0, slots.length - 1) : i - Math.floor(i * r);
      if (ki >= slots.length) { if (C.length) return C[i % C.length](R, i); return build(slots[R.int(0, slots.length - 1)], R); }
      return build(slots[ki], R);
    };
    // 入試用：計算問題（calc=true）または知識問題をランダムに1問
    gen.any = (R, calc) => (calc && C.length) || !slots.length ? C[R.int(0, C.length - 1)](R, 0) : build(slots[R.int(0, slots.length - 1)], R);
    gen.info = { G: G.length, F: F.length, C: C.length, slots: slots.length };
    gen.G = G; gen.F = F; gen.C = C;
    return gen;
  };

  // 入試（全単元からの出題＋入試オリジナル）
  SC.nyushi = function (ids, special) {
    return function (i, R) {
      if (special.length && i % 4 === 0) { const f = special[Math.floor(i / 4) % special.length]; const q = f(R, i); q.tag = '入試：' + (q.tag || '総合'); return q; }
      const src = ids[(i * 7 + Math.floor(i / ids.length)) % ids.length];
      // 計算問題と知識問題を半々くらいで、各単元からランダムに選ぶ
      const q = U[src].any(R, i % 4 === 2 || (i % 4 !== 0 && R.chance(0.2)));
      q.tag = '入試：' + ((SG.UNIT_NAMES && SG.UNIT_NAMES[src]) || q.tag);
      return q;
    };
  };
})(SG);
