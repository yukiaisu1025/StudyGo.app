/* Study Go — Go模試（1月）英語
   12月とはまったくちがう問題。語句・対話・並べかえ・資料・会話文・長文・英作文の本番形式。100点満点・45分。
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
      c1('(1)', 'My sister is good at (　　) pictures.', ['draw', 'drawing', 'to draw', 'drew'], 1, 'at のような前置詞のあとに動詞を続けるときは、〜ing（動名詞）にする。be good at 〜ing で「〜するのが得意だ」。'),
      c1('(2)', 'This bridge (　　) about one hundred years ago.', ['built', 'was built', 'is building', 'has built'], 1, '橋は「建てられた」ので受け身〈be動詞＋過去分詞〉。ago があるので過去形の was built。'),
      c1('(3)', 'Do you know (　　) he will come here?', ['what', 'when', 'who', 'which'], 1, '「彼がいつここに来るか知っていますか」。疑問詞のあとが〈主語＋動詞〉の語順になる間接疑問。he will come の文に足りないのは「時」なので when。'),
      c1('(4)', 'I have two cats. One is white, and (　　) is black.', ['another', 'other', 'the other', 'others'], 2, '2つのうち「1つは〜、もう1つは…」は、one 〜, the other …。残りが1つに決まるので the がつく。'),
      c1('(5)', 'Kenta runs (　　) than any other student in his class.', ['fast', 'faster', 'fastest', 'more fast'], 1, '〈比較級＋than any other＋単数名詞〉で「ほかのどの〜よりも…」。最上級と同じ意味になる。fast の比較級は faster。'),
      c1('(6)', 'I wish I (　　) speak French.', ['can', 'could', 'will', 'am'], 1, '〈I wish I＋過去形〉で「〜できたらいいのに」と、実際とはちがう願いを表す（仮定法）。can の過去形 could を使う。')
    ]
  };

  // ===================== 大問2　対話の完成 =====================
  const c2 = (no, rows, ch, a, exp) => ({ t: 'choice', no, q: dlg(rows), ch, a, pt: 2, exp });
  const P2 = {
    title: '対話の完成',
    inst: '次の対話の（　　）に入る最も適切なものを、ア〜エから1つずつ選び、記号で答えなさい。',
    items: [
      c2('(1)', [['A', 'Hello. This is Yuta. May I speak to Ben, please?'], ['B', '(　　) I\'ll get him.']], ['Sure. Just a moment, please.', 'No, thank you.', 'You have the wrong number.', 'Here you are.'], 0, '電話で「ベンをお願いします」と言われ、あとに「彼を呼んできます」と続くので「はい。少々お待ちください」。'),
      c2('(2)', [['A', 'Whose umbrella is this?'], ['B', '(　　) I left it here this morning.']], ['It\'s mine.', 'It\'s yours.', 'It\'s raining.', 'It\'s blue.'], 0, 'Whose 〜?（だれの〜）と持ち主を聞かれ、あとに「けさここに置き忘れた」と続くので「私のです」。'),
      c2('(3)', [['A', 'I\'m going to have a party this Saturday. Can you come?'], ['B', '(　　) What time will it start?']], ['Of course.', 'No, I can\'t.', 'I\'m sorry.', 'I didn\'t go.'], 0, 'あとに「何時に始まるの」と、参加する前提の質問が続くので「もちろん」。'),
      c2('(4)', [['A', 'How often do you practice the piano?'], ['B', '(　　)']], ['For two hours.', 'Three times a week.', 'Since last year.', 'In the music room.'], 1, 'How often 〜?は「どのくらいの回数〜しますか」と頻度をたずねる言い方。「週に3回」と答える。For two hours は時間の長さ（How long）への答え。')
    ]
  };

  // ===================== 大問3　語順の並べかえ =====================
  const P3 = {
    title: '語順の並べかえ',
    inst: '次の日本文の意味になるように【　】内の語（句）を並べかえたとき、（ ① ）と（ ② ）に入る語（句）を、それぞれ記号で答えなさい。（文の初めにくる語も小文字にしてある）',
    items: [
      { t: 'slots', no: '(1)', q: ja('私は彼に、何をすればよいかたずねました。') + frame('I asked', ['', '①', '', '②'], '.') + words(['to', 'what', 'him', 'do']), sl: [{ l: '①', o: ks(4) }, { l: '②', o: ks(4) }], a: [1, 3], pt: 3, full: true,
        exp: 'I asked him what to do.　〈ask＋人＋what to＋動詞の原形〉で「（人）に何を〜すればよいかたずねる」。' },
      { t: 'slots', no: '(2)', q: ja('これは、私の父がとった写真です。') + frame('This is', ['', '①', '', '②', ''], '.') + words(['taken', 'picture', 'a', 'my father', 'by']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [1, 4], pt: 3, full: true,
        exp: 'This is a picture taken by my father.　過去分詞 taken が後ろから a picture を説明して「父によってとられた写真」。' },
      { t: 'slots', no: '(3)', q: ja('この本は、あの本ほどおもしろくありません。') + frame('This book', ['', '①', '', '②', ''], 'that one.') + words(['as', 'interesting', 'is', 'not', 'as']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [3, 1], pt: 3, full: true,
        exp: 'This book is not as interesting as that one.　〈not as＋形容詞＋as 〜〉で「〜ほど…ない」。' },
      { t: 'slots', no: '(4)', q: ja('私は、彼女がどこに住んでいるか知りません。') + frame('I', ['', '①', '', '②', ''], '.') + words(['know', 'where', 'don\'t', 'lives', 'she']), sl: [{ l: '①', o: ks(5) }, { l: '②', o: ks(5) }], a: [0, 4], pt: 3, full: true,
        exp: 'I don\'t know where she lives.　間接疑問では、疑問詞（where）のあとを〈主語＋動詞〉（she lives）の語順にする。' }
    ]
  };

  // ===================== 大問4　資料の読解（料理教室のお知らせ） =====================
  const P4 = {
    title: '資料の読解（料理教室のお知らせ）', pl: 'お知らせ',
    inst: '次は、ある公民館の料理教室のお知らせです。これを読んで、あとの問いに答えなさい。',
    pas: `<div class="xflyer"><h4>Minami Community Center<br>Winter Cooking Classes</h4>
      <p>Let's cook and eat together! Our cooking teachers will show you how to make delicious food.</p>
      <table class="xtb"><thead><tr><th>Class</th><th>Day and Time</th><th>Price</th></tr></thead><tbody>
      <tr><td>A: Japanese Sweets</td><td>Sat., Jan. 25<br>10:00 a.m. – 12:00</td><td>800 yen</td></tr>
      <tr><td>B: Italian Pizza</td><td>Sat., Jan. 25<br>1:30 p.m. – 3:30 p.m.</td><td>1,000 yen</td></tr>
      <tr><td>C: Chinese *Dumplings</td><td>Sun., Jan. 26<br>10:00 a.m. – 12:00</td><td>900 yen</td></tr>
      </tbody></table>
      <p>・Each class is for 12 people.<br>・If you join with a family member, each person pays 100 yen less.<br>・Please bring an *apron and a *towel.</p>
      <p>Please sign up on our website by January 20.</p></div>` + note('* dumpling ぎょうざ　apron エプロン　towel タオル'),
    items: [
      { t: 'choice', no: '(1)', q: en('What do people need to bring to the cooking classes?'), ch: ['Some food to cook.', 'An apron and a towel.', 'A cooking book.', 'Their own dishes.'], a: 1, pt: 3,
        exp: 'お知らせの最後のほうに Please bring an apron and a towel.（エプロンとタオルを持ってきてください）とある。' },
      { t: 'choice', no: '(2)', q: en('Mika wants to take a class on Sunday morning. Which class can she take?'), ch: ['Class A.', 'Class B.', 'Class C.', 'She can\'t take any class.'], a: 2, pt: 3,
        exp: '日曜日（Sun.）の午前（10:00 a.m. – 12:00）に行われるのは Class C（ぎょうざ）。' },
      { t: 'choice', no: '(3)', q: en('Ken and his mother will take Class B together. How much will they pay in total?'), ch: ['1,000 yen.', '1,800 yen.', '2,000 yen.', '2,200 yen.'], a: 1, pt: 3,
        exp: 'Class B は1人1,000円。家族といっしょに参加すると、1人あたり100円安くなるので900円。2人で 900 × 2 ＝ 1,800円。' }
    ]
  };

  // ===================== 大問5　会話文の読解 =====================
  const P5 = {
    title: '会話文の読解（防災）', pl: '会話文',
    inst: '次は、中学生のマイ（Mai）と、カナダから来た留学生のルーカス（Lucas）の会話です。これを読んで、あとの問いに答えなさい。',
    pas: dlg([
      ['Lucas', 'Mai, what was that loud sound this morning? Everyone got under their desks.'],
      ['Mai', 'That was an *earthquake drill. We have one a few times a year at school.'],
      ['Lucas', `( ${bx('A')} ) We don't have many earthquakes in my town in Canada, so I didn't know what to do.`],
      ['Mai', 'I understand. In Japan, we learn what to do from a young age. My family also keeps an *emergency bag at home.'],
      ['Lucas', 'An emergency bag? What\'s in it?'],
      ['Mai', 'Water, food, a *flashlight, and some *medicine. We check it every six months to make sure the food is still OK.'],
      ['Lucas', `That's smart. But I'm worried about people from other countries. If they can't read Japanese, ( ${bx('B')} )`],
      ['Mai', 'You\'re right. Our city has a map that shows *evacuation sites, but it\'s only in Japanese.'],
      ['Lucas', 'Why don\'t we make an English version of the map for our class project?'],
      ['Mai', 'That\'s a great idea! We can also add pictures, so small children can understand it, too.'],
      ['Lucas', 'Let\'s ask Mr. Ito, our teacher, about it tomorrow.']
    ]) + note('* earthquake drill 地震の避難訓練　emergency bag 非常用持ち出しぶくろ　flashlight 懐中電灯　medicine 薬　evacuation site 避難所'),
    items: [
      { t: 'choice', no: '(1)', q: `（ ${bx('A')} ）に入る最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['I was really surprised.', 'That sounds fun.', 'You\'re welcome.', 'Me, too.'], a: 0, pt: 3,
        exp: 'ルーカスは、カナダの町では地震があまりないので、どうすればよいかわからなかったと言っている。「本当におどろいたよ」が合う。' },
      { t: 'choice', no: '(2)', q: en('How often does Mai\'s family check the emergency bag?'), ch: ['Every month.', 'Twice a year.', 'Once a year.', 'Every week.'], a: 1, pt: 3,
        exp: 'マイは We check it every six months（6か月ごとに点検する）と言っている。6か月ごとは「1年に2回」（twice a year）。' },
      { t: 'choice', no: '(3)', q: `（ ${bx('B')} ）に入る最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['they will be very happy.', 'they may not know where to go.', 'they should go back to their countries.', 'they can read the map easily.'], a: 1, pt: 3,
        exp: '「日本語が読めないと、どこへ行けばよいかわからないかもしれない」。このあとマイが、避難所を示す地図が日本語だけだと答えていることもヒント。' },
      { t: 'choice', no: '(4)', q: '会話の内容に合うものとして最も適切なものを、ア〜エから1つ選び、記号で答えなさい。', ch: ['Lucas knew what to do during the earthquake drill.', 'Mai\'s family keeps an emergency bag at home.', 'The city\'s map is written in English and Japanese.', 'Mr. Ito has already made an English map.'], a: 1, pt: 3,
        exp: 'マイは My family also keeps an emergency bag at home. と言っている。アはどうすればよいかわからなかった、ウは地図は日本語だけ、エは明日イトウ先生に相談するところなので合わない。' },
      { t: 'text', no: '(5)', q: '次の質問に答えるとき、（　）に入る英語を1語ずつ書きなさい。' + en('Q: What are Mai and Lucas going to make for their class project?') + `<p class="xen">A: They are going to make an ( {1} ) version of the ( {2} ).</p>`,
        bl: [{ h: 'E', acc: ['english'] }, { h: 'm', acc: ['map'] }], pt: 2,
        exp: 'ルーカスが「クラスの課題で、その地図の英語版を作ろう」と提案し、マイが賛成している。an English version of the map。' }
    ]
  };

  // ===================== 大問6　長文読解 =====================
  const STORY = `<div class="xstory">
    <h4>The Little Library at the Bus Stop</h4>
    <p>Sora lives in a small town by the sea. There is a bus stop near her house, and the bus comes only once an hour. Every morning, many people wait there, but they usually look at their phones and don't talk to each other. 【ア】</p>
    <p>One day, Sora's teacher talked about “little free libraries.” “In some countries, people put a small box of books on the street. Anyone can take a book and leave another one,” she said. Sora thought, “( ${bx('A')} ) we had one at our bus stop, people could enjoy waiting for the bus.”</p>
    <p>That weekend, Sora and her father made a wooden box. They painted it blue and wrote “Take a book, leave a book” on it. Sora put ten of her old books in it. Her father asked the town office, and they said it was OK to put the box at the bus stop. 【イ】</p>
    <p>For the first few days, nobody took a book. Sora felt sad. But on the fifth day, she found that two books were gone, and there was a new book in the box. It was a book of old pictures of the town. Inside the book, there was a small *note. It said, “Thank you for this nice idea. I grew up in this town. I hope young people will enjoy these pictures. — Mr. Mori”</p>
    <p>After that, more and more people used the box. A high school student left some *comic books, and a woman left a cookbook with her favorite *recipes. People started to talk to each other about the books while they were waiting for the bus. 【ウ】 One morning, Sora saw an old man and a little girl reading the picture book together. The man was Mr. Mori. He was telling the girl about the town fifty years ago.</p>
    <p>Sora wrote about the little library in her school newspaper. She wrote, “I just wanted to share my books. But ${ul('the box did more than that', '②')}. It became a place where people meet.” Now, the students in her class are planning to make another box for the station. 【エ】</p>
  </div>` + note('* note メモ　comic book まんがの本　recipe 料理の作り方');
  const P6 = {
    title: '長文読解（バス停の小さな図書館）', pl: '本文',
    inst: '次の英文を読んで、あとの問いに答えなさい。',
    pas: STORY,
    items: [
      { t: 'choice', no: '(1)', q: `本文中の（ ${bx('A')} ）に入る最も適切な語を、ア〜エから1つ選び、記号で答えなさい。`, ch: ['If', 'Because', 'When', 'But'], a: 0, pt: 3,
        exp: '「もし私たちのバス停にそれ（小さな図書館）があったら、人々はバスを待つのを楽しめるのに」。〈If＋主語＋過去形, 主語＋could …〉は、実際とはちがうことを想像する仮定法。' },
      { t: 'choice', no: '(2)', q: `下線部${ul('the box did more than that', '②')}が表している内容として最も適切なものを、ア〜エから1つ選び、記号で答えなさい。`, ch: ['箱は、ソラが思っていたよりも多くの本を集めた。', '箱は、本を分け合うだけでなく、人々が出会い、話をする場所にもなった。', '箱は、町役場が作ったものよりも大きくて、じょうぶだった。', '箱は、学校新聞にのったので、町の外でも有名になった。'], a: 1, pt: 3,
        exp: 'that は直前の「自分の本を分け合うこと」を指す。続く文に It became a place where people meet.（人が出会う場所になった）とあるように、本を分け合う以上のはたらきをしたということ。' },
      { t: 'choice', no: '(3)', q: en('Why did Sora feel sad?'), ch: ['Because her father didn\'t help her.', 'Because nobody took a book for the first few days.', 'Because the town office said no to her idea.', 'Because someone broke the box.'], a: 1, pt: 4,
        exp: '第4段落に「最初の数日間はだれも本を持っていかなかった。ソラは悲しくなった」とある。' },
      { t: 'slots', no: '(4)', q: '次のア〜エのできごとを、起こった順に並べかえなさい。' + ol(['Sora found a note from Mr. Mori.', 'Sora and her father made a wooden box.', 'Sora\'s teacher talked about little free libraries.', 'Sora wrote about the library in her school newspaper.']),
        sl: [{ l: '1番目', o: ks(4) }, { l: '2番目', o: ks(4) }, { l: '3番目', o: ks(4) }, { l: '4番目', o: ks(4) }], a: [2, 1, 0, 3], pt: 4, full: true,
        exp: '先生が小さな図書館の話をする（ウ）→ 父と木の箱を作る（イ）→ モリさんのメモを見つける（ア）→ 学校新聞に書く（エ）の順。' },
      { t: 'multi', no: '(5)', q: '本文の内容に合うものを、ア〜オから<b>2つ</b>選び、記号で答えなさい。', ch: ['The bus comes to Sora\'s bus stop every thirty minutes.', 'The town office said Sora could put the box at the bus stop.', 'Mr. Mori left some comic books in the box.', 'People began to talk to each other at the bus stop.', 'Sora\'s class has already made a box for the station.'], a: [1, 3], n: 2, pt: 3,
        exp: 'イ：父が町役場にたずね、バス停に置いてよいと言われた。エ：待っている間に、人々が本について話し始めた。アはバスは1時間に1本、ウのまんがの本は高校生が置いたもの、オは駅に置く箱はこれから作る計画なので誤り。（1つ3点）' },
      { t: 'text', no: '(6)', q: '次の英文は、本文の内容をまとめたものです。（　）に入る英語を1語ずつ書きなさい。' + `<p class="xen">Sora's little library helped people ( {1} ) waiting for the bus, and they started to ( {2} ) to each other.</p>`,
        bl: [{ h: 'e', acc: ['enjoy'] }, { h: 't', acc: ['talk'] }], pt: 2,
        exp: '第2段落の people could enjoy waiting for the bus（バスを待つのを楽しめる）と、第5段落の People started to talk to each other（たがいに話し始めた）をまとめている。' },
      { t: 'choice', no: '(7)', q: '次の英文を本文に入れるとき、最も適切な場所を【ア】〜【エ】から1つ選び、記号で答えなさい。' + en('Some of them even became friends.'), ch: ['【ア】', '【イ】', '【ウ】', '【エ】'], a: 2, pt: 4,
        exp: '「その中には友だちになった人もいた」の them は、直前の「バスを待つ間に本について話し始めた人々」を指す。【ウ】に入れると話がつながる。' },
      { t: 'sent', no: '(8)', q: '次の質問に、主語と動詞のある英文で答えなさい。' + en('What did Mr. Mori leave in the box?'), model: 'He left a book of old pictures of the town.', pt: 5,
        ok: s => /^(he|mr mori) left (a|the|his) ((old )?picture book|book (of|with) (old )?(pictures|photos)( of (the|this|her|sora's) town)?)( and a (small )?note)?$/.test(s),
        exp: '第4段落に「それは町の古い写真の本だった」とあり、それがモリさんの置いた本。主語を he にして、He left a book of old pictures of the town. と答える（a picture book でもよい）。' }
    ]
  };

  // ===================== 大問7　英作文 =====================
  const W1 = { conds: [] };
  const W2 = { conds: [{ k: 'opinion' }, { k: 'reason' }, { k: 'side', label: 'どちらがよいか（一人で／友だちと）を書く', w: ['alone', 'myself', 'friends', 'friend', 'together', 'others', 'classmates'] }] };
  const P7 = {
    title: '英作文',
    inst: '次の各問いに答えなさい。',
    items: [
      { t: 'sent', no: '(1)', q: '次の対話が成り立つように、（　　）に入る英語を<b>5語以上の1文</b>で書きなさい。' + dlg([['Mike', 'I want to make friends with students from other countries. What should I do?'], ['You', '(　　　　　　　　　　)'], ['Mike', 'That\'s a good idea. I\'ll try.']]),
        model: 'You should join an international event.', pt: 4,
        ok: (s, raw) => wc(raw) >= 5 && /\b(should|why don't you|why do not you|how about|can|could|must|recommend|try|join|talk|write|send|use|go|visit|study|learn)\b/i.test(raw) && essay(W1, raw).ok,
        fb: essayFb(W1, 5, 12),
        exp: 'マイクに、外国の生徒と友だちになるための方法を1文で提案する。You should 〜. / Why don\'t you 〜? / You can 〜. などを使う。つづりや文法のミスが少なく（正確さ80%以上）、5語以上で提案になっていれば正解。' },
      { t: 'sent', no: '(2)', q: '英語の授業で、次の質問について自分の考えを書くことになりました。あなたの考えを、<b>理由をふくめて20語以上30語以内</b>の英語で書きなさい。（コンマやピリオドは語数に含めない）' + en('Which is better for you, studying alone or studying with friends?'),
        model: 'I think studying with friends is better because my friends can teach me when I do not understand something. We can also help each other and do our best together.', pt: 6,
        ok: (s, raw) => { const n = wc(raw); return n >= 20 && n <= 32 && essay(W2, raw).ok; },
        fb: essayFb(W2, 20, 30),
        exp: 'I think studying alone (with friends) is better. で立場をはっきり書き、because 〜 などで理由を続ける。2文に分けてもよい。条件（考え・理由・立場）をすべて満たし、正確さ80%以上、20〜32語なら正解。' }
    ]
  };

  const parts = [P1, P2, P3, P4, P5, P6, P7].map((p, i) => Object.assign({ no: i + 1 }, p));
  SG.GO_EXAMS = (SG.GO_EXAMS || []).concat([{
    id: 'go01-en', go: 'go01', sub: 'en', title: 'Go模試（1月）英語', short: 'Go模試 英語', min: 45, total: 100, parts
  }]);
})(window.SG);
