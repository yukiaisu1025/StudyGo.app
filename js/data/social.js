/* Study Go — 社会：問題生成の共通部分
   用語集 G・知識問題 F・年表 E（歴史）・テンプレート問題 C を組み合わせて各単元の問題をつくる。
   図に書き込む問題（w:'fill'）もここでつくる */
(function (SG) {
  'use strict';
  const SO = SG.SO = SG.SO || {};
  const U = SG.socGen = SG.socGen || {};
  const KK = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ', 'ク'];
  SO.KK = KK;

  // 用語集：「用語|よみ|説明|分野|別名1,別名2」
  function parseG(txt) {
    return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [t, r, d, tag, alt] = l.split('|');
      return { t, r, d, tag, alt: alt ? alt.split(',').map(x => x.trim()).filter(Boolean) : [] };
    });
  }
  // 年表：「年|できごと（〜た）|時代|短い名前」
  function parseE(txt) {
    return String(txt || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [y, ev, era, s] = l.split('|');
      // 年の前に ~ があるものは「〜ごろ」（何年かを問う問題には使わない）
      return { y: +String(y).replace('~', ''), ap: /^~/.test(y), ev, era: era || '', s: s || '' };
    });
  }
  SO.parseG = parseG; SO.parseE = parseE;

  function others(list, cur, get, R, k) {
    const same = R.shuffle(list.filter(x => x !== cur && x.tag === cur.tag));
    const rest = R.shuffle(list.filter(x => x !== cur && x.tag !== cur.tag));
    const out = []; const seen = new Set([get(cur)]);
    for (const x of same.concat(rest)) { const v = get(x); if (seen.has(v)) continue; seen.add(v); out.push(v); if (out.length >= k) break; }
    return out;
  }
  SO.others = others;

  // 数値・テンプレート問題（単位は un）
  SO.C = function (o) {
    const q = Object.assign({ inp: 'num' }, o);
    delete q.unit; if (o.unit) q.un = o.unit;
    q.a = String(o.a);
    if (o.ch) q.ch = Array.from(new Set(o.ch.map(String))).filter(c => c !== q.a && !/NaN|undefined|Infinity/.test(c));
    return q;
  };
  // 選択式だけの問題
  SO.Q = function (o) {
    const q = Object.assign({ mode: 'choice' }, o);
    q.a = String(o.a);
    q.ch = Array.from(new Set((o.ch || []).map(String))).filter(c => c !== q.a);
    return q;
  };
  // 用語で答える問題（選択式／記述式）
  SO.T = function (o) {
    const q = Object.assign({ inp: 'kana' }, o);
    q.a = String(o.a); q.acc = o.acc || [];
    q.ch = Array.from(new Set((o.ch || []).map(String))).filter(c => c !== q.a);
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

  // 用語を答える問い方（人物は「誰か」、国や都市は「どこか」）
  function askG(g) {
    if (/(人物|僧|女王|天皇|上皇|大王|将軍|女性|人)$/.test(g.d)) return `${g.d}は誰か。`;
    if (/(国|都市|都道府県|県)$/.test(g.d)) return `${g.d}はどこか。`;
    return `${g.d}を何というか。`;
  }

  // ---------------- 図に書き込む問題 ----------------
  // 記入らんの重なりを調べる（幅340pxの画面で、らん1つ＝約96×34px）
  const FIGW = { map: { world: [360, 156] } };
  function figSize(fig) {
    if (fig.t === 'map') { const v = SG.maps.VIEW[fig.m || 'world']; const pw = v.W; const ph = pw * (v.lat0 - v.lat1) / ((v.lon1 - v.lon0) * v.k); return [pw, ph]; }
    if (fig.t === 'sanken') return [320, 300];
    if (fig.t === 'timeline') return [300, 74];
    if (fig.t === 'sd') return [300, 210];
    return (FIGW[fig.t] || [300, 200]);
  }
  SO.fits = function (fig, wpx) {
    const sp = SG.fig.spots(fig); const [W, H] = figSize(fig); const w = wpx || 340; const h = w * H / W;
    for (let i = 0; i < sp.length; i++) {
      const a = sp[i];
      if (a.y * h / 100 < 15 || a.y * h / 100 > h - 15 || a.x * w / 100 < 30 || a.x * w / 100 > w - 30) return false;
      for (let j = i + 1; j < sp.length; j++) {
        const b = sp[j];
        if (Math.abs(a.x - b.x) * w / 100 < 98 && Math.abs(a.y - b.y) * h / 100 < 36) return false;
      }
    }
    return true;
  };
  // 自動で受けつける別解（「〜州」「〜地方」は省略してもよい、ひらがな読み）
  function accOf(a, more) {
    const s = new Set(more || []);
    const m = String(a).match(/^(.+?)(州|地方|文明)$/); if (m && m[1].length >= 2) s.add(m[1]);
    return Array.from(s);
  }
  SO.accOf = accOf;
  // blanks: [[記号, 答え, [別解]], …]
  SO.fill = function (o) {
    const blanks = o.blanks.map(([k, a, acc]) => ({ k, a, acc: accOf(a, acc) }));
    const fig = Object.assign({}, o.fig, { fill: true });
    return {
      q: o.q, a: blanks.map(b => `${b.k} ${b.a}`).join('・'), w: 'fill', mode: 'fill', blanks, fig,
      tag: o.tag, exp: o.exp || '', hint: o.hint || '図の中のらんに直接書きこんでね…'
    };
  };

  // ---------------- 単元のつくり方 ----------------
  // spec: {G, F, E, C: [関数(R, i)], cr, era: [始め, 終わり]（時代の帯の書き込み）}
  SO.mk = function (spec) {
    const G = parseG(spec.G), F = spec.F || [], E = parseE(spec.E);
    const C = (spec.C || []).slice();
    if (E.length >= 4) C.push(...SO.eTemplates(E));
    if (spec.era) C.push(R => SO.eraFill(R, spec.era[0], spec.era[1]));
    const r = spec.cr !== undefined ? spec.cr : (C.length ? 0.35 : 0);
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
          q: askG(g), a: g.t, acc: [g.r].concat(g.alt), inp: 'kana', ch: others(G, g, x => x.t, R, 3), tag: g.tag,
          hint: `読みは「${g.r.slice(0, 1)}」から始まるよ…`, exp: `${g.t}（${g.r}）：${g.d}。`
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
      // テンプレートは順番に使う（i % C.length だと周期がそろって使われないものが出る）
      if (isCalc || !slots.length) return (retry ? C[R.int(0, C.length - 1)] : C[Math.floor(i * r) % C.length])(R, i);
      const ki = retry ? R.int(0, slots.length - 1) : i - Math.floor(i * r);
      if (ki >= slots.length) { if (C.length) return C[(ki - slots.length + Math.floor(i * r)) % C.length](R, i); return build(slots[R.int(0, slots.length - 1)], R); }
      return build(slots[ki], R);
    };
    gen.any = (R, calc) => (calc && C.length) || !slots.length ? C[R.int(0, C.length - 1)](R, 0) : build(slots[R.int(0, slots.length - 1)], R);
    gen.info = { G: G.length, F: F.length, E: E.length, C: C.length, slots: slots.length };
    gen.G = G; gen.F = F; gen.E = E; gen.C = C;
    return gen;
  };

  // ---------------- 年表からつくる問題 ----------------
  const PERM3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function pickDistinct(E, R, k, needS) {
    for (let t = 0; t < 30; t++) {
      const s = R.sample(E.filter(e => !needS || e.s), k);
      const ys = new Set(s.map(e => e.y));
      if (s.length === k && ys.size === k) return s;
    }
    return null;
  }
  const yTxt = e => (e.y < -5000 ? `約${(2000 - e.y) / 10000}万年前` : e.y < 0 ? `紀元前${-e.y}年ごろ` : e.y + (e.ap ? '年ごろ' : '年'));
  SO.yTxt = yTxt;
  SO.eTemplates = function (E) {
    const out = [];
    const ad = E.filter(e => e.y > 0 && !e.ap);
    // 何年か
    if (ad.length >= 4) out.push(R => {
      const e = R.pick(ad);
      const ys = R.shuffle(Array.from(new Set(ad.filter(x => x.y !== e.y).map(x => x.y)))).slice(0, 2);
      const near = [e.y + R.pick([-10, -5, -3, 3, 5, 10, 20])];
      return SO.C({ q: `${e.ev}のは何年か。`, a: e.y, unit: '年', ch: ys.concat(near), tag: e.era || '年代', exp: `${e.y}年：${e.ev}。`, hint: `${Math.floor((e.y - 1) / 100) + 1}世紀のできごとだよ…` });
    });
    // その年のできごと
    if (ad.length >= 4) out.push(R => {
      const e = R.pick(ad);
      const ch = R.shuffle(ad.filter(x => x.y !== e.y)).slice(0, 3).map(x => x.ev);
      return SO.Q({ q: `${e.y}年のできごととして正しいものを選びなさい。`, a: e.ev, ch, tag: e.era || '年代', exp: `${e.y}年：${e.ev}。` });
    });
    // 古い順（記号の選択）
    out.push(R => {
      const s = pickDistinct(E, R, 3); if (!s) return null;
      const lab = KK.slice(0, 3);
      const sorted = s.map((e, k) => [e, lab[k]]).sort((a, b) => a[0].y - b[0].y);
      const ans = sorted.map(x => x[1]).join('→');
      const ch = R.shuffle(PERM3.map(p => p.map(k => lab[k]).join('→')).filter(x => x !== ans)).slice(0, 3);
      return SO.Q({
        q: `次のできごとを古い順に並べたものを選びなさい。\n${s.map((e, k) => `${lab[k]}　${e.ev}`).join('\n')}`, a: ans, ch, tag: '年代の並べかえ',
        exp: sorted.map(x => `${x[1]}（${yTxt(x[0])}）`).join('→') + '。'
      });
    });
    // 古い順（ことばの並べかえ）
    if (E.filter(e => e.s).length >= 4) out.push(R => {
      const k = R.chance(0.5) ? 3 : 4;
      const s = pickDistinct(E, R, k, true); if (!s) return null;
      const sorted = s.slice().sort((a, b) => a.y - b.y);
      const order = sorted.map(e => e.s);
      const wrong = [];
      for (let t = 0; t < 10 && wrong.length < 3; t++) { const w = R.shuffle(order).join('→'); if (w !== order.join('→') && !wrong.includes(w)) wrong.push(w); }
      return { q: '次のできごとを、古いものから順に並べかえなさい。', a: order.join('→'), order, sep: '→', w: 'order', ch: wrong, tag: '年代の並べかえ', exp: sorted.map(e => `${e.s}（${yTxt(e)}）`).join('→') + '。', hint: '年代を思い出して、古いものから選ぼう…' };
    });
    // 何時代か（複数の時代をふくむ単元）
    const eras = Array.from(new Set(E.map(e => e.era).filter(x => /時代$/.test(x))));
    if (eras.length >= 2) out.push(R => {
      const e = R.pick(E.filter(x => /時代$/.test(x.era)));
      const ch = R.shuffle(Array.from(new Set(SO.ERAS.map(x => x[0] + '時代').concat(eras))).filter(x => x !== e.era)).slice(0, 3);
      return SO.Q({ q: `${e.ev}のは何時代か。`, a: e.era, ch, tag: e.era, exp: `${yTxt(e)}：${e.ev}。→ ${e.era}のできごと。` });
    });
    return out;
  };

  // ---------------- 時代の帯（書き込み） ----------------
  SO.ERAS = [['縄文', ''], ['弥生', ''], ['古墳', '3世紀'], ['飛鳥', '592'], ['奈良', '710'], ['平安', '794'], ['鎌倉', '1185'], ['室町', '1336'], ['安土桃山', '1573'], ['江戸', '1603'], ['明治', '1868'], ['大正', '1912'], ['昭和', '1926'], ['平成', '1989'], ['令和', '2019']];
  const ERAR = { 縄文: 'じょうもん', 弥生: 'やよい', 古墳: 'こふん', 飛鳥: 'あすか', 奈良: 'なら', 平安: 'へいあん', 鎌倉: 'かまくら', 室町: 'むろまち', 安土桃山: 'あづちももやま', 江戸: 'えど', 明治: 'めいじ', 大正: 'たいしょう', 昭和: 'しょうわ', 平成: 'へいせい', 令和: 'れいわ' };
  // lo〜hi（SO.ERAS の番号）の時代を1〜2か所かくして書かせる
  SO.eraFill = function (R, lo, hi) {
    const n = 5; const E = SO.ERAS;
    const s0 = Math.max(0, Math.min(E.length - n, R.int(lo - 2, hi - 2)));
    const items = E.slice(s0, s0 + n);
    const cand = []; for (let i = 0; i < n; i++) if (s0 + i >= lo && s0 + i <= hi) cand.push(i);
    if (!cand.length) return null;
    const k = cand.length >= 2 && R.chance(0.45) ? 2 : 1;
    const pick = R.sample(cand, k).sort((a, b) => a - b);
    const blank = {}; pick.forEach((p, j) => { blank[p] = KK[j]; });
    const fig = { t: 'timeline', items, blank };
    if (!SO.fits(fig)) { if (k === 2) { delete blank[pick[1]]; } }
    const bl = Object.entries(blank).map(([p, kk]) => { const nm = items[p][0]; return [kk, nm + '時代', [nm, ERAR[nm], ERAR[nm] + 'じだい']]; });
    return SO.fill({ q: `時代の流れを表した図の（${bl.map(b => b[0]).join('）・（')}）にあてはまる時代の名前を、図に書きこみなさい。`, fig, blanks: bl, tag: '時代の流れ', exp: items.map(x => x[0]).join('→') + 'の順。' });
  };

  // ---------------- 地図の書き込み・記号 ----------------
  // 世界：六大州と三大洋
  SO.WORLD_SPOT = {
    na: ['北アメリカ州', [-100, 45], null, ['きたあめりかしゅう', 'きたあめりか']], sa: ['南アメリカ州', [-60, -12], null, ['みなみあめりかしゅう', 'みなみあめりか']],
    eu: ['ヨーロッパ州', [20, 52], null, ['よーろっぱしゅう']], af: ['アフリカ州', [20, 5], null, ['あふりかしゅう']],
    as: ['アジア州', [95, 48], null, ['あじあしゅう']], oc: ['オセアニア州', [135, -25], null, ['おせあにあしゅう']]
  };
  SO.OCEAN_SPOT = { pac: ['太平洋', [-140, 5], null, ['たいへいよう']], atl: ['大西洋', [-30, 25], null, ['たいせいよう']], ind: ['インド洋', [75, -20], null, ['いんどよう']] };
  // 東アジア（朝鮮半島）
  SO.ASIA_SPOT = {
    nk: ['朝鮮民主主義人民共和国', [127.0, 40.2], [131.0, 40.6], ['北朝鮮', 'きたちょうせん', 'ちょうせんみんしゅしゅぎじんみんきょうわこく']],
    sk: ['大韓民国', [128.0, 36.4], [124.2, 36.0], ['韓国', 'かんこく', 'だいかんみんこく']],
    cn: ['中華人民共和国', [120.5, 43.5], null, ['中国', 'ちゅうごく', 'ちゅうかじんみんきょうわこく']],
    ru: ['ロシア連邦', [135.5, 46.0], [137.5, 44.5], ['ロシア', 'ろしあ', 'ろしあれんぽう']],
    jp: ['日本', [138.5, 36.5], [143.5, 36.5], ['にほん', 'にっぽん', '日本国']]
  };
  // 日本：8地方
  SO.JAPAN_SPOT = {
    hok: ['北海道地方', [142.8, 43.4], [139.5, 44.8], ['ほっかいどうちほう', '北海道', 'ほっかいどう']],
    toh: ['東北地方', [140.8, 39.5], [143.5, 39.8], ['とうほくちほう', 'とうほく']],
    kan: ['関東地方', [139.8, 36.0], [142.5, 35.3], ['かんとうちほう', 'かんとう']],
    chu: ['中部地方', [137.8, 36.2], [136.0, 38.3], ['ちゅうぶちほう', 'ちゅうぶ']],
    kin: ['近畿地方', [135.7, 34.5], [136.9, 33.1], ['きんきちほう', 'きんき']],
    chg: ['中国地方', [133.0, 34.95], [132.8, 37.0], ['ちゅうごくちほう', 'ちゅうごく']],
    shi: ['四国地方', [133.5, 33.7], [133.2, 31.9], ['しこくちほう', 'しこく']],
    kyu: ['九州地方', [130.8, 32.5], [130.0, 35.3], ['きゅうしゅうちほう', 'きゅうしゅう']]
  };
  // 書き込み：地図（ids から k 個えらぶ）
  SO.mapFill = function (R, m, table, ids, k, opt) {
    opt = opt || {};
    for (let t = 0; t < 40; t++) {
      const pick = R.sample(ids, k);
      const marks = pick.map((id, j) => { const [, at, box] = table[id]; const mk = { k: KK[j], at }; if (box) mk.box = box; return mk; });
      const fig = Object.assign({ t: 'map', m, marks }, opt.fig || {});
      if (!SO.fits(fig)) continue;
      const blanks = pick.map((id, j) => [KK[j], table[id][0], table[id][3] || table[id][2] || []]);
      return SO.fill({ q: opt.q(blanks), fig, blanks, tag: opt.tag, exp: opt.exp ? opt.exp(blanks) : blanks.map(b => `${b[0]}は${b[1]}`).join('、') + '。' });
    }
    return null;
  };

  // ---------------- 気候（雨温図のデータ：おおよその平年値） ----------------
  SO.CLIM = {
    東京: { T: [5.4, 6.1, 9.4, 14.3, 18.8, 21.9, 25.7, 26.9, 23.3, 18.0, 12.5, 7.7], P: [60, 57, 116, 134, 140, 168, 156, 155, 225, 235, 96, 58], z: '温帯', k: '温暖湿潤気候', j: '太平洋側の気候' },
    札幌: { T: [-3.2, -2.7, 1.1, 7.3, 13.0, 17.0, 21.1, 22.3, 18.6, 12.1, 5.2, -0.9], P: [108, 92, 78, 55, 56, 52, 91, 127, 142, 110, 114, 115], z: '冷帯（亜寒帯）', k: '冷帯（亜寒帯）', j: '北海道の気候' },
    那覇: { T: [17.3, 17.5, 19.1, 21.5, 24.2, 27.2, 29.1, 29.0, 27.9, 25.5, 22.5, 19.0], P: [101, 115, 142, 161, 245, 284, 188, 240, 275, 179, 119, 110], z: '温帯', k: '温暖湿潤気候', j: '南西諸島の気候' },
    松本: { T: [-0.4, 0.2, 3.9, 10.3, 15.7, 19.6, 23.6, 24.7, 20.3, 13.6, 7.5, 2.1], P: [36, 44, 80, 75, 100, 126, 138, 92, 156, 102, 55, 31], z: '温帯', k: '温暖湿潤気候', j: '中央高地（内陸）の気候' },
    高松: { T: [5.9, 6.3, 9.4, 14.7, 19.8, 23.3, 27.5, 28.6, 24.7, 19.0, 13.2, 8.2], P: [39, 46, 82, 75, 101, 153, 160, 89, 165, 104, 60, 38], z: '温帯', k: '温暖湿潤気候', j: '瀬戸内の気候' },
    金沢: { T: [4.0, 4.2, 7.3, 12.6, 17.6, 21.6, 25.8, 27.3, 23.2, 17.6, 11.9, 6.8], P: [256, 163, 157, 144, 138, 170, 233, 140, 226, 177, 229, 301], z: '温帯', k: '温暖湿潤気候', j: '日本海側の気候' },
    シンガポール: { T: [26.5, 27.1, 27.5, 28.0, 28.3, 28.3, 27.9, 27.9, 27.6, 27.6, 26.9, 26.4], P: [242, 163, 182, 174, 171, 163, 159, 176, 170, 194, 256, 288], z: '熱帯', k: '熱帯雨林気候' },
    バンコク: { T: [27.0, 28.3, 29.5, 30.5, 30.0, 29.5, 29.0, 28.8, 28.4, 28.1, 27.6, 26.4], P: [13, 20, 42, 91, 248, 200, 206, 221, 334, 241, 48, 10], z: '熱帯', k: 'サバナ気候' },
    マナオス: { T: [26.6, 26.5, 26.6, 26.7, 27.0, 27.0, 27.2, 27.9, 28.3, 28.3, 28.0, 27.4], P: [260, 288, 314, 300, 256, 114, 88, 58, 83, 126, 183, 217], z: '熱帯', k: '熱帯雨林気候' },
    カイロ: { T: [14, 15, 17.5, 21, 24.5, 27, 28, 28, 26, 23.5, 19, 15], P: [5, 4, 4, 1, 0, 0, 0, 0, 0, 1, 4, 6], z: '乾燥帯', k: '砂漠気候' },
    ウランバートル: { T: [-21, -17, -8, 1, 9, 15, 17, 15, 8, 0, -11, -19], P: [2, 2, 4, 8, 15, 45, 65, 55, 23, 6, 4, 3], z: '乾燥帯', k: 'ステップ気候' },
    ローマ: { T: [8.0, 8.8, 11.0, 13.7, 18.0, 22.0, 24.9, 25.0, 21.6, 17.5, 12.6, 9.0], P: [66, 65, 56, 66, 49, 32, 19, 34, 73, 113, 111, 82], z: '温帯', k: '地中海性気候' },
    ケープタウン: { T: [21.5, 21.6, 20.3, 17.8, 15.5, 13.4, 12.8, 13.3, 14.6, 16.7, 18.8, 20.4], P: [15, 17, 20, 41, 69, 93, 82, 77, 40, 30, 14, 17], z: '温帯', k: '地中海性気候' },
    ロンドン: { T: [5.2, 5.3, 7.6, 9.9, 13.3, 16.5, 18.7, 18.5, 15.7, 12.0, 8.0, 5.5], P: [55, 41, 42, 44, 49, 45, 45, 50, 49, 69, 59, 55], z: '温帯', k: '西岸海洋性気候' },
    ブエノスアイレス: { T: [24.9, 23.6, 21.7, 17.9, 14.4, 11.6, 10.8, 12.5, 14.6, 17.8, 20.9, 23.6], P: [138, 127, 140, 119, 92, 58, 64, 64, 72, 123, 111, 120], z: '温帯', k: '温暖湿潤気候' },
    シドニー: { T: [23.5, 23.4, 22.1, 19.5, 16.6, 14.2, 13.4, 14.5, 17.0, 19.0, 20.4, 22.1], P: [91, 131, 117, 115, 92, 123, 62, 74, 59, 70, 82, 77], z: '温帯', k: '温暖湿潤気候' },
    モスクワ: { T: [-6.5, -6.7, -1.0, 6.7, 13.2, 17.0, 19.2, 17.0, 11.3, 5.6, -1.2, -5.2], P: [52, 41, 35, 37, 49, 80, 85, 82, 68, 71, 55, 52], z: '冷帯（亜寒帯）', k: '冷帯（亜寒帯）' },
    バロー: { T: [-25, -27, -26, -18, -6, 1.5, 4.5, 3.5, -0.5, -9, -18, -24], P: [4, 4, 3, 3, 4, 8, 25, 25, 15, 10, 5, 4], z: '寒帯', k: 'ツンドラ気候' },
    ラパス: { T: [7.8, 7.8, 7.7, 7.3, 6.1, 4.7, 4.3, 5.4, 6.6, 8.0, 8.7, 8.3], P: [130, 105, 72, 47, 13, 7, 9, 14, 33, 40, 53, 94], z: '高山気候', k: '高山気候' }
  };
  SO.JCITY = ['東京', '札幌', '那覇', '松本', '高松', '金沢'];
  SO.WCITY = ['シンガポール', 'バンコク', 'マナオス', 'カイロ', 'ウランバートル', 'ローマ', 'ケープタウン', 'ロンドン', 'ブエノスアイレス', 'シドニー', 'モスクワ', 'バロー', 'ラパス'];
  const KDESC = {
    熱帯雨林気候: '一年中気温が高く、雨が多い', サバナ気候: '一年中気温が高く、雨季と乾季がある', 砂漠気候: '雨がほとんど降らない', ステップ気候: '雨が少なく、短い草の草原が広がる',
    地中海性気候: '夏は乾燥し、冬に雨が多い', 西岸海洋性気候: '緯度が高いわりに冬が温暖で、一年を通して降水量の差が小さい', 温暖湿潤気候: '季節の変化がはっきりしていて、夏に雨が多い',
    '冷帯（亜寒帯）': '冬の寒さがきびしく、夏と冬の気温差が大きい', ツンドラ気候: '一年中寒く、短い夏にだけ地表の氷がとける', 高山気候: '標高が高いため、同じ緯度の低地より気温が低い'
  };
  SO.KDESC = KDESC;
  const JDESC = { 北海道の気候: '冬の寒さがきびしく、梅雨がない', 日本海側の気候: '冬に北西の季節風の影響で雪が多い', 太平洋側の気候: '夏は南東の季節風の影響で雨が多く、冬は乾燥する', '中央高地（内陸）の気候': '一年を通して降水量が少なく、夏と冬の気温差が大きい', 瀬戸内の気候: '一年を通して降水量が少なく、温暖', 南西諸島の気候: '一年中温暖で、雨が多い' };
  SO.JDESC = JDESC;
  const climFig = (c, show) => ({ t: 'climate', T: SO.CLIM[c].T, Pr: SO.CLIM[c].P, name: show ? c : '' });
  SO.climFig = climFig;
  // 世界の雨温図 → 都市
  SO.climCity = function (R) {
    const c = R.pick(SO.WCITY); const d = SO.CLIM[c];
    const ch = R.shuffle(SO.WCITY.filter(x => SO.CLIM[x].k !== d.k)).slice(0, 3);
    return SO.Q({ q: 'この雨温図にあてはまる都市を選びなさい。', a: c, ch, fig: climFig(c), tag: '雨温図', exp: `${c}：${d.k}（${KDESC[d.k]}）。` });
  };
  // 世界の雨温図 → 気候区
  SO.climKind = function (R) {
    const c = R.pick(SO.WCITY); const d = SO.CLIM[c];
    const ch = R.shuffle(Object.keys(KDESC).filter(x => x !== d.k)).slice(0, 3);
    return SO.T({ q: 'この雨温図の都市は何という気候に属するか。', a: d.k, acc: d.k === '冷帯（亜寒帯）' ? ['冷帯', '亜寒帯', 'れいたい', 'あかんたい'] : [d.k.replace('気候', '')], ch, fig: climFig(c), tag: '雨温図', mode: 'choice', exp: `${c}の雨温図。${d.k}：${KDESC[d.k]}。` });
  };
  // 世界の雨温図 → 気候帯
  SO.climZone = function (R) {
    const c = R.pick(SO.WCITY); const d = SO.CLIM[c];
    const Z = ['熱帯', '乾燥帯', '温帯', '冷帯（亜寒帯）', '寒帯'];
    const ch = R.shuffle(Z.filter(x => x !== d.z)).slice(0, 3);
    return SO.T({ q: `この雨温図の都市（${c}）が属する気候帯を答えなさい。`, a: d.z, acc: d.z === '冷帯（亜寒帯）' ? ['冷帯', '亜寒帯', 'れいたい', 'あかんたい'] : [], ch, fig: climFig(c, true), tag: '気候帯', exp: `${c}は${d.z}（${d.k}）。${KDESC[d.k]}。` });
  };
  // 日本の雨温図 → 気候区分
  SO.climJapan = function (R) {
    const c = R.pick(SO.JCITY); const d = SO.CLIM[c];
    const ch = R.shuffle(Object.keys(JDESC).filter(x => x !== d.j)).slice(0, 3);
    return SO.Q({ q: 'この雨温図は日本のある都市のものである。この都市の気候区分を選びなさい。', a: d.j, ch, fig: climFig(c), tag: '日本の気候', exp: `${c}の雨温図。${d.j}：${JDESC[d.j]}。` });
  };
  SO.climJapanCity = function (R) {
    const c = R.pick(SO.JCITY); const d = SO.CLIM[c];
    const ch = R.shuffle(SO.JCITY.filter(x => x !== c)).slice(0, 3);
    return SO.Q({ q: 'この雨温図にあてはまる都市を選びなさい。', a: c, ch, fig: climFig(c), tag: '日本の気候', exp: `${c}：${d.j}（${JDESC[d.j]}）。` });
  };

  // ---------------- 都道府県 ----------------
  // [都道府県, 県庁所在地（県名とちがう場合）, 地方, 県庁所在地のよみ]
  SO.PREF = [
    ['北海道', '札幌市', 'hok', 'さっぽろ'], ['青森県', '', 'toh'], ['岩手県', '盛岡市', 'toh', 'もりおか'], ['宮城県', '仙台市', 'toh', 'せんだい'], ['秋田県', '', 'toh'], ['山形県', '', 'toh'], ['福島県', '', 'toh'],
    ['茨城県', '水戸市', 'kan', 'みと'], ['栃木県', '宇都宮市', 'kan', 'うつのみや'], ['群馬県', '前橋市', 'kan', 'まえばし'], ['埼玉県', 'さいたま市', 'kan', 'さいたま'], ['千葉県', '', 'kan'], ['東京都', '', 'kan'], ['神奈川県', '横浜市', 'kan', 'よこはま'],
    ['新潟県', '', 'chu'], ['富山県', '', 'chu'], ['石川県', '金沢市', 'chu', 'かなざわ'], ['福井県', '', 'chu'], ['山梨県', '甲府市', 'chu', 'こうふ'], ['長野県', '', 'chu'], ['岐阜県', '', 'chu'], ['静岡県', '', 'chu'], ['愛知県', '名古屋市', 'chu', 'なごや'],
    ['三重県', '津市', 'kin', 'つ'], ['滋賀県', '大津市', 'kin', 'おおつ'], ['京都府', '', 'kin'], ['大阪府', '', 'kin'], ['兵庫県', '神戸市', 'kin', 'こうべ'], ['奈良県', '', 'kin'], ['和歌山県', '', 'kin'],
    ['鳥取県', '', 'chg'], ['島根県', '松江市', 'chg', 'まつえ'], ['岡山県', '', 'chg'], ['広島県', '', 'chg'], ['山口県', '', 'chg'],
    ['徳島県', '', 'shi'], ['香川県', '高松市', 'shi', 'たかまつ'], ['愛媛県', '松山市', 'shi', 'まつやま'], ['高知県', '', 'shi'],
    ['福岡県', '', 'kyu'], ['佐賀県', '', 'kyu'], ['長崎県', '', 'kyu'], ['熊本県', '', 'kyu'], ['大分県', '', 'kyu'], ['宮崎県', '', 'kyu'], ['鹿児島県', '', 'kyu'], ['沖縄県', '那覇市', 'kyu', 'なは']
  ];
  const RNAME = { hok: '北海道地方', toh: '東北地方', kan: '関東地方', chu: '中部地方', kin: '近畿地方', chg: '中国地方', shi: '四国地方', kyu: '九州地方' };
  SO.RNAME = RNAME;
  SO.prefRegion = function (R, i) {
    const p = SO.PREF[(i * 17 + R.int(0, 46)) % 47];
    const ch = R.shuffle(Object.values(RNAME).filter(x => x !== RNAME[p[2]])).slice(0, 3);
    return SO.Q({ q: `${p[0]}は日本の7地方区分（北海道を入れて8つ）のうち、どの地方にふくまれるか。`, a: RNAME[p[2]], ch, tag: '都道府県', exp: `${p[0]}は${RNAME[p[2]]}。`, fig: { t: 'map', m: 'japan', color: true, names: true } });
  };
  const CAP = SO.PREF.filter(p => p[1]);
  SO.prefCapital = function (R) {
    const p = R.pick(CAP.filter(x => x[0] !== '北海道'));
    const ch = R.shuffle(CAP.filter(x => x !== p).map(x => x[1])).slice(0, 3);
    return SO.T({ q: `${p[0]}の県庁所在地はどこか。`, a: p[1], acc: [p[1].replace(/市$/, ''), p[3], p[3] + 'し'], ch, tag: '都道府県', exp: `${p[0]}の県庁所在地は${p[1]}（${p[3]}し）。` });
  };
  SO.capitalPref = function (R) {
    const p = R.pick(CAP);
    const ch = R.shuffle(CAP.filter(x => x !== p).map(x => x[0])).slice(0, 3);
    return SO.Q({ q: `${p[1]}が都道府県庁所在地になっているのはどこか。`, a: p[0], ch, tag: '都道府県', exp: `${p[1]}は${p[0]}の${p[0] === '北海道' ? '道' : '県'}庁所在地。` });
  };

  // ---------------- 地図記号 ----------------
  const SYMHINT = {
    jinja: '鳥居の形', tera: '卍（まんじ）の形', school: '「文」の字', high: '「文」の字を丸で囲む', post: '昔の役所（逓信省）の「テ」', koban: '警棒を交差させた形', police: '警棒を交差させた形を丸で囲む',
    fire: '昔の消防の道具「さすまた」', city: '二重丸', library: '開いた本の形', museum: '建物の形', elder: '建物の中につえ', factory: '機械の歯車', light: '灯台を上から見て光が出る形', onsen: '湯つぼと湯けむり',
    ta: '稲をかり取ったあと', hatake: '植物の芽（ふたば）', cha: '茶の実を割った形'
  };
  SO.symQ = function (R) {
    const keys = Object.keys(SG.maps.SYMN); const k = R.pick(keys); const nm = SG.maps.SYMN[k];
    const ch = R.shuffle(keys.filter(x => x !== k).map(x => SG.maps.SYMN[x])).slice(0, 3);
    return SO.Q({ q: 'この地図記号は何を表しているか。', a: nm, ch, fig: { t: 'symbol', s: k }, tag: '地図記号', exp: `${nm}の記号（${SYMHINT[k]}）。` });
  };
  SO.symPick = function (R) {
    const keys = Object.keys(SG.maps.SYMN); const s = R.sample(keys, 4); const k = s[0]; const nm = SG.maps.SYMN[k];
    const order = R.shuffle(s); const ans = KK[order.indexOf(k)];
    return SO.Q({ q: `次の地図記号のうち、「${nm}」を表すものを選びなさい。`, a: ans, ch: KK.slice(0, 4).filter(x => x !== ans), fig: { t: 'symbol', s: order, lab: KK.slice(0, 4) }, tag: '地図記号', exp: `${nm}は${ans}（${SYMHINT[k]}）。` });
  };

  // ---------------- 時差 ----------------
  // [都市, 標準時子午線（東経＋・西経−）]
  SO.MER = [['東京', 135], ['ロンドン', 0], ['カイロ', 30], ['ペキン', 120], ['シドニー', 150], ['ニューヨーク', -75], ['ロサンゼルス', -120], ['リオデジャネイロ', -45], ['モスクワ', 45], ['バンコク', 105]];
  const lonTxt = l => (l === 0 ? '経度0度' : l > 0 ? `東経${l}度` : `西経${-l}度`);
  SO.lonTxt = lonTxt;
  SO.jisa = function (R) {
    const [a, b] = R.sample(SO.MER, 2); const h = Math.abs(a[1] - b[1]) / 15;
    return SO.C({ q: `${a[0]}（標準時子午線：${lonTxt(a[1])}）と${b[0]}（${lonTxt(b[1])}）の時差は何時間か。`, a: h, unit: '時間', ch: [h + 1, Math.abs(h - 1) || h + 2, h * 2], tag: '時差', fig: { t: 'lon', cities: [[a[0], a[1]], [b[0], b[1]]] }, exp: `経度差は${Math.abs(a[1] - b[1])}度。15度で1時間の時差なので ${Math.abs(a[1] - b[1])}÷15＝${h}時間。`, hint: '経度15度で1時間の時差だよ…' });
  };
  SO.jisaTime = function (R) {
    const a = SO.MER[0]; const b = R.pick(SO.MER.slice(1)); const h0 = R.int(0, 23); const d0 = R.int(2, 27); const mo = R.int(1, 12);
    const diff = (b[1] - a[1]) / 15;
    const fmtT = (dd, hh) => `${mo}月${dd}日${hh < 12 ? '午前' : '午後'}${hh % 12}時`;
    const at = dh => { let h = h0 + dh, d = d0; while (h < 0) { h += 24; d--; } while (h >= 24) { h -= 24; d++; } return fmtT(d, h); };
    const ans = at(diff);
    const wr = Array.from(new Set([at(-diff), at(diff + 24), at(diff - 24), at(diff + 12)])).filter(x => x !== ans).slice(0, 3);
    return SO.Q({ q: `東京（東経135度）が${fmtT(d0, h0)}のとき、${b[0]}（${lonTxt(b[1])}）は何月何日の何時か。サマータイムは考えないものとする。`, a: ans, ch: wr, tag: '時差', fig: { t: 'lon', cities: [['東京', 135], [b[0], b[1]]] }, exp: `時差は${Math.abs(diff)}時間。${b[1] < 135 ? '東京より西にあるので時刻は遅れる' : '東京より東にあるので時刻は進む'}。→ ${ans}。`, hint: '東京より西の都市ほど、時刻は遅れているよ…' });
  };

  // ---------------- 縮尺 ----------------
  SO.scale = function (R) {
    const s = R.pick([25000, 50000]); const cm = R.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 1.5, 2.5]);
    const m = cm * s / 100;
    if (R.chance(0.5)) return SO.C({ q: `${s === 25000 ? '2万5千' : '5万'}分の1の地形図で${cm}cmの長さは、実際には何mか。`, a: m, unit: 'm', ch: [m / 10, m * 10, m * 2], tag: '地形図', exp: `実際の距離＝地図上の長さ×縮尺の分母＝${cm}cm×${s}＝${m}m。`, hint: '地図上の長さに縮尺の分母をかけよう…' });
    return SO.C({ q: `実際の距離が${m}mの道のりは、${s === 25000 ? '2万5千' : '5万'}分の1の地形図上では何cmか。`, a: cm, unit: 'cm', ch: [cm * 10, cm / 2, cm * 2], tag: '地形図', exp: `${m}m＝${m * 100}cm。${m * 100}÷${s}＝${cm}cm。`, hint: 'まず実際の距離をcmになおそう…' });
  };

  // ---------------- 入試（全単元＋入試オリジナル） ----------------
  SO.nyushi = function (ids, special) {
    return function (i, R) {
      if (special.length && i % 3 === 0) { const f = special[Math.floor(i / 3) % special.length]; const q = f(R, i); if (q) q.tag = '入試：' + (q.tag || '総合'); return q; }
      const src = ids[(i * 7 + Math.floor(i / ids.length)) % ids.length];
      const q = U[src].any(R, i % 3 === 2 || R.chance(0.3));
      if (q) q.tag = '入試：' + ((SG.UNIT_NAMES && SG.UNIT_NAMES[src]) || q.tag);
      return q;
    };
  };
})(SG);
