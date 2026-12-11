/* Study Go — unit catalog and question bank builder */
(function (SG) {
  'use strict';
  // grade: 0 = 全学年共通（中学）, 1..3, 7 = 小学生（Beta・小3〜小6の基礎）, 9 = 入試
  const SUBJECTS = [
    { id: 'ja', name: '国語', short: '国', color: 'var(--c-ja)' },
    { id: 'ma', name: '数学', short: '数', color: 'var(--c-ma)' },
    { id: 'en', name: '英語', short: '英', color: 'var(--c-en)' },
    { id: 'sc', name: '理科', short: '理', color: 'var(--c-sc)' },
    { id: 'so', name: '社会', short: '社', color: 'var(--c-so)' }
  ];
  const U = (id, sub, grade, name, n, opt) => Object.assign({ id, sub, grade, name, n, und: true, nyushi: false }, opt || {});
  const UNITS = [
    U('k-kanji', 'ja', 0, '漢字の読み書き', 500, { und: false }),
    U('k-koten', 'ja', 0, '古典', 150),
    U('k-bunpo', 'ja', 0, '文法（倒置法など）', 200),
    U('k-nyushi', 'ja', 9, '入試', 150, { nyushi: true }),

    U('m1-num', 'ma', 1, '数と式', 100),
    U('m1-eq', 'ma', 1, '一次方程式', 150),
    U('m1-func', 'ma', 1, '比例・反比例', 100),
    U('m1-data', 'ma', 1, 'データの活用', 60),
    U('m2-exp', 'ma', 2, '単項式・多項式', 110),
    U('m2-sim', 'ma', 2, '連立方程式', 80),
    U('m2-lin', 'ma', 2, '一次関数', 80),
    U('m2-geo', 'ma', 2, '図形（平行線と角・合同証明・三角形と四角形）', 90, { short: '図形' }),
    U('m2-data', 'ma', 2, 'データ（箱ひげ図・確率）', 100, { short: '箱ひげ図・確率' }),
    U('m3-fac', 'ma', 3, '因数分解', 120),
    U('m3-quad', 'ma', 3, '二次関数', 80),
    U('m3-qeq', 'ma', 3, '二次方程式', 100),
    U('m3-geo', 'ma', 3, '図形（相似・相似証明・円周角・三平方）', 250, { short: '相似・円・三平方' }),
    U('m3-samp', 'ma', 3, '標本調査', 50),
    U('m-nyushi', 'ma', 9, '入試', 250, { nyushi: true }),

    U('e1-verb', 'en', 1, 'be動詞・三単現', 100),
    U('e1-prog', 'en', 1, '現在進行形', 100),
    U('e1-can', 'en', 1, '助動詞 can', 80),
    U('e1-pron', 'en', 1, '名詞・代名詞・疑問詞', 120),
    U('e1-fut', 'en', 1, '未来形', 90),
    U('e2-read', 'en', 2, '1年文法の長文', 50),
    U('e2-aux', 'en', 2, 'must / have to / should', 60),
    U('e2-conj', 'en', 2, '接続詞', 100),
    U('e2-inf', 'en', 2, '不定詞', 90),
    U('e2-svoo', 'en', 2, '第4・5文型', 90),
    U('e2-comp', 'en', 2, '比較', 120),
    U('e2-perf', 'en', 2, '現在完了', 150),
    U('e3-read', 'en', 3, '長文', 30),
    U('e3-perfprog', 'en', 3, '現在完了進行形', 80),
    U('e3-pass', 'en', 3, '受け身', 100),
    U('e3-inf', 'en', 3, 'It is 〜 for 人 to …', 50),
    U('e3-rel', 'en', 3, '関係代名詞（後置修飾含む）', 80, { short: '関係代名詞' }),
    U('e3-subj', 'en', 3, '仮定法', 100),
    U('e3-indq', 'en', 3, '間接疑問文', 100),
    U('e-nyushi', 'en', 9, '高校入試（自由英作文つき）', 230, { nyushi: true, short: '高校入試', essay: true }),
    U('e-listen', 'en', 9, 'リスニングテスト', 20, { short: 'リスニング', listen: true, nq: 25 }), // js/data/listening.js（20題・25問）
    U('e-speak', 'en', 9, 'スピーキングテスト', 10, { short: 'スピーキング', speak: true }), // js/data/speaking.js

    // 理科（field: 物理・化学・生物・地学）
    U('s1-light', 'sc', 1, '光と音', 100, { field: '物理' }),
    U('s1-force', 'sc', 1, '力と圧力', 100, { field: '物理' }),
    U('s1-matter', 'sc', 1, '物質のすがた', 100, { field: '化学' }),
    U('s1-sol', 'sc', 1, '気体・水溶液・状態変化', 120, { field: '化学' }),
    U('s1-bio', 'sc', 1, '生物の観察・植物のつくりとはたらき', 150, { field: '生物', short: '生物の観察・植物' }),
    U('s1-earth', 'sc', 1, '火山・地震・地層', 100, { field: '地学' }),
    U('s2-elec', 'sc', 2, '電流・電流と磁界', 60, { field: '物理' }),
    U('s2-chem', 'sc', 2, '化学変化と原子・分子（酸化と還元・質量保存）', 130, { field: '化学', short: '化学変化と原子・分子' }),
    U('s2-bio', 'sc', 2, '細胞・動物のからだ・生物のなかま', 120, { field: '生物' }),
    U('s2-weather', 'sc', 2, '天気とその変化（気象観測・前線）', 60, { field: '地学', short: '天気とその変化' }),
    U('s3-motion', 'sc', 3, '物体の運動と力', 80, { field: '物理' }),
    U('s3-energy', 'sc', 3, '仕事とエネルギー', 50, { field: '物理' }),
    U('s3-tech', 'sc', 3, '科学技術と人間', 60, { field: '物理' }),
    U('s3-ion', 'sc', 3, '化学変化とイオン', 80, { field: '化学' }),
    U('s3-battery', 'sc', 3, '電池・酸', 40, { field: '化学' }),
    U('s3-neut', 'sc', 3, 'アルカリと中和', 60, { field: '化学' }),
    U('s3-bio', 'sc', 3, '生殖・遺伝・進化・生物のつながり', 150, { field: '生物', short: '生殖・遺伝・進化' }),
    U('s3-space', 'sc', 3, '地球と宇宙（日周・年周運動・太陽系・恒星）', 150, { field: '地学', short: '地球と宇宙' }),
    U('s3-nature', 'sc', 3, '自然と人間', 100, { field: '地学' }),
    U('s-nyushi', 'sc', 9, '入試', 280, { nyushi: true }),

    // 社会（grade 1 = 地理的分野・2 = 歴史的分野・3 = 公民的分野。学年ではなく分野で分ける）
    U('g-world', 'so', 1, '世界の構成と地域', 60, { field: '地理' }),
    U('g-climate', 'so', 1, '世界の気候と人々の生活', 80, { field: '地理' }),
    U('g-regions', 'so', 1, '身近な地域の調査・世界の諸地域', 80, { field: '地理', short: '地域の調査・世界の諸地域' }),
    U('g-japan', 'so', 1, '日本の構成と地域的特色', 100, { field: '地理' }),
    U('g-jregion', 'so', 1, '日本の諸地域', 100, { field: '地理' }),
    U('h-ancient', 'so', 2, '人類の出現・古代文明', 70, { field: '歴史' }),
    U('h-jomon', 'so', 2, '縄文・弥生・古墳時代', 90, { field: '歴史' }),
    U('h-asuka', 'so', 2, '飛鳥・奈良・平安時代（律令国家・貴族政治・武士の登場）', 120, { field: '歴史', short: '飛鳥・奈良・平安時代' }),
    U('h-kamakura', 'so', 2, '鎌倉時代', 60, { field: '歴史' }),
    U('h-muromachi', 'so', 2, '室町時代（武家政治・元寇・室町文化・戦国時代）', 100, { field: '歴史', short: '室町時代・戦国時代' }),
    U('h-azuchi', 'so', 2, '安土桃山時代', 60, { field: '歴史' }),
    U('h-edo', 'so', 2, '江戸時代（幕府・鎖国・身分制度・町人文化・改革）', 125, { field: '歴史', short: '江戸時代' }),
    U('h-meiji', 'so', 2, '開国・明治維新・自由民権運動・大日本帝国憲法', 100, { field: '歴史', short: '開国〜大日本帝国憲法' }),
    U('h-taisho', 'so', 2, '日清・日露戦争・近代産業・第一次世界大戦・世界恐慌', 100, { field: '歴史', short: '日清・日露〜世界恐慌' }),
    U('h-manshu', 'so', 2, '満州事変・日中戦争', 90, { field: '歴史' }),
    U('h-ww2', 'so', 2, '太平洋戦争・第二次世界大戦', 120, { field: '歴史' }),
    U('h-postwar', 'so', 2, '戦後の人々・戦後の民主化', 40, { field: '歴史', short: '戦後の民主化' }),
    U('h-cold', 'so', 2, '冷戦と高度経済成長', 120, { field: '歴史' }),
    U('h-modern', 'so', 2, '現代の日本と世界', 50, { field: '歴史' }),
    U('c-society', 'so', 3, '現代社会と私たちのくらし', 150, { field: '公民' }),
    U('c-const', 'so', 3, '日本国憲法と基本的人権', 150, { field: '公民' }),
    U('c-politics', 'so', 3, '民主政治と国のしくみ・地方自治', 200, { field: '公民', short: '民主政治・地方自治' }),
    U('c-economy', 'so', 3, '経済のしくみ', 200, { field: '公民' }),
    U('c-intl', 'so', 3, '社会保障と国際社会', 150, { field: '公民' }),
    U('so-nyushi', 'so', 9, '入試', 500, { nyushi: true }),

    // 小学生（Beta）：問題数は js/data/elem.js で決まる
    U('e-ja-kanji', 'ja', 7, '漢字の読み書き（小学校の漢字）', 112, { elem: true, short: '小学校の漢字' }),
    U('e-ja-word', 'ja', 7, '言葉のきまり（主語・述語・ことわざ など）', 98, { elem: true, short: '言葉のきまり' }),
    U('e-ma-calc', 'ma', 7, '整数の計算（筆算・わり算・概数）', 100, { elem: true, short: '整数の計算' }),
    U('e-ma-frac', 'ma', 7, '小数と分数の計算', 100, { elem: true }),
    U('e-ma-shape', 'ma', 7, '図形と量（面積・体積・角・単位）', 100, { elem: true, short: '図形と量' }),
    U('e-ma-ratio', 'ma', 7, '割合・速さ・平均・比', 100, { elem: true }),
    U('e-en-word', 'en', 7, '英単語（色・数・曜日・月 など）', 190, { elem: true, short: '英単語' }),
    U('e-en-talk', 'en', 7, '英語の表現（あいさつ・たずね方）', 48, { elem: true, short: '英語の表現' }),
    U('e-sc-life', 'sc', 7, '生き物と人の体', 32, { elem: true }),
    U('e-sc-matter', 'sc', 7, 'ものと力・電気', 40, { elem: true }),
    U('e-sc-earth', 'sc', 7, '天気・月と星・大地', 32, { elem: true }),
    U('e-so-map', 'so', 7, '地図とくらし', 51, { elem: true }),
    U('e-so-pref', 'so', 7, '都道府県', 68, { elem: true }),
    U('e-so-ind', 'so', 7, '日本の国土と産業', 30, { elem: true }),
    U('e-so-hist', 'so', 7, '日本の歴史（人物とできごと）', 77, { elem: true, short: '日本の歴史' })
  ];
  const UNIT = {}; UNITS.forEach(u => { UNIT[u.id] = u; });
  const UNIT_NAMES = {}; UNITS.forEach(u => { UNIT_NAMES[u.id] = u.short || u.name; });
  // 応用モード：各単元に「単元ID@adv」の60問をつくる（単元一覧には出さない）
  const ADV_N = 60;
  const advId = id => id + '@adv';
  UNITS.forEach(u => {
    if (u.elem || u.speak || u.listen) return; // 小学生（Beta）とスピーキング・リスニングは基礎のみ
    const a = Object.assign({}, u, { id: advId(u.id), base: u.id, adv: true, n: ADV_N, und: false, essay: false, name: u.name + '（応用）' });
    UNIT[a.id] = a; UNIT_NAMES[a.id] = (u.short || u.name) + '（応用）';
  });
  const baseOf = id => String(id).replace(/@adv$/, '');
  const SUBJ = {}; SUBJECTS.forEach(s => { SUBJ[s.id] = s; });
  const SO_FIELD = { 1: '地理', 2: '歴史', 3: '公民' };
  const gradeLabel = (u) => (u.grade === 7 ? '小学生' : u.grade === 0 ? '全学年' : u.grade === 9 ? ((u.sub === 'en' || u.sub === 'sc' || u.sub === 'so') ? '特別' : '入試') : u.sub === 'so' ? SO_FIELD[u.grade] : u.grade + '年');

  function genFor(u) {
    if (u.adv) return SG.advBuild ? SG.advBuild(u.base) : null;
    if (u.sub === 'ja') return SG.kokuGen[u.id];
    if (u.sub === 'ma') return SG.mathGen[u.id];
    if (u.sub === 'sc') return SG.sciGen[u.id];
    if (u.sub === 'so') return SG.socGen[u.id];
    return SG.engGen[u.id];
  }
  const keyOf = q => SG.plain((q.passage || '').slice(0, 30) + '|' + q.q) + '|' + q.a + (q.fig ? '|' + JSON.stringify(q.fig.L || q.fig.lab || q.fig) : '');

  const cache = {}, ids = {};
  // build the full, deterministic question bank of a unit
  function bank(id) {
    if (cache[id]) return cache[id];
    const u = UNIT[id]; const g = genFor(u); if (!g) { cache[id] = []; return cache[id]; }
    const base = SG.hashStr(id);
    const seen = new Set(); const out = [];
    for (let i = 0; i < u.n; i++) {
      let q = null;
      for (let j = 0, J = u.adv ? 40 : 12; j < J; j++) {
        let c;
        try { c = g(i + j * 2520, SG.makeR(base + i * 7919 + j * 104729)); } catch (e) { c = null; }
        if (!c) continue;
        if (u.adv) { c.adv = 1; if (!c.w && c.mode !== 'choice') c.mode = 'input'; }
        if (!q) q = c;
        if (!seen.has(keyOf(c))) { q = c; break; }
      }
      if (!q) continue;
      seen.add(keyOf(q));
      q.id = id + '-' + i;
      q.unit = id;
      out.push(q); ids[q.id] = q;
    }
    cache[id] = out;
    return out;
  }
  function byId(qid) {
    const m = qid.match(/^(.*)-(\d+)$/); if (!m || !UNIT[m[1]]) return null;
    bank(m[1]); return ids[qid] || null;
  }

  Object.assign(SG, { qKey: keyOf, SUBJECTS, SUBJ, UNITS, UNIT, UNIT_NAMES, gradeLabel, bank, byId, advId, baseOf, ADV_N });
})(SG);
