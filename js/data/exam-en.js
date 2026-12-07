/* Study Go — 入試対策テスト（英語）
   問題はランダムにせず、いつも同じ順番（大問1 → 大問9）で出す。100点満点・45分。 */
(function (SG) {
  'use strict';
  const K = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ', 'キ'];
  const ks = n => K.slice(0, n);

  // ---------- 本文・問題文のための小さな部品 ----------
  const bx = l => `<span class="xb">${l}</span>`; // 四角の空所
  const pr = l => `<span class="xp">${l}</span>`; // （ a ）の空所
  const bk = l => `<span class="xk">【 ${l} 】</span>`; // 【 A 】の空所
  const ul = (t, n) => `<u class="xu">${n ? `<i>${n}</i>` : ''}${t}</u>`; // 下線部
  const dlg = rows => `<div class="xdl">${rows.map(([who, s]) => `<div><b>${who}</b><span>${s}</span></div>`).join('')}</div>`;
  const ol = list => `<ol class="xol">${list.map((s, i) => `<li><b>${K[i]}</b><span>${s}</span></li>`).join('')}</ol>`;
  const note = s => `<p class="xnote">${s}</p>`;
  // 並べかえの文の形：（　）（ ① ）…
  const frame = (pre, slots, post) => `<p class="xen">${pre} ${slots.map(s => `<span class="xs">${s || '　'}</span>`).join('')}${/^[.?!]/.test(post) ? '' : ' '}${post}</p>`;
  const words = list => `<p class="xwd">【 ${list.map((w, i) => `<b>${K[i]}</b> ${w}`).join('　')} 】</p>`;

  // ---------- 採点のための正規化 ----------
  const norm = s => String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  const word = s => norm(s).replace(/[.,!?;:"]+$/g, '').replace(/^["']+|["']+$/g, '').trim();
  const CONTR = [
    [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
    [/\b(it|he|she|that|there|what)'s\b/g, '$1 is'], [/\blet's\b/g, 'let us'],
    [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'],
    [/\b(do|does|did|is|are|was|were|have|has|had|should|would|could|must|need)n't\b/g, '$1 not'],
    [/\b(i|you|we|they|he|she|it)'ll\b/g, '$1 will'], [/\b(i|you|we|they|he|she|it)'ve\b/g, '$1 have'],
    [/\b(i|you|we|they|he|she|it)'d better\b/g, '$1 had better'], [/\b(i|you|we|they|he|she|it)'d\b/g, '$1 would']
  ];
  const sent = s => { let t = norm(s).replace(/[.,!?;:"()]/g, ' '); CONTR.forEach(([a, b]) => { t = t.replace(a, b); }); return t.replace(/\s+/g, ' ').trim(); };

  // ---------- 大問 ----------
  const P1 = {
    title: '語句の選択',
    inst: '次の文中の（　　）内に入る語（句）として最も適切なものをア〜エから1つずつ選び、記号で答えなさい。',
    items: [
      { t: 'choice', no: '(1)', q: 'She is interested in (　　) pictures of birds.', ch: ['take', 'to take', 'taking', 'took'], a: 2, pt: 2, exp: 'in のような前置詞のあとに動詞を置くときは、動名詞（〜ing）にする。「彼女は鳥の写真をとることに興味がある」。' },
      { t: 'choice', no: '(2)', q: 'It (　　) me three hours to clean my room.', ch: ['took', 'cost', 'made', 'gave'], a: 0, pt: 2, exp: '〈It takes＋人＋時間＋to 〜〉で「（人）が〜するのに（時間）がかかる」。cost は「（お金が）かかる」。' },
      { t: 'choice', no: '(3)', q: 'Ken can swim (　　) than any other boy in his class.', ch: ['fast', 'faster', 'fastest', 'most fast'], a: 1, pt: 2, exp: 'than があるので比較級。〈比較級＋than any other＋単数名詞〉で「ほかのどの〜よりも…」という最上級の意味になる。' },
      { t: 'choice', no: '(4)', q: 'I (　　) TV when my mother came home yesterday.', ch: ['watch', 'will watch', 'was watching', 'have watched'], a: 2, pt: 2, exp: '「母が帰ってきたとき、私はテレビを見ていた」。過去のある時点でしていたことは過去進行形〈was / were＋〜ing〉。' },
      { t: 'choice', no: '(5)', q: 'A: Have you ever (　　) to Hokkaido?<br>B: Yes, I have. I went there last winter.', ch: ['gone', 'been', 'went', 'visited'], a: 1, pt: 2, exp: '「〜へ行ったことがある」は have been to 〜。have gone to 〜 は「〜へ行ってしまった（今ここにいない）」。visit のあとに to は不要。' },
      { t: 'choice', no: '(6)', q: 'A: (　　) are you studying English so hard?<br>B: To study abroad next year.', ch: ['When', 'Where', 'Why', 'How'], a: 2, pt: 2, exp: '答えが〈To＋動詞の原形〉「〜するために」なので、理由・目的をたずねる Why。' },
      { t: 'choice', no: '(7)', q: 'Your sister plays the piano very well, (　　) she?', ch: ['does', "doesn't", 'is', "isn't"], a: 1, pt: 2, exp: '付加疑問。肯定文で一般動詞 plays（3人称単数・現在）なので、否定の doesn\'t she? をつける。' },
      { t: 'choice', no: '(8)', q: 'An old woman spoke (　　) me at the station.', ch: ['to', 'in', 'on', 'for'], a: 0, pt: 2, exp: 'speak to 〜 で「〜に話しかける」。' }
    ]
  };

  const P2 = {
    title: '語の補充（最初の文字つき）',
    inst: '次の文中の（　　）内に入る最も適切な語を書きなさい。ただし、指定された最初の文字も含めて書きなさい。',
    items: [
      { t: 'text', no: '(1)', q: 'This book was ( {1} ) by a famous writer.', bl: [{ h: 'w', acc: ['written'] }], pt: 2, exp: '受け身〈be動詞＋過去分詞〉。write の過去分詞は written。「この本は有名な作家によって書かれた」。' },
      { t: 'text', no: '(2)', q: '( {1} ) comes after November.', bl: [{ h: 'D', acc: ['december'] }], pt: 2, exp: '11月（November）のあとに来るのは12月（December）。月の名前は大文字で書き始める（このテストでは大文字・小文字は区別しない）。' },
      { t: 'text', no: '(3)', q: 'A: ( {1} ) umbrella is this?<br>B: It\'s mine.', bl: [{ h: 'W', acc: ['whose'] }], pt: 2, exp: '「これはだれのかさですか」「私のです」。持ち主をたずねるのは Whose（＋名詞）。' },
      { t: 'text', no: '(4)', q: 'This cake is very ( {1} ). Can I have some more?', bl: [{ h: 'd', acc: ['delicious'] }], pt: 2, exp: 'delicious で「とてもおいしい」。「このケーキはとてもおいしい。もう少しもらえますか」。' }
    ]
  };

  const P3 = {
    title: '同じ意味の文への書きかえ',
    inst: '次の各組の英文がほぼ同じ意味になるように、（　　）内に最も適切な1語をそれぞれ書きなさい。（各問完答）',
    items: [
      { t: 'text', no: '(1)', q: 'a. How beautiful this flower is!<br>b. ( {1} ) ( {2} ) beautiful flower this is!', bl: [{ acc: ['what'] }, { acc: ['a'] }], pt: 2, full: true, exp: '感嘆文。〈How＋形容詞＋主語＋動詞!〉は〈What＋a＋形容詞＋名詞＋主語＋動詞!〉に書きかえられる。' },
      { t: 'text', no: '(2)', q: 'a. I started to live in this town five years ago. I still live here.<br>b. I ( {1} ) ( {2} ) in this town for five years.', bl: [{ acc: ['have'] }, { acc: ['lived'] }], pt: 2, full: true, exp: '「5年前から今もずっと住んでいる」は現在完了の継続用法〈have＋過去分詞〉＋for 〜。' },
      { t: 'text', no: '(3)', q: 'a. Her job is teaching music to children.<br>b. Her job is ( {1} ) ( {2} ) music to children.', bl: [{ acc: ['to'] }, { acc: ['teach'] }], pt: 2, full: true, exp: '「〜すること」は動名詞（teaching）でも、不定詞〈to＋動詞の原形〉（to teach）でも表せる。' },
      { t: 'text', no: '(4)', q: 'a. I have a friend living in London.<br>b. I have a friend ( {1} ) ( {2} ) in London.', bl: [{ acc: ['who', 'that'] }, { acc: ['lives'] }], pt: 2, full: true, exp: '名詞を後ろから説明する現在分詞 living は、関係代名詞 who（that）を使って who lives と書きかえられる。a friend は3人称単数なので lives。' },
      { t: 'text', no: '(5)', q: 'a. I got up at six. My sister got up at seven.<br>b. I got up ( {1} ) ( {2} ) my sister.', bl: [{ acc: ['earlier'] }, { acc: ['than'] }], pt: 2, full: true, exp: '6時に起きた私のほうが早い。early の比較級 earlier＋than 〜。' }
    ]
  };

  const P4 = {
    title: '語順の並べかえ',
    inst: '日本語の意味を表す英文になるように、【　　】内の語（句）を正しい順に並べかえたとき、①と②に来る語（句）の記号を答えなさい。ただし、文頭に来る語も小文字で示してある。（各問完答）',
    items: [
      { t: 'slots', no: '(1)', q: '<p class="xja">すみません。駅への行き方を教えてくれませんか。</p>' + frame('Excuse me. Could you', ['', '', '①', '', '②', ''], 'the station?') + words(['to', 'how', 'me', 'get', 'tell', 'to']), sl: [{ l: '①', o: ks(6) }, { l: '②', o: ks(6) }], a: [1, 3], pt: 2, full: true, exp: 'Could you tell me how to get to the station?　〈tell＋人＋how to 〜〉で「（人）に〜のしかたを教える」。get to 〜 は「〜に着く」。' },
      { t: 'slots', no: '(2)', q: '<p class="xja">こんなにおもしろい本を、私は一度も読んだことがない。</p>' + frame('I', ['', '①', '', '', '②'], '.') + words(['such', 'never', 'have', 'read', 'an interesting book']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [1, 4], pt: 2, full: true, exp: 'I have never read such an interesting book.　現在完了（経験）の否定〈have never＋過去分詞〉。〈such＋a(an)＋形容詞＋名詞〉で「こんなに〜な…」。' },
      { t: 'slots', no: '(3)', q: '<p class="xja">私が昨日公園で会った女の子は、とても親切だった。</p>' + frame('The', ['', '①', '', '②', '', '', ''], 'very kind.') + words(['was', 'I', 'girl', 'the park', 'met', 'in', 'yesterday']), sl: [{ l: '①', o: ks(7) }, { l: '②', o: ks(7) }], a: [1, 5], pt: 2, full: true, exp: 'The girl I met in the park yesterday was very kind.　〈名詞＋主語＋動詞〉で名詞を後ろから説明する（目的格の関係代名詞の省略）。文の動詞は was。' },
      { t: 'slots', no: '(4)', q: '<p class="xja">母は私に、自分の部屋をそうじするように言った。</p>' + frame('My mother', ['', '①', '', '②', ''], '.') + words(['me', 'my room', 'to', 'told', 'clean']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [0, 4], pt: 2, full: true, exp: 'My mother told me to clean my room.　〈tell＋人＋to＋動詞の原形〉で「（人）に〜するように言う」。' },
      { t: 'slots', no: '(5)', q: '<p class="xja">その少女は、すぐにピアノをじょうずにひけるようになるだろう。</p>' + frame('The girl', ['', '①', '', '', '②', ''], 'well soon.') + words(['the piano', 'able', 'be', 'play', 'will', 'to']), sl: [{ l: '①', o: ks(6) }, { l: '②', o: ks(6) }], a: [2, 3], pt: 2, full: true, exp: 'The girl will be able to play the piano well soon.　「〜できるようになるだろう」は will be able to 〜（will can とは言わない）。' }
    ]
  };

  const P5 = {
    title: '会話文の空所補充',
    inst: '次の会話文の（　　）内に入る最も適切なものを、下のア〜オの英文の中から1つずつ選び、記号で答えなさい。ただし、文頭にくる語も小文字で示してある。',
    pas: dlg([
      ['Doctor', `Hello. Please come in and sit down. So, ${pr('1')}`],
      ['Kenta', 'I have a bad headache, and my throat hurts, too.'],
      ['Doctor', 'When did it start?'],
      ['Kenta', 'Two days ago. At first, it was just a little pain, but it got worse last night.'],
      ['Doctor', 'Do you have a fever?'],
      ['Kenta', pr('2')],
      ['Doctor', pr('3')],
      ['Kenta', 'No, I didn\'t. I just went to bed early.'],
      ['Doctor', `I see. You may have a cold. ${pr('4')}`],
      ['Kenta', 'Well, I went to watch a soccer game in the rain last weekend. I got very wet, but I didn\'t change my clothes for a long time.'],
      ['Doctor', `That may be the reason. I\'ll give you some medicine. Take it after each meal and sleep well tonight. ${pr('5')}`],
      ['Kenta', 'OK. Thank you very much.']
    ]) + ol(['I see. Did you take any medicine?', 'please come back if you don\'t feel better in three days.', 'yes, I feel hot and tired.', 'what seems to be the problem?', 'did you do anything special last week?']),
    items: [
      { t: 'slots', no: '(1)〜(5)', q: '会話文の（ 1 ）〜（ 5 ）に入るものを、ア〜オから1つずつ選びなさい。', sl: [1, 2, 3, 4, 5].map(n => ({ l: `（${n}）`, o: ks(5) })), a: [3, 2, 0, 4, 1], pt: 2,
        exp: '（1）医者が最初にたずねる「どうしましたか」。（2）Do you have a fever? に Yes で答える。（3）No, I didn\'t. と過去形で答えているので Did you 〜? の質問。（4）先週末にしたことを答えているので「先週、何か特別なことをしましたか」。（5）最後に「3日たってもよくならなければ、また来てください」。' }
    ]
  };

  const P6 = {
    title: '会話文の読解（週末の予定）',
    inst: 'ダニエル（Daniel）とミア（Mia）が週末の予定について話しています。2人の会話を読み、あとの問いに答えなさい。',
    pas: dlg([
      ['Daniel', 'Hi, Mia. How\'s it going?'],
      ['Mia', 'Pretty good, thanks, Daniel.'],
      ['Daniel', `I was just wondering, ${bx('A')}`],
      ['Mia', 'Hmm... I have a piano lesson in the morning. What\'s your plan?'],
      ['Daniel', 'I\'m thinking of going to a baseball game at the stadium. My uncle gave me two tickets, but if you\'re busy...'],
      ['Mia', 'It sounds exciting, but I\'ll be busy in the afternoon, too.'],
      ['Daniel', bx('B')],
      ['Mia', 'My cousin is coming from Canada. I have to meet her at the station after my lesson and show her around our city. I haven\'t seen her for three years.'],
      ['Daniel', 'OK. You\'ll be busy all day, then.'],
      ['Mia', 'I\'m sorry, but thank you for asking me. Maybe next time.'],
      ['Daniel', 'That\'s all right.'],
      ['Mia', 'Well... why don\'t you ask Kevin? He loves baseball, and he lives near you.'],
      ['Daniel', 'I already did. But he said he was going to visit his grandmother with his family this weekend.'],
      ['Mia', 'I see. Oh, then how about coming to our house in the evening? We\'re going to have a barbecue party for my cousin.'],
      ['Daniel', `Really? Is that OK? I mean, ${ul('先に君の家族に聞いたほうがいいよ。')}`],
      ['Mia', 'Don\'t worry. My parents always say you are a good friend of mine. They\'ll be happy to see you.'],
      ['Daniel', 'Thanks. I\'d love to meet your cousin, too.'],
      ['Mia', 'She wants to make a lot of friends in Japan. She\'ll be glad to meet you.'],
      ['Daniel', `Great! So, ${bx('C')}`],
      ['Mia', 'Please come at six.'],
      ['Daniel', 'OK. See you on Sunday!']
    ]),
    items: [
      { t: 'slots', no: '問1', q: `${bx('A')}〜${bx('C')}に当てはまる疑問文を、ア〜エからそれぞれ1つずつ選び、記号で答えなさい。ただし、文頭の語も小文字になっています。` + ol(['what do you have to do?', 'what time should I come?', 'are you free this Sunday?', 'where should we meet at six?']),
        sl: ['A', 'B', 'C'].map(l => ({ l, o: ks(4) })), a: [2, 0, 1], pt: 1,
        exp: 'A：ミアが午前の予定を答えているので「今度の日曜日はひま？」。B：ミアが午後にしなければならないことを説明しているので「何をしなければならないの？」。C：ミアが「6時に来て」と答えているので「何時に行けばいい？」。' },
      { t: 'sent', no: '問2', q: '下線部の日本語を英語に直しなさい。', model: 'You should ask your family first.', pt: 3,
        ok: s => /\bfirst\b/.test(s) && /^(i think )?(you (should|had better|ought to)|it is better (for you )?to|it would be better (for you )?to) (first )?ask (your (family|parents|family members|mother and father|father and mother|mom and dad))( about (it|that|this))?( first)?$/.test(s),
        exp: '「〜したほうがいい」は should（had better）。「先に」は first。You should ask your family first. のほかに You had better ask your family first. なども正解。' },
      { t: 'multi', no: '問3', q: '本文の内容に合うものをア〜オから2つ選び、記号で答えなさい。', ch: ['Daniel got two tickets for the baseball game from his uncle.', 'Mia saw her cousin from Canada last year.', 'Kevin can\'t go to the game because he has a piano lesson.', 'Mia\'s cousin wants to make a lot of friends in Japan.', 'Daniel and Mia will go to the stadium together on Sunday.'], n: 2, a: [0, 3], pt: 1,
        exp: 'ア：My uncle gave me two tickets と言っている。エ：She wants to make a lot of friends in Japan. と合う。イ：3年間会っていない。ウ：ケビンは家族とおばあさんの家に行く。オ：ミアは日曜日いそがしいので、いっしょには行かない。' }
    ]
  };

  const P7 = {
    title: 'パンフレットの読解',
    inst: '次のパンフレットを読み、あとの問いに答えなさい。',
    pl: 'パンフレット',
    pas: `<div class="xflyer"><h4>Winter English Camp for Junior High School Students</h4>
      <p>Hello, everyone! We would like to invite you to our winter English camp. ${ul('Whether you have been abroad or not, you can enjoy this camp!')} If you want to talk with people from other countries, this camp is for you. If you are *shy, don't worry. The most ${bx('A')} thing is to try to use English without *being afraid of making *mistakes.</p>
      <p>At our camp, you can take part in many ${bx('B')} activities. In English lessons, you will practice speaking and listening in small groups. You can also make a short movie, play sports, and cook food from around the world with our teachers. Our teachers come from all over the world, so you can learn about many ${bx('C')} cultures during the camp.</p>
      <p>On the last day, each group will give a presentation in front of everyone. Last year, one group made a short movie about a ${bx('D')} place in their town, and another group performed a dance. It was a wonderful day!</p>
      <p>If you want to join this camp, please send us an e-mail by January 15th. The camp will be held from February 6th to February 8th, and the *fee is 25,000 yen. Here is the schedule. For more information, please visit our website.</p>
      <p>We are looking forward to seeing you!</p>
      <table class="xtb"><thead><tr><th>Date</th><th>Morning</th><th>Afternoon</th></tr></thead><tbody>
      <tr><td>1st day (Feb. 6)</td><td>Opening ceremony,<br>Self-introduction</td><td>Making a short movie</td></tr>
      <tr><td>2nd day (Feb. 7)</td><td>English lessons,<br>Cooking</td><td>Sports,<br>Presentation practice</td></tr>
      <tr><td>Last day (Feb. 8)</td><td>Group presentations</td><td>Farewell party</td></tr>
      </tbody></table></div>` + note('* shy 恥ずかしがりの　be afraid of 〜 〜をこわがる　mistake まちがい　fee 参加費'),
    items: [
      { t: 'choice', no: '問1', q: '下線部の内容として適切なものをア〜ウから1つ選び、記号で答えなさい。', ch: ['海外に行ったことがあってもなくても、このキャンプを楽しむことができます。', '海外に行ったことがあるかどうかで、このキャンプを楽しめるかどうかが決まります。', '海外に行ったことがない人は、このキャンプを楽しむことができません。'], a: 0, pt: 2,
        exp: 'Whether A or not で「A であってもなくても」。「海外に行ったことがあってもなくても、このキャンプを楽しめます」。' },
      { t: 'slots', no: '問2', q: `${bx('A')}〜${bx('D')}に当てはまる語を、ア〜エからそれぞれ1つずつ選び、記号で答えなさい。ただし、同じ記号は一度しか使えません。` + ol(['popular', 'important', 'different', 'exciting']),
        sl: ['A', 'B', 'C', 'D'].map(l => ({ l, o: ks(4) })), a: [1, 3, 2, 0], pt: 1,
        exp: 'A：The most important thing「いちばん大切なこと」。B：many exciting activities「たくさんのわくわくする活動」。C：many different cultures「さまざまな文化」。D：直前が a なので、母音で始まる important・exciting は入らない。残りの popular で「人気のある場所」。' },
      { t: 'sent', no: '問3', q: '次の質問に、主語と動詞のある英文で答えなさい。<p class="xen">What can you do on the afternoon of February 7th?</p>', model: 'I can play sports and practice for the presentation.', pt: 3,
        ok: s => /^(i|we|you|they|students)\b/.test(s) && /\b(can|will|could|play|do|enjoy|practice|practise|have)\b/.test(s) && /\bsports?\b/.test(s) && /\bpresentations?\b/.test(s),
        exp: '2月7日は2日目（2nd day）。午後は Sports と Presentation practice なので、「スポーツをして、発表の練習ができる」と答える。例：I can play sports and practice for the presentation.' }
    ]
  };

  const P8 = {
    title: '会話文の読解（夏休みの思い出）',
    inst: '日本人のユイ（Yui）が夏休みの思い出を友人のベン（Ben）と話しています。2人の会話を読み、あとの問いに答えなさい。',
    pas: dlg([
      ['Yui', `Hi, Ben! Long time no see. ${bx('A')}`],
      ['Ben', 'Hi, Yui. I\'ve been fine, thanks. I heard you went abroad during the summer vacation.'],
      ['Yui', 'Yes. I went to *Peru to see *Machu Picchu. It\'s a World Heritage Site.'],
      ['Ben', 'Wow! I\'ve never been to South America. How did you get there?'],
      ['Yui', 'Well, there are no *direct flights from Japan to Peru, so I changed planes in the U.S. It took more than twenty hours to get to Peru.'],
      ['Ben', `That's a long trip! You must have been tired. I don't know much about Machu Picchu. ${bx('B')}`],
      ['Yui', 'Sure. Machu Picchu is an old city. It was built by *the Inca people in the 15th century. It is on a mountain about 2,400 meters high.'],
      ['Ben', 'That\'s high! Has it always been famous around the world?'],
      ['Yui', 'No. Local people knew about it, but people in other countries didn\'t. In 1911, an American *explorer introduced it to the world, and then it became famous.'],
      ['Ben', `I see. ${bx('C')}`],
      ['Yui', 'We took a train and then a bus. It was easier than I thought.'],
      ['Ben', 'Are there any rules for visitors?'],
      ['Yui', `Yes. ${ul('中に入るためには、チケットを買わなければならないよ。')} Only a *limited number of people can enter each day, so the old city is protected.`],
      ['Ben', 'That\'s a good idea. If too many people visit, the place may be *damaged.'],
      ['Yui', 'That\'s right. I stayed in Peru for ten days, but I spent only one day at Machu Picchu. I wanted to stay there longer.'],
      ['Ben', `I want to visit it someday, too. ${bx('D')}`],
      ['Yui', 'The *dry season, from May to September, is the best. It\'s popular, so you should buy your ticket early.'],
      ['Ben', 'OK! I\'ll start saving money for the trip.']
    ]) + note('* Peru ペルー　Machu Picchu マチュピチュ（ペルーにある世界遺産）　direct flight 直行便　the Inca people インカの人々　explorer 探検家　limited 限られた　damage 〜に損害を与える　dry season 乾季'),
    items: [
      { t: 'slots', no: '問1', q: `${bx('A')}〜${bx('D')}に当てはまる疑問文を、ア〜エからそれぞれ1つずつ選び、記号で答えなさい。` + ol(['Could you tell me about it?', 'How did you get up to the old city?', 'When is the best time to visit?', 'How have you been?']),
        sl: ['A', 'B', 'C', 'D'].map(l => ({ l, o: ks(4) })), a: [3, 0, 1, 2], pt: 1,
        exp: 'A：I\'ve been fine と答えているので「元気だった？」。B：ユイがマチュピチュについて説明を始めるので「それについて教えてくれる？」。C：電車とバスで行ったと答えているので「どうやって古い都市まで上ったの？」。D：乾季がいちばんいいと答えているので「いちばんいい時期はいつ？」。' },
      { t: 'sent', no: '問2', q: '下線部の日本語を英語に直しなさい。', model: 'You have to buy a ticket to go inside.', pt: 3,
        ok: s => {
          const subj = '(you|we|visitors|people|everyone|everybody)', must = '(have to|has to|must|need to|needs to)', buy = '(buy|get|book|reserve)', tk = '(a ticket|tickets|the ticket|the tickets|your ticket|a ticket for it)';
          const obj = '(it|the (old )?city|the place|the site|machu picchu)';
          const purp = `(to|in order to) (enter( ${obj})?|(go|get) (in|inside|in there|inside it|into ${obj})|go in it)`;
          return new RegExp(`^${subj} ${must} ${buy} ${tk} ${purp}$`).test(s) || new RegExp(`^${purp} ${subj} ${must} ${buy} ${tk}$`).test(s);
        },
        exp: '「〜しなければならない」は have to（must）。「中に入るために」は目的を表す不定詞 to go inside / to enter it。例：You have to buy a ticket to go inside.' },
      { t: 'choice', no: '問3', q: '本文の内容に合うものをア〜ウから1つ選び、記号で答えなさい。', ch: ['Machu Picchu was built in the 15th century, and people all over the world knew about it soon.', 'Yui walked up the mountain from the station to the old city.', 'Yui wanted to spend more time at Machu Picchu.'], a: 2, pt: 2,
        exp: 'ユイは I wanted to stay there longer. と言っている。ア：世界に知られたのは1911年になってから。イ：電車とバスで行った。' }
    ]
  };

  const P9 = {
    title: '長文読解',
    inst: '次の英文を読んで、設問に答えなさい。',
    pas: `<div class="xstory">
      <p>When I was a child, my grandfather often told me old stories before I went to bed. I loved them very much, and now I read them to my own two children, aged 10 and 6. Many of those stories come from *Aesop's Fables. They have been loved by people around the world ${pr('a')} more than two thousand years.</p>
      <p>Why are they still so popular? I think it is because every story has a *lesson. By listening to these stories, children can learn ${pr('b')} many important things, such as being kind to others and never giving up. I believe it is important for children to find the lesson of each story by themselves.</p>
      <p>Do you know the story <i>The *Tortoise and the *Hare</i>? It is my favorite. The reason is simple. When I was a high school student, I was a member of the *drama club, and we performed a new *version of the story at our school festival. I played the tortoise.</p>
      <p>I'm going to explain the story for people who don't know it. One day, a hare laughed at a tortoise because he walked so slowly. The hare ${ul('boasted', '①')}, "I'm the fastest animal in the forest. Nobody can win against me." So the tortoise said, "Then, let's have a race." The race started, and soon the hare was far ahead ${pr('c')} the tortoise. He thought, "I have a lot of time," and took a *nap under a tree. While the hare was sleeping, the tortoise kept walking without stopping. When the hare woke up, the tortoise was already at the goal. This story tells us ${bk('A')}</p>
      <p>But I think there is another lesson. The hare lost the race because he thought he was much better than the tortoise. So the story also tells us ${bk('B')}</p>
      <p>${bk('C')} Most people may choose the tortoise. But when I read the *script of our new version for the first time, I felt a little sorry for the hare.</p>
      <p>${bx('a')}, you want to know the story of our new version, don't you? In our play, the hare woke up and ran as fast as he could. ${bx('b')}, he could not *catch up with the tortoise, and the tortoise won the race. The tortoise was happy at first. ${bx('c')}, the hare was so sad that he cried. When the tortoise saw him, he said, "You are much faster than me. I won only because you were sleeping. That was not a *fair race." ${bx('d')}, the tortoise asked the hare to run with him again the next day, and the hare agreed.</p>
      <p>The next day, the two animals stood at the starting line again. The hare looked at the tortoise and smiled. Well, ${bk('D')} Our play ended there, so I don't know the true ending. We left it to the *audience. I hope you will think ${pr('d')} it and imagine a happy ending for both of them. In my ending, they run *side by side and reach the goal together.</p>
      <p>I think this story is not just about a race. In the real world, some people *look down on others, and some people give up too easily. But if we try to understand each other, we can do more together than alone. At school, in sports, and in our society, ${ul('cooperation', '②')} is often as important as winning. Old stories are short and simple, but they can still teach us new lessons if we imagine them in a new way.</p>
    </div>` + note('注　Aesop\'s Fables イソップ物語　lesson 教訓　tortoise カメ　hare ウサギ　drama club 演劇部　version 版　nap 昼寝　script 台本　catch up with 〜 〜に追いつく　fair 公平な　audience 観客　side by side 並んで　look down on 〜 〜を見下す'),
    items: [
      { t: 'slots', no: '(1)', q: `本文中の（ a ）〜（ d ）に入る最も適切な語を、下のア〜エの中から1つずつ選び、記号で答えなさい。ただし、2回以上使う語もあれば、1回も使わない語もある。` + ol(['on', 'of', 'about', 'for']),
        sl: ['a', 'b', 'c', 'd'].map(l => ({ l: `（${l}）`, o: ks(4) })), a: [3, 2, 1, 2], pt: 1,
        exp: 'a：〈for＋期間〉「〜の間」。b：learn about 〜「〜について学ぶ」。c：far ahead of 〜「〜のはるか前に」。d：think about 〜「〜について考える」。on は使わない。' },
      { t: 'slots', no: '(2)', q: `本文中の【 A 】〜【 D 】に入る最も適切な英文を、下のア〜エの中から1つずつ選び、記号で答えなさい。ただし、文頭にくる語も小文字で示してある。` + ol(['what do you think happened next?', 'the importance of doing your best until the end, even if you are slow.', 'which do you like better, the tortoise or the hare?', 'the danger of looking down on others.']),
        sl: ['A', 'B', 'C', 'D'].map(l => ({ l: `【${l}】`, o: ks(4) })), a: [1, 3, 2, 0], pt: 1,
        exp: 'A：おそくても最後まで歩き続けたカメが勝った話なので「おそくても最後まで全力をつくす大切さ」。B：ウサギはカメを下に見て負けたので「他人を見下す危険」。C：直後に Most people may choose the tortoise. とあるので「カメとウサギのどちらが好き？」。D：直後に「劇はそこで終わった」とあるので「次に何が起きたと思う？」。' },
      { t: 'slots', no: '(3)', q: '下線部①と②の意味を推測し、下のア〜ウから適切な意味を1つずつ選び、記号で答えなさい。',
        sl: [{ l: '① boasted', o: ['ア　自慢した', 'イ　心配した', 'ウ　あやまった'] }, { l: '② cooperation', o: ['ア　競争', 'イ　協力', 'ウ　不安'] }], a: [0, 1], pt: 1,
        exp: '①直後で「私は森でいちばん速い。だれもかなわない」と言っているので「自慢した」。②「おたがいを理解しようとすれば、いっしょにもっと多くのことができる」の流れから「協力」。' },
      { t: 'slots', no: '(4)', q: `第7段落の ${bx('a')}〜${bx('d')} には、下のア〜エのような文を結ぶ表現が入る。前後の内容をよく読み、最も適切な表現をア〜エの中から1つずつ選び、記号で答えなさい。（完答）` + ol(['一方で', 'しかしながら', 'ところで', 'そういうわけで']),
        sl: ['a', 'b', 'c', 'd'].map(l => ({ l, o: ks(4) })), a: [2, 1, 0, 3], pt: 2, full: true,
        exp: 'a：話題を変えて新しい話を始めるので「ところで」。b：全力で走った「しかしながら」追いつけなかった。c：カメはうれしかった「一方で」ウサギは泣いた。d：公平なレースではなかった「そういうわけで」もう一度走ろうとさそった。' },
      { t: 'slots', no: '(5)', q: '本文で使われている次の動詞の説明として最も適切なものを、下のア〜ウの中から1つずつ選び、記号で答えなさい。' + ol(['to have the same opinion as another person', 'to make a picture of something in your mind', 'to be the first or the best in a race or a game']),
        sl: [{ l: '1：imagine', o: ks(3) }, { l: '2：win', o: ks(3) }, { l: '3：agree', o: ks(3) }], a: [1, 2, 0], pt: 1,
        exp: 'imagine「心の中に絵をえがく＝想像する」。win「レースや試合で1番になる＝勝つ」。agree「ほかの人と同じ意見をもつ＝賛成する」。' },
      { t: 'multi', no: '(6)', q: '下のア〜オの英文について、本文の内容に<b>合わないもの</b>を3つ選び、記号で答えなさい。', ch: ['The writer\'s grandfather often told him old stories, and now the writer reads them to his own children.', 'Aesop\'s Fables have been loved around the world for more than two thousand years.', 'When the writer was a high school student, he played the hare in a play at the school festival.', 'In the new version, the hare did not want to run with the tortoise again.', 'The writer thinks <i>The Tortoise and the Hare</i> has only one lesson.'], n: 3, a: [2, 3, 4], pt: 1,
        exp: 'ウ：筆者が演じたのはカメ（I played the tortoise.）。エ：ウサギはもう一度走ることに賛成した（the hare agreed）。オ：筆者は「もう1つの教訓がある」と言っている。ア・イは本文と合う。' },
      { t: 'choice', no: '(7)', q: '本文に題名を付けるとしたら次のどれが最も適切か、下のア〜エの中から1つ選び、記号で答えなさい。', ch: ['The Fastest Animal in the Forest', 'Old Stories Can Teach Us New Lessons', 'How to Win a Race', 'My Memories of the Drama Club'], a: 1, pt: 2,
        exp: '最後の段落で「古い話も、新しい見方で想像すれば新しい教訓を教えてくれる」とまとめている。' }
    ]
  };

  const parts = [P1, P2, P3, P4, P5, P6, P7, P8, P9].map((p, i) => Object.assign({ no: i + 1 }, p));
  SG.EXAMS = [{
    id: 'en-mock-1', sub: 'en', cat: 'mock', title: '私立公立高校入試対策問題（英語）', short: '入試対策（英語）',
    min: 45, total: 100, parts
  }];
  SG.examNorm = { norm, word, sent };
  // 公立高校入試問題（英語）でも同じ部品を使う
  SG.examEn = { K, ks, bx, pr, bk, ul, dlg, ol, note, frame, words };
  SG.EXAM_KANA = K;
})(SG);
