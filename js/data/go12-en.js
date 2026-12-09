/* Study Go — Go模試（12月）英語
   これまでの私立・公立の入試対策問題の形（語句・対話・並べかえ・資料・会話文・長文・英作文）をまとめた、本番形式の問題。100点満点・45分。
   本文・会話・お知らせは、このアプリのために書き下ろしたもの。 */
(function (SG) {
  'use strict';
  const { ks, bx, ul, dlg, ol, note, frame, words } = SG.examEn;
  const wc = s => (String(s || '').trim().match(/[A-Za-z0-9’']+/g) || []).length;
  const ja = s => `<p class="xja">${s}</p>`;
  const en = s => `<p class="xen">${s}</p>`;
  const essay = (q, raw) => SG.essay.grade(q, raw);
  const essayFb = (q, min, max) => raw => {
    const r = essay(q, raw), n = wc(raw); const bad = r.conds.filter(c => !c.ok).map(c => c.label);
    return `語数 ${n}語（目安 ${min}〜${max}語）／正確さ ${r.acc}%${bad.length ? '／たりない条件：' + bad.join('・') : ''}${r.issues.length ? '／見直し：' + r.issues.slice(0, 2).map(i => i.m).join('、') : ''}`;
  };

  // ===================== 大問1　語句の選択 =====================
  const c1 = (no, q, ch, a, exp) => ({ t: 'choice', no, q: en(q), ch, a, pt: 2, exp });
  const P1 = {
    title: '語句の選択',
    inst: '次の英文の（　　）に入る最も適切な語（句）を、ア〜エから1つずつ選び、記号で答えなさい。',
    items: [
      c1('(1)', 'I have lived in this town (　　) I was five years old.', ['for', 'since', 'when', 'during'], 1, '現在完了（継続）で「〜のときから」は since。for は「〜の間」で、for ten years のように期間を表す語が続く。' ),
      c1('(2)', 'The boy (　　) is playing the guitar over there is my brother.', ['who', 'which', 'whose', 'what'], 0, '先行詞 the boy が「人」で、あとに動詞 is が続くので、主格の関係代名詞 who。which は「もの・動物」に使う。'),
      c1('(3)', 'This is the most interesting book that I have (　　) read.', ['never', 'yet', 'ever', 'already'], 2, '〈the＋最上級＋that I have ever＋過去分詞〉で「今までに〜した中でいちばん…」。'),
      c1('(4)', 'My mother told me (　　) my room before dinner.', ['clean', 'to clean', 'cleaning', 'cleaned'], 1, '〈tell＋人＋to＋動詞の原形〉で「（人）に〜するように言う」。'),
      c1('(5)', 'If I (　　) a bird, I could fly to you right now.', ['am', 'will be', 'were', 'have been'], 2, '〈If I were 〜, I could …〉は、事実とちがうことを想像して言う仮定法。主語が I でも were を使うのがふつう。'),
      c1('(6)', 'The letter (　　) in English was sent to me by Lucy.', ['writing', 'wrote', 'to write', 'written'], 3, '「英語で書かれた手紙」なので、過去分詞 written が後ろから the letter を説明する。')
    ]
  };

  // ===================== 大問2　対話の完成 =====================
  const c2 = (no, rows, ch, a, exp) => ({ t: 'choice', no, q: dlg(rows), ch, a, pt: 2, exp });
  const P2 = {
    title: '対話の完成',
    inst: '次の対話の（　　）に入る最も適切なものを、ア〜エから1つずつ選び、記号で答えなさい。',
    items: [
      c2('(1)', [['A', 'May I use your eraser?'], ['B', '(　　)']], ['Sure. Here you are.', 'No, I don\'t.', 'You\'re welcome.', 'Yes, I did.'], 0, 'May I 〜?（〜してもいいですか）と許可を求められているので、「いいよ。はい、どうぞ」と答える。'),
      c2('(2)', [['A', 'How about going to the zoo this Sunday?'], ['B', '(　　) I have to visit my grandmother.']], ['That\'s a good idea.', 'I\'m sorry, but I can\'t.', 'Yes, let\'s.', 'I went there last week.'], 1, 'あとに「祖母を訪ねなければならない」と理由が続くので、さそいをことわる「ごめんね、行けないんだ」。'),
      c2('(3)', [['A', 'You look tired. What\'s wrong?'], ['B', '(　　)']], ['I\'m fine, thank you. And you?', 'I stayed up late last night.', 'I\'ll be there soon.', 'That\'s right.'], 1, '「つかれているね。どうしたの」と聞かれているので、つかれている理由「昨夜おそくまで起きていた」と答える。'),
      c2('(4)', [['A', 'Excuse me. How long does it take to get to the station?'], ['B', '(　　)']], ['It\'s about three kilometers long.', 'At ten thirty.', 'About ten minutes on foot.', 'Take the green line.'], 2, 'How long does it take 〜?は「〜するのにどれくらい（時間が）かかりますか」。時間を答えている「歩いて約10分」が正解。')
    ]
  };

  // ===================== 大問3　語順の並べかえ =====================
  const P3 = {
    title: '語順の並べかえ',
    inst: '次の日本文の意味になるように【　】内の語（句）を並べかえたとき、（ ① ）と（ ② ）に入る語（句）を、それぞれ記号で答えなさい。（文の初めにくる語も小文字にしてある）',
    items: [
      { t: 'slots', no: '(1)', q: ja('この部屋をそうじするのを手伝ってくれませんか。') + frame('Will you', ['', '①', '', '②'], 'room?') + words(['clean', 'this', 'help', 'me']), sl: [{ l: '①', o: ks(4) }, { l: '②', o: ks(4) }], a: [3, 1], pt: 3, full: true,
        exp: 'Will you help me clean this room?　〈help＋人＋動詞の原形〉で「（人）が〜するのを手伝う」。' },
      { t: 'slots', no: '(2)', q: ja('私が駅で会った女の子は、アメリカの出身でした。') + frame('The', ['', '①', '', '②', ''], 'was from America.') + words(['met', 'the station', 'girl', 'at', 'I']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [4, 3], pt: 3, full: true,
        exp: 'The girl I met at the station was from America.　girl のあとに〈主語＋動詞〉（I met）を続けて「私が会った女の子」。関係代名詞 that（who）が省略された形。' },
      { t: 'slots', no: '(3)', q: ja('何か冷たい飲み物はいかがですか。') + frame('Would you', ['', '①', '', '②', ''], '?') + words(['to', 'something', 'drink', 'like', 'cold']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [1, 0], pt: 3, full: true,
        exp: 'Would you like something cold to drink?　something を説明する形容詞（cold）は後ろに置き、そのあとに〈to＋動詞の原形〉（to drink）を続ける。' },
      { t: 'slots', no: '(4)', q: ja('その知らせを聞いて、私たちはとてもおどろきました。') + frame('We', ['', '', '①', '', '②', ''], '.') + words(['hear', 'the news', 'were', 'surprised', 'to', 'very']), sl: [{ l: '①', o: ks(6) }, { l: '②', o: ks(6) }], a: [3, 0], pt: 3, full: true,
        exp: 'We were very surprised to hear the news.　〈be surprised to＋動詞の原形〉で「〜しておどろく」。感情の原因を to 〜 で表す。' }
    ]
  };

  // ===================== 大問4　資料の読解（お知らせ） =====================
  const P4 = {
    title: '資料の読解（図書館のお知らせ）', pl: 'お知らせ',
    inst: '次は、ある図書館のお知らせです。これを読んで、あとの問いに答えなさい。',
    pas: `<div class="xflyer"><h4>Green Hill Library<br>Summer Reading Challenge</h4>
      <p><b>July 20 – August 31</b></p>
      <p>Read books and write a short *book card about each book. Bring your book cards to the front desk, and you can get a present!</p>
      <table class="xtb"><thead><tr><th>Books you read</th><th>Present</th></tr></thead><tbody>
      <tr><td>5 books</td><td>a special bookmark</td></tr>
      <tr><td>10 books</td><td>a library *tote bag</td></tr>
      <tr><td>15 books</td><td>your name on the “Reading Star” board</td></tr>
      </tbody></table>
      <p><b>Special Event: Meet the Author!</b><br>Ms. Sato, who wrote <i>The Blue Bicycle</i>, will talk about her books.</p>
      <p>Date: August 10 (Sunday), 2:00 p.m. – 3:30 p.m.<br>Place: Room 2　／　Only 30 people can join.<br>Please sign up at the front desk by August 6.</p>
      <p>* The library is closed on Mondays.</p></div>` + note('* book card 本の感想カード　tote bag 手さげかばん'),
    items: [
      { t: 'choice', no: '(1)', q: en('If you read ten books and bring the book cards, what present can you get?'), ch: ['A special bookmark.', 'A library tote bag.', 'A book written by Ms. Sato.', 'Your name on the “Reading Star” board.'], a: 1, pt: 3,
        exp: '表の「10 books」の行に a library tote bag（図書館の手さげかばん）とある。' },
      { t: 'choice', no: '(2)', q: en('Which is true about “Meet the Author”?'), ch: ['It will be held in the morning.', 'Everyone can join it without signing up.', 'It will be held in the afternoon in Room 2.', 'Fifty people can join it.'], a: 2, pt: 3,
        exp: '2:00 p.m. – 3:30 p.m.（午後）に Room 2 で行われる。30人までで、8月6日までに受付で申しこむ必要がある。' },
      { t: 'choice', no: '(3)', q: en('Today is Monday, August 4. Yuka wants to sign up for “Meet the Author.” What should she do?'), ch: ['She should go to the front desk today.', 'She should go to the front desk on August 5 or 6.', 'She should go to Room 2 on August 10 without signing up.', 'She should wait until August 31.'], a: 1, pt: 3,
        exp: '図書館は月曜日（Mondays）が休みなので、今日（8月4日・月曜日）は申しこめない。申しこみのしめきりは8月6日なので、8月5日か6日に受付へ行けばよい。' }
    ]
  };

  // ===================== 大問5　会話文の読解 =====================
  const P5 = {
    title: '会話文の読解（川のそうじ）', pl: '会話文',
    inst: '次は、中学生のハルト（Haruto）と、ALTのグリーン先生（Ms. Green）の会話です。これを読んで、あとの問いに答えなさい。',
    pas: dlg([
      ['Ms. Green', 'Hi, Haruto. What are you reading?'],
      ['Haruto', 'Hi, Ms. Green. It\'s a *flyer about a volunteer event. Our town will clean the Asahi River next Saturday.'],
      ['Ms. Green', 'That sounds nice. Are you going to join it?'],
      ['Haruto', 'Yes. Last year, I joined it with my father for the first time. I was surprised because we found so much *trash in the river. There were plastic bottles, bags, and even an old bike.'],
      ['Ms. Green', `An old bike? ( ${bx('A')} )`],
      ['Haruto', 'I know. Someone threw it away there. After the event, the river looked beautiful again, and I felt really good.'],
      ['Ms. Green', 'I\'m sure you did. In my hometown in New Zealand, we have a similar event at the beach. Many families join it every month.'],
      ['Haruto', 'Every month? That\'s great. Do many young people join it, too?'],
      ['Ms. Green', `Yes. Some high school students started a club for it, and they put pictures of the clean beach on the internet. ${ul('Their idea worked', '①')}. After that, more young people started to come.`],
      ['Haruto', 'That\'s a good idea. At our event last year, most of the people were older. I want more students to join this year.'],
      ['Ms. Green', 'Then why don\'t you tell your classmates about it? You can make a short speech in English class.'],
      ['Haruto', 'Oh, that\'s a good idea! But I\'m not sure that I can speak well in front of everyone.'],
      ['Ms. Green', `Don't worry. ( ${bx('B')} ) I'll help you write it.`],
      ['Haruto', 'Thank you! I\'ll talk about what I saw last year and why the event is important.']
    ]) + note('* flyer ちらし　trash ごみ'),
    items: [
      { t: 'choice', no: '(1)', q: `（ ${bx('A')} ）に入る最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['That\'s terrible.', 'That\'s a good idea.', 'You\'re welcome.', 'I\'m glad to hear that.'], a: 0, pt: 3,
        exp: '川に古い自転車まで捨てられていたと聞いて、「それはひどいね」とおどろいている。直後にハルトが I know.（そうなんです）と答えていることもヒント。' },
      { t: 'choice', no: '(2)', q: `下線部${ul('Their idea worked', '①')}の Their idea の内容として最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['毎月、家族といっしょに海岸に行くこと。', 'きれいになった海岸の写真をインターネットにのせること。', '海岸で拾ったごみを使って作品を作ること。', '高校で英語のスピーチをすること。'], a: 1, pt: 3,
        exp: '直前の文に「高校生たちがクラブを作り、きれいになった海岸の写真をインターネットにのせた」とある。そのアイデアがうまくいって、若い人が来るようになった。' },
      { t: 'choice', no: '(3)', q: `（ ${bx('B')} ）に入る最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['You should speak in Japanese.', 'Just tell them how you feel.', 'You don\'t have to join the event.', 'I can\'t help you.'], a: 1, pt: 3,
        exp: 'みんなの前でうまく話せるか不安なハルトに「心配しないで。思っていることをそのまま伝えればいいよ」とはげましている。あとに「書くのを手伝うよ」と続く。' },
      { t: 'choice', no: '(4)', q: '会話の内容に合うものとして最も適切なものを、ア〜エから1つ選び、記号で答えなさい。', ch: ['Haruto joined the river cleaning event with his father last year.', 'Ms. Green joins the river cleaning event in Japan every month.', 'Many young people joined the river cleaning event in Haruto\'s town last year.', 'Haruto has already made a speech about the event in English class.'], a: 0, pt: 2,
        exp: 'ハルトは「去年、初めて父といっしょに参加した」と言っている。イの毎月の活動はグリーン先生の故郷（ニュージーランド）の海岸のこと。ウは「去年はほとんどが年上の人だった」と合わない。エはこれからスピーチをする。' },
      { t: 'text', no: '(5)', q: '次の質問に答えるとき、（　）に入る英語を1語ずつ書きなさい。' + en('Q: What is Haruto going to do to get more students to join the event?') + `<p class="xen">A: He is going to make a short ( {1} ) in ( {2} ) class.</p>`,
        bl: [{ h: 's', acc: ['speech'] }, { h: 'E', acc: ['english'] }], pt: 2,
        exp: 'グリーン先生が「英語の授業で短いスピーチをすればいい」と提案し、ハルトは「いい考えだ」と答えている。make a short speech in English class。' }
    ]
  };

  // ===================== 大問6　長文読解 =====================
  const STORY = `<div class="xstory">
    <h4>The Repair Café</h4>
    <p>Aoi is a junior high school student. One Sunday morning, her family's toaster stopped working. “It's old. Let's buy a new one,” her father said. Aoi was sad because her grandmother gave it to her family ten years ago. 【ア】</p>
    <p>That afternoon, Aoi saw a poster at the community center. It said, “Repair Café — Bring your broken things. Let's fix them together!” She didn't know what a repair café was, but she decided to take the toaster there the next Sunday.</p>
    <p>When she visited the community center, she found many people sitting around tables. Some were fixing chairs, and others were *sewing clothes. An old man named Mr. Kato said to her, “Welcome! What did you bring?” Aoi showed him the toaster. He opened it carefully and said, “Look. This small *wire is broken. We can fix it.” He didn't fix it for her. Instead, he showed her how to do it step by step. 【イ】 Aoi was nervous, but she followed his advice. Thirty minutes later, the toaster worked again. Aoi was so happy that she shouted, “It's alive!” Everyone around the table laughed.</p>
    <p>Mr. Kato told her about the café. “Many people throw things away when they break. ( ${bx('A')} ) a lot of them can be fixed easily. Repairing things means we don't have to make new ones, so we can *reduce *waste. But that's not the only good point. Here, people who know how to fix things can teach others. People of different ages can talk and help each other.”</p>
    <p>Aoi became interested in the repair café. She started to visit it every month. At first, she only watched the others, but soon she could fix small things by herself. One day, a little boy came with a broken toy car. He was crying. Aoi fixed it with him, just like Mr. Kato did for her. When the car moved again, the boy smiled and said, “Thank you! You're like a doctor for toys!” Aoi felt very proud. 【ウ】</p>
    <p>Last month, Aoi made a speech about the repair café in her English class. She said, “Before I went to the café, I thought new things were always better. But now I know that ${ul('old things can have new lives', '②')}. When we fix something, we can also connect with people.” After her speech, some of her classmates said they wanted to visit the café with her.</p>
    <p>Now Aoi has a new dream. She wants to start a repair café at her school. “Students can bring their broken umbrellas, bags, and toys,” she says. “If we learn to fix things, we will take better care of the things we have.” 【エ】</p>
  </div>` + note('* sew ぬう　wire 針金・電線　reduce 減らす　waste 廃棄物・ごみ');
  const P6 = {
    title: '長文読解（リペア・カフェ）', pl: '本文',
    inst: '次の英文を読んで、あとの問いに答えなさい。',
    pas: STORY,
    items: [
      { t: 'choice', no: '(1)', q: `本文中の（ ${bx('A')} ）に入る最も適切な語を、ア〜エから1つ選び、記号で答えなさい。`, ch: ['But', 'So', 'Because', 'If'], a: 0, pt: 3,
        exp: '「多くの人はこわれると物を捨ててしまう。（でも）その多くはかんたんに直せる」と、前と反対の内容が続くので But。' },
      { t: 'choice', no: '(2)', q: `下線部${ul('old things can have new lives', '②')}が表している内容として最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['古い物は、新しい物よりいつも値段が高い。', '古い物でも、直せばまた使えるようになり、大切にされ続ける。', '古い物は、新しい物に作りかえなければ使えない。', '古い物は、人にゆずるといちばん役に立つ。'], a: 1, pt: 4,
        exp: 'アオイは、こわれたトースターが直ってまた使えるようになった経験から「古い物も新しい命をもつことができる」と話している。直せば、また使い続けられるということ。' },
      { t: 'choice', no: '(3)', q: en('Why was Aoi sad when the toaster stopped working?'), ch: ['Because she couldn\'t make breakfast that morning.', 'Because her father got angry with her.', 'Because her grandmother gave it to her family ten years ago.', 'Because a new toaster was too expensive.'], a: 2, pt: 4,
        exp: '第1段落に「祖母が10年前に家族にくれたものだったので悲しかった」とある。' },
      { t: 'slots', no: '(4)', q: '次のア〜エのできごとを、起こった順に並べかえなさい。' + ol(['Aoi fixed a toy car with a little boy.', 'Aoi saw a poster at the community center.', 'Aoi made a speech about the repair café.', 'Mr. Kato showed Aoi how to fix the toaster.']),
        sl: [{ l: '1番目', o: ks(4) }, { l: '2番目', o: ks(4) }, { l: '3番目', o: ks(4) }, { l: '4番目', o: ks(4) }], a: [1, 3, 0, 2], pt: 4, full: true,
        exp: 'ポスターを見る（イ）→ カトウさんに直し方を教わる（エ）→ 男の子とおもちゃの車を直す（ア）→ 英語の授業でスピーチをする（ウ）の順。' },
      { t: 'multi', no: '(5)', q: '本文の内容に合うものを、ア〜オから<b>2つ</b>選び、記号で答えなさい。', ch: ['Aoi\'s father wanted to fix the toaster by himself.', 'Mr. Kato fixed the toaster for Aoi while she was watching.', 'At the repair café, people of different ages can help each other.', 'Aoi visited the repair café only once.', 'Some of Aoi\'s classmates wanted to go to the café after her speech.'], n: 2, a: [2, 4], pt: 3,
        exp: 'ウ：カトウさんが「いろいろな年れいの人が話したり助け合ったりできる」と言っている。オ：スピーチのあと、何人かのクラスメートがいっしょに行きたいと言った。アは父は新しい物を買おうと言った、イは自分では直さずに直し方を教えた、エは毎月通うようになったので誤り。' },
      { t: 'text', no: '(6)', q: '次の英文は、本文の内容をまとめたものです。（　）に入る英語を1語ずつ書きなさい。' + `<p class="xen">Aoi learned that repairing things can reduce ( {1} ), and it can also ( {2} ) people.</p>`,
        bl: [{ h: 'w', acc: ['waste'] }, { h: 'c', acc: ['connect'] }], pt: 2,
        exp: 'カトウさんの話の「we can reduce waste（ごみを減らせる）」と、アオイのスピーチの「we can also connect with people（人とつながれる）」をまとめている。' },
      { t: 'choice', no: '(7)', q: '次の英文を本文に入れるとき、最も適切な場所を【ア】〜【エ】から1つ選び、記号で答えなさい。' + en('It was the first time for her to use such tools.'), ch: ['【ア】', '【イ】', '【ウ】', '【エ】'], a: 1, pt: 4,
        exp: '「そのような道具を使うのは初めてだった」は、カトウさんが直し方を一つずつ教えたあと、「アオイはきんちょうしたが…」の前に入れると、きんちょうした理由になり、話がつながる。' },
      { t: 'sent', no: '(8)', q: '次の質問に、主語と動詞のある英文で答えなさい。' + en('What does Aoi want to do at her school?'), model: 'She wants to start a repair cafe at her school.', pt: 5,
        ok: s => /^(she|aoi) wants? to (start|open|make|begin|have|hold) (a|the|her own) repair caf(e|é)( at (her|the) school)?$/.test(s),
        exp: '最後の段落に「She wants to start a repair café at her school.」とある。主語を she にして、She wants to start a repair cafe (at her school). と答える。' }
    ]
  };

  // ===================== 大問7　英作文 =====================
  const W1 = { conds: [] };
  const W2 = { conds: [{ k: 'opinion' }, { k: 'reason' }, { k: 'side', label: 'どちらがよいか（紙の本／タブレット）を書く', w: ['paper', 'tablet', 'tablets', 'printed', 'e-books?', 'ebooks?', 'digital'] }] };
  const P7 = {
    title: '英作文',
    inst: '次の各問いに答えなさい。',
    items: [
      { t: 'sent', no: '(1)', q: '次の対話が成り立つように、（　　）に入る英語を<b>5語以上の1文</b>で書きなさい。' + dlg([['Emma', 'I\'m going to visit Nara next month. Do you have any good ideas?'], ['You', '(　　　　　　　　　　)'], ['Emma', 'Thank you. I\'ll try it!']]),
        model: 'You should visit Todaiji Temple.', pt: 4,
        ok: (s, raw) => wc(raw) >= 5 && /\b(should|why don't you|why do not you|how about|can|could|must|recommend|try|visit|go|eat|see|enjoy|feed|walk)\b/i.test(raw) && essay(W1, raw).ok,
        fb: essayFb(W1, 5, 12),
        exp: 'エマに、奈良でおすすめのことを1文で伝える。You should visit 〜. / Why don\'t you 〜? / You can 〜. などを使う。つづりや文法のミスが少なく（正確さ80%以上）、5語以上で提案になっていれば正解。' },
      { t: 'sent', no: '(2)', q: '英語の授業で、次の質問について自分の考えを書くことになりました。あなたの考えを、<b>理由をふくめて20語以上30語以内</b>の英語で書きなさい。（コンマやピリオドは語数に含めない）' + en('Which is better for students, reading books on paper or reading books on a tablet?'),
        model: 'I think reading books on paper is better because my eyes do not get tired. I can also write notes in the book when I find important words.', pt: 6,
        ok: (s, raw) => { const n = wc(raw); return n >= 20 && n <= 32 && essay(W2, raw).ok; },
        fb: essayFb(W2, 20, 30),
        exp: 'I think 〜 is better. で立場（紙の本かタブレットか）をはっきり書き、because 〜 で理由を続ける。2文に分けてもよい。条件（考え・理由・立場）をすべて満たし、正確さ80%以上、20〜32語なら正解。' }
    ]
  };

  const parts = [P1, P2, P3, P4, P5, P6, P7].map((p, i) => Object.assign({ no: i + 1 }, p));
  SG.GO_EXAMS = (SG.GO_EXAMS || []).concat([{
    id: 'go12-en', go: 'go12', sub: 'en', title: 'Go模試（12月）英語', short: 'Go模試 英語', min: 45, total: 100, parts
  }]);
})(window.SG);
