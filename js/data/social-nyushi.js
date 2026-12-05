/* Study Go — 社会 入試問題（全単元＋単元をまたぐ問題） */
(function (SG) {
  'use strict';
  const SO = SG.SO, U = SG.socGen, KK = SO.KK;

  const GEO = ['g-world', 'g-climate', 'g-regions', 'g-japan', 'g-jregion'];
  const HIS = ['h-ancient', 'h-jomon', 'h-asuka', 'h-kamakura', 'h-muromachi', 'h-azuchi', 'h-edo', 'h-meiji', 'h-taisho', 'h-manshu', 'h-ww2', 'h-postwar', 'h-cold', 'h-modern'];
  const CIV = ['c-society', 'c-const', 'c-politics', 'c-economy', 'c-intl'];
  const ALL = GEO.concat(HIS, CIV);

  // 歴史の全単元の年表をまとめた問題（年代の並べかえ・何時代か など）
  const HE = [].concat(...HIS.map(id => U[id].E));
  const ET = SO.eTemplates(HE);

  // 各単元の図を使う問題から1問
  const figFrom = ids => (R) => {
    for (let t = 0; t < 16; t++) {
      const C = U[R.pick(ids)].C; if (!C.length) continue;
      let q = null;
      try { q = R.pick(C)(R, R.int(0, 2519)); } catch (e) { q = null; }
      if (q && q.fig) return q;
    }
    return null;
  };

  // 用語と説明の組み合わせ（ちがう単元から4つ）
  const pair = (ids, field) => (R) => {
    for (let t = 0; t < 10; t++) {
      const gs = R.sample(ids, 4).map(id => R.pick(U[id].G));
      if (new Set(gs.map(g => g.t)).size < 4 || new Set(gs.map(g => g.d)).size < 4) continue;
      const a = `${gs[0].t}：${gs[0].d}`;
      const ch = [`${gs[1].t}：${gs[2].d}`, `${gs[2].t}：${gs[3].d}`, `${gs[3].t}：${gs[1].d}`];
      return SO.Q({ q: `${field}の用語とその説明の組み合わせとして正しいものを選びなさい。`, a, ch, tag: field + '総合', exp: gs.map(g => `${g.t}：${g.d}`).join('。\n') + '。' });
    }
    return null;
  };

  const SPECIAL = [
    // 地理
    SO.climCity, SO.climKind, SO.climJapan,
    R => SO.mapFill(R, 'world', SO.WORLD_SPOT, Object.keys(SO.WORLD_SPOT), 3, { fig: { color: true }, tag: '六大州', q: b => `世界地図の（${b.map(x => x[0]).join('）・（')}）の州の名前を、図に書きこみなさい。` }),
    R => SO.mapFill(R, 'asia', SO.ASIA_SPOT, ['nk', 'sk'], 2, { tag: '日本の周りの国々', q: () => '地図は朝鮮半島とその周りを示している。（ア）・（イ）の国の名前を、図に書きこみなさい。' }),
    R => SO.mapFill(R, 'japan', SO.JAPAN_SPOT, Object.keys(SO.JAPAN_SPOT), 3, { fig: { color: true }, tag: '地方区分', q: b => `日本地図の（${b.map(x => x[0]).join('）・（')}）の地方の名前を、図に書きこみなさい。` }),
    SO.jisaTime, SO.jisa, SO.scale, SO.prefCapital,
    figFrom(GEO), pair(GEO, '地理'),
    // 歴史
    R => SO.eraFill(R, 0, 14),
    ...ET,
    figFrom(HIS), pair(HIS, '歴史'),
    // 公民
    figFrom(CIV), pair(CIV, '公民')
  ];

  U['so-nyushi'] = SO.nyushi(ALL, SPECIAL);
})(SG);
