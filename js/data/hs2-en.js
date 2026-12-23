/* Study Go — 高校英語の問題の追加（v1.5.0）。書き方は hs-en.js と同じ */
(function (SG) {
  'use strict';
  const { C, D, W, O, vocab } = SG.HS.en;
  const A = (id, hint, c, w, o) => SG.HS.more('en', id, { hint, facts: c.map(C).concat((w || []).map(W), (o || []).map(O)) });

  A('h-e-bunkei', '動詞のあとにいくつの要素が必要か、数えてみよう…', [
    `She ___ me the truth.|told|said/spoke/talked|彼女は私に本当のことを話してくれた。|tell 人 物（第4文型）。say は「say 物 to 人」。`,
    `Your idea ___ interesting.|sounds|hears/listens/tells|あなたの考えはおもしろそうだ。|SVC：sound＋形容詞「〜のように聞こえる」。`,
    `He remained ___ during the meeting.|silent|silently/silence/to silence|彼は会議の間ずっと黙っていた。|SVC：remain＋形容詞「〜のままである」。`,
    `The leaves turned ___ in autumn.|red|redly/to red/redness|秋になると葉が赤くなった。|SVC：turn＋形容詞「〜になる」。`,
    `We must keep our classroom ___.|clean|cleanly/to clean/cleanness|私たちは教室をきれいにしておかなければならない。|SVOC：keep O C「O を C にしておく」。`,
    `She ___ him in 2010.|married|married with/got married/was married|彼女は2010年に彼と結婚した。|marry は他動詞。marry 人（＝get married to 人）。`,
    `My sister ___ our father.|resembles|resembles to/is resembling/resembles with|姉は父に似ている。|resemble は他動詞で、ふつう進行形にしない。`,
    `We ___ the top of the mountain at noon.|reached|arrived/reached to/got|私たちは正午に山頂に着いた。|reach は他動詞（＝arrive at・get to）。`,
    `He explained the rule ___ us.|to|for/with/（なし）|彼は私たちに規則を説明した。|explain 物 to 人。「explain 人 物」とは言わない。`,
    `The accident ___ him his leg.|cost|made/took off/paid|その事故で彼は片足を失った。|cost 人 物「人に〜を失わせる」。`,
    `Would you ___ me a favor?|do|make/take/have|お願いがあるのですが。|do 人 a favor「人の頼みを聞く」。`,
    `I found the book very ___.|useful|usefully/use/to use|その本はとても役に立つとわかった。|SVOC：find O C「O が C だとわかる」。`,
    `They ___ the baby Emma.|named|said/told/spoke|彼らはその赤ちゃんをエマと名づけた。|SVOC：name O C。`,
    `The doctor ___ him to stop smoking.|advised|suggested/said/made|医者は彼にたばこをやめるように助言した。|advise＋O＋to 不定詞。suggest はこの形をとらない。`,
    `His kindness ___ me to try again.|encouraged|made/let/had|彼の親切に励まされて、もう一度やってみようと思った。|encourage＋O＋to 不定詞。make・let・have なら原形になる。`
  ], [
    `彼は私に駅までの道を教えてくれた。|He ___ me the way to the station.|told,showed|taught/said/spoke|道を教えるときは tell・show を使う。teach は学科などを教えるとき。`,
    `その花はよいにおいがする。|The flower ___ sweet.|smells|smell/smelling/smelled at|SVC：smell＋形容詞。`,
    `私は彼を正直だと思った。|I thought him ___.|honest|honestly/honesty/to honest|SVOC：think O C。`
  ], [
    `先生は私たちに教科書を閉じさせた。|The teacher had us close our textbooks.|have＋O＋原形「O に〜させる・してもらう」。`,
    `彼女は自分の部屋をいつもきれいにしている。|She always keeps her room clean.|keep O C。`
  ]);

  A('h-e-tense', '「いつの話か」を示す語句（since・by・ago など）をさがそう…', [
    `I ___ my grandparents twice this year.|have visited|visited since/am visiting/had been visited|私は今年、祖父母を2回訪ねた。|this year はまだ終わっていない期間なので現在完了が使える。`,
    `He ___ out ten minutes ago.|went|has gone/goes/had been going|彼は10分前に出かけた。|〜 ago は過去を表すので過去形。`,
    `My brother ___ breakfast now.|is eating|eats/has eaten/eat|兄は今、朝食を食べているところだ。|現在進行形。`,
    `This time tomorrow, I ___ over the Pacific.|will be flying|fly/have flown/was flying|明日の今ごろは、太平洋の上を飛んでいるだろう。|未来のある時点で進行中 → 未来進行形。`,
    `The movie ___ by the time we get there.|will have started|has started/started/had started|私たちが着くころには、映画は始まってしまっているだろう。|未来のある時点までの完了 → 未来完了。`,
    `She has just ___ from abroad.|returned|return/returning/to return|彼女はちょうど海外から戻ったところだ。|現在完了（完了）。`,
    `I ___ him before, so I recognized him at once.|had met|have met/meet/would meet|以前会ったことがあったので、すぐに彼だとわかった。|過去の時点までの経験 → 過去完了。`,
    `We ___ each other for more than ten years.|have known|are knowing/know/knew since|私たちは知り合って10年以上になる。|know は状態動詞なので、継続でも進行形にしない。`,
    `He ___ his bike when it began to rain.|was riding|rides/has ridden/is riding|雨が降り始めたとき、彼は自転車に乗っていた。|過去進行形。`,
    `Please wait until I ___ this email.|finish|will finish/finished/would finish|このメールを書き終えるまで待ってください。|until の節（時の副詞節）では未来のことも現在形。`,
    `I'm sure she ___ the exam next month.|will pass|passes when/passed/has passed|彼女は来月きっと試験に合格すると思う。|I'm sure の that 節は名詞節なので will を使う。`,
    `It ___ since this morning.|has been raining|rains/is raining/rained|今朝からずっと雨が降っている。|現在まで続く動作 → 現在完了進行形。`,
    `Three years have ___ since he left Japan.|passed|past/pass/been passing by|彼が日本を離れてから3年がたった。|期間＋have passed since 〜。past は形容詞・前置詞など。`,
    `I ___ my key, so I can't enter my house.|have lost|had lost/lose/was losing|かぎをなくしてしまったので、家に入れない。|現在完了（結果）：今もない。`
  ], [
    `私は彼に2回会ったことがある。|I have ___ him twice.|met,seen|meet/meeting/to meet|現在完了（経験）。`,
    `彼女は3時間ずっと本を読んでいる。|She has been ___ for three hours.|reading|read/reads/to read|現在完了進行形。`,
    `あなたが来るころには、私は宿題を終えているだろう。|I will have ___ my homework by the time you come.|finished,done|finish/finishing/to finish|未来完了。`
  ], [
    `父は先週からずっと忙しい。|My father has been busy since last week.|現在完了（継続）。`,
    `私はそんなに美しい鳥を見たことがなかった。|I had never seen such a beautiful bird.|過去完了（経験）。`,
    `電話が鳴ったとき、私はおふろに入っていた。|I was taking a bath when the phone rang.|過去進行形。`
  ]);

  A('h-e-aux', '助動詞の意味（義務・推量・許可・後悔）を思い出そう…', [
    `You ___ not come if you are busy.|need|must/can/may have|忙しければ来る必要はありません。|need not「〜する必要はない」（＝don't have to）。`,
    `He may ___ the train.|have missed|missed/had missed/has missed|彼は電車に乗り遅れたのかもしれない。|may have＋過去分詞「〜したかもしれない」。`,
    `She ___ have left her umbrella on the bus.|might|can/must to/had|彼女はバスにかさを忘れたのかもしれない。|might have＋過去分詞「〜したかもしれない」。`,
    `You should not ___ such a thing to her.|have said|had said/said/saying|彼女にあんなことを言うべきではなかったのに。|should not have＋過去分詞「〜すべきではなかったのに」。`,
    `The door ___ not open. I pushed it hard.|would|should/must/may|ドアはどうしても開かなかった。強く押したのだが。|would not「どうしても〜しようとしなかった」。`,
    `There ___ to be a movie theater here.|used|would/must/was|以前ここに映画館があった。|過去の状態は used to で表す。would は過去の習慣的な動作だけ。`,
    `I ___ like to have a cup of coffee.|would|will/should be/could|コーヒーを1杯いただきたいのですが。|would like to 〜「〜したい（ていねい）」。`,
    `It is natural that parents ___ worry about their children.|should|would have/ought/had|親が子どもを心配するのは当然だ。|It is natural that S should 〜（感情・判断の should）。`,
    `He demanded that the money ___ at once.|be paid|was paid/is paid/will be paid|彼は金をすぐに支払うよう要求した。|demand that S (should)＋原形。`,
    `You ___ have to wear a uniform on Sundays.|don't|aren't/mustn't/needn't|日曜日は制服を着る必要はない。|don't have to「〜する必要はない」。`,
    `I ___ to work late last night.|had|must/should/ought|昨夜は遅くまで働かなければならなかった。|must に過去形はないので had to を使う。`,
    `You ___ be tired after such a long trip.|must|can't/need/had|そんなに長い旅のあとでは、お疲れでしょう。|must「〜にちがいない」。`,
    `He was able ___ the mountain in three hours.|to climb|climb/climbing/climbed|彼は3時間でその山に登ることができた。|be able to＋原形。`,
    `You ___ drive without a license.|must not|don't have to/need not/may well|免許なしで運転してはいけない。|must not は禁止、don't have to は「必要がない」。`
  ], [
    `私は彼の助言に従うべきだった。|I should have ___ his advice.|followed,taken|follow/following/to follow|should have＋過去分詞。`,
    `彼女は道に迷ったのかもしれない。|She may have ___ her way.|lost|lose/losing/loss|may have＋過去分詞。`,
    `私は笑わずにはいられなかった。|I couldn't help ___.|laughing|laugh/to laugh/laughed|cannot help 〜ing（＝cannot help but＋原形）。`
  ], [
    `あなたはそんなに急ぐ必要はなかったのに。|You need not have hurried so much.|need not have＋過去分詞。`,
    `私は外食するより家で食べたい。|I would rather eat at home than eat out.|would rather A than B。`,
    `ここには昔、大きな木があった。|There used to be a big tree here.|There used to be 〜「以前〜があった」。`
  ]);

  A('h-e-pass', '「〜される」の形と、いっしょに使う前置詞に注意…', [
    `A lot of trees ___ last year.|were planted|planted/have planted/were planting|昨年、多くの木が植えられた。|受動態（過去）。`,
    `This room must ___ clean.|be kept|keep/be keeping/have kept|この部屋はきれいにしておかなければならない。|助動詞＋be＋過去分詞。`,
    `The children were ___ to by their grandmother.|read|reading/reads/to read|子どもたちは祖母に本を読んでもらった。|read to 人 の受動態。`,
    `He was given ___ by the teacher.|a book|to a book/for a book/of a book|彼は先生から本をもらった。|第4文型の受動態：人 is given 物。`,
    `She was ___ Kate by her friends.|called|called as/called to/calling|彼女は友だちにケイトと呼ばれていた。|第5文型の受動態：be called C。`,
    `I am interested ___ history.|in|at/for/with|私は歴史に興味がある。|be interested in 〜。`,
    `The box was filled ___ old letters.|with|of/by/in|その箱は古い手紙でいっぱいだった。|be filled with 〜（＝be full of 〜）。`,
    `He was caught ___ a shower on his way home.|in|by/with/at|彼は帰り道でにわか雨にあった。|be caught in 〜「（雨など）にあう」。`,
    `The project has already ___.|been completed|completed been/completing/be completed|その計画はすでに完了している。|完了形の受動態。`,
    `The road ___ when I passed there.|was being repaired|was repairing/is being repaired/has repaired|そこを通ったとき、道路は修理中だった。|過去進行形の受動態 was being＋過去分詞。`,
    `Milk is made ___ butter and cheese.|into|from/of/by|牛乳はバターやチーズになる。|be made into 〜「（加工されて）〜になる」。`,
    `She was dressed ___ white.|in|with/by/for|彼女は白い服を着ていた。|be dressed in＋色・服。`,
    `The old man was run ___ by a car.|over|up/out/off|その老人は車にひかれた。|run over「（車が）ひく」の受動態。`,
    `I was ___ by the beautiful scenery.|impressed|impressing/impress/impression|私は美しい景色に感動した。|be impressed by（with）〜。`,
    `It ___ believed that the earth was flat.|was|has/did/had|地球は平らだと信じられていた。|It was believed that 〜。`
  ], [
    `その知らせに彼は満足した。|He was satisfied ___ the news.|with|of/at/in|be satisfied with 〜。`,
    `この城は500年前に建てられた。|This castle was ___ 500 years ago.|built|build/building/builded|build - built - built。`,
    `彼女の名前はみんなに知られている。|Her name is known ___ everyone.|to|for/as/with|be known to 〜。`
  ], [
    `その問題は明日話し合われるだろう。|The problem will be discussed tomorrow.|助動詞の受動態。`,
    `彼は約束を破ったことがないと言われている。|It is said that he has never broken his promise.|It is said that 〜。`
  ]);

  A('h-e-inf', '意味上の主語（for・of）や、完了・否定の形にも注意…', [
    `It is careless ___ you to leave the door unlocked.|of|for/to/in|かぎをかけずに出るなんて、あなたは不注意だ。|人の性質を表す形容詞＋of 人＋to 〜。`,
    `She has no friends ___.|to talk with|to talk/talking/talk with|彼女には話し相手の友だちがいない。|talk with friends の関係なので with が必要。`,
    `I need a chair ___.|to sit on|to sit/sitting/sit on it|私にはすわるいすが必要だ。|sit on a chair の関係なので on が必要。`,
    `The problem is ___ to solve.|hard|hardly/harder than/hardness|その問題は解くのが難しい。|S is＋形容詞＋to 〜「S は〜するのが…だ」。`,
    `She must be rich ___ such a big house.|to have|having to/have/had|そんなに大きな家を持っているなんて、彼女は金持ちにちがいない。|副詞的用法（判断の根拠）。`,
    `He hurried to the station, only ___ the train.|to miss|missing to/miss/missed|彼は駅へ急いだが、結局電車に乗り遅れた。|only to 〜「（努力したが）結局〜した」。`,
    `He left his hometown, never ___.|to return|returning to/return/returned|彼は故郷を離れ、二度と戻らなかった。|never to 〜「二度と〜しなかった」（結果）。`,
    `I am sorry ___ you waiting so long.|to have kept|keep/to keeping/having keep|長い間お待たせしてすみません。|完了不定詞 to have＋過去分詞。`,
    `The company decided ___ a new factory.|to build|building/build/built|その会社は新しい工場を建てることに決めた。|decide は to 不定詞を目的語にとる。`,
    `She refused ___ the question.|to answer|answering/answer/answered|彼女はその質問に答えることを断った。|refuse to 〜。`,
    `They expect the train ___ on time.|to arrive|arriving/arrive/arrives|彼らは電車が時間通りに着くと思っている。|expect＋O＋to 不定詞。`,
    `Would you show me how ___ this machine?|to use|using/use/used|この機械の使い方を教えてくれませんか。|how to 〜。`,
    `I don't know ___ to laugh or cry.|whether|if/that/what|笑えばよいのか泣けばよいのかわからない。|whether to 〜 or …。if は to 不定詞の前では使えない。`,
    `Needless ___, health is important.|to say|saying/say/said|言うまでもなく、健康は大切だ。|独立不定詞 needless to say「言うまでもなく」。`,
    `He is, so ___ speak, a walking dictionary.|to|for/as/of|彼はいわば生き字引だ。|so to speak「いわば」。`
  ], [
    `彼は泣くほかなかった。|He had no choice but ___ cry.|to|for/in/of|have no choice but to 〜「〜するほかない」。`,
    `彼女は約束を守ることに失敗した。|She failed ___ keep her promise.|to|in/for/at|fail to 〜「〜しない・しそこなう」。`
  ], [
    `彼女に会えて私はとてもうれしかった。|I was very glad to meet her.|副詞的用法（感情の原因）。`,
    `この川は泳ぐには危険だ。|This river is dangerous to swim in.|swim in this river の関係なので in が残る。`,
    `彼は何を言えばよいかわからなかった。|He didn't know what to say.|疑問詞＋to 不定詞。`
  ]);

  A('h-e-ger', '動名詞をとる動詞・前置詞のあとの形・慣用表現を確認しよう…', [
    `She practices ___ English every day.|speaking|to speak/speak/spoken|彼女は毎日英語を話す練習をしている。|practice 〜ing。`,
    `We should put off ___ until next week.|meeting|to meet/meet/met|会うのは来週まで延期したほうがいい。|put off（＝postpone）〜ing。`,
    `He denied ___ the window.|breaking|to break/break/broke|彼は窓を割ったことを否定した。|deny 〜ing。`,
    `I regret ___ that to her.|saying|to saying/say/said|彼女にそう言ったことを後悔している。|regret 〜ing「〜したことを後悔する」。`,
    `The house needs ___.|painting|to paint/paint/being paint|その家はペンキをぬる必要がある。|need 〜ing（＝need to be painted）「〜される必要がある」。`,
    `She is good at ___.|cooking|to cook/cook/cooked|彼女は料理が得意だ。|前置詞 at のあとは動名詞。`,
    `Thank you for ___ me.|inviting|invite/to invite/invited|招待してくれてありがとう。|Thank you for 〜ing。`,
    `He insisted on ___ the bill.|paying|pay/to pay/paid|彼は自分が勘定を払うと言い張った。|insist on 〜ing。`,
    `I can't imagine ___ without music.|living|to live/live/lived|音楽なしで暮らすなんて想像できない。|imagine 〜ing。`,
    `She spent the whole day ___ her room.|cleaning|to clean/clean/cleaned|彼女は一日中部屋の掃除をして過ごした。|spend＋時間＋〜ing。`,
    `I had difficulty ___ his house.|finding|to find/find/found|彼の家を見つけるのに苦労した。|have difficulty（trouble）(in) 〜ing。`,
    `We are considering ___ to a new house.|moving|to move/move/moved|私たちは新しい家への引っ越しを考えている。|consider 〜ing。`,
    `He is accustomed to ___ alone.|living|live/lived/lives|彼は一人で暮らすことに慣れている。|be accustomed to 〜ing。to は前置詞。`,
    `He is ashamed of ___ told a lie.|having|have/had/to have|彼はうそをついたことを恥じている。|完了動名詞 having＋過去分詞。`,
    `When it comes to ___, he is the best in our class.|singing|sing/to sing/sung|歌うことにかけては、彼がクラスで一番だ。|when it comes to 〜ing「〜のこととなると」。`,
    `The rain prevented us from ___ tennis.|playing|play/to play/played|雨のためテニスができなかった。|prevent O from 〜ing。`
  ], [
    `写真を撮ることは私の趣味だ。|___ pictures is my hobby.|Taking,To take|Take/Took/Taken|動名詞が主語。`,
    `彼女は歌うのをやめた。|She stopped ___.|singing|to sing/sing/sang|stop 〜ing。`
  ], [
    `彼は遅刻したことを謝った。|He apologized for being late.|apologize for 〜ing。`,
    `今さら彼を説得しようとしてもむだだ。|It is no use trying to persuade him now.|It is no use 〜ing。`
  ]);

  A('h-e-part', '名詞が「する」のか「される」のかを考えよう…', [
    `The people ___ in line looked tired.|waiting|waited/wait/to waiting|列に並んで待っている人たちは疲れているようだった。|現在分詞の後置修飾。`,
    `The result was ___.|surprising|surprised/surprise/surprisingly|結果は驚くべきものだった。|surprising「（人を）驚かせるような」。`,
    `He looked ___ with his new job.|satisfied|satisfying/satisfy/satisfaction|彼は新しい仕事に満足しているようだった。|satisfied「（人が）満足した」。`,
    `The long lecture was ___.|boring|bored/bore/boredom|その長い講義は退屈だった。|boring「退屈な」、bored「退屈した」。`,
    `The mountain ___ with snow is Mt. Asama.|covered|covering/covers/to cover|雪でおおわれている山は浅間山だ。|過去分詞の後置修飾。`,
    `___ tired, she went to bed early.|Feeling|Felt/Feel/To felt|疲れを感じたので、彼女は早く寝た。|分詞構文（理由）。`,
    `___ in simple English, this book is easy to read.|Written|Writing/Write/To write|やさしい英語で書かれているので、この本は読みやすい。|受け身の分詞構文（Being が省略された形）。`,
    `The train left at six, ___ Osaka at nine.|arriving in|arrived in/arrive in/to arriving|電車は6時に出発し、9時に大阪に着いた。|分詞構文（連続する動作）。`,
    `There ___ no bus, we had to walk.|being|was/is/been|バスがなかったので、歩かなければならなかった。|There is 〜 の分詞構文は There being 〜。`,
    `___ seen the movie before, I knew the ending.|Having|Have/Had/To|以前その映画を見たことがあったので、結末を知っていた。|完了形の分詞構文。`,
    `Weather ___, we will hold the event outside.|permitting|permitted/permits/to permit|天気が許せば、行事は外で行います。|weather permitting「天気が許せば」。`,
    `She was sitting with tears ___ down her face.|running|run/ran/to run|彼女は涙を流しながらすわっていた。|付帯状況 with＋O＋現在分詞（涙が流れている）。`,
    `I couldn't make myself ___ in English.|understood|understand/understanding/to understand|私は英語で自分の言いたいことを伝えられなかった。|make oneself understood「自分の言うことをわかってもらう」。`,
    `Strictly ___, this is not correct.|speaking|spoken/speak/to speak|厳密に言えば、これは正しくない。|strictly speaking「厳密に言えば」。`,
    `I smelled something ___ in the kitchen.|burning|burned to/burns/to burn|台所で何かがこげているにおいがした。|smell＋O＋〜ing。`
  ], [
    `盗まれた自転車が公園で見つかった。|The ___ bike was found in the park.|stolen|stealing/steal/stole|過去分詞の前置修飾。`,
    `その話はとても退屈だったので、みんな退屈していた。|The story was so dull that everyone was ___.|bored|boring/bore/bores|bored「（人が）退屈した」。`,
    `手をふっている男性は私の先生だ。|The man ___ his hand is my teacher.|waving|waved/wave/waves|現在分詞の後置修飾。`
  ], [
    `これは10年前に撮られた写真だ。|This is a picture taken ten years ago.|過去分詞の後置修飾。`,
    `彼女は犬を後ろに従えて歩いていた。|She was walking with her dog following her.|with＋O＋現在分詞。`
  ]);

  A('h-e-rel', '関係詞のあとの文に「足りないもの」があるかを確かめよう…', [
    `The boy ___ you met yesterday is my cousin.|that|whose/what/which|あなたが昨日会った少年は私のいとこだ。|目的格の関係代名詞（人）。that・who(m) を使う。`,
    `She has two sons, ___ are doctors.|both of whom|both of them/both of which/who both of|彼女には息子が2人いて、2人とも医者だ。|前置詞＋whom。them だと接続詞が必要になる。`,
    `This is the village ___ my mother grew up.|where|which/what/whose|ここは母が育った村だ。|grow up は自動詞なので関係副詞 where。`,
    `Is there anything ___ I can do for you?|that|what/who/whose|何か私にできることはありますか。|先行詞が anything のときは、that がよく使われる。`,
    `All you have to ___ is wait here.|do|doing/done/be|あなたはここで待ちさえすればよい。|All (that) you have to do is (to) 〜。`,
    `He gave me ___ money he had.|what|which/that/whose|彼は持っているお金を全部私にくれた。|what＋名詞「〜するすべての」。`,
    `Reading is to the mind ___ food is to the body.|what|which/that/how|読書と心の関係は、食べ物と体の関係と同じだ。|A is to B what C is to D「A と B の関係は C と D の関係と同じ」。`,
    `She is ___ is called a genius.|what|which/that/who|彼女はいわゆる天才だ。|what is called（what we call）「いわゆる」。`,
    `The house, the roof ___ is blue, is ours.|of which|which/whose/of that|屋根が青いその家は、私たちの家だ。|the roof of which ＝ whose roof。`,
    `He was late, ___ is often the case with him.|as|that/what/it|彼は遅刻したが、それは彼にはよくあることだ。|as is often the case with 〜「〜にはよくあることだが」。`,
    `___ happens, I will support you.|Whatever|Whenever/However/Wherever|何が起ころうとも、私はあなたを支える。|whatever happens「何が起ころうとも」。`,
    `Give this ticket to ___ wants it.|whoever|whomever/whatever/whose|このチケットをほしい人ならだれにでもあげてください。|wants の主語なので whoever。`,
    `___ you go, I will follow you.|Wherever|Whatever/Whoever/Whichever|あなたがどこへ行こうとも、ついて行きます。|wherever「どこへ〜しようとも」。`,
    `I like the way ___ she smiles.|that|which/what/how|私は彼女の笑い方が好きだ。|the way (that) S＋V。the way how とは言わない。`,
    `The day will come ___ people can travel to Mars.|when|which/where/what|人々が火星に旅行できる日が来るだろう。|先行詞 The day と関係副詞 when が離れている。`
  ], [
    `これが私が話していた本だ。|This is the book ___ I was talking about.|that,which|what/who/whose|前置詞 about の目的語。`,
    `次の日曜日は、私がひまな日だ。|Next Sunday is the day ___ I am free.|when,that|which/where/what|時の関係副詞。`,
    `今の私があるのは母のおかげだ。|My mother has made me ___ I am.|what,who|that/which/how|what S is「今の S」。`
  ], [
    `私は、母親がフランス人である少年に会った。|I met a boy whose mother is French.|所有格の関係代名詞 whose。`,
    `あなたが興味を持っていることを話してください。|Tell me about what you are interested in.|what＝先行詞をふくむ関係代名詞。`
  ]);

  A('h-e-comp', '比べているもの・差・倍数・慣用表現に注目しよう…', [
    `He is ___ taller than his brother.|far|very/so/most|彼は弟よりはるかに背が高い。|比較級の強調は far・much・even・still など。`,
    `The climate of Japan is milder than ___ of Russia.|that|it/this/one|日本の気候はロシアの気候より温暖だ。|比べるものをそろえる：the climate → that。`,
    `She is the ___ of the two sisters.|taller|tallest/tall/most tall|彼女は2人の姉妹のうち背が高いほうだ。|the＋比較級＋of the two「2つのうち〜なほう」。`,
    `I like him all the ___ for his faults.|better|best/good/well|欠点があるからこそ、いっそう彼が好きだ。|all the＋比較級＋for 〜「〜だからいっそう…」。`,
    `This book is ___ more interesting than that one.|even|very/so/more|この本はあの本よりさらにおもしろい。|even＋比較級「さらに〜」。`,
    `She is not so much a teacher ___ a friend.|as|than/but/like|彼女は先生というよりむしろ友だちだ。|not so much A as B「A というよりむしろ B」。`,
    `A whale is no ___ a fish than a horse is.|more|less/better/most|馬が魚でないのと同様に、クジラも魚ではない。|A is no more B than C is D「C が D でないのと同様に A は B でない」。`,
    `He knows ___ than to do such a thing.|better|more well/best/good|彼はそんなことをするほどばかではない。|know better than to 〜「〜しないだけの分別がある」。`,
    `I have ___ books as you.|as many|as much/more/so many than|私はあなたと同じくらい多くの本を持っている。|as many＋複数名詞＋as。`,
    `This box is ___ of the three.|the heaviest|heavier/heavy/the most heavy|この箱は3つの中で一番重い。|3つ以上なら最上級。`,
    `She sings ___ of all the students.|best|better/good/most well|彼女は全生徒の中で一番上手に歌う。|副詞 well の最上級 best。`,
    `This is the second ___ lake in Japan.|largest|larger/large/most large|これは日本で2番目に大きい湖だ。|the＋序数＋最上級「〜番目に…」。`,
    `He is one of the most famous ___ in the world.|scientists|scientist/a scientist/science|彼は世界で最も有名な科学者の1人だ。|one of the＋最上級＋複数名詞。`,
    `At ___, one hundred people were at the party.|least|less/little/last|少なくとも100人がパーティーにいた。|at least「少なくとも」。`,
    `He is junior ___ me by two years.|to|than/from/of|彼は私より2歳年下だ。|junior to 〜（than は使わない）。`,
    `The sooner you start, the ___ you will finish.|earlier|earliest/early/more early|早く始めれば始めるほど、早く終わる。|The＋比較級, the＋比較級。`
  ], [
    `私の部屋はあなたの部屋の半分の広さだ。|My room is ___ as large as yours.|half|twice/much/less|half as＋原級＋as「半分の〜」。`,
    `彼は以前ほど忙しくない。|He is ___ busy than before.|less|more/least/not|less＋原級＋than「〜ほど…でない」。`
  ], [
    `時間ほど貴重なものはない。|Nothing is as precious as time.|Nothing is as＋原級＋as 〜（最上級の意味）。`,
    `彼女は見た目よりずっと若い。|She is much younger than she looks.|比較級の強調 much。`
  ]);

  A('h-e-subj', '「事実とはちがうこと」を、時制をずらして表そう…', [
    `If I ___ his address, I would write to him.|knew|know/will know/have known|彼の住所を知っていれば、手紙を書くのに。|仮定法過去。`,
    `If he had worked harder, he ___ the exam.|could have passed|can pass/could pass/passed|もっと努力していれば、彼は試験に合格できただろうに。|仮定法過去完了：could have＋過去分詞。`,
    `What would you do if you ___ one million yen?|had|have/will have/have had|もし100万円あったら、あなたはどうしますか。|仮定法過去。`,
    `I wish I ___ swim like a dolphin.|could|can/will/may|イルカのように泳げたらいいのになあ。|I wish＋仮定法過去。`,
    `I wish you ___ there with us yesterday.|had been|were/have been/are|昨日あなたも私たちといっしょにそこにいたらよかったのに。|I wish＋仮定法過去完了。`,
    `He treats me as if I ___ a child.|were|am/be/have been|彼は私をまるで子どものようにあつかう。|as if＋仮定法過去。`,
    `___ for the rain, we would have enjoyed the picnic.|But|If/Because/Had|雨が降らなかったら、ピクニックを楽しめただろうに。|But for 〜（＝Without 〜）「〜がなければ」。`,
    `With a little more time, I ___ the work.|could have finished|can finish/finish/have finished|もう少し時間があったら、その仕事を終えられただろう。|With 〜「〜があれば」が if 節の代わり。`,
    `I took a taxi; otherwise I ___ the train.|would have missed|will miss/miss/had missed|タクシーに乗った。そうしなければ電車に乗り遅れていただろう。|otherwise「そうでなければ」＝If I had not taken a taxi。`,
    `It is high time you ___ working.|started|start/will start/have started|あなたはもう働き始めてもいいころだ。|It is high time＋仮定法過去。`,
    `___ you should have any questions, please ask me.|If|Unless/Though/That|万一質問があれば、私に聞いてください。|If S should 〜「万一〜なら」。`,
    `___ she been there, she would have helped us.|Had|If/Should/Were|彼女がそこにいたなら、私たちを助けてくれただろう。|if の省略による倒置：Had she been there＝If she had been there。`,
    `If the sun ___ to disappear, all living things would die.|were|is/will/has|もし太陽が消えるようなことがあれば、すべての生き物は死ぬだろう。|If S were to 〜。`,
    `He speaks English as if he ___ an American.|were|is/will be/has been|彼はまるでアメリカ人のように英語を話す。|as if＋仮定法過去。`
  ], [
    `もっとお金を持っていたら、それを買えたのに。|If I had ___ more money, I could have bought it.|had|have/has/having|仮定法過去完了 had had。`,
    `あなたが今ここにいてくれたらなあ。|I wish you ___ here now.|were|are/be/have been|I wish＋仮定法過去。`,
    `もし私があなたの立場なら、同じことをするだろう。|If I were in your place, I ___ do the same thing.|would|will/am/had|仮定法過去の主節。`
  ], [
    `もし翼があったら、あなたのところへ飛んで行くのに。|If I had wings, I would fly to you.|仮定法過去。`,
    `もっと早く家を出ていたら、遅刻しなかっただろう。|If I had left home earlier, I would not have been late.|仮定法過去完了。`,
    `もし雨が降っていなければ、散歩に行くのに。|If it were not raining, I would go for a walk.|仮定法過去（今の事実に反する）。`
  ]);

  A('h-e-neg', '「全部ではない」のか「まったくない」のかを区別しよう…', [
    `I don't like ___ of these two pictures.|either|both/neither/none|私はこの2枚の絵のどちらも好きではない。|not … either「どちらも〜ない」（＝neither）。not both なら「両方とも好きなわけではない」。`,
    `___ of the three answers is correct.|None|Neither/Either/No|3つの答えのどれも正しくない。|3つ以上なら none、2つなら neither。`,
    `I have ___ seen a panda.|never|ever/not ever since/any|私はパンダを一度も見たことがない。|never「一度も〜ない」。`,
    `I don't know both of them. I know ___ of them.|only one|both/none/two|両方とも知っているわけではない。片方だけ知っている。|not both は部分否定「両方とも〜というわけではない」。`,
    `He has already finished it, ___ he?|hasn't|doesn't/isn't/didn't|彼はもうそれを終えましたよね。|現在完了の付加疑問は hasn't（haven't）。`,
    `There is a post office near here, ___ there?|isn't|is/doesn't/aren't|この近くに郵便局がありますよね。|There is 〜 の付加疑問は isn't there?`,
    `Tom can speak Japanese, ___ he?|can't|can/doesn't/isn't|トムは日本語を話せますよね。|助動詞の付加疑問。`,
    `I wonder ___ this bag is.|whose|who/whom/what of|このかばんはだれのものだろうか。|間接疑問：whose「だれのもの」。`,
    `Tell me how long ___ to get there.|it takes|does it take/takes it/it does take|そこまでどのくらい時間がかかるか教えてください。|間接疑問の語順（S＋V）。`,
    `He asked me where ___.|I lived|did I live/do I live/lived I|彼は私にどこに住んでいるのかたずねた。|疑問詞の疑問文の間接話法：疑問詞＋S＋V、時制の一致。`,
    `She said, "I will come tomorrow." → She said that she would come ___.|the next day|tomorrow/yesterday/the day before|彼女は翌日来ると言った。|間接話法では tomorrow → the next（following）day。`,
    `Our teacher told us that water ___ at 0℃.|freezes|froze/had frozen/was frozen|先生は、水は0℃でこおると教えてくれた。|変わらない真理は時制の一致を受けない。`,
    `He ordered them ___ there.|to stay|stay/staying/stayed|彼は彼らにそこにいるように命じた。|命令文の間接話法：order・tell＋O＋to 〜。`,
    `She is ___ no means stupid.|by|in/of/for|彼女は決しておろかではない。|by no means「決して〜ない」。`,
    `It will not be ___ before he comes back.|long|soon/far/early|彼はまもなく戻ってくるだろう。|It will not be long before 〜「まもなく〜するだろう」。`
  ], [
    `ここにいる人はだれも彼を知らない。|___ here knows him.|Nobody|Anybody/Somebody/Everybody|nobody「だれも〜ない」。`,
    `彼女はめったに怒らない。|She ___ gets angry.|seldom,rarely|often/usually/always|準否定語。`,
    `あなたは昨日ここに来ませんでしたよね。|You didn't come here yesterday, ___ you?|did|didn't/do/were|否定文には肯定の付加疑問。`
  ], [
    `これがだれの本か知っていますか。|Do you know whose book this is?|間接疑問の語順。`,
    `彼は私にいつ出発するのかとたずねた。|He asked me when I would leave.|間接話法・時制の一致。`
  ]);

  A('h-e-noun', '数えられるかどうか、名詞か文かを見分けよう…', [
    `There is ___ in this room.|too much furniture|too many furniture/too many furnitures/a lot furniture|この部屋には家具が多すぎる。|furniture は数えられない名詞なので much。`,
    `I had two ___ of coffee this morning.|cups|cup/glass/piece|今朝コーヒーを2杯飲んだ。|数えられない名詞は容器などで数える。`,
    `Mathematics ___ my favorite subject.|is|are/were/have|数学は私の大好きな教科だ。|学問名は形が複数でも単数あつかい。`,
    `The police ___ looking for the man.|are|is/was/has been|警察はその男をさがしている。|the police は複数あつかい。`,
    `Each of the students ___ a tablet.|has|have/are having/having|生徒はそれぞれタブレットを持っている。|each は単数あつかい。`,
    `Ten kilometers ___ a long way to walk.|is|are/were/have been|10キロは歩くには長い道のりだ。|距離・時間・金額は1つのまとまりと考えて単数あつかい。`,
    `The rich ___ not always happy.|are|is/has/does|金持ちがいつも幸せとは限らない。|the＋形容詞「〜な人々」は複数あつかい。`,
    `She took me ___ the hand.|by|in/with/at|彼女は私の手をとった。|take＋人＋by the＋体の部分。`,
    `Eggs are sold by ___.|the dozen|dozen/a dozen/dozens|卵はダース単位で売られている。|by the＋単位「〜単位で」。`,
    `He enjoyed ___ at the party.|himself|him/his/he|彼はパーティーで楽しく過ごした。|enjoy oneself「楽しく過ごす」。`,
    `It is ___ that he will win.|certain|surely/sure of/certainly|彼が勝つことは確かだ。|It is certain that 〜。sure は It を主語にしてこの形では使わない。`,
    `He was absent ___ school yesterday.|from|in/at/of|彼は昨日学校を休んだ。|be absent from 〜。`,
    `There is a bridge ___ the river.|over|into/of/among|川に橋がかかっている。|over「〜の上をこえて」。`,
    `The secret is ___ you and me.|between|among/in/with|その秘密はあなたと私だけのものだ。|2つの間は between、3つ以上は among。`,
    `We arrived ___ Tokyo Station at noon.|at|to/in to/on|私たちは正午に東京駅に着いた。|arrive at＋地点（駅など）、in＋広い場所。`,
    `___ you are here, let's begin.|Now that|So that/Even if/Unless|あなたが来たからには、始めましょう。|now that 〜「今や〜なので」。`,
    `___ I know, he is not married.|As far as|As long as/As soon as/As well as|私の知るかぎり、彼は結婚していない。|as far as「〜するかぎりでは（範囲）」、as long as「〜するかぎりは（条件）」。`,
    `You can go out ___ you come back by six.|as long as|as far as/as soon as/even though|6時までに帰ってくるなら、出かけてもいいよ。|as long as「〜しさえすれば（条件）」。`,
    `He was ___ tired that he couldn't walk.|so|such/too/very|彼はとても疲れていたので歩けなかった。|so＋形容詞＋that …。`,
    `It was ___ a hot day that we went swimming.|such|so/very/too|とても暑い日だったので、泳ぎに行った。|such＋(a)＋形容詞＋名詞＋that …。`
  ], [
    `私は紙を1枚必要としている。|I need a ___ of paper.|sheet,piece|cup/slice/pair|a sheet（piece）of paper。`,
    `彼は病気にもかかわらず出かけた。|He went out in ___ of his illness.|spite|space/front/case|in spite of＋名詞。`
  ], [
    `雨がふらないかぎり、試合は行われる。|The game will be held unless it rains.|unless「〜しないかぎり」（＝if … not）。`,
    `彼女も彼女の妹もここにいない。|Neither she nor her sister is here.|neither A nor B：動詞は B に合わせる。`
  ]);

  A('h-e-special', '文の頭に注目。強調・倒置・無生物主語を見ぬこう…', [
    `It was ___ that I lost my wallet.|yesterday|in yesterday/on yesterday/at yesterday|私が財布をなくしたのは昨日だった。|強調構文で副詞 yesterday を強調。`,
    `Who was it ___ told you the story?|that|what/which one/when|その話をあなたにしたのは、いったいだれだったのですか。|疑問詞の強調構文：疑問詞＋is it that …?`,
    `Not only ___ English, but she also speaks French.|does she speak|she speaks/speaks she/she does speak|彼女は英語を話すだけでなく、フランス語も話す。|Not only が文頭 → 倒置。`,
    `Under no circumstances ___ open this door.|should you|you should/you may/do you should|どんなことがあっても、このドアを開けてはならない。|否定の副詞句が文頭 → 倒置。`,
    `Among the guests ___ a famous actor.|was|were/has/did|客の中に有名な俳優がいた。|場所を表す語句＋V＋S の倒置。`,
    `She did ___ to the meeting, but she said nothing.|come|came/comes/coming|彼女は確かに会議に来たが、何も言わなかった。|動詞の強調 did＋原形。`,
    `The bad weather ___ us to cancel the trip.|forced|made/let/prevented|悪天候のため、旅行を中止せざるをえなかった。|force＋O＋to 〜（無生物主語）。`,
    `His pride did not ___ him to ask for help.|allow|let/make/stop|彼はプライドが高くて助けを求められなかった。|allow＋O＋to 〜（無生物主語）。`,
    `The money ___ me to study abroad.|enabled|made/let/had|そのお金のおかげで留学できた。|enable＋O＋to 〜「O が〜できるようにする」。`,
    `This medicine will ___ you feel better.|make|cause/enable/force|この薬を飲めば気分がよくなるでしょう。|make＋O＋原形（無生物主語）。`,
    `The newspaper ___ that there was a big fire.|says|tells to/speaks/is told|新聞によると、大きな火事があったそうだ。|The newspaper says that 〜「新聞によると〜」。`,
    `Correct errors, if ___.|any|some/ever/not|誤りがあれば、直しなさい。|if any「もしあれば」。`,
    `He seldom, if ___, watches TV.|ever|any/never/not|彼がテレビを見ることは、たとえあるとしてもめったにない。|seldom, if ever「たとえあるにしても、めったに〜ない」。`,
    `"Will it rain tomorrow?" "I hope ___."|not|no/don't/it isn't|「明日は雨かな」「降らないといいね」|I hope not.（＝I hope it will not rain.）`,
    `I bought the bag, ___ I had wanted for a long time.|which|that/what/who|私はそのかばんを買ったが、それは長い間ほしかったものだ。|挿入・補足の関係代名詞（非制限用法）。`
  ], [
    `「私はおなかがすいていない」「私もです」|"I'm not hungry." "Neither ___ I."|am|do/have/not|Neither＋be 動詞＋S。`,
    `10分歩くと湖に着いた。|Ten minutes' walk ___ me to the lake.|brought,took|came/went/arrived|無生物主語。`,
    `彼がその試合に勝ったのは1998年だった。|It was in 1998 ___ he won the game.|that|which/what/who|強調構文。`
  ], [
    `大切なのはあなたが最善をつくすことだ。|What is important is that you do your best.|What is … is that 〜「…なのは〜だ」。`,
    `私は一度も彼にうそをついたことがない。|Never have I told him a lie.|否定語が文頭 → 倒置。`
  ]);

  const WORDS2 = [['abandon', '捨てる・あきらめる'], ['accurate', '正確な'], ['affect', '影響を与える（動詞）'], ['approach', '近づく・取り組み方'], ['atmosphere', '大気・雰囲気'], ['attempt', '試みる・試み'], ['aware', '気づいている'], ['behavior', 'ふるまい・行動'], ['characteristic', '特徴・特徴的な'], ['circumstance', '状況・事情'],
    ['community', '地域社会・共同体'], ['complicated', '複雑な'], ['concentrate', '集中する'], ['conclusion', '結論'], ['conscious', '意識している'], ['crucial', '決定的に重要な'], ['define', '定義する'], ['depend', '頼る・〜次第である'], ['emphasize', '強調する'], ['encourage', '励ます'],
    ['establish', '設立する・確立する'], ['estimate', '見積もる'], ['exist', '存在する'], ['familiar', 'よく知られた・なじみのある'], ['function', '機能・働き'], ['global', '地球全体の'], ['hesitate', 'ためらう'], ['ignore', '無視する'], ['improve', '改善する・よくなる'], ['independent', '独立した・自立した'],
    ['influence', '影響（名詞）・影響を及ぼす'], ['inform', '知らせる'], ['involve', '巻きこむ・関係させる'], ['lack', '不足・欠けている'], ['method', '方法'], ['necessary', '必要な'], ['observe', '観察する'], ['patient', 'がまん強い・患者'], ['policy', '政策・方針'], ['population', '人口'],
    ['positive', '積極的な・肯定的な'], ['predict', '予測する'], ['prove', '証明する'], ['recognize', '見てそれとわかる・認める'], ['reject', '拒絶する'], ['responsible', '責任がある'], ['satisfy', '満足させる'], ['specific', '具体的な・特定の'], ['variety', '多様性・種類'], ['willing', '〜する気がある']];
  const IDIOMS2 = [['call off', '〜を中止する'], ['get over', '〜を乗りこえる・（病気など）から回復する'], ['look after', '〜の世話をする'], ['look for', '〜をさがす'], ['look into', '〜を調査する'], ['take over', '〜を引き継ぐ'], ['take off', '（服など）を脱ぐ・離陸する'], ['turn up', '現れる・（音量）を上げる'], ['bring about', '〜を引き起こす'], ['bring up', '〜を育てる'],
    ['catch up with', '〜に追いつく'], ['keep up with', '〜に遅れずについて行く'], ['do away with', '〜を廃止する'], ['get rid of', '〜を取り除く'], ['pay attention to', '〜に注意を払う'], ['take advantage of', '〜を利用する'], ['make sense', '意味が通じる'], ['be fond of', '〜が好きである'], ['be aware of', '〜に気づいている'], ['be familiar with', '〜をよく知っている'],
    ['be based on', '〜に基づいている'], ['on the contrary', 'それどころか'], ['in advance', '前もって'], ['for the time being', '当分の間'], ['sooner or later', '遅かれ早かれ'], ['as a matter of fact', '実を言うと'], ['by all means', 'ぜひとも'], ['on behalf of', '〜を代表して・〜のために'], ['in terms of', '〜の観点から'], ['at the expense of', '〜を犠牲にして']];
  SG.HS.more('en', 'h-e-vocab', { hint: '単語は意味とつづりをセットで覚えよう…', facts: vocab(WORDS2, '重要単語').concat(vocab(IDIOMS2, '重要熟語')) });

  const PASS2 = [
    [`Have you ever wondered why the sky is blue? Sunlight looks white, but it is actually made up of many colors, like the ones we see in a rainbow. When sunlight enters the air around the earth, it hits tiny gas molecules and is scattered in all directions. Blue light is scattered much more than red light. That is why we see blue wherever we look in the sky during the day. In the evening, however, sunlight has to travel through more air to reach us. Most of the blue light is lost on the way, so the sky near the sun looks red or orange.`, [
      ['太陽の光について、本文の内容と合うものはどれか。', '白く見えるが、実際には多くの色からできている', ['青い光だけでできている', '赤い光は地球に届かない', '夜になると色が増える']],
      ['昼間の空が青く見えるのはなぜか。', '青い光のほうが赤い光よりずっと多く散らばるから', ['海の色が空にうつるから', '空気そのものが青いから', '赤い光が太陽から出ていないから']],
      ['夕方の空が赤く見える理由として、本文に書かれているものはどれか。', '光が通る空気の層が長くなり、青い光の多くが途中で失われるから', ['太陽の温度が下がるから', '空気中の水蒸気が赤くなるから', '赤い光が新しく作られるから']]]],
    [`When Mika joined the school volunteer club, she was too shy to talk to strangers. Her first job was to visit a home for elderly people every Saturday. At first, she just stood in the corner and watched. One day, an old man asked her to play Japanese chess with him. She did not know the rules, so he taught her patiently. Week after week, they played together and talked about his younger days. A year later, Mika gave a speech about her experience in front of the whole school. "I thought I was there to help them," she said, "but in fact, they helped me."`, [
      ['クラブに入ったばかりのころのミカは、どのような様子だったか。', '知らない人と話せないほど内気だった', ['だれとでもすぐに話した', '将棋がとても強かった', 'お年寄りのことが苦手で行かなかった']],
      ['ミカとおじいさんが親しくなったきっかけは何か。', 'おじいさんが将棋にさそってくれたこと', ['ミカがスピーチをしたこと', 'ミカが歌を歌ったこと', 'おじいさんが学校に来たこと']],
      ['ミカがスピーチで最も伝えたかったことはどれか。', '助けるつもりが、自分のほうが助けられていた', ['将棋のルールは難しい', 'ボランティアは一人でするべきだ', 'お年寄りは昔の話をしたがらない']]]],
    [`The number of convenience stores that close late at night is slowly growing in Japan. For many years, being open 24 hours a day was their biggest selling point. However, it has become harder to find people who will work late at night, and wages have gone up. In addition, keeping the lights and air conditioners on uses a lot of electricity. Some customers say that they will miss the late-night service. On the other hand, others think that shorter hours are better for workers and for the environment.`, [
      ['深夜に閉まるコンビニが増えている理由として、本文に書かれていないものはどれか。', '深夜の客がまったくいなくなったこと', ['深夜に働く人を見つけにくくなったこと', '賃金が上がったこと', '多くの電気を使うこと']],
      ['かつてコンビニの一番の売りは何だったか。', '24時間開いていること', ['値段が安いこと', '駐車場が広いこと', '料理を店で作ること']],
      ['営業時間が短くなることに賛成する人の考えはどれか。', '働く人にも環境にもよい', ['商品の値段が下がる', '店の数が増える', '夜の町が明るくなる']]]],
    [`Subject: Change of Schedule\nDear members of the English Club,\nOur next meeting was planned for Wednesday, June 5, but the classroom will be used for another event that day. Therefore, we have decided to meet on Friday, June 7, at 4:00 p.m. in Room 302 instead. We will practice for the speech contest, so please bring your script. If you cannot attend, please reply to this email by Tuesday.\nThank you,\nAya Mori`, [
      ['このメールの主な目的は何か。', '集まりの日程の変更を知らせること', ['スピーチ大会の結果を伝えること', '新しい部員を集めること', '教室の掃除をたのむこと']],
      ['集まりの日が変わったのはなぜか。', '教室がほかの行事で使われるから', ['先生が病気だから', '天気が悪いから', '参加者が少ないから']],
      ['出席できない人は何をするように言われているか。', '火曜日までに返信する', ['金曜日に電話する', '原稿を提出する', '302教室に行く']]]],
    [`Bees are small, but they do an important job for humans. When a bee visits a flower to collect food, pollen sticks to its body and is carried to the next flower. Thanks to this, plants can produce fruit and seeds. It is said that many of the crops we eat depend on insects such as bees. In recent years, however, the number of bees has been decreasing in some parts of the world. Scientists think that the use of chemicals, disease, and the loss of flowers may be the causes. Planting flowers in our gardens is one thing we can do to help them.`, [
      ['ハチが人間にとって大切な仕事をしているといえるのは、なぜか。', '花粉を運んで、植物が実や種をつけるのを助けるから', ['畑の害虫を全部食べるから', '花を新しく植えるから', '人に危険を知らせるから']],
      ['ハチが減っている原因として、本文で挙げられていないものはどれか。', '人がハチを食べること', ['化学薬品の使用', '病気', '花が減ったこと']],
      ['筆者がすすめている、私たちにできることは何か。', '庭に花を植えること', ['ハチを家で飼うこと', '作物を食べないこと', 'はちみつを買わないこと']]]]
  ];
  const TRANS2 = [
    ['It is no use crying over spilt milk.', '過ぎたことを悔やんでもしかたがない。', ['こぼしたミルクはふくべきだ。', '泣く子にはミルクを飲ませるとよい。', 'ミルクをこぼすと、だれでも泣く。'], 'It is no use 〜ing「〜してもむだだ」'],
    ['He was too proud to admit his mistake.', '彼はプライドが高すぎて、自分の誤りを認められなかった。', ['彼は自分の誤りを認めたことを誇りに思った。', '彼は誤りを認めるほど立派だった。', '彼は誇りをもって誤りを正した。'], 'too 〜 to …'],
    ['You cannot be too careful in choosing your friends.', '友だちを選ぶときは、いくら注意してもしすぎることはない。', ['友だちを選ぶときに、注意しすぎてはいけない。', '注意深い友だちを選ぶことはできない。', '友だちを選ぶのに、注意はいらない。'], 'cannot be too 〜「いくら〜してもしすぎることはない」'],
    ['It will not be long before spring comes.', 'まもなく春が来るだろう。', ['春が来るのは、ずっと先だろう。', '春は長く続かないだろう。', '春が来る前は長くない。'], 'It will not be long before 〜「まもなく〜するだろう」'],
    ['A little more patience would have made him successful.', 'もう少しがまん強ければ、彼は成功していただろう。', ['少しのがまんで、彼は成功した。', '彼はがまんしたのに、成功しなかった。', '彼は成功するために、がまんしなかった。'], '主語に「もし〜なら」の意味がふくまれる仮定法過去完了'],
    ['She is the last person to tell a lie.', '彼女は決してうそをつくような人ではない。', ['彼女は最後にうそをついた人だ。', '彼女はうそをつく最後の機会をのがした。', '彼女だけが最後までうそをついていた。'], 'the last person to 〜「最も〜しそうにない人」'],
    ['All you have to do is press this button.', 'あなたはこのボタンを押すだけでよい。', ['あなたはすべてのボタンを押さなければならない。', 'このボタンを押したら、すべてが終わる。', 'あなたがしなければならないことは、まだたくさんある。'], 'All you have to do is 〜「〜しさえすればよい」'],
    ['Whether you like it or not, you must do it.', '好むと好まざるとにかかわらず、あなたはそれをしなければならない。', ['あなたがそれを好きなら、しなければならない。', 'あなたはそれが好きかどうかを決めなければならない。', 'それをすれば、好きかどうかがわかる。'], 'whether A or not「A であろうとなかろうと」'],
    ['Nothing gives me more pleasure than listening to music.', '音楽を聞くことほど楽しいことはない。', ['音楽を聞いても、何も楽しくない。', '音楽を聞くより楽しいことがたくさんある。', '楽しい音楽は何もない。'], 'Nothing … 比較級 than 〜（最上級の意味）'],
    ['He had hardly finished lunch when the phone rang.', '彼が昼食を終えるとすぐに電話が鳴った。', ['電話が鳴ったので、彼は昼食を食べ終えられなかった。', '彼は電話が鳴る前に、とっくに昼食を終えていた。', '彼は昼食をほとんど食べずに電話をかけた。'], 'hardly … when 〜「…するとすぐに〜」']
  ];
  const rf = [];
  PASS2.forEach(([text, qs]) => qs.forEach(([q, a, ch]) => rf.push({ tag: '長文読解', mode: 'choice', q: `次の英文を読んで、問いに答えなさい。\n\n${text}\n\n問　${q}`, a, ch, exp: `答え：${a}` })));
  TRANS2.forEach(([en, ja, ch, pt]) => rf.push({ tag: '英文解釈', mode: 'choice', q: `次の英文の意味として最も適切なものはどれか。\n${en}`, a: ja, ch, exp: `${en}\n→ ${ja}\n${pt}` }));
  SG.HS.more('en', 'h-e-read', { hint: '問いを先に読んで、答えがありそうな文をさがそう…', facts: rf });

  SG.HS.more('en', 'h-e-comm', {
    hint: '場面と相手の言葉に合う返事を考えよう…',
    facts: [
      `A: What do you do?\nB: ___|I'm a nurse.|I'm doing fine./I'm eating lunch./Yes, I do.|A「お仕事は何ですか」B「看護師です」　What do you do? は職業をたずねる表現。`,
      `A: How do you like Japan?\nB: ___|I love it. The food is great.|By plane./Yes, I like./I came here last week.|A「日本はいかがですか」B「大好きです。食べ物がとてもおいしいです」`,
      `A: I got the first prize!\nB: ___|Congratulations!|Take care./That's too bad./Never mind.|A「1等賞をとったよ！」B「おめでとう！」`,
      `A: Excuse me. Is this seat taken?\nB: ___|No, go ahead.|Yes, please sit down./I took it home./It takes ten minutes.|A「すみません、この席は空いていますか（だれか使っていますか）」B「いいえ、どうぞ」`,
      `A: I'll have a hamburger.\nB: ___|For here or to go?|How do you do?/Where are you from?/What's the matter?|A「ハンバーガーをください」B「店内でめしあがりますか、お持ち帰りですか」`,
      `A: How long will it take to fix my phone?\nB: ___|About two hours.|Two weeks ago./It's 5,000 yen./Very often.|A「電話の修理にどのくらいかかりますか」B「2時間くらいです」`,
      `A: May I try this jacket on?\nB: ___|Certainly. The fitting room is over there.|No, I'm just looking./Yes, I will buy it./It's not my size.|A「このジャケットを試着してもいいですか」B「もちろんです。試着室はあちらです」`,
      `A: Would you mind turning down the music?\nB: ___|Oh, sorry. I'll do it right away.|Yes, I like music./No, you can't./Thank you for the music.|A「音楽の音量を下げていただけませんか」B「あ、すみません。すぐにします」`,
      `A: I've lost my passport. What should I do?\nB: ___|You should go to the police first.|You should be happy./It's very cheap./I have two passports.|A「パスポートをなくしました。どうすればいいですか」B「まず警察に行ったほうがいいですよ」`,
      `A: See you tomorrow at seven.\nB: ___|All right. Don't be late!|I saw it yesterday./It's seven years old./No, I'm not.|A「明日7時にね」B「わかった。遅れないでね！」`
    ].map(D).concat([
      `私は2つの理由でその計画に反対だ。|I am ___ the plan for two reasons.|against|for/with/from|be against 〜「〜に反対である」、be for 〜「〜に賛成である」。`,
      `さらに、それは環境にもよい。|In ___, it is good for the environment.|addition|add/more/plus|In addition「さらに」。`,
      `結論として、私たちはもっと本を読むべきだ。|In ___, we should read more books.|conclusion|conclude/end/last|In conclusion「結論として」。`,
      `その結果、多くの人がその店に来るようになった。|As a ___, many people came to the store.|result|cause/reason/fact|As a result「その結果」。`,
      `私は、スマートフォンは授業で役に立つと思う。|I ___ that smartphones are useful in class.|think,believe|thought/hope for/am thinking to|I think（believe）that 〜。`
    ].map(l => Object.assign(W(l), { tag: '英作文' })), [
      `私は若い人がもっと投票に行くべきだと思う。|I think young people should vote more often.`,
      `インターネットのおかげで、私たちは簡単に情報を得られる。|Thanks to the Internet, we can get information easily.|Thanks to 〜「〜のおかげで」。`,
      `将来、人々の役に立つ仕事がしたい。|I want to do a job that helps people in the future.`
    ].map(O))
  });
})(SG);
