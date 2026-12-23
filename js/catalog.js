/* Study Go — unit catalog and question bank builder */
(function (SG) {
  'use strict';
  // grade: 0 = 全学年共通（中学）, 1..3, 7 = 小学生（小3〜小6の基礎）, 8 = 高校（Beta）, 9 = 入試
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

    // 小学生：問題数は js/data/elem.js と elem2.js で決まる
    U('e-ja-kanji', 'ja', 7, '漢字の読み書き（小学校の漢字）', 112, { elem: true, short: '小学校の漢字' }),
    U('e-ja-word', 'ja', 7, '言葉のきまり（主語・述語・ことわざ など）', 98, { elem: true, short: '言葉のきまり' }),
    U('e-ma-calc', 'ma', 7, '整数の計算（筆算・わり算・概数）', 100, { elem: true, short: '整数の計算' }),
    U('e-ma-frac', 'ma', 7, '小数と分数の計算', 100, { elem: true }),
    U('e-ma-shape', 'ma', 7, '図形と量（面積・体積・角・単位）', 100, { elem: true, short: '図形と量' }),
    U('e-ma-ratio', 'ma', 7, '割合・速さ・平均・比', 100, { elem: true }),
    U('e-ja-read', 'ja', 7, '文章の読み取り（物語・説明文・詩）', 36, { elem: true, short: '文章の読み取り' }),
    U('e-ma-word', 'ma', 7, '文章題（何倍・植木算・きまり など）', 96, { elem: true, short: '文章題' }),
    U('e-ma-data', 'ma', 7, 'データ・場合の数・比例・文字と式', 96, { elem: true, short: 'データと場合の数' }),
    U('e-en-word', 'en', 7, '英単語（色・数・曜日・月 など）', 190, { elem: true, short: '英単語' }),
    U('e-en-talk', 'en', 7, '英語の表現（あいさつ・たずね方）', 48, { elem: true, short: '英語の表現' }),
    U('e-sc-life', 'sc', 7, '生き物と人の体', 32, { elem: true }),
    U('e-sc-matter', 'sc', 7, 'ものと力・電気', 40, { elem: true }),
    U('e-sc-earth', 'sc', 7, '天気・月と星・大地', 32, { elem: true }),
    U('e-so-map', 'so', 7, '地図とくらし', 51, { elem: true }),
    U('e-so-pref', 'so', 7, '都道府県', 68, { elem: true }),
    U('e-so-ind', 'so', 7, '日本の国土と産業', 30, { elem: true }),
    U('e-so-hist', 'so', 7, '日本の歴史（人物とできごと）', 77, { elem: true, short: '日本の歴史' }),
    U('e-so-civ', 'so', 7, '政治のしくみと世界の国々', 40, { elem: true, short: '政治と世界' }),

    // 高校（Beta）：field は科目名。問題数は js/data/hs-*.js で決まる（n は読み込み時に上書き）
    ...[
      ['h-ja-hyoron', 'ja', '現代の国語', '評論・論説文の読解（評論用語・論理の展開）', '評論・論説文'],
      ['h-ja-kanji', 'ja', '現代の国語', '漢字・語彙（高校レベル）', '漢字・語彙'],
      ['h-ja-jitsuyo', 'ja', '現代の国語', '実用文・資料の読み取りと表現活動', '実用文・資料'],
      ['h-ja-kobun', 'ja', '言語文化', '古典文法（用言の活用・助動詞・助詞・敬語）', '古典文法'],
      ['h-ja-kogo', 'ja', '言語文化', '古文単語・古典常識', '古文単語'],
      ['h-ja-sakuhin', 'ja', '言語文化', '古典の作品（竹取物語〜平家物語）', '古典の作品'],
      ['h-ja-kanbun', 'ja', '言語文化', '漢文（返り点・書き下し文・句法・故事成語）', '漢文'],
      ['h-ja-kindai', 'ja', '言語文化', '近現代の文学・短歌・俳句（山月記・こころ・舞姫・檸檬など）', '近現代の文学'],
      ['h-ja-ronri', 'ja', '論理国語', '論理的な文章の読み方・書き方', '論理的な文章'],
      ['h-ja-bungei', 'ja', '文学国語', '小説・詩歌・戯曲の鑑賞と表現の工夫', '小説・詩歌の鑑賞'],
      ['h-ja-hyogen', 'ja', '国語表現', '小論文・意見文・プレゼン・討論', '小論文・プレゼン'],
      ['h-ja-tankyu', 'ja', '古典探究', '古典の文学史と文化背景', '古典の文学史'],

      ['h-m1-num', 'ma', '数学Ⅰ', '数と式（展開・因数分解・実数・根号・一次不等式・絶対値）', '数と式'],
      ['h-m1-set', 'ma', '数学Ⅰ', '集合と命題', '集合と命題'],
      ['h-m1-quad', 'ma', '数学Ⅰ', '二次関数（グラフ・最大最小・二次方程式・二次不等式）', '二次関数'],
      ['h-m1-trig', 'ma', '数学Ⅰ', '図形と計量（三角比・正弦定理・余弦定理・面積）', '図形と計量'],
      ['h-m1-data', 'ma', '数学Ⅰ', 'データの分析（代表値・分散・標準偏差・相関係数・仮説検定）', 'データの分析'],
      ['h-ma-geo', 'ma', '数学A', '図形の性質（三角形・円・作図・空間図形）', '図形の性質'],
      ['h-ma-prob', 'ma', '数学A', '場合の数と確率（順列・組合せ・確率・期待値）', '場合の数と確率'],
      ['h-ma-int', 'ma', '数学A', '数学と人間の活動（約数・倍数・互除法・n進法）', '整数の性質'],
      ['h-m2-poly', 'ma', '数学Ⅱ', 'いろいろな式・式と証明（除法・二項定理・恒等式・不等式）', '式と証明'],
      ['h-m2-cplx', 'ma', '数学Ⅱ', '複素数と方程式', '複素数と方程式'],
      ['h-m2-coord', 'ma', '数学Ⅱ', '図形と方程式（点と直線・円・軌跡と領域）', '図形と方程式'],
      ['h-m2-trig', 'ma', '数学Ⅱ', '三角関数（一般角・加法定理・グラフ・方程式）', '三角関数'],
      ['h-m2-exp', 'ma', '数学Ⅱ', '指数関数・対数関数', '指数・対数'],
      ['h-m2-calc', 'ma', '数学Ⅱ', '微分・積分の考え（導関数・接線・極値・定積分と面積）', '微分・積分'],
      ['h-mb-seq', 'ma', '数学B', '数列（等差・等比・Σ・漸化式・数学的帰納法）', '数列'],
      ['h-mb-stat', 'ma', '数学B', '統計的な推測（確率分布・正規分布・推定）', '統計的な推測'],
      ['h-m3-lim', 'ma', '数学Ⅲ', '極限（数列の極限・関数の極限）', '極限'],
      ['h-m3-diff', 'ma', '数学Ⅲ', '微分法（いろいろな関数の微分・微分の応用）', '微分法'],
      ['h-m3-int', 'ma', '数学Ⅲ', '積分法（不定積分・定積分・面積・体積）', '積分法'],
      ['h-mc-vec', 'ma', '数学C', 'ベクトル（平面ベクトル・空間ベクトル）', 'ベクトル'],
      ['h-mc-curve', 'ma', '数学C', '平面上の曲線と複素数平面（二次曲線・極座標・複素数平面）', '平面上の曲線'],

      ['h-e-bunkei', 'en', '英文法', '品詞・文型（第1〜5文型・自動詞と他動詞・使役・知覚動詞）', '品詞・文型'],
      ['h-e-tense', 'en', '英文法', '時制（進行形・完了形・時と条件の副詞節）', '時制'],
      ['h-e-aux', 'en', '英文法', '助動詞（助動詞＋have＋過去分詞・慣用表現）', '助動詞'],
      ['h-e-pass', 'en', '英文法', '受動態', '受動態'],
      ['h-e-inf', 'en', '英文法', '不定詞（3用法・形式主語・意味上の主語・完了形）', '不定詞'],
      ['h-e-ger', 'en', '英文法', '動名詞（意味上の主語・慣用表現・不定詞との使い分け）', '動名詞'],
      ['h-e-part', 'en', '英文法', '分詞（名詞修飾・補語・分詞構文・付帯状況の with）', '分詞'],
      ['h-e-rel', 'en', '英文法', '関係詞（関係代名詞・関係副詞・複合関係詞）', '関係詞'],
      ['h-e-comp', 'en', '英文法', '比較（原級・比較級・最上級・慣用表現）', '比較'],
      ['h-e-subj', 'en', '英文法', '仮定法（過去・過去完了・I wish・as if・if の省略）', '仮定法'],
      ['h-e-neg', 'en', '英文法', '否定・疑問・話法（部分否定・付加疑問・間接話法）', '否定・疑問・話法'],
      ['h-e-noun', 'en', '英文法', '名詞・冠詞・代名詞・前置詞・接続詞', '名詞・冠詞・前置詞'],
      ['h-e-special', 'en', '英文法', '特殊構文（強調構文・倒置・省略・無生物主語）', '特殊構文'],
      ['h-e-vocab', 'en', '語彙・読解・表現', '語彙・熟語（高校レベル）', '語彙・熟語'],
      ['h-e-read', 'en', '語彙・読解・表現', '長文読解・英文解釈', '長文読解'],
      ['h-e-comm', 'en', '語彙・読解・表現', '会話表現・英作文', '会話・英作文'],

      ['h-s-life', 'sc', '科学と人間生活', '科学と人間生活（物質・生命・光や熱・宇宙や地球）', '科学と人間生活'],
      ['h-s-mech', 'sc', '物理基礎・物理', '力学（運動・力・運動方程式・エネルギー・運動量）', '力学'],
      ['h-s-heat', 'sc', '物理基礎・物理', '熱（熱と温度・熱量・気体の法則）', '熱'],
      ['h-s-wave', 'sc', '物理基礎・物理', '波動（波・音・光）', '波動'],
      ['h-s-em', 'sc', '物理基礎・物理', '電磁気（電気回路・電場と磁場・電磁誘導）', '電磁気'],
      ['h-s-atom', 'sc', '物理基礎・物理', '原子（光子・電子・原子核・放射線）', '原子'],
      ['h-s-struct', 'sc', '化学基礎・化学', '物質の構成（原子の構造・周期表・化学結合）', '物質の構成'],
      ['h-s-react', 'sc', '化学基礎・化学', '物質の変化（物質量・酸と塩基・酸化と還元）', '物質の変化'],
      ['h-s-inorg', 'sc', '化学基礎・化学', '無機物質（非金属元素・金属元素）', '無機物質'],
      ['h-s-org', 'sc', '化学基礎・化学', '有機化合物（炭化水素・アルコール・芳香族）', '有機化合物'],
      ['h-s-poly', 'sc', '化学基礎・化学', '高分子化合物（糖・タンパク質・合成高分子）', '高分子化合物'],
      ['h-s-cell', 'sc', '生物基礎・生物', '細胞と代謝（細胞の構造・酵素・呼吸・光合成）', '細胞と代謝'],
      ['h-s-gene', 'sc', '生物基礎・生物', '遺伝情報と発現（DNA・複製・転写・翻訳）', '遺伝情報'],
      ['h-s-body', 'sc', '生物基礎・生物', '体内環境の維持（神経・ホルモン・免疫）', '体内環境'],
      ['h-s-eco', 'sc', '生物基礎・生物', '生態と環境（植生・遷移・生態系）', '生態と環境'],
      ['h-s-evo', 'sc', '生物基礎・生物', '進化と系統（進化のしくみ・分類）', '進化と系統'],
      ['h-s-earth', 'sc', '地学基礎・地学', '地球の活動と歴史（プレート・地震・火山・地層・地質時代）', '地球の活動と歴史'],
      ['h-s-atmo', 'sc', '地学基礎・地学', '大気と海洋（大気の構造・大気の循環・海流）', '大気と海洋'],
      ['h-s-space', 'sc', '地学基礎・地学', '宇宙の構造（太陽系・恒星・銀河・宇宙の歴史）', '宇宙の構造'],
      ['h-s-inq', 'sc', '理数探究基礎', '理数探究基礎（探究の進め方・実験とデータの扱い）', '理数探究基礎'],

      ['h-g-sogo', 'so', '地理総合', '地理総合（地図・地理情報システム・地球的課題・防災）', '地理総合'],
      ['h-g-kei', 'so', '地理探究', '系統地理（地形・気候・産業・人口・都市）', '系統地理'],
      ['h-g-chishi', 'so', '地理探究', '地誌（世界の諸地域）', '地誌'],
      ['h-r-kindai', 'so', '歴史総合', '近代化と私たち（産業革命・国民国家・帝国主義）', '近代化と私たち'],
      ['h-r-taishu', 'so', '歴史総合', '国際秩序の変化や大衆化・グローバル化と私たち', '大衆化・グローバル化'],
      ['h-j-kodai', 'so', '日本史探究', '日本史：原始・古代', '日本史 原始・古代'],
      ['h-j-chusei', 'so', '日本史探究', '日本史：中世', '日本史 中世'],
      ['h-j-kinsei', 'so', '日本史探究', '日本史：近世', '日本史 近世'],
      ['h-j-kingendai', 'so', '日本史探究', '日本史：近現代', '日本史 近現代'],
      ['h-w-kodai', 'so', '世界史探究', '世界史：古代文明と古代帝国', '世界史 古代'],
      ['h-w-chusei', 'so', '世界史探究', '世界史：中世の世界（イスラーム・ヨーロッパ・アジア）', '世界史 中世'],
      ['h-w-kinsei', 'so', '世界史探究', '世界史：近世の世界（大航海時代・宗教改革・絶対王政）', '世界史 近世'],
      ['h-w-kingendai', 'so', '世界史探究', '世界史：近現代の世界（市民革命〜現代）', '世界史 近現代'],
      ['h-c-kokyo', 'so', '公共', '公共（社会参画・法・政治・経済の基礎）', '公共'],
      ['h-c-rinri1', 'so', '倫理', '倫理：青年期と源流思想（ギリシア・宗教・東洋思想）', '倫理 源流思想'],
      ['h-c-rinri2', 'so', '倫理', '倫理：西洋近現代思想と日本の思想', '倫理 近現代・日本'],
      ['h-c-seiji', 'so', '政治・経済', '政治・経済：現代の政治（憲法・国会・選挙・国際政治）', '現代の政治'],
      ['h-c-keizai', 'so', '政治・経済', '政治・経済：現代の経済（市場・金融・財政・国際経済）', '現代の経済']
    ].map(([id, sub, field, name, short]) => U(id, sub, 8, name, 0, { hs: true, field, short }))
  ];
  const UNIT = {}; UNITS.forEach(u => { UNIT[u.id] = u; });
  const UNIT_NAMES = {}; UNITS.forEach(u => { UNIT_NAMES[u.id] = u.short || u.name; });
  // 応用モード：各単元に「単元ID@adv」の60問をつくる（単元一覧には出さない）
  const ADV_N = 60;
  const advId = id => id + '@adv';
  UNITS.forEach(u => {
    if (u.elem || u.hs || u.speak || u.listen) return; // 小学生・高校（Beta）とスピーキング・リスニングは基礎のみ
    const a = Object.assign({}, u, { id: advId(u.id), base: u.id, adv: true, n: ADV_N, und: false, essay: false, name: u.name + '（応用）' });
    UNIT[a.id] = a; UNIT_NAMES[a.id] = (u.short || u.name) + '（応用）';
  });
  const baseOf = id => String(id).replace(/@adv$/, '');
  const SUBJ = {}; SUBJECTS.forEach(s => { SUBJ[s.id] = s; });
  const SO_FIELD = { 1: '地理', 2: '歴史', 3: '公民' };
  const gradeLabel = (u) => (u.grade === 7 ? '小学生' : u.grade === 8 ? '高校' : u.grade === 0 ? '全学年' : u.grade === 9 ? ((u.sub === 'en' || u.sub === 'sc' || u.sub === 'so') ? '特別' : '入試') : u.sub === 'so' ? SO_FIELD[u.grade] : u.grade + '年');

  function genFor(u) {
    if (u.adv) return SG.advBuild ? SG.advBuild(u.base) : null;
    if (u.sub === 'ja') return SG.kokuGen[u.id];
    if (u.sub === 'ma') return SG.mathGen[u.id];
    if (u.sub === 'sc') return SG.sciGen[u.id];
    if (u.sub === 'so') return SG.socGen[u.id];
    return SG.engGen[u.id];
  }
  const keyOf = q => SG.plain((q.passage || '').slice(0, 30) + '|' + q.q) + '|' + q.a + (q.fig ? '|' + JSON.stringify(q.fig.L || q.fig.lab || q.fig) : '');

  // 数学の解説・選択肢の見た目をととのえる（1x → x、√5 = √5 → √5、分母が1の分数 → ふつうの数）
  const no1x = s => String(s).replace(/(^|[^\d.⟦|])1([xyab])(?![a-z\d])/g, '$1$2').replace(/(√\d+) = \1(?![\d.])/g, '$1');
  const noDen1 = s => (typeof s === 'string' ? s.replace(/⟦([^⟦|⟧]+)\|1⟧/g, '$1') : s);
  const minus = t => String(t).replace(/(^|[^0-9A-Za-z])-(?=[0-9√])/g, '$1−');       // 半角のマイナスを、ほかと同じ「−」に
  function tidyMath(q) { if (q.exp) q.exp = minus(no1x(q.exp)); if (Array.isArray(q.ch)) q.ch = q.ch.map(v => (typeof v === 'string' ? minus(noDen1(v)) : v)); }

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
      if (u.sub === 'ma') tidyMath(q);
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
