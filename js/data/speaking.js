/* Study Go — 英語スピーキングテスト（英語の「特別」）
   公立高校入試の英語リスニングテスト（会話・応答・校内放送・スピーチ）の形を参考に、
   この単元用に新しく書いた10問。音声を聞いて、英語で「話して」答える。
   item: { part, title, q（指示）, lines: [[話す人, 'f'|'m', 英文]], ask, task, fig, keys, soft, ng, min, sec, a, alt, exp, hint } */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const r1 = v => Math.round(v * 10) / 10;
  const T = (x, y, s, cls, a) => `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${a || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  const W = (vb, body, label) => `<svg class="fig-svg spk-fig" viewBox="${vb.join(' ')}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // ---------- 図 ----------
  const sun = (x, y) => {
    let b = `<circle cx="${x}" cy="${y}" r="8" class="spk-sun"/>`;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; b += `<path d="M${r1(x + Math.cos(a) * 11)},${r1(y + Math.sin(a) * 11)} L${r1(x + Math.cos(a) * 15)},${r1(y + Math.sin(a) * 15)}" class="spk-ray"/>`; }
    return b;
  };
  const cloud = (x, y) => `<path d="M${x - 15},${y + 7} h30 a7,7 0 0 0 0,-14 a10,10 0 0 0 -18,-3 a7,7 0 0 0 -12,17 z" class="spk-cloud"/>`;
  const rain = (x, y) => cloud(x, y - 4) + [-8, 0, 8].map(d => `<path d="M${x + d},${y + 8} l-3,7" class="spk-drop"/>`).join('');
  const WX = { sun, cloud, rain };
  const WXN = { sun: 'sunny', cloud: 'cloudy', rain: 'rainy' };
  // 天気予報 {t:'spk-wx', days:[['Saturday',['rain','rain']], ...]}
  function wx(sp) {
    const cw = 150, x0 = 6; let b = T(156, 12, 'Weather News', 'ft');
    sp.days.forEach(([d, ws], i) => {
      const x = x0 + i * (cw + 6);
      b += `<rect x="${x}" y="24" width="${cw}" height="116" rx="10" class="spk-panel"/>`;
      b += T(x + cw / 2, 40, d, 'ft');
      ws.forEach((w, j) => {
        const cx = x + 38 + j * 74;
        b += T(cx, 60, j ? 'afternoon' : 'morning', 'ft fs');
        b += WX[w](cx, 94);
        b += T(cx, 126, WXN[w], 'ft fs');
      });
    });
    return W([0, 0, 318, 146], b, '天気予報：' + sp.days.map(([d, ws]) => `${d} 午前 ${WXN[ws[0]]}・午後 ${WXN[ws[1]]}`).join('、'));
  }
  // 学校の案内図 {t:'spk-map', floors:[['2F',[部屋×4]],['1F',[...]]], here:'1F'}
  function map(sp) {
    const fx = 26, fw = 290, rw = 61.5, sw = 44, rh = 46, ch = 20, fh = rh + ch;
    let b = '';
    sp.floors.forEach(([fl, rooms], i) => {
      const y = 8 + i * (fh + 16);
      b += T(12, y + fh / 2, fl, 'ft');
      b += `<rect x="${fx}" y="${y}" width="${fw}" height="${fh}" rx="4" class="spk-hall"/>`;
      const xs = [fx, fx + rw, fx + rw * 2 + sw, fx + rw * 3 + sw];
      rooms.forEach((r, k) => {
        b += `<rect x="${xs[k]}" y="${y}" width="${rw}" height="${rh}" class="spk-room"/>`;
        const ln = r.split('|');
        ln.forEach((s, j) => { b += T(xs[k] + rw / 2, y + rh / 2 + (j - (ln.length - 1) / 2) * 11, s, 'ft spk-rm'); });
      });
      // 階段
      const sx = fx + rw * 2;
      b += `<rect x="${sx}" y="${y}" width="${sw}" height="${rh}" class="spk-room spk-stair"/>`;
      for (let k = 1; k < 6; k++) b += `<path d="M${sx + 6},${y + k * 7.5} H${sx + sw - 6}" class="spk-stl"/>`;
      b += T(sx + sw / 2, y + rh + ch / 2, 'stairs', 'ft spk-rm');
      if (sp.here === fl) b += `<circle cx="${sx + sw / 2 + 38}" cy="${y + rh + ch / 2}" r="5" class="spk-here"/>` + T(sx + sw / 2 + 47, y + rh + ch / 2, 'You are here', 'ft spk-rm', 'start');
    });
    return W([0, 0, 320, 8 + 2 * (fh + 16) - 8], b, '学校の案内図：' + sp.floors.map(([fl, rooms]) => `${fl} は左から ${rooms.slice(0, 2).map(r => r.replace('|', ' ')).join('、')}、階段、${rooms.slice(2).map(r => r.replace('|', ' ')).join('、')}`).join('。'));
  }
  // 4つの絵（ア〜エ）{t:'spk-pics', p:['bag','baseball','guitar','swim']}
  const PIC = {
    bag: (x, y) => `<path d="M${x - 15},${y - 6} h30 l4,26 h-38 z" class="spk-icf"/><path d="M${x - 8},${y - 6} v-5 a8,8 0 0 1 16,0 v5" class="spk-ic"/><path d="M${x - 6},${y + 6} h12" class="spk-ic"/>`,
    baseball: (x, y) => `<path d="M${x - 18},${y + 18} L${x + 10},${y - 14}" class="spk-ic" style="stroke-width:5"/><circle cx="${x + 12}" cy="${y + 12}" r="8" class="spk-icf"/><path d="M${x + 6},${y + 6} q4,6 0,12 M${x + 18},${y + 6} q-4,6 0,12" class="spk-ic" style="stroke-width:1.2"/>`,
    guitar: (x, y) => `<circle cx="${x - 6}" cy="${y + 12}" r="11" class="spk-icf"/><circle cx="${x + 2}" cy="${y + 2}" r="8" class="spk-icf"/><circle cx="${x - 3}" cy="${y + 8}" r="3" class="spk-ic"/><path d="M${x + 6},${y - 2} L${x + 20},${y - 18}" class="spk-ic" style="stroke-width:4"/><path d="M${x + 18},${y - 22} l6,6" class="spk-ic"/>`,
    swim: (x, y) => `<circle cx="${x - 10}" cy="${y - 2}" r="5" class="spk-icf"/><path d="M${x - 4},${y - 6} q12,-12 22,0" class="spk-ic"/>` + [8, 16].map(d => `<path d="M${x - 22},${y + d} q5.5,-5 11,0 t11,0 t11,0 t11,0" class="spk-wave"/>`).join(''),
    soccer: (x, y) => `<circle cx="${x}" cy="${y + 4}" r="14" class="spk-icf"/><path d="M${x - 5},${y} l5,-4 l5,4 l-2,6 h-6 z" class="spk-ic"/>`
  };
  const PICN = { bag: '買い物', baseball: '野球', guitar: 'ギター', swim: '水泳', soccer: 'サッカー' };
  function pics(sp) {
    const K = ['ア', 'イ', 'ウ', 'エ']; let b = '';
    sp.p.forEach((p, i) => {
      const x = 6 + i * 78;
      b += `<rect x="${x}" y="4" width="72" height="72" rx="10" class="spk-panel"/>` + PIC[p](x + 36, 40) + T(x + 36, 90, K[i], 'ft');
    });
    return W([0, 0, 318, 100], b, '4つの絵：' + sp.p.map((p, i) => `${K[i]} ${PICN[p]}`).join('、'));
  }
  // メニュー {t:'spk-menu', l:[[名前, 円]], r:[[名前, 円]]}
  function menu(sp) {
    let b = `<rect x="4" y="4" width="304" height="${30 + Math.max(sp.l.length, sp.r.length) * 22}" rx="10" class="spk-panel"/>` + T(156, 20, 'MENU', 'ft spk-mt');
    [[sp.l, 14, 'Food'], [sp.r, 162, 'Drinks']].forEach(([list, x]) => {
      list.forEach(([n, p], i) => {
        const y = 44 + i * 22;
        b += T(x, y, n, 'ft spk-mi', 'start') + `<path d="M${x + 88},${y + 4} H${x + 106}" class="spk-dot"/>` + T(x + 136, y, '¥' + p, 'ft spk-mi', 'end');
      });
    });
    return W([0, 0, 312, 38 + Math.max(sp.l.length, sp.r.length) * 22], b, 'メニュー：' + sp.l.concat(sp.r).map(([n, p]) => `${n} ${p}円`).join('、'));
  }
  // 1週間のカレンダー {t:'spk-cal', m:'June', d0:10, today:0}
  function cal(sp) {
    const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; let b = T(158, 10, sp.m, 'ft');
    D.forEach((d, i) => {
      const x = 6 + i * 44.5, on = i === sp.today;
      b += `<rect x="${x}" y="22" width="40" height="52" rx="8" class="${on ? 'spk-today' : 'spk-panel'}"/>` + T(x + 20, 36, d, 'ft fs') + T(x + 20, 58, String(sp.d0 + i), 'ft fv');
      if (on) b += T(x + 20, 84, 'Today', 'ft spk-rm');
    });
    return W([0, 0, 318, 92], b, `${sp.m} のカレンダー（${sp.d0}日〜${sp.d0 + 6}日、今日は ${D[sp.today]} ${sp.d0 + sp.today}日）`);
  }
  SG.fig.ext = Object.assign(SG.fig.ext || {}, { 'spk-wx': wx, 'spk-map': map, 'spk-pics': pics, 'spk-menu': menu, 'spk-cal': cal });

  // ---------- 問題 ----------
  const PA = 'Part A 会話の内容', PB = 'Part B 会話に応じる', PC = 'Part C 放送・スピーチ';
  const QA = '会話を聞いて、最後の質問に英語で答えましょう。';
  const EVAL = "\\b(good|great|nice|delicious|tasty|yummy|wonderful|amazing|fantastic|excellent|perfect|awesome|cool|fun|sweet|bad|terrible|okay|ok|so-so|loved?|liked?|enjoyed|best)\\b";
  const ITEMS = [
    {
      part: PA, title: '週末の予定', q: QA,
      fig: { t: 'spk-wx', days: [['Saturday', ['rain', 'rain']], ['Sunday', ['cloud', 'sun']]] },
      lines: [
        ['Lisa', 'f', 'Hi, Ken. Are we going to play soccer in the park on Saturday?'],
        ['Ken', 'm', 'Well, I watched the weather news this morning. It will rain all day on Saturday.'],
        ['Lisa', 'f', 'Oh, no. How about Sunday?'],
        ['Ken', 'm', 'It will be cloudy on Sunday morning, and sunny in the afternoon.'],
        ['Lisa', 'f', 'Sunny is better, but I have a piano lesson on Sunday afternoon.'],
        ['Ken', 'm', "Then let's play on Sunday morning. It won't rain then."],
        ['Lisa', 'f', 'OK. See you on Sunday!']
      ],
      ask: 'When will Ken and Lisa play soccer?',
      keys: [{ re: 'sunday', lab: '日曜日（Sunday）' }, { re: 'morning', lab: '午前（morning）' }], ng: 'saturday|afternoon',
      min: 5, sec: 15, a: 'They will play soccer on Sunday morning.', alt: ['On Sunday morning.'],
      hint: 'Lisa の「日曜日の午後はピアノのレッスン」に注意して聞こう…',
      exp: '土曜日は一日中雨。日曜日の午後は Lisa のピアノのレッスンがあるから、**日曜日の午前（on Sunday morning）** にサッカーをするよ。\nWhen ~ will ...? と聞かれたら、**They will play soccer on Sunday morning.** のように、未来の文で答えよう。'
    },
    {
      part: PA, title: '新しい学校で', q: QA,
      fig: { t: 'spk-map', floors: [['2F', ['Computer|Room', 'Science|Room', 'Music|Room', 'Art|Room']], ['1F', ['Library', "Teachers'|Room", 'Entrance', "Nurse's|Office"]]], here: '1F' },
      lines: [
        ['Emma', 'f', "Excuse me. I'm Emma. I'm a new student. Can you help me?"],
        ['Taku', 'm', "Sure. I'm Taku. What's the matter?"],
        ['Emma', 'f', "I want to see Mr. Sato. Is he in the teachers' room?"],
        ['Taku', 'm', "He isn't there now. He is usually in the computer room after lunch."],
        ['Emma', 'f', 'I see. Where is the computer room?'],
        ['Taku', 'm', "Go up the stairs and turn left. It's next to the science room. He sometimes reads books in the library, too."],
        ['Emma', 'f', "Thank you. I'll go to the computer room first."],
        ['Taku', 'm', 'I hope you find him.']
      ],
      ask: 'Where will Emma go first?',
      keys: [{ re: 'computer', lab: 'コンピュータ室（the computer room）' }], ng: "library|teacher",
      min: 5, sec: 15, a: 'She will go to the computer room.', alt: ['To the computer room.'],
      hint: '「ときどき行く場所」と「最初に行く場所」を区別しよう…',
      exp: '「He is usually in the computer room after lunch.」と、Emma の「I\'ll go to the computer room first.」が手がかり。図書館（library）は佐藤先生が「ときどき」行く場所だよ。\nWhere ~? には場所を答える。Emma を **She** にかえて **She will go to the computer room.** と答えよう。'
    },
    {
      part: PA, title: '町の図書館', q: QA,
      lines: [
        ['Boy', 'm', 'This library looks very new.'],
        ['Girl', 'f', 'The building is new, but the library has a long history.'],
        ['Boy', 'm', 'What do you mean?'],
        ['Girl', 'f', 'It will be eighty years old next year.'],
        ['Boy', 'm', 'Really? How do you know that?'],
        ['Girl', 'f', 'My grandmother told me. She often came here when she was a child.'],
        ['Boy', 'm', "That's interesting."]
      ],
      ask: 'How old is the library now?',
      keys: [{ re: 'seventy[ -]?nine|\\b79\\b', lab: '79年（seventy-nine years old）' }], ng: 'eighty|\\b80\\b',
      min: 4, sec: 15, a: 'It is seventy-nine years old.', alt: ['Seventy-nine years old.'],
      hint: 'next year（来年）に何歳になるかを言っているよ。今は…？',
      exp: '「**来年** 80年になる」→ **今は79年**。\nHow old is ~? には **It is ~ years old.** で答えよう。seventy-nine（79）の言い方も確認しておこう。'
    },
    {
      part: PA, title: '日曜日にしたこと', q: QA,
      fig: { t: 'spk-pics', p: ['bag', 'baseball', 'guitar', 'swim'] },
      lines: [
        ['Mike', 'm', 'What did you do last Sunday, Yuki?'],
        ['Yuki', 'f', 'I went shopping with my sister. How about you, Mike?'],
        ['Mike', 'm', 'I wanted to play baseball with my friends, but it was rainy. So I stayed home and played the guitar.'],
        ['Yuki', 'f', 'That sounds nice.']
      ],
      ask: 'What did Mike do last Sunday?',
      keys: [{ re: 'guitar', lab: 'ギターをひいた（played the guitar）' }], ng: 'shopping|swim',
      min: 4, sec: 15, a: 'He played the guitar at home.', alt: ['He played the guitar.'],
      hint: 'Mike が「したかったこと」と「じっさいにしたこと」はちがうよ…',
      exp: '野球をしたかったけれど雨だったので、**家でギターをひいた**よ（絵のウ）。shopping は Yuki がしたこと。\nWhat did ~ do? には **He played the guitar.** のように **過去形** で答えよう。'
    },
    {
      part: PA, title: 'ハンバーガー店で', q: QA,
      fig: { t: 'spk-menu', l: [['Hamburger', 300], ['Cheeseburger', 350], ['Hot dog', 250], ['Salad', 200]], r: [['Orange juice', 150], ['Apple juice', 150], ['Milk', 120], ['Tea', 100]] },
      lines: [
        ['Clerk', 'm', 'Hello. May I take your order?'],
        ['Girl', 'f', 'One cheeseburger and one salad, please.'],
        ['Clerk', 'm', 'Would you like something to drink?'],
        ['Girl', 'f', "Yes. One orange juice, please. Oh, sorry. I don't need the salad."],
        ['Clerk', 'm', 'OK. One cheeseburger and one orange juice.']
      ],
      ask: 'How much will the girl pay?',
      keys: [{ re: 'five hundred|\\b500\\b', lab: '500円（five hundred yen）' }], ng: 'seven hundred|\\b700\\b',
      min: 4, sec: 15, a: 'She will pay five hundred yen.', alt: ['Five hundred yen.'],
      hint: '最後に注文をかえているよ。メニューのねだんを見て計算しよう…',
      exp: 'チーズバーガー（350円）＋ オレンジジュース（150円）＝ **500円**。サラダ（200円）は「I don\'t need the salad.」と言ったので入れないよ。\nHow much ~? には金額を答える。**She will pay five hundred yen.** と答えよう。'
    },
    {
      part: PB, title: '新しいお店', q: 'あなたは男の子です。女の子の最後の質問に、英語で答えましょう。',
      lines: [
        ['Girl', 'f', 'Do you know the new pancake shop near the station?'],
        ['Boy', 'm', 'Yes. I went there with my family last Sunday.'],
        ['Girl', 'f', 'Really? How was it?']
      ],
      task: 'How was it?（どうだった？）に答えよう',
      keys: [{ re: EVAL, lab: '感想を言えた（delicious / great など）' }],
      min: 3, sec: 15, a: 'It was really delicious. You should go there.', alt: ['It was great. I want to go there again.'],
      hint: 'How was it? は「どうだった？」という意味だよ…',
      exp: 'How was it? には **It was ~.** で感想を言おう（delicious, great, nice など）。\n**It was really delicious.** のあとに **You should go there.**（行ってみてね）などを足すと、会話が続いてもっといい答えになるよ。'
    },
    {
      part: PB, title: 'プレゼント選び', q: 'あなたは女の子です。男の子のさそいに、英語で答えましょう（引き受けても、ことわってもOK）。',
      lines: [
        ['Boy', 'm', "My mother's birthday is next Saturday."],
        ['Girl', 'f', 'Have you bought a present for her yet?'],
        ['Boy', 'm', 'No, not yet. Will you come with me to the department store this Sunday?']
      ],
      task: 'Will you come with me ...?（いっしょに来てくれる？）に答えよう',
      keys: [{ re: "\\b(sure|of course|ok|okay|yes|yeah|all right|alright|no problem|sounds good|i'd love to|i would love to|why not|let's|sorry|i can't|i cannot|i'm busy|i am busy|i'm afraid)\\b", lab: 'さそいに答えた（Sure. / Sorry, I can\'t. など）' }],
      min: 4, sec: 15, a: 'Sure. What time shall we meet?', alt: ["Sorry, I can't. I have a tennis game on Sunday."],
      hint: 'Will you ~? は「〜してくれる？」というさそい・お願いだよ…',
      exp: 'Will you ~?（〜してくれる？）には **Sure.／Of course.**（いいよ）や **Sorry, I can\'t.**（ごめん、行けない）で答える。\nそのあとに **What time shall we meet?**（何時に会う？）や、ことわる理由を1文足すと満点だよ。'
    },
    {
      part: PB, title: '電話で', q: 'あなたは Kenta です。電話に出た人の最後の英文に、英語で答えましょう。',
      lines: [
        ['Woman', 'f', 'Hello.'],
        ['Kenta', 'm', 'Hello. This is Kenta. May I speak to Daniel, please?'],
        ['Woman', 'f', "I'm sorry, but he isn't at home now. He will be back at five."]
      ],
      task: 'Daniel がいないとき、どうする？',
      keys: [{ re: 'message|call|tell him|ask him|phone', lab: '次にどうするかを言えた（call again / leave a message など）' }], soft: "thank|\\bok\\b|okay|i see|all right|alright",
      min: 4, sec: 15, a: "OK. I'll call him again after five.", alt: ['Can I leave a message?'],
      hint: '相手がいないときの電話の決まり文句を思い出そう…',
      exp: '相手がいないときは **I\'ll call him again later.**（またかけ直します）や **Can I leave a message?**（伝言をお願いできますか）と言おう。\n「Thank you.」だけだと話が終わってしまうので1点だよ。'
    },
    {
      part: PC, title: '校内放送', q: 'ALT のグリーン先生の校内放送を聞いて、質問に英語で答えましょう。',
      fig: { t: 'spk-cal', m: 'June', d0: 10, today: 0 },
      lines: [
        ['Ms. Green', 'f', 'Hello, everyone. Today is Monday, June tenth. Here is the school news.'],
        ['Ms. Green', 'f', 'Our brass band won second prize in the city contest last Saturday. Many students and teachers went to the concert hall to listen to them.'],
        ['Ms. Green', 'f', 'Next month, the band is going to play at a big concert in Osaka. It is very important for them.'],
        ['Ms. Green', 'f', 'So this week, they will practice from Tuesday to Friday after school. Please come to the music room and listen to them. Thank you.']
      ],
      ask: 'How many days will the brass band practice this week?',
      keys: [{ re: '\\bfour\\b|\\b4\\b', lab: '4日間（four days）' }], soft: 'tuesday', ng: '\\b(five|5|three|3|seven|7)\\b',
      min: 4, sec: 15, a: 'They will practice for four days.', alt: ['Four days.'],
      hint: '「何曜日から何曜日まで」かを聞き取って、カレンダーで数えよう…',
      exp: '「from Tuesday to Friday」→ 火・水・木・金の **4日間**。\nHow many days ~? には **数** で答える。**They will practice for four days.** のように文で答えると満点。「From Tuesday to Friday.」だけだと日数を答えていないので1点だよ。'
    },
    {
      part: PC, title: 'オンライン交流のスピーチ', q: 'オーストラリアの中学生 Olivia が、オンライン交流でスピーチをします。最後のお願いにこたえて、あなたの好きな日本の食べ物を英語で紹介しましょう（2文以上）。',
      lines: [
        ['Olivia', 'f', "Hello, everyone! My name is Olivia. I'm fourteen years old, and I live in Sydney, Australia. I'm happy to talk with you on the Internet today."],
        ['Olivia', 'f', "First, I'll tell you about my country. In Australia, it is summer in December and January. So we have a long summer vacation then. I often go to the beach with my friends."],
        ['Olivia', 'f', "Next, I want to talk about Japan. I'm very interested in Japanese food. I have eaten sushi and ramen, and I love them."],
        ['Olivia', 'f', 'Please tell me about your favorite Japanese food. I want to try it when I visit Japan next year. Thank you.']
      ],
      ask: 'Please tell me about your favorite Japanese food.',
      keys: [
        { re: "favorite|favourite|i like|i love|recommend|you should (try|eat)|i want you to (try|eat)|is (very |really |so )?(popular|famous)", lab: '好きな食べ物を言えた（My favorite Japanese food is ~.）' },
        { re: "\\b(because|delicious|tasty|yummy|sweet|healthy|popular|famous|easy|soft|hot|warm|cold|made|cook|you can|it has|it is|it's|they are|they're)\\b", lab: '理由や説明を1つ足せた（It is ~. / You can ~.）' }
      ],
      min: 10, sec: 40, a: 'My favorite Japanese food is okonomiyaki. It is delicious, and you can cook it at your table.', alt: ['I like takoyaki the best. It is popular in Osaka, and it is very hot and delicious.'],
      hint: 'まず「My favorite Japanese food is ~.」、次に「It is ~.」で説明を足そう…',
      exp: '「Please tell me about ~.」のお願いには、まず **My favorite Japanese food is ~.** と答え、次に **It is ~.／You can ~.／Because ~.** で説明を足そう。\nスピーチでは、Olivia がすしとラーメンを食べたことがある（I have eaten sushi and ramen）とも言っていたね。それ以外の食べ物をすすめるのもいいよ。'
    }
  ];
  ITEMS.forEach((it, i) => { it.no = i + 1; it.w = 'speak'; it.tag = it.part; it.inp = 'en'; });

  // ---------- 採点（0〜3点） ----------
  // 内容（2点）：聞かれたことに答えられたか ＋ 文の形（1点）：主語と動詞のある文で、ある程度の長さで答えたか
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/¥\s*([\d,]+)/g, '$1 yen').replace(/(\d),(\d)/g, '$1$2')
      .replace(/[^a-z0-9' -]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const words = s => { const t = norm(s); return t ? t.split(' ').filter(w => /[a-z0-9]/.test(w)) : []; };
  function grade(q, text) {
    const t = ' ' + norm(text) + ' ', nW = words(text).length;
    const checks = (q.keys || []).map(k => ({ label: k.lab, ok: new RegExp(k.re, 'i').test(t) }));
    const hit = checks.filter(c => c.ok).length;
    let content = checks.length && hit === checks.length ? 2 : hit > 0 || (q.soft && new RegExp(q.soft, 'i').test(t)) ? 1 : 0;
    // 選択肢をならべただけの答えを防ぐ（理由などを足した長い答えは対象外）
    const ng = q.ng && content === 2 && nW <= (q.min || 3) + 3 && new RegExp(q.ng, 'i').test(t) && !(q.ngOk && new RegExp(q.ngOk, 'i').test(t));
    if (ng) { content = 1; checks.push({ label: '質問の答えとちがうことも言っているよ', ok: false }); }
    const form = nW >= (q.min || 3);
    checks.push({ label: !form ? `文で答えよう（${q.min || 3}語以上・いまは${nW}語）` : content ? `文で答えられた（${nW}語）` : `文の形はOK（内容が合うと＋1点）`, ok: form });
    const pts = content + (content > 0 && form ? 1 : 0);
    return { pts, content, form, ok: content === 2, checks, words: nW };
  }
  SG.speak = { items: ITEMS, grade, norm, words };
  SG.engGen = SG.engGen || {};
  SG.engGen['e-speak'] = function (i) { return Object.assign({}, ITEMS[i % ITEMS.length]); };
  SG.engGen['e-speak'].count = ITEMS.length;

  // ---------- アンダースタンド ----------
  SG.LESSONS = SG.LESSONS || {};
  SG.LESSONS['e-speak'] = [
    ['スピーキングテストの流れ', '① **音声を聞く**（1問につき2回まで）\n② 画面の **Question** を確認する\n③ **マイクのボタン** をタップして、英語で話して答える（答える時間は15〜40秒）\n④ **採点する** をタップ。1問 **3点満点** で採点されるよ', '音声 → 質問 → 話す → 採点', 'ふぁ...マイクが使えないときは、キーボードで入力して答えてもいいよ…'],
    ['疑問詞に合わせて答える', '・**When**（いつ）→ on Sunday morning\n・**Where**（どこ）→ to the computer room\n・**How old**（何歳・何年）→ It is ~ years old.\n・**How much**（いくら）→ It is ~ yen.\n・**How many days**（何日）→ four days', 'Q: Where will Emma go first?\nA: She will go to the computer room.', 'ふぁ...最初の1語（疑問詞）を聞きのがさないようにしよう…'],
    ['文で答えると満点', '・「Sunday morning.」だけでも内容は正解（2点）\n・**主語と動詞のある文** で答えると満点（3点）\n・質問の Ken and Lisa → **They**、Emma → **She** のように代名詞にかえる\n・質問が過去（did）なら過去形、未来（will）なら will で答える', 'Q: What did Mike do last Sunday?\nA: He played the guitar at home.', 'ふぁ...主語・動詞・時制の3つをそろえよう…'],
    ['会話に応じる・自分の考えを言う', '・感想：**It was really delicious.**\n・さそい：**Sure. What time shall we meet?／Sorry, I can\'t. ~**\n・電話：**Can I leave a message?／I\'ll call him again later.**\n・紹介：**My favorite Japanese food is ~. It is ~.**（2文以上）', 'My favorite Japanese food is okonomiyaki. It is delicious.', 'ふぁ...1文で終わらせずに、もう1文足すと話がひろがるよ…']
  ];
})(SG);
