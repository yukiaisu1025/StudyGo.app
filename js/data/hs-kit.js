/* Study Go — 高校の知識問題の共通部品
   SG.HS.more(教科, 単元id, spec) … 同じ書き方で、前からある問題の後ろに足す（番号は変わらない）
   SG.HS.unit(教科, 単元id, { sets, facts, calc, tag, hint })
   sets  : 用語と説明のペア。[用語, 説明, 読み（あれば記述でも答えられる）, グループ]
           qa（用語 → 説明）と qb（説明 → 用語）の2方向で出す。dir: 'a' / 'r' で片方だけ
   facts : [問題, 答え, [まちがい], 解説, 読み, ヒント] か、問題オブジェクトそのもの
   calc  : [[(R) => 問題, 回数], …] 数値を変えて出す計算問題 */
(function (SG) {
  'use strict';
  const uniq = a => Array.from(new Set(a));
  const GEN = { ja: 'kokuGen', en: 'engGen', sc: 'sciGen', so: 'socGen', ma: 'mathGen' };
  const fill = (t, o) => String(t).replace(/\{(\w)\}/g, (m, k) => (o[k] === undefined ? m : o[k]));
  const COUNT = {};

  function pickOthers(list, j, field, R) {
    const me = list[j], grp = me[3];
    const same = list.filter((x, k) => k !== j && grp !== undefined && x[3] === grp);
    const rest = list.filter((x, k) => k !== j && !(grp !== undefined && x[3] === grp));
    const out = [];
    R.shuffle(same).concat(R.shuffle(rest)).forEach(x => { const v = String(x[field]); if (v !== String(me[field]) && !out.includes(v) && out.length < 3) out.push(v); });
    return out;
  }

  function build(it, R) {
    if (it.k === 'g') { const o = it.fn(R); if (o && !o.tag) o.tag = it.tag; return o; }
    if (it.k === 'f' && !Array.isArray(it.f)) {
      // そのまま使う問題オブジェクト（英語の記述・並べかえなど）
      const o = Object.assign({}, it.f);
      o.tag = o.tag || it.tag; o.hint = o.hint || it.hint;
      o.ch = R.shuffle(uniq((o.ch || []).map(String)).filter(c => c !== String(o.a))).slice(0, 3);
      if (!o.inp && !o.w && !o.mode) o.mode = 'choice';
      return o;
    }
    if (it.k === 'f') {
      const [q, a, ch, exp, kana, hint] = it.f;
      const o = { tag: it.f[6] || it.tag, q, a: String(a), ch: R.shuffle(uniq(ch.map(String)).filter(c => c !== String(a))).slice(0, 3), exp: exp || `答え：${a}`, hint: hint || it.hint };
      if (kana) { o.inp = 'kana'; o.acc = [].concat(kana); if (!hint) o.hint = `最初の文字は「${[].concat(kana)[0][0]}」だよ…`; } else o.mode = 'choice';
      return o;
    }
    const { set, j, dir } = it, [t, d, kana] = set.list[j], v = { t, d };
    const exp = set.exp ? fill(set.exp, v) : `${t}：${d}`;
    if (dir === 0) {
      const o = { tag: set.tag || it.tag, q: fill(set.qa, v), a: String(d), ch: pickOthers(set.list, j, 1, R), exp, hint: set.hint || it.hint };
      if (set.inA) { o.inp = 'kana'; o.acc = [String(d)]; o.hint = `最初の文字は「${String(d)[0]}」だよ…`; } else o.mode = 'choice';
      return o;
    }
    const o = { tag: set.tag || it.tag, q: fill(set.qb, v), a: String(t), ch: pickOthers(set.list, j, 0, R), exp, hint: set.hint || it.hint };
    if (kana && set.kana !== false) { o.inp = 'kana'; o.acc = [].concat(kana); o.hint = `最初の文字は「${[].concat(kana)[0][0]}」だよ…`; } else o.mode = 'choice';
    return o;
  }

  function itemsOf(id, spec) {
    const tag = spec.tag || (SG.UNIT[id] && (SG.UNIT[id].short || SG.UNIT[id].name)) || '', hint = spec.hint || '学んだことを思い出そう…';
    const items = [];
    (spec.sets || []).forEach(set => set.list.forEach((p, j) => {
      if (set.dir !== 'r') items.push({ k: 'p', set, j, dir: 0, tag, hint });
      if (set.dir !== 'a') items.push({ k: 'p', set, j, dir: 1, tag, hint });
    }));
    (spec.facts || []).forEach(f => items.push({ k: 'f', f, tag, hint }));
    (spec.calc || []).forEach(([fn, times, tg]) => { for (let n = 0; n < (times || 1); n++) items.push({ k: 'g', fn, tag: tg || tag }); });
    return items;
  }

  function unit(sub, id, spec) {
    const map = SG[GEN[sub]] = SG[GEN[sub]] || {}, items = itemsOf(id, spec);
    const order = SG.makeR(SG.hashStr(id + ':hs')).shuffle(items.map((_, k) => k));
    const L = items.length;
    map[id] = (i, R) => build(items[order[i % L]], R);
    COUNT[id] = L;
    if (SG.UNIT[id]) SG.UNIT[id].n = L;
    return L;
  }

  function more(sub, id, spec) {
    const map = SG[GEN[sub]], n = COUNT[id] || SG.UNIT[id].n, base = map[id], items = itemsOf(id, spec), L = n + items.length, B = items.length;
    const order = SG.makeR(SG.hashStr(id + ':hs2')).shuffle(items.map((_, k) => k));
    // bank() は同じ問題が出たとき i + 2520 でつくり直す。前からある番号は、前とまったく同じ問題になるように base へそのままわたす
    map[id] = (i, R) => (i % 2520 < n ? base(i, R) : build(items[order[(i - n) % B]], R));
    COUNT[id] = L;
    if (SG.UNIT[id]) SG.UNIT[id].n = L;
    return L;
  }

  SG.HS = { unit, more, COUNT, uniq, fill };
})(SG);
