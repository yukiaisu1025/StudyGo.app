/* Study Go — 公立高校入試問題（英語）
   公立高校の入試問題（奈良県・大阪府・京都府）の形をもとに、話題・本文・答えを変えてつくった問題。
   リスニングはなし（筆記だけ）。問題はランダムにせず、いつも同じ順番（大問1 → 大問7）で出す。100点満点・45分。 */
(function (SG) {
  'use strict';
  const { ks, bx, pr, ul, dlg, ol, note, frame, words } = SG.examEn;
  const wc = s => (String(s || '').trim().match(/[A-Za-z0-9’']+/g) || []).length; // 語数（コンマやピリオドは数えない）
  const ja = s => `<p class="xja">${s}</p>`;
  const en = s => `<p class="xen">${s}</p>`;
  const pick3 = (jp, pre, ch, post, a, exp) => ({ t: 'choice', q: ja(jp) + en(`${pre} (　　) ${post}`.replace(' .', '.').replace(' ?', '?')), ch, a, pt: 2, exp });

  // 自由英作文：SG.essay（つづり・文法・条件のチェック）を使って採点する
  const essay = (q, raw) => SG.essay.grade(q, raw);
  const essayFb = (q, min, max, extra) => raw => {
    const r = essay(q, raw), n = wc(raw);
    const bad = r.conds.filter(c => !c.ok).map(c => c.label);
    const ex = extra ? extra(raw) : '';
    return `語数 ${n}語（目安 ${min}〜${max}語）／正確さ ${r.acc}%${bad.length ? '／たりない条件：' + bad.join('・') : ''}${ex ? '／' + ex : ''}${r.issues.length ? '／見直し：' + r.issues.slice(0, 2).map(i => i.m).join('、') : ''}`;
  };

  // ================= 大問1（語の選択） =================
  const P1 = {
    title: '語の選択',
    inst: '次の(1)〜(7)の日本語の文の内容と合うように、英文中の（　　）内に入る最も適しているものを、ア〜ウからそれぞれ1つずつ選びなさい。',
    items: [
      Object.assign(pick3('昨日、私は図書館に行きました。', 'I went to the', ['station', 'library', 'hospital'], 'yesterday.', 1, '「図書館」は library。station は「駅」、hospital は「病院」。'), { no: '(1)' }),
      Object.assign(pick3('私の兄は夜にギターをひきます。', 'My brother plays the guitar at', ['night', 'noon', 'school'], '.', 0, '「夜に」は at night。noon は「正午」。'), { no: '(2)' }),
      Object.assign(pick3('この花は美しいです。', 'This flower is', ['beautiful', 'busy', 'hungry'], '.', 0, '「美しい」は beautiful。busy は「忙しい」、hungry は「おなかがすいた」。'), { no: '(3)' }),
      Object.assign(pick3('一緒に走りましょう。', 'Let\'s', ['run', 'read', 'eat'], 'together.', 0, '「走る」は run。〈Let\'s＋動詞の原形〉で「〜しましょう」。'), { no: '(4)' }),
      Object.assign(pick3('私はそのねこを箱の中で見つけました。', 'I found the cat', ['on', 'in', 'under'], 'the box.', 1, '「〜の中で」は in。on は「〜の上に」、under は「〜の下に」。'), { no: '(5)' }),
      Object.assign(pick3('あれらは私の自転車です。', 'Those', ['is', 'am', 'are'], 'my bikes.', 2, '主語 Those（あれら）は複数なので be動詞は are。'), { no: '(6)' }),
      Object.assign(pick3('これは写真をとるための新しいカメラです。', 'This is a new camera', ['take', 'to take', 'took'], 'pictures.', 1, '「〜するための」は〈to＋動詞の原形〉で名詞を後ろから説明する（不定詞の形容詞的用法）。'), { no: '(7)' })
    ]
  };

  // ================= 大問2（対話の完成） =================
  const P2 = {
    title: '対話の完成',
    inst: '次の対話が成り立つように、（　　）に入る適切な英語を、それぞれ指定された語数で書きなさい。',
    items: [
      { t: 'sent', no: '(1)', q: '次の①〜④の順に対話が成り立つように、（　　）に入る適切な英語を<b>4語</b>で書きなさい。' + dlg([['① Aya', 'The movie was great. If we have time, let\'s go to a cafe.'], ['② Ben', 'I\'m sorry. I have to go home now.'], ['③ Aya', 'All right. (　　　　　　) to leave so early?'], ['④ Ben', 'Because my grandmother will come to our house tonight, and we will cook dinner together.']]),
        model: 'Why do you need', pt: 3,
        ok: s => /^why (do|did|would|must) you (need|have|want|plan|decide)$/.test(s) || /^why are you going$/.test(s),
        exp: '④で Because 〜 と理由を答えているので、③は理由をたずねる Why の疑問文。Why do you need to leave so early?（どうしてそんなに早く帰る必要があるの？）。Why do you have 〜 / Why are you going 〜 なども正解。' },
      { t: 'sent', no: '(2)', q: '次の対話が成り立つように、（　　）に入る適切な英語を<b>4語または5語</b>で書きなさい。' + dlg([['Michio', 'Last month, some high school students from Australia visited our school.'], ['Erin', 'Oh, really? What did you do with them?'], ['Michio', 'We cooked Japanese food together. They said, "It\'s delicious!"'], ['Erin', 'Great! (　　　　　　) in Japan?'], ['Michio', 'They stayed in Japan for two weeks.'], ['Erin', 'So they had a lot of time to learn about Japan.']]),
        model: 'How long did they stay', pt: 3,
        ok: s => /^how long (did (they|the students|those students) stay|were (they|the students))$/.test(s),
        exp: 'ミチオが「2週間日本に滞在した」と期間を答えているので、How long 〜?（どれくらいの間）でたずねる。How long did they stay in Japan? / How long were they in Japan? が正解。' }
    ]
  };

  // ================= 大問3（リストの読解） =================
  const LIST = `<table class="xtb"><tr><th>Name of Class</th><th>How far from one of the two stations</th><th>Open</th><th>Price<br>(one lesson)</th></tr>${[
    ['（ア） Kita Shodo Room', '300 meters from Kita Station', '10:00 a.m. – 6:40 p.m.', '1,600 yen'],
    ['（イ） Aozora Shodo', '1,000 meters from Kita Station', '1:00 p.m. – 9:00 p.m.', '1,500 yen'],
    ['（ウ） Minami Shodo Club', '200 meters from Minami Station', '10:00 a.m. – 6:30 p.m.', '2,000 yen'],
    ['（エ） Hikari Shodo', '400 meters from Minami Station', '1:00 p.m. – 9:00 p.m.', '1,800 yen']
  ].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const P3 = {
    title: '会話とリストの読解（書道教室）',
    inst: '次の英文は、高校生の結衣（Yui）と留学生のトム（Tom）が、書道教室（shodo class）について話している会話です。下のリスト（list）を参考にして英文を読み、あとの問いに答えなさい。',
    pl: '会話とリスト',
    pas: dlg([
      ['Tom', 'Yui, I have a question.'],
      ['Yui', 'All right. What\'s up?'],
      ['Tom', `When I was in Canada, I took shodo lessons every week. But I haven't taken any lessons in Japan. I have been in this country ${bx('①')} four months, and I want to start again. But I don't know where a shodo class is. Can you help me?`],
      ['Yui', `Sure. You take a train from Kita Station to Minami Station to go home after school, right? Then, I will look ${bx('②')} some shodo classes around each one of the two stations on the Internet.`],
      ['Tom', 'Thanks, Yui.'],
      ['Yui', 'Look at this website. It shows a list of four shodo classes. I think "Minami Shodo Club" is good because it is only 200 meters from Minami Station. You can choose it, right?'],
      ['Tom', 'That sounds nice, but the class is closed at 6:30 p.m. I can\'t get there before it is closed. Actually, I\'m on our school\'s soccer team, and I practice from Monday to Friday. I play in games on weekends, so I want to go to a shodo class after practice. My practice ends at 6:00 p.m. After that, I walk to Kita Station, take a train and arrive at Minami Station at 6:40 p.m.'],
      ['Yui', 'I see. Then, how about this class? It is closed at 9:00 p.m., so you can go after your practice.'],
      ['Tom', 'And the price for one lesson there is 1,800 yen. So I can save some money because a lesson at "Minami Shodo Club" is more expensive. Wait! Look at "Aozora Shodo." If I go there, I can save more money. Oh, but the class is far from Kita Station. I don\'t want to walk for a long time after practice, so I will not choose it.'],
      ['Yui', 'Then, how about this class? It is near the same station, so you can walk there easily.'],
      ['Tom', 'That\'s good, but I\'m not sure there is enough time for a lesson there. I can get there before it is closed, but I will have only about twenty-five minutes. One lesson takes about an hour.'],
      ['Yui', 'It is difficult to decide where to go.'],
      ['Tom', `You're right. OK. I will choose ${ul('this class', '③')}. I can get there before it is closed and have enough time for a lesson. It is not far from the station. I can save some money, too.`],
      ['Yui', 'All right. You have chosen the class you will visit. Do you have any other questions?'],
      ['Tom', 'Yes. I can\'t explain in Japanese which kanji I want to practice. What should I do?'],
      ['Yui', `Don't worry. If the teacher doesn't understand your Japanese well, you can show the teacher the kanji in your notebook and just say in English, "${bx('④')}?"`],
      ['Tom', 'Oh, that\'s a good idea! I will do so. Well, I can go to the class next Wednesday. Oh, no. I have to go to the dentist that day, so I will go the next day.'],
      ['Yui', 'I hope you will enjoy it!']
    ]) + `<p class="xen"><b>リスト（list）</b></p>${LIST}` + note('（注）lesson：レッスン　price：料金　dentist：歯医者'),
    items: [
      { t: 'text', no: '(1)', q: `${bx('①')}・${bx('②')}に共通して入る最も適当な1語を書きなさい。<p class="xen">{1}</p>`, bl: [{ acc: ['for'] }], pt: 2,
        exp: '①は have been 〜 for four months（4か月の間）、②は look for 〜（〜をさがす）。どちらも for。' },
      { t: 'choice', no: '(2)', q: `本文とリスト（list）の内容から考えて、下線部${ul('this class', '③')}にあたるものとして最も適当なものを、リスト中の（ア）〜（エ）から1つ選びなさい。`, ch: ['Kita Shodo Room', 'Aozora Shodo', 'Minami Shodo Club', 'Hikari Shodo'], a: 3, pt: 3,
        exp: 'トムは6時40分にミナミ駅に着く。ウは6時30分に閉まるので×。イは安いがキタ駅から遠いので×。アはキタ駅の近くだが約25分しかなく、1時間のレッスンが受けられないので×。エは9時まで開いていて、駅から400mで、ウより安い（1,800円）。' },
      { t: 'choice', no: '(3)', q: `${bx('④')}に入る表現として最も適当なものを、ア〜エから1つ選びなさい。`, ch: ['Could you teach me how to write this kanji', 'Can I ask you a question', 'Could you lend me your brush', 'Can I take a picture here'], a: 0, pt: 2,
        exp: '練習したい漢字を日本語で説明できないので、ノートの漢字を見せて「この漢字の書き方を教えてくれませんか」と言う。' },
      { t: 'choice', no: '(4)', q: '本文とリスト（list）の内容と一致する英文として最も適当なものを、ア〜エから1つ選びなさい。', ch: ['Tom took shodo lessons in Canada every week, and he takes them in Japan once a month.', 'The price for one lesson at the class Yui recommended first is 2,000 yen.', 'Tom practices soccer as a member of a local team from Monday to Friday.', 'Tom will go to one of the shodo classes in the list after his practice next Wednesday.'], a: 1, pt: 3,
        exp: 'ユイが最初にすすめたのは Minami Shodo Club で、料金は2,000円（イ）。アは日本ではまだレッスンを受けていない。ウは学校のチーム。エは水曜日は歯医者なので、次の日（木曜日）に行く。' }
    ]
  };

  // ================= 大問4（スピーチ） =================
  const P4 = {
    title: 'スピーチの読解と対話',
    inst: '悠斗（Yuto）は日本の高校生です。次の［Ⅰ］、［Ⅱ］に答えなさい。',
    pl: 'スピーチと会話',
    pas: `<p class="xen"><b>［Ⅰ］</b>次は、悠斗が英語の授業で行ったスピーチの原稿です。</p>
<p class="xen">Hello, everyone. Do you sometimes eat <i>umeboshi</i>? <i>Umeboshi</i> is a Japanese food made from <i>ume</i>. I'm going to ${bx('①')} you some interesting things about <i>umeboshi</i>.</p>
<p class="xen">Long ago, people in Japan started making <i>umeboshi</i>. In early summer, a lot of <i>ume</i> became ripe at the same time, and people wanted to eat some of them later. However, in old times, keeping fruit for a long time was difficult. So, people thought about some ways to keep <i>ume</i>. One of the ${bx('②')} was making <i>umeboshi</i>. People put salt on <i>ume</i> and dried them in the sun. By doing so, most of the water in the <i>ume</i> was removed. Food doesn't go bad easily if water is removed from it. Making <i>umeboshi</i> was a good way to keep <i>ume</i> for a long time.</p>
<p class="xen">People in many areas made <i>umeboshi</i> with <i>ume</i> which ${ul('they', 'Ⓐ')} grew near their houses. So, <i>umeboshi</i> in different areas often tasted different. Also, some people started putting other things like honey in <i>umeboshi</i>. Now, we can enjoy many kinds of <i>umeboshi</i>.</p>
<p class="xen">Many foods have their own interesting history. If you learn about the food you eat every day, you may find something new!</p>
${note('（注）ripe：熟した　salt：塩　dry：乾かす　remove：取り除く　go bad：くさる　honey：はちみつ')}
<p class="xen"><b>［Ⅱ］</b>スピーチの後に、あなた（You）が悠斗と次のような会話をするとします。</p>
${dlg([['You', 'Yuto, I enjoyed your speech. ( ① ) It\'s my favorite food.'], ['Yuto', 'Oh, I\'m glad to hear that.'], ['You', '( ② ) Where did you learn about the history of <i>umeboshi</i>?'], ['Yuto', 'I read a book about it. My grandmother gave it to me.'], ['You', '( ③ )'], ['Yuto', 'Sure. I\'ll bring it tomorrow.']])}`,
    items: [
      { t: 'choice', no: '［Ⅰ］(1)', q: `本文中の${bx('①')}に入れるのに最も適しているものはどれですか。1つ選びなさい。`, ch: ['tell', 'tells', 'told', 'telling'], a: 0, pt: 2,
        exp: 'be going to のあとは動詞の原形。I\'m going to tell you 〜（あなたたちに〜を話すつもりです）。' },
      { t: 'choice', no: '［Ⅰ］(2)', q: `本文の内容から考えて、本文中の${bx('②')}に入れるのに最も適しているものはどれですか。1つ選びなさい。`, ch: ['fruits', 'ways', 'areas', 'times'], a: 1, pt: 2,
        exp: '直前で「梅を保存するいくつかの方法（some ways to keep ume）を考えた」とあるので、「その方法の1つが梅干しを作ることだった」。' },
      { t: 'sent', no: '［Ⅰ］(3)', q: `本文中の${ul('they', 'Ⓐ')}の表している内容に当たるものとして最も適しているひとつづきの<b>英語4語</b>を、本文中から抜き出して書きなさい。`, model: 'people in many areas', pt: 3,
        ok: s => s === 'people in many areas',
        exp: '「（梅干しを作った）人々が家の近くで育てた梅」。they は直前の文の主語 people in many areas（多くの地域の人々）を指す。' },
      { t: 'choice', no: '［Ⅰ］(4)', q: '次のうち、本文で述べられている内容と合うものはどれですか。1つ選びなさい。', ch: ['悠斗は、梅干しの作り方が年々変わっていると話した。', '悠斗は、梅干しのおいしい食べ方を説明した。', '悠斗は、昔の人々が梅干しを作った理由を説明した。', '悠斗は、自分で梅干しを作ったときの経験について話した。'], a: 2, pt: 3,
        exp: '第2段落で「梅を長い間保存するために梅干しを作った」と、昔の人々が梅干しを作った理由を説明している。' },
      { t: 'sent', no: '［Ⅱ］①', q: '会話文の（ ① ）に、「私は毎朝それを食べます。」と伝える文を、<b>5語程度</b>の英語で書きなさい。', model: 'I eat it every morning.', pt: 2,
        ok: s => /^i (eat|have) (it|them|umeboshi) (every|each) morning$/.test(s) || /^(every|each) morning i (eat|have) (it|them|umeboshi)$/.test(s),
        exp: '「毎朝」は every morning。I eat it every morning. / I have umeboshi every morning. など。' },
      { t: 'sent', no: '［Ⅱ］②', q: '会話文の（ ② ）に、「私はもっとそれについて学びたいです。」と伝える文を、<b>5語程度</b>の英語で書きなさい。', model: 'I want to learn more about it.', pt: 2,
        ok: s => /^i (want|would like|hope) to (learn|know|study) (more about (it|umeboshi|them|its history)|about (it|umeboshi|them|its history) more)$/.test(s),
        exp: '「〜したい」は want to 〜、「もっと」は more。I want to learn more about it. / I would like to know more about it. など。' },
      { t: 'sent', no: '［Ⅱ］③', q: '会話文の（ ③ ）に、前後のやり取りに合う内容を、<b>5語程度</b>の英語で書きなさい。', model: 'Can I borrow the book?', pt: 2,
        ok: (s) => { const n = s.split(' ').length; return n >= 3 && n <= 9 && /^(can|could|will|would|may) (i|you) /.test(s) && /\b(borrow|lend|show|bring|read|see|look at)\b/.test(s) && /\b(it|book)\b/.test(s); },
        exp: '悠斗が「いいよ。明日それを持ってくるね」と答えているので、本を借りたい・見せてほしいとたのむ文。Can I borrow the book? / Could you show me the book? / Will you bring it to school? など。' }
    ]
  };

  // ================= 大問5（会話文の読解） =================
  const P5 = {
    title: '会話文の読解（ドイツのリサイクル）',
    inst: '次は、高校生のケイコ（Keiko）、ドイツからの留学生のルーカス（Lukas）、クラスメートのサトシ（Satoshi）の3人が、昼休みに学校で交わした会話の一部です。会話文を読んで、あとの問いに答えなさい。',
    pl: '会話文',
    pas: dlg([
      ['Lukas', 'Keiko, I finished my juice. I want to throw away this plastic bottle.'],
      ['Keiko', 'You can put it in the recycling box, Lukas.'],
      ['Lukas', `Oh, good. ${bx('①')} is it?`],
      ['Keiko', 'It\'s next to the vending machine near the library. I\'ll take you there.'],
      ['Lukas', 'Thank you, Keiko.'],
      ['Satoshi', `Hi, Keiko and Lukas. What ${bx('②')}?`],
      ['Keiko', 'Hi, Satoshi. We are talking about the recycling box near the library. Now, I\'ll take Lukas there. He will throw away his bottle.'],
      ['Satoshi', `I have an empty bottle in my bag. I will ${bx('③')}, too. I\'ll go with you.`],
      ['Keiko', 'Sure.'],
      ['', '<i>The three students walked to the library, and stopped in front of the recycling box.</i>'],
      ['Keiko', 'Here\'s the recycling box.'],
      ['Lukas', 'Thank you, Keiko.'],
      ['Keiko', 'I often use this box. Do you often use it, Satoshi?'],
      ['Satoshi', `${bx('④')} I use it every day because I bring a bottle of tea to school.`],
      ['Keiko', 'I see. In my house, we wash bottles and take them to a box at the supermarket.'],
      ['Satoshi', 'Many supermarkets in this city have boxes for bottles.'],
      ['Keiko', 'Lukas, how do people recycle bottles in your country?'],
      ['Lukas', 'In Germany, we have a system called "<i>Pfand</i>."'],
      ['Satoshi', 'I heard that word for the first time.'],
      ['Lukas', `It is a German word. ${bx('⑤')}`],
      ['Keiko', 'Thank you. Oh, is this a machine at a supermarket?'],
      ['Lukas', 'Yes. When people buy a drink in a plastic bottle in Germany, they pay a little more money. For example, they pay 25 cents more for one bottle. When they bring the empty bottle back to a machine like this, they get the 25 cents back.'],
      ['Satoshi', 'That\'s interesting! So people want to bring their bottles back.'],
      ['Lukas', `That's right. This system started in 2003. Before that, many bottles were thrown away on the streets, and getting bottles back was difficult. But ${ul('it', 'Ⓐ')} became easier after the system started.`],
      ['Keiko', 'So, <i>Pfand</i> helped people at that time.'],
      ['Lukas', 'That\'s right! And now, almost all of the bottles are brought back to the machines. I also often brought bottles back to the supermarket near my house when I lived in Germany.'],
      ['Satoshi', 'So, <i>Pfand</i> has been helpful for more than 20 years.'],
      ['Lukas', 'Yes. The bottles that are brought back are recycled or used again. So, people can reduce plastic waste.'],
      ['Keiko', '<i>Pfand</i> is eco-friendly.'],
      ['Lukas', 'I think so, too. Also, some children collect bottles in parks and bring them to the machines. They can get some money, and the parks become clean.'],
      ['Satoshi', `I see. ${ul('That', 'Ⓑ')} is a nice way to keep parks clean!`],
      ['Keiko', 'I enjoyed learning about <i>Pfand</i>.'],
      ['Satoshi', 'Thank you for telling us about <i>Pfand</i>, Lukas.'],
      ['Lukas', 'You are welcome.']
    ]) + note('（注）throw away：捨てる　recycling box：リサイクルボックス　vending machine：自動販売機　<i>Pfand</i>：プファント（ドイツの容器の返却制度）　cent：セント（お金の単位）　waste：ごみ　eco-friendly：環境にやさしい'),
    items: [
      { t: 'choice', no: '(1)', q: `本文の内容から考えて、本文中の${bx('①')}に入れるのに最も適しているものはどれですか。1つ選びなさい。`, ch: ['How', 'When', 'Where', 'Why'], a: 2, pt: 2,
        exp: 'ケイコが「図書館の近くの自動販売機のとなりにあるよ」と場所を答えているので Where。' },
      { t: 'text', no: '(2)', q: `本文中の 'What ${bx('②')}?' が、「あなたたちは何をしているのですか。」という内容になるように、<b>英語3語</b>を書き入れ、英文を完成させなさい。<p class="xen">What {1} {2} {3}?</p>`, bl: [{ acc: ['are'] }, { acc: ['you'] }, { acc: ['doing'] }], pt: 3, full: true,
        exp: '「何をしているのですか」は現在進行形の疑問文 What are you doing?（3語そろって正解）。' },
      { t: 'choice', no: '(3)', q: `本文の内容から考えて、本文中の${bx('③')}に入れるのに最も適しているものはどれですか。1つ選びなさい。`, ch: ['throw away my bottle', 'leave the library', 'look for my juice', 'stay in the classroom'], a: 0, pt: 2,
        exp: 'サトシはかばんに空のペットボトルを持っていて「ぼくも〜するよ。いっしょに行くね」と言っているので、「ペットボトルを捨てる」。' },
      { t: 'choice', no: '(4)', q: `本文の内容から考えて、本文中の${bx('④')}に入れるのに最も適しているものはどれですか。1つ選びなさい。`, ch: ['Yes, I am.', 'Yes, I do.', 'No, I\'m not.', 'No, I don\'t.'], a: 1, pt: 2,
        exp: 'Do you 〜? の質問に、「毎日使う」と続けているので Yes, I do.' },
      { t: 'slots', no: '(5)', q: `本文中の${bx('⑤')}が、「私はタブレットでプファントの機械の写真を何枚かあなたたちに見せるつもりです。」という内容になるように、【　】内の語を並べかえなさい。（完答）` + frame('I', ['①', '②', '③', '④'], 'pictures of <i>Pfand</i> machines on my tablet.') + words(['show', 'some', 'you', 'will']),
        sl: ['①', '②', '③', '④'].map(l => ({ l, o: ks(4) })), a: [3, 0, 2, 1], pt: 2, full: true,
        exp: 'I will show you some pictures of Pfand machines on my tablet.　〈show＋人＋もの〉で「（人）に（もの）を見せる」。' },
      { t: 'sent', no: '(6)', q: `本文中の${ul('it', 'Ⓐ')}の表している内容に当たるものとして最も適しているひとつづきの<b>英語3語</b>を、本文中から抜き出して書きなさい。`, model: 'getting bottles back', pt: 2,
        ok: s => s === 'getting bottles back',
        exp: '「以前はペットボトルを回収すること（getting bottles back）は難しかったが、制度が始まってから it は簡単になった」。' },
      { t: 'choice', no: '(7)', q: `次のうち、本文中の${ul('That', 'Ⓑ')}が表している内容として最も適しているものはどれですか。1つ選びなさい。`, ch: ['buying drinks in glass bottles', 'washing bottles at home', 'throwing away bottles in parks', 'collecting bottles in parks and bringing them to the machines'], a: 3, pt: 2,
        exp: '直前でルーカスが「子どもたちが公園のペットボトルを集めて機械に持っていく。お金がもらえて、公園もきれいになる」と話している。' },
      { t: 'sent', no: '(8)①', q: '本文の内容と合うように、次の問いに対する答えを<b>3語</b>の英語で書きなさい。<p class="xen">Did Lukas often bring bottles back when he lived in Germany?</p>', model: 'Yes, he did.', pt: 2,
        ok: s => /^yes he did$/.test(s),
        exp: 'ルーカスは「ドイツに住んでいたとき、自分もよく家の近くのスーパーにペットボトルを返した」と言っている。Did 〜? には did で答える。' },
      { t: 'sent', no: '(8)②', q: '本文の内容と合うように、次の問いに対する答えを<b>6語</b>の英語で書きなさい。<p class="xen">What happens to the bottles that are brought back?</p>', model: 'They are recycled or used again.', pt: 3,
        ok: s => /^(they|bottles|the bottles) are (recycled or used again|used again or recycled)$/.test(s) && s.split(' ').length === 6,
        exp: 'ルーカスが「返されたペットボトルはリサイクルされるか、もう一度使われる」と言っている。They are recycled or used again.（6語）' }
    ]
  };

  // ================= 大問6（長文読解） =================
  const ESSAY = `<p class="xen">During summer vacation, I had an experience with my cousin Mio, and it helped me think about my future. She is a university student. One day, when I visited her house, she said to me, "Next Sunday, I'm going to join a workshop to make a cup at a pottery studio. ${bx('①')} go together?" I said to her, "Thank you for asking me. But I'm not interested in pottery." She said, "You don't have to be interested in it. Just come and enjoy it." After I ${ul('(hear)', '②')} that, I decided to go with her.</p>
<p class="xen">The next Sunday, we went to the workshop. We touched the clay and started making cups. Mio's cup looked very nice, but mine didn't. I asked her, "How can you make such a nice shape?" Then, a staff member, Mr. Ono, came to us and ${ul('[ (ア) make / (イ) me / (ウ) how / (エ) to / (オ) showed / (カ) cups ]', '③')} well. After that, I talked with him.</p>
<p class="xen">I asked Mr. Ono, "Why did you choose a job of making pottery?" He said, "Actually, after I graduated from university, I worked at a bank. I became interested in pottery then, and I wanted to make it my job." He didn't become interested in pottery when he was a student. I was surprised to know ${ul('that', '④')}. He also said, "At the bank, I helped many people who wanted to start their own shops. I learned that people need a lot of passion to keep their shops. One of the people I helped was Ms. Kato. She has made pottery in this studio for forty years."</p>
<p class="xen">Then, Mr. Ono told us about Ms. Kato. Eight years ago, he visited her studio for his work and talked with her. She let him use one of her cups. When he drank tea from it, he felt warm. ${ul('By talking with her, he learned she wants people to feel relaxed when they use her cups.', '⑤')} He liked her way of thinking. He also learned that she always asks herself many questions to find the answers when she makes her cups. 【 A 】 "Who will use this cup?" "What kind of clay is good for this cup?" "Why is this color the best?" He also told us her words. "If you look at my cups carefully, you can find each cup is different because I make them by hand." After he talked with her, he wanted to make pottery with her. 【 B 】</p>
<p class="xen">A few months later, Mr. Ono told Ms. Kato he wanted to work with her. But she said no because she wasn't sure he could do the hard job of making pottery. 【 C 】 So, he decided to make an effort every weekend. He went to a pottery class and made many cups for three years. One day, he visited Ms. Kato with the cups he made. He told her he really wanted to make pottery with her. She understood he was making an effort. ${bx('⑥')}, he started working with her.</p>
<p class="xen">Mr. Ono said to us, "Now I'm making my original cups. Ms. Kato told me we should sell them at our shop as a new item. Like her, I want people using my cups to feel relaxed."</p>
<p class="xen">When I went home with Mio, she asked me, "Did you enjoy the workshop?" I answered, "Yes. 【 D 】 When you asked me, it didn't sound interesting to me, but I enjoyed it." She said, "I'm glad to hear that." I also said, "Like Mr. Ono, people who have a goal can see what to do for it. I haven't ${ul('(find)', '⑦')} anything I want to do yet. But by joining the workshop, I met Mr. Ono and got the chance to ask him about his job." Mio said, "That's right."</p>
<p class="xen">By joining the workshop, I learned two things. First, if you try things even when you're not interested in them, you can get a chance to learn something. Such a chance may help you start something new. Second, by making an effort, you can make a better way for your life. To do that like Mr. Ono, I'll keep looking for my goal for the future.</p>
${note('（注）university：大学　workshop：体験教室　pottery：陶芸　studio：工房　clay：粘土　shape：形　graduate from 〜：〜を卒業する　bank：銀行　passion：情熱　relaxed：くつろいだ　by hand：手作りで　make an effort：努力する　item：商品　goal：目標　chance：機会')}`;
  const TALK = dlg([
    ['Ryo', `Haruto's essay was impressive. Through the workshop, he thought about his future. He hasn't decided what to do in the future, so he is going to ${bx('ⅰ')} his goal for that.`],
    ['Liz', 'I want to do that like him. The second thing he learned by joining the workshop was about making an effort. He says if we do that, we can make a better way for our lives.'],
    ['Ryo', `Yes. From his essay, we can say that trying something new is important for us. I've just started to look forward to a dance event in a park next month with my sister. Last week, she told me about a website for the event. But actually, when I looked at that website, there were no dances I knew, so I ${bx('ⅱ')} it.`],
    ['Liz', `According to Haruto, even when you feel like that, trying things can give you the chance of ${bx('ⅲ')} something. For example, some dances in the event may look exciting. Then, you may want to know more about them.`],
    ['Ryo', 'You may be right.']
  ]);
  const T9 = '次の英文は、この作文（essay）を読んだ高校生の涼（Ryo）と留学生のリズ（Liz）が交わしている会話の一部です。' + TALK;
  const P6 = {
    title: '長文読解（作文）',
    inst: '次の英文は、高校1年生の晴斗（Haruto）が英語の授業で書いた作文です。これを読んで、あとの問いに答えなさい。',
    pl: '本文',
    pas: ESSAY,
    items: [
      { t: 'choice', no: '(1)', q: `${bx('①')}・${bx('⑥')}に入る語句の組み合わせとして最も適当なものを、ア〜エから1つ選びなさい。`, ch: ['① May I　⑥ Finally', '① Why don\'t we　⑥ Finally', '① May I　⑥ However', '① Why don\'t we　⑥ However'], a: 1, pt: 2,
        exp: '①は「いっしょに行かない？」とさそう Why don\'t we 〜?。⑥はオノさんが努力を続け、カトウさんが理解した結果「ついに」いっしょに働き始めたので Finally。' },
      { t: 'text', no: '(2)', q: `下線部②（hear）・⑦（find）を、文意から考えて、それぞれ正しい形にかえて1語で書きなさい。<p class="xen">② {1}　　⑦ {2}</p>`, bl: [{ acc: ['heard'] }, { acc: ['found'] }], pt: 1,
        exp: '②は After I 〜 that, I decided 〜（過去の話）なので過去形 heard。⑦は I haven\'t 〜 で現在完了なので過去分詞 found。（1つ1点）' },
      { t: 'slots', no: '(3)', q: `下線部③の［　］内の（ア）〜（カ）を、文意が通じるように正しく並べかえなさい。（完答）` + frame('Then, a staff member, Mr. Ono, came to us and', ['①', '②', '③', '④', '⑤', '⑥'], 'well.') + words(['make', 'me', 'how', 'to', 'showed', 'cups']),
        sl: ['①', '②', '③', '④', '⑤', '⑥'].map(l => ({ l, o: ks(6) })), a: [4, 1, 2, 3, 0, 5], pt: 2, full: true,
        exp: '… came to us and showed me how to make cups well.　〈show＋人＋how to 〜〉で「（人）に〜のしかたを見せる（教える）」。' },
      { t: 'choice', no: '(4)', q: `下線部${ul('that', '④')}が表す内容として最も適当なものを、ア〜エから1つ選びなさい。`, ch: ['オノさんは、大学を卒業してからずっと同じ会社で陶芸の仕事をしていること。', 'オノさんは、大学を卒業した後に、興味の対象が陶芸から別のものに変わったこと。', 'オノさんは、大学生の頃から陶芸の仕事に就きたいと思っていたこと。', 'オノさんは、大学生の頃に陶芸に興味をもつようになったのではないこと。'], a: 3, pt: 2,
        exp: '直前の文 He didn\'t become interested in pottery when he was a student.（大学生のときに陶芸に興味をもったのではない）を指している。' },
      { t: 'text', no: '(5)ⅰ', q: `次の英文は、下線部⑤について説明したものです。本文の内容から考えて、${bx('ⅰ')}に入る最も適当な語を、本文中から<b>1語</b>で抜き出して書きなさい。<p class="xen">Mr. Ono talked with Ms. Kato and learned some things from her. One of them was her way of thinking. She hopes someone ( ⅰ ) her cups will feel relaxed. Also, when she makes her cups, she always tries to ( ⅱ ) to many questions. One of the questions is about the kind of clay for each cup.</p><p class="xen">ⅰ {1}</p>`, bl: [{ acc: ['using'] }], pt: 1,
        exp: '本文の I want people using my cups to feel relaxed.（自分のカップを使う人にくつろいでほしい）から using。「〜を使う人」と名詞を後ろから説明する。' },
      { t: 'choice', no: '(5)ⅱ', q: `(5)ⅰの英文の ( ⅱ ) に入る最も適当なものを、ア〜エから1つ選びなさい。<p class="xen">… when she makes her cups, she always tries to ( ⅱ ) to many questions.</p>`, ch: ['find her own answers', 'get other people\'s answers', 'tell other staff members her answers', 'use websites to find the answers'], a: 0, pt: 1,
        exp: '本文に she always asks herself many questions to find the answers（答えを見つけるために自分に多くの質問をする）とある。' },
      { t: 'choice', no: '(6)', q: `次の英文を本文中に入れるとすればどこが最も適当か、本文中の【 A 】〜【 D 】から1つ選びなさい。<p class="xen">He wanted her to think about his idea again.</p>`, ch: ['【 A 】', '【 B 】', '【 C 】', '【 D 】'], a: 2, pt: 2,
        exp: 'カトウさんに断られたあと（C）に入れると、「もう一度考えてほしかった。だから毎週末努力することにした」と自然につながる。' },
      { t: 'sent', no: '(7)(a)', q: '本文の内容に合うように、次の質問に対する適当な答えを<b>3語</b>の英語で書きなさい。<p class="xen">When Mio invited Haruto to the workshop, did Mio say some words to help Haruto decide to join it?</p>', model: 'Yes, she did.', pt: 2,
        ok: s => /^yes she did$/.test(s),
        exp: 'ミオは「興味がなくてもいい。来て楽しめばいいよ」と言い、それを聞いて晴斗は行くことにした。Did 〜? には Yes, she did. と答える。' },
      { t: 'sent', no: '(7)(b)', q: '本文の内容に合うように、次の質問に対する適当な答えを<b>8語</b>の英語で書きなさい。<p class="xen">According to Haruto, what can people see when they have a goal?</p>', model: 'They can see what to do for it.', pt: 2,
        ok: s => /^(they|people) can see what to do for (it|their goal|the goal|that|them)$/.test(s) && s.split(' ').length === 8,
        exp: '晴斗は people who have a goal can see what to do for it と言っている。They can see what to do for it.（8語）' },
      { t: 'multi', no: '(8)', n: 2, full: true, q: '本文の内容と一致する英文として適当なものを、ア〜オから2つ選びなさい。（完答）', ch: ['At the bank, Mr. Ono learned that people need a lot of passion to keep their shops.', 'It\'s difficult to find each cup Ms. Kato makes is different by looking at her cups carefully.', 'When Mr. Ono first told Ms. Kato he wanted to work with her, she believed he could do the hard job.', 'Mr. Ono made many cups in a pottery class after he decided to make an effort.', 'Haruto said that Ms. Kato and Mr. Ono should start selling Mio\'s cups as a new item.'], a: [0, 3], pt: 2,
        exp: 'ア：銀行で「店を続けるには情熱が必要だ」と学んだ（○）。イ：よく見ればちがいがすぐわかる（×）。ウ：できるか確信がなかったので断った（×）。エ：努力すると決めて、陶芸教室で3年間たくさんのカップを作った（○）。オ：新しい商品として売るよう言ったのはカトウさんで、売るのはオノさんのカップ（×）。' },
      { t: 'sent', no: '(9)(a)', q: T9 + `<p>会話中の${bx('ⅰ')}に入る最も適当な部分を、本文中から<b>3語</b>で抜き出して書きなさい。</p>`, model: 'keep looking for', pt: 2,
        ok: s => s === 'keep looking for',
        exp: '作文の最後の文 I\'ll keep looking for my goal for the future. から keep looking for。' },
      { t: 'sent', no: '(9)(b)', q: T9 + `<p>会話中の${bx('ⅱ')}に入る適当な英語を、本文の内容にそって<b>3語以上5語以内</b>で書きなさい。</p>`, model: 'wasn\'t interested in', pt: 2,
        ok: s => { const n = s.split(' ').length; return n >= 3 && n <= 6 && (/^was not (so |very |really )?(interested in|excited about)$/.test(s) || /^did not (want to (go to|join|see|watch)|like|feel like going to)$/.test(s)); },
        exp: '知っているダンスがなかったので「興味がもてなかった」。wasn\'t interested in（3語）。didn\'t want to join なども正解。' },
      { t: 'choice', no: '(9)(c)', q: T9 + `<p>会話中の${bx('ⅲ')}に入る語として最も適当なものを、ア〜エから1つ選びなさい。</p>`, ch: ['cutting', 'learning', 'selling', 'showing'], a: 1, pt: 2,
        exp: '晴斗が学んだ1つ目のこと「興味がなくても試してみると、何かを学ぶ機会（a chance to learn something）が得られる」から learning。' }
    ]
  };

  // ================= 大問7（英作文） =================
  const IDEAS = `<div class="xdl"><div><b>Ken</b><span>I hope we can travel to the moon easily.</span></div><div><b>Yui</b><span>I hope robots can do all the housework.</span></div><div><b>Aya</b><span>I hope we can talk with people in any language by using a small machine.</span></div></div>`;
  const W1 = { conds: [{ k: 'opinion' }] };
  const W2 = { conds: [{ k: 'opinion' }, { k: 'topic', label: '3つの考えのうち1つについて書く', w: ['moon', 'space', 'travel', 'robot', 'housework', 'language', 'machine', 'translat', 'Ken', 'Yui', 'Aya'] }] };
  const SAME = /\b(moon|robots?|housework|languages?|translat\w*)\b/i;
  const sentN = raw => (String(raw).match(/[.!?](\s|$)/g) || []).length || (String(raw).trim() ? 1 : 0);
  const P7 = {
    title: '英作文',
    inst: 'あなたは英語の授業で、「2040年の社会や生活で、どのようなことができるといいと思うか」をテーマに、グループで話し合うことになりました。次は、話し合いの前に、グループの生徒が学習用の端末で共有した考えです。あとの問いに答えなさい。',
    pl: 'グループの考え',
    pas: IDEAS,
    items: [
      { t: 'sent', no: '(1)', q: 'このテーマについて、あなたはどのような考えを述べますか。グループの生徒が出した3つの考えとは<b>ちがう内容</b>の考えを、<b>10語程度</b>の英語で書きなさい。（コンマやピリオドは語数に含めない）', model: 'I hope everyone in the world can get clean water every day.', pt: 4,
        ok: (s, raw) => { const n = wc(raw); if (n < 7 || n > 14 || SAME.test(raw)) return false; return essay(W1, raw).ok; },
        fb: essayFb(W1, 8, 13, raw => (SAME.test(raw) ? 'グループの3つの考えと同じ話題になっている' : '')),
        exp: '「I hope 〜」「I want 〜」などで自分の考えを書く。月への旅行・家事ロボット・言葉の機械（グループの3つの考え）とはちがう内容にする。つづりや文法のミスが少なく（正確さ80%以上）、7〜14語なら正解。' },
      { t: 'sent', no: '(2)', q: 'グループで共有した考えをもとに話し合う場面で、あなたはどのような意見を述べますか。3つの考えのうち、<b>1つの考えに対するあなたの意見</b>を、<b>20語程度</b>の英語で書きなさい。ただし、<b>1文または2文</b>で書くこと。', model: 'I agree with Yui\'s idea because robots can do housework for busy people, so families can spend more time together.', pt: 6,
        ok: (s, raw) => { const n = wc(raw); if (n < 16 || n > 26 || sentN(raw) > 2) return false; return essay(W2, raw).ok; },
        fb: essayFb(W2, 17, 25, raw => (sentN(raw) > 2 ? `${sentN(raw)}文になっている（1文か2文で書く）` : '')),
        exp: 'I agree with 〜 / I think 〜 などで意見を書き、because などで理由を続ける。どの考え（Ken・Yui・Aya）についての意見かわかるように書く。つづりや文法のミスが少なく（正確さ80%以上）、16〜26語・1〜2文なら正解。' }
    ]
  };

  const parts = [P1, P2, P3, P4, P5, P6, P7].map((p, i) => Object.assign({ no: i + 1 }, p));
  SG.EXAMS = (SG.EXAMS || []).concat([{
    id: 'en-pub-1', sub: 'en', cat: 'pub', title: '公立高校入試問題（英語）', short: '公立入試（英語）',
    min: 45, total: 100, parts
  }]);
})(SG);
