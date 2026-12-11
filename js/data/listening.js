/* Study Go — 英語リスニングテスト（英語の「特別」）
   中学生チャレンジテスト・公立高校入試の英語リスニング（絵を選ぶ・応答を選ぶ・会話と質問・放送／スピーチ）
   の形を参考に、この単元用に新しく書いた10題（13問）。音声を聞いて、ア〜エから答えを選ぶ。
   item: { part, title, q（指示）, fig, lines: [[話す人, 'f'|'m', 英文]], qs: [{ ask, lab, kind, ch, pics, names, a, exp }], exp, hint }
   kind: 'text'（英文の選択肢）・'pic'（絵の選択肢 pics）・'mark'（図の中のア〜エ） */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const K = ['ア', 'イ', 'ウ', 'エ'];
  const r1 = v => Math.round(v * 10) / 10;
  const T = (x, y, s, cls, a) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${a || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  const W = (vb, body, label, cls) => `<svg class="fig-svg ${cls || 'lsn-fig'}" viewBox="${vb.join(' ')}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // ---------- 選択肢の絵 ----------
  const ICONS = {
    cap: ['帽子', '<path d="M26,46 a22,22 0 0 1 44,0 z" class="spk-icf"/><path d="M22,46 H80 q3,7 -6,7 H28 q-6,0 -6,-7 z" class="spk-icf"/><path d="M48,25 V46" class="spk-ic" style="stroke-width:1.4"/><circle cx="48" cy="23" r="2.6" class="spk-ic"/>'],
    tshirt: ['Tシャツ', '<path d="M37,14 L26,19 L15,31 L24,40 L31,34 V62 H65 V34 L72,40 L81,31 L70,19 L59,14 Q48,25 37,14 Z" class="spk-icf"/><path d="M41,44 h14" class="spk-ic" style="stroke-width:1.6"/>'],
    watch: ['腕時計', '<rect x="39" y="5" width="18" height="62" rx="5" class="spk-icf"/><circle cx="48" cy="36" r="17" class="lsn-face"/><path d="M48,36 V25 M48,36 L56,41" class="spk-ic"/>'],
    umbrella: ['かさ', '<path d="M16,38 Q48,4 80,38 Q72,32 64,38 Q56,32 48,38 Q40,32 32,38 Q24,32 16,38 Z" class="spk-icf"/><path d="M48,38 V60 q0,6 -6,6 q-5,0 -5,-5" class="spk-ic"/><path d="M48,15 V9" class="spk-ic"/>']
  };
  function icon(p) { const [nm, b] = ICONS[p]; return W([0, 0, 96, 72], b, nm, 'lsn-pic'); }
  // 時計 'HH:MM'
  function clock(hm) {
    const [h, m] = hm.split(':').map(Number); const cx = 48, cy = 38, R = 30;
    let b = `<circle cx="${cx}" cy="${cy}" r="${R}" class="lsn-face"/>`;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = k % 3 ? 26 : 23; b += `<path d="M${r1(cx + Math.sin(a) * r0)},${r1(cy - Math.cos(a) * r0)} L${r1(cx + Math.sin(a) * 28)},${r1(cy - Math.cos(a) * 28)}" class="lsn-tick"/>`; }
    [[12, 0], [3, 1], [6, 2], [9, 3]].forEach(([n, k]) => { const a = k * Math.PI / 2; b += T(cx + Math.sin(a) * 17, cy - Math.cos(a) * 17, String(n), 'ft lsn-cn'); });
    const ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
    b += `<path d="M${cx},${cy} L${r1(cx + Math.sin(ah) * 13)},${r1(cy - Math.cos(ah) * 13)}" class="lsn-hh"/><path d="M${cx},${cy} L${r1(cx + Math.sin(am) * 22)},${r1(cy - Math.cos(am) * 22)}" class="lsn-mh"/><circle cx="${cx}" cy="${cy}" r="2.6" class="lsn-pin"/>`;
    return W([0, 0, 96, 76], b, `${h}時${m ? m + '分' : ''}をさす時計`, 'lsn-pic');
  }
  // 横棒グラフ（修学旅行でしたいこと）
  const BAR_L = ['お寺', '買い物', '食べ物', 'ショー'];
  function bars(v) {
    let b = `<path d="M50,4 V88" class="lsn-ax"/>`;
    v.forEach((n, i) => {
      const y = 8 + i * 21, w = n * 6.4;
      b += T(44, y + 6.5, BAR_L[i], 'ft lsn-bl', 'end') + `<rect x="50" y="${y}" width="${w}" height="13" rx="3" class="lsn-bar"/>` + T(55 + w, y + 6.5, String(n), 'ft lsn-bl', 'start');
    });
    return W([0, 0, 150, 92], b, 'グラフ：' + v.map((n, i) => `${BAR_L[i]} ${n}人`).join('、'), 'lsn-pic lsn-graph');
  }
  const PIC = { icon, clock, bars };

  // ---------- 問題の図 ----------
  // 町の地図（道案内）
  function town() {
    const rd = 'lsn-road';
    let b = `<rect x="2" y="2" width="316" height="232" rx="10" class="spk-panel"/>`;
    b += `<rect x="146" y="8" width="28" height="200" class="${rd}"/><rect x="8" y="56" width="304" height="24" class="${rd}"/><rect x="8" y="132" width="304" height="24" class="${rd}"/>`;
    b += `<path d="M160,12 V204" class="lsn-cl"/><path d="M12,68 H308 M12,144 H308" class="lsn-cl"/>`;
    const bld = (x, y, w, h, s, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls || 'spk-room'}"/>` + T(x + w / 2, y + h / 2, s, cls === 'lsn-mk' ? 'ft lsn-mt' : 'ft spk-rm');
    // 2つ目の角（上の通り）
    b += bld(80, 14, 60, 38, 'エ', 'lsn-mk') + bld(14, 14, 60, 38, 'Cafe');
    b += bld(180, 14, 60, 38, '', 'spk-room') + `<path d="M210,24 v14 M203,31 h14" class="lsn-cross"/>` + T(210, 45, 'Hospital', 'ft spk-rm');
    b += bld(246, 14, 60, 38, 'ア', 'lsn-mk');
    b += bld(180, 86, 60, 40, 'イ', 'lsn-mk') + bld(246, 86, 60, 40, 'Bookstore');
    b += `<rect x="14" y="86" width="126" height="40" rx="4" class="lsn-park"/>` + T(77, 106, 'Park', 'ft spk-rm');
    // 1つ目の角（下の通り）
    b += bld(180, 162, 60, 40, 'ウ', 'lsn-mk') + bld(246, 162, 60, 40, 'Bank');
    b += bld(110, 210, 100, 22, 'Station', 'spk-room');
    b += `<circle cx="160" cy="194" r="6" class="spk-here"/>` + T(140, 190, 'You are here', 'ft spk-rm', 'end') + `<path d="M160,186 V170" class="lsn-arw"/><path d="M155,175 L160,168 L165,175" class="lsn-arw"/>`;
    return W([0, 0, 320, 236], b, '地図：駅（現在地）から北へのびる道に、角が2つある。2つ目の角の右側の手前に Hospital、その右どなりにア。2つ目の角の右側の向かいにイ。1つ目の角を右に曲がった右側にウ。2つ目の角の左側にエ（となりに Cafe）。', 'lsn-fig');
  }
  // バスの時刻表
  function bus() {
    let b = `<rect x="2" y="2" width="316" height="128" rx="10" class="spk-panel"/>` + T(160, 20, 'Bus Timetable', 'ft spk-mt');
    b += T(160, 41, 'Minami Station → Sakura Park', 'ft spk-mi');
    b += `<rect x="20" y="56" width="280" height="64" rx="6" class="spk-room"/><path d="M76,56 V120 M20,88 H300" class="lsn-tl"/>`;
    b += T(48, 72, '9', 'ft lsn-big') + T(48, 104, '10', 'ft lsn-big');
    ['00', '20', '40'].forEach((m, k) => { b += T(118 + k * 72, 72, m, 'ft lsn-big'); });
    b += T(118, 104, '00', 'ft lsn-big') + T(190, 104, '20', 'ft lsn-big') + T(262, 104, '40', 'ft lsn-big');
    return W([0, 0, 320, 132], b, 'バスの時刻表（Minami Station から Sakura Park 行き）：9時 00分・20分・40分、10時 00分・20分・40分', 'lsn-fig');
  }
  SG.fig.ext = Object.assign(SG.fig.ext || {}, { 'lsn-town': town, 'lsn-bus': bus });

  // ---------- 問題 ----------
  const PART = { A: 'Part A 絵・図を選ぶ', B: 'Part B 応答を選ぶ', C: 'Part C 会話と質問', D: 'Part D 放送・スピーチ' };
  const QA = '会話を聞いて、質問の答えとして最も適しているものを、ア〜エから1つ選びなさい。';
  const ITEMS = [
    {
      part: 'A', title: '誕生日のプレゼント', q: QA,
      lines: [
        ['Yuki', 'f', "Hi, Tom. I'm looking for a birthday present for my brother."],
        ['Tom', 'm', 'How about a cap? This one is cool.'],
        ['Yuki', 'f', 'He already has a lot of caps.'],
        ['Tom', 'm', 'Then how about this watch?'],
        ['Yuki', 'f', "It's nice, but it's too expensive for me. Oh, look at this T-shirt. He goes running every morning. This is good for running."],
        ['Tom', 'm', "That's a good idea. I'm sure he'll like it."]
      ],
      qs: [{ ask: 'What will Yuki buy for her brother?', kind: 'pic', pics: [['icon', 'cap'], ['icon', 'tshirt'], ['icon', 'watch'], ['icon', 'umbrella']], names: ['帽子', 'Tシャツ', '腕時計', 'かさ'], a: 1,
        exp: '帽子は「もうたくさん持っている」、腕時計は「高すぎる」。最後に **This is good for running.** と言って T シャツに決めているよ。' }],
      hint: 'いくつかの物が出てくるよ。but や Then のあとで、気持ちがどう変わるかに注目しよう…'
    },
    {
      part: 'A', title: '待ち合わせの時間', q: QA,
      lines: [
        ['Ken', 'm', 'Emma, shall we go to the zoo this Saturday?'],
        ['Emma', 'f', 'Sure. What time shall we meet?'],
        ['Ken', 'm', 'How about nine thirty at the station?'],
        ['Emma', 'f', 'Sorry, I have a piano lesson until ten. And it takes thirty minutes from my house to the station.'],
        ['Ken', 'm', 'I see. Then shall we meet at eleven?'],
        ['Emma', 'f', 'OK. See you at eleven at the station.']
      ],
      qs: [{ ask: 'What time will Ken and Emma meet at the station?', kind: 'pic', pics: [['clock', '9:30'], ['clock', '10:00'], ['clock', '10:30'], ['clock', '11:00']], names: ['9時30分', '10時', '10時30分', '11時'], a: 3,
        exp: 'ピアノのレッスンが **10時まで**、家から駅まで **30分** かかる。ケンが **eleven（11時）** と言い直して、エマも OK と答えているよ。' }],
      hint: '時刻がいくつも出てくるよ。最後に2人が決めた時刻はどれかな…'
    },
    {
      part: 'A', title: '道案内', q: QA, fig: { t: 'lsn-town' },
      lines: [
        ['Ms. Brown', 'f', 'Excuse me. Could you tell me the way to the post office?'],
        ['Daiki', 'm', 'Sure. Go straight along this street and turn right at the second corner.'],
        ['Ms. Brown', 'f', 'Turn right at the second corner?'],
        ['Daiki', 'm', "Yes. Then you'll see a hospital on your left. The post office is next to it."],
        ['Ms. Brown', 'f', 'Thank you very much.']
      ],
      qs: [{ ask: 'Where is the post office?', kind: 'mark', a: 0,
        exp: '現在地（You are here）から北へまっすぐ進み、**2つ目の角を右** に曲がる。**左側に病院（hospital）** があり、郵便局はその **となり（next to it）** だからア。' }],
      hint: 'You are here から、地図の上を指でたどりながら聞いてみよう。何番目の角を、どちらに曲がるかな…'
    },
    {
      part: 'B', title: '朝の会話', q: '会話を聞いて、Lucy の最後の言葉に続く Ken の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Lucy', 'f', 'Ken, you look tired this morning.'],
        ['Ken', 'm', 'Yes. I studied until late last night.'],
        ['Lucy', 'f', 'Oh, really? What did you study?']
      ],
      qs: [{ lab: 'Ken の言葉として最も適しているものは？', kind: 'text', ch: ['I studied for three hours.', 'Yes, I studied very hard.', 'Math. We have a test today.', 'At the library.'], a: 2,
        exp: '**What**（何を）勉強したかを聞かれているので、教科を答えている **Math.** が正解。ア は時間（How long）、イ は Yes/No、エ は場所（Where）への答えだね。' }],
      hint: '最後の質問の最初の1語（疑問詞）を聞きのがさないようにしよう…'
    },
    {
      part: 'B', title: 'お店で', q: '会話を聞いて、店員の最後の言葉に続く Taro の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Clerk', 'f', 'May I help you?'],
        ['Taro', 'm', "Yes, please. I'm looking for a bag for school."],
        ['Clerk', 'f', "How about this black one? It's the most popular."]
      ],
      qs: [{ lab: 'Taro の言葉として最も適しているものは？', kind: 'text', ch: ['Nice. How much is it?', 'I bought it last week.', "Yes, it's my bag.", "You're welcome."], a: 0,
        exp: '店員にすすめられたかばんについて「いいですね。いくらですか」とたずねる ア が自然。**How about ~?** は「〜はどうですか」とすすめる言い方だよ。' }],
      hint: 'How about this black one? と、すすめられたあとの返事として自然なものを選ぼう…'
    },
    {
      part: 'B', title: '電話で', q: '会話を聞いて、Kate の最後の言葉に続く Yumi の父の言葉として最も適しているものを、ア〜エから1つ選びなさい。',
      lines: [
        ['Kate', 'f', 'Hello. This is Kate. May I speak to Yumi, please?'],
        ["Yumi's father", 'm', "Sorry, Kate. She isn't at home now."],
        ['Kate', 'f', 'Oh, what time will she come home?']
      ],
      qs: [{ lab: 'Yumi の父の言葉として最も適しているものは？', kind: 'text', ch: ['She went to the library.', 'Yes, she will.', 'Please call her again.', 'Around six, I think.'], a: 3,
        exp: '**What time**（何時に）帰ってくるかを聞かれているので、時刻を答えている **Around six, I think.**（6時ごろだと思うよ）が正解。' }],
      hint: '電話の会話だよ。最後の質問は「何時に」をたずねているね…'
    },
    {
      part: 'C', title: '放課後の約束', q: QA,
      lines: [
        ['Lisa', 'f', "Ken, let's play basketball in the gym after school."],
        ['Ken', 'm', "Sorry, Lisa. I can't today. I have to go home early."],
        ['Lisa', 'f', 'Why? Do you have a lesson?'],
        ['Ken', 'm', 'No. My mother is working late today, so I have to take care of my little sister.'],
        ['Lisa', 'f', "I see. Then let's play tomorrow."]
      ],
      qs: [{ ask: 'Why does Ken have to go home early today?', kind: 'text', ch: ['Because he has a piano lesson.', 'Because he wants to play basketball at home.', 'Because he has to take care of his sister.', 'Because his mother will come home early.'], a: 2,
        exp: 'Do you have a lesson? には **No** と答えているよ。理由は **so I have to take care of my little sister**（妹の世話をしなければならない）。お母さんは **遅くまで** 働くので、エ は逆だね。' }],
      hint: 'Why（なぜ）の答えは、so や because の前後にあることが多いよ…'
    },
    {
      part: 'C', title: 'バスの時刻表', q: '会話を聞いて、質問の答えとして最も適しているものを、ア〜エから1つ選びなさい。図はバスの時刻表です。', fig: { t: 'lsn-bus' },
      lines: [
        ['Mike', 'm', 'Aya, the concert in Sakura Park starts at ten. Which bus should we take?'],
        ['Aya', 'f', 'It takes twenty minutes from this station to the park by bus.'],
        ['Mike', 'm', 'So the bus at nine forty will get there at ten. That will be too late.'],
        ['Aya', 'f', "Right. I want to buy something to drink before the concert. Let's get to the park twenty minutes before it starts."],
        ['Mike', 'm', "OK. Let's take that bus."]
      ],
      qs: [{ ask: 'What time will Mike and Aya take the bus?', kind: 'text', ch: ['9:00', '9:20', '9:40', '10:00'], a: 1,
        exp: 'コンサートは **10時** 開始。その **20分前（9時40分）** に公園に着きたい。バスで **20分** かかるので、**9時20分** のバスに乗ればいいね。' }],
      hint: '「何時に始まる」「何分かかる」「何分前に着きたい」の3つをメモして計算しよう…'
    },
    {
      part: 'D', title: 'ALT の校内放送', q: 'ALT の Green 先生の校内放送を聞いて、質問の答えとして最も適しているものを、ア〜エからそれぞれ1つ選びなさい。',
      lines: [
        ['Ms. Green', 'f', 'Good morning, everyone. This is Ms. Green. Today, I am going to tell you about our English Day.'],
        ['Ms. Green', 'f', 'It will be held on Friday, November tenth.'],
        ['Ms. Green', 'f', 'In the morning, you will make groups and play English games in the gym.'],
        ['Ms. Green', 'f', 'After lunch, each group will make a short speech about our town. The best group will get a prize.'],
        ['Ms. Green', 'f', 'Please bring a dictionary and something to write with. If you have any questions, please come to the teachers\' room. Thank you.']
      ],
      qs: [
        { ask: 'When will English Day be held?', kind: 'text', ch: ['On Monday, November 10.', 'On Friday, November 10.', 'On Friday, November 12.', 'On Friday, December 10.'], a: 1,
          exp: '**Friday, November tenth**（11月10日金曜日）と言っているよ。曜日・月・日の3つを確かめよう。' },
        { ask: 'What will the students do after lunch?', kind: 'text', ch: ['They will play English games.', 'They will eat lunch with Ms. Green.', 'They will make a short speech in groups.', "They will visit the teachers' room."], a: 2,
          exp: '**After lunch, each group will make a short speech about our town.** とあるので ウ。英語のゲームは **午前中（In the morning）** だね。' },
        { ask: 'What should the students bring?', kind: 'text', ch: ['A dictionary and something to write with.', 'A prize and a pen.', 'Their lunch and a dictionary.', 'Pictures of their town.'], a: 0,
          exp: '**Please bring a dictionary and something to write with.**（辞書と書くもの）だから ア。' }
      ],
      hint: '放送のまえに、3つの質問と選択肢を先に読んでおこう。「いつ」「何を」をメモしながら聞くといいよ…'
    },
    {
      part: 'D', title: 'クラスのアンケート発表', q: 'Haruto のスピーチを聞いて、質問の答えとして最も適しているものを、ア〜エからそれぞれ1つ選びなさい。',
      lines: [
        ['Haruto', 'm', "Hello, everyone. I asked my classmates, \"What do you want to do on our school trip?\" Thirty students answered."],
        ['Haruto', 'm', 'Twelve students want to visit old temples. Shopping was second. Eight students chose it.'],
        ['Haruto', 'm', 'Six students want to eat local food, and four students want to see a show.'],
        ['Haruto', 'm', 'I was surprised, because I thought shopping would be the most popular. On our trip, I want to learn about the history of the city. Thank you.']
      ],
      qs: [
        { ask: 'Which graph shows the result?', kind: 'pic', pics: [['bars', [8, 12, 6, 4]], ['bars', [12, 8, 4, 6]], ['bars', [12, 8, 6, 4]], ['bars', [12, 6, 8, 4]]], names: ['お寺8・買い物12・食べ物6・ショー4', 'お寺12・買い物8・食べ物4・ショー6', 'お寺12・買い物8・食べ物6・ショー4', 'お寺12・買い物6・食べ物8・ショー4'], a: 2,
          exp: 'お寺（temples）**12人**、買い物（shopping）**8人**、食べ物（local food）**6人**、ショー（a show）**4人**。数字と内容をセットでメモしよう。' },
        { ask: 'Why was Haruto surprised?', kind: 'text', ch: ['Because thirty students answered.', 'Because he does not like history.', 'Because old temples were not popular.', 'Because shopping was not the most popular.'], a: 3,
          exp: '**I thought shopping would be the most popular**（買い物がいちばん人気だと思っていた）のに、実際は2番目だったから。' }
      ],
      hint: '数字が4つ出てくるよ。グラフの棒の長さをくらべながら聞こう…'
    }
  ];
  const NUMW = ['one', 'two', 'three', 'four'];
  ITEMS.forEach((it, i) => {
    it.no = i + 1; it.w = 'listen'; it.tag = PART[it.part];
    it.a = ansText(it);
    it.speech = it.lines.concat(it.qs.filter(s => s.ask).map((s, k, all) => ['Question', 'n', (all.length > 1 ? `Question ${NUMW[k]}: ` : 'Question: ') + s.ask]));
  });
  // 答えの文字列（結果画面・復習で使う）
  function ansText(q) {
    return q.qs.map((s, k) => (q.qs.length > 1 ? `（${k + 1}）` : '') + K[s.a] + (s.kind === 'text' ? ' ' + s.ch[s.a] : s.kind === 'pic' ? `（${s.names[s.a]}）` : '')).join('　');
  }
  // 選択肢のボタンの中身
  function chHtml(s, k) {
    if (s.kind === 'pic') { const [f, v] = s.pics[k]; return PIC[f](v); }
    if (s.kind === 'text') return `<span class="en">${esc(s.ch[k])}</span>`;
    return '';
  }
  const chName = (s, k) => K[k] + (s.kind === 'text' ? ' ' + s.ch[k] : s.kind === 'pic' ? ' ' + s.names[k] : '');
  SG.listen = { items: ITEMS, K, chHtml, chName, ansText };
  SG.engGen = SG.engGen || {};
  SG.engGen['e-listen'] = function (i) { return Object.assign({}, ITEMS[i % ITEMS.length]); };
  SG.engGen['e-listen'].count = ITEMS.length;

  // ---------- アンダースタンド ----------
  SG.LESSONS = SG.LESSONS || {};
  SG.LESSONS['e-listen'] = [
    ['リスニングテストの流れ', '① 音声を聞く前に、**質問と選択肢を先に読む**\n② **音声を聞く**（1題につき2回まで）\n③ ア〜エから答えを選ぶ（2回目を聞いてから選び直してもOK）\n④ **答え合わせ** をタップ。1問1点、ぜんぶで **13問**', '先に読む → 聞く → 選ぶ → 答え合わせ', 'ふぁ...選択肢を先に見ておくと、どこを聞けばいいかわかるよ…'],
    ['疑問詞を聞きのがさない', '・**What**（何）→ 物・教科・すること\n・**When / What time**（いつ・何時）→ 日付・曜日・時刻\n・**Where**（どこ）→ 場所\n・**Why**（なぜ）→ Because ~ / so ~ のあとに理由\n・**How many / How much**（いくつ・いくら）→ 数・値段', 'Q: What did you study?\nA: Math.（教科を答える）', 'ふぁ...応答を選ぶ問題は、最後の文の最初の1語がいちばん大事…'],
    ['とちゅうで変わる情報に注意', '・**but / Then / Sorry** のあとで予定や考えが変わることが多い\n・時刻や数は **計算が必要** なこともある（〜時まで、〜分かかる）\n・最後に2人が **OK** と言ったものが答えになりやすい', 'How about 9:30? → Sorry, ... → Then shall we meet at eleven? → OK.', 'ふぁ...最初に出てきた時刻や物に飛びつかないようにしよう…'],
    ['放送・スピーチはメモをとる', '・**いつ・どこで・何をする・何を持ってくる** を短くメモ\n・数字は「お寺 12」のように **内容とセット** で書く\n・道案内は **地図を指でたどり** ながら聞く（second corner = 2つ目の角、on your left = 左側）', 'temples 12 / shopping 8 / food 6 / show 4', 'ふぁ...全部を書こうとしなくていいよ。キーワードだけで十分…']
  ];
})(SG);
