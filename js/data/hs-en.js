/* Study Go — 高校英語（追加の問題は hs2-en.js）
   英文法13単元・語彙／熟語・長文読解・会話／英作文 */
(function (SG) {
  'use strict';
  const BL = '（　）';
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const KEEP = /^(I|I'm|Ken|Tom|Emma|Mary|Yuki|Mt\.|Tokyo|Kyoto|Japan|English)$/; // 文頭でも大文字のままにする語（固有名詞など）
  const put = (s, a) => (a === '（なし）' ? s.replace('___ ', '') : s.replace('___', a));
  // 選択式：'英文（___ が空所）|答え|まちがい/まちがい/まちがい|和訳|ポイント'
  const C = line => {
    const [s, a, w, ja, pt] = line.split('|');
    return { inp: 'en', mode: 'choice', q: `${BL}に入る最も適切なものを選びなさい。\n${s.replace('___', BL)}\n（${ja}）`, a, ch: w.split('/'), exp: `${put(s, a)}\n（${ja}）` + (pt ? `\n${pt}` : '') };
  };
  // 会話の選択式：'会話（___ が空所）|答え|まちがい/…|和訳'
  const D = line => {
    const [s, a, w, ja] = line.split('|');
    return { tag: '会話表現', inp: 'en', mode: 'choice', q: `会話が成り立つように、${BL}に入る最も適切なものを選びなさい。\n${s.replace('___', BL)}`, a, ch: w.split('/'), exp: `${put(s, a)}\n${ja}` };
  };
  // 記述式：'日本語|英文（___ が空所）|答え（, で別解）|まちがい/…|ポイント'
  const W = line => {
    const [ja, s, a, w, pt] = line.split('|'); const as = a.split(',');
    return { inp: 'en', q: `日本語に合うように、${BL}に入る英語を書きなさい。\n${ja}\n${s.replace('___', BL)}`, a: as[0], acc: as.slice(1), ch: w.split('/'), exp: put(s, as[0]) + (pt ? `\n${pt}` : ''), hint: `最初の文字は「${as[0][0]}」だよ…` };
  };
  // 並べかえ：'日本語|英文（_ でつないだ語は1つのカード）|ポイント'
  const O = line => {
    const [ja, s, pt] = line.split('|'); const end = /\?$/.test(s) ? '?' : '.';
    const body = s.replace(/[.?]$/, ''); const tokens = body.split(' ').map(t => t.replace(/_/g, ' '));
    if (!KEEP.test(tokens[0].split(' ')[0])) tokens[0] = tokens[0].charAt(0).toLowerCase() + tokens[0].slice(1);
    const sent = cap(body.replace(/_/g, ' ')) + end;
    return { tag: '並べかえ', inp: 'en', w: 'order', mode: 'order', q: `日本語に合うように、語句を並べかえなさい。\n${ja}`, a: sent, order: tokens, exp: sent + (pt ? `\n${pt}` : '') };
  };
  SG.HS.en = { C, D, W, O }; // 追加の問題（hs2-en.js）でも使う
  const U = (id, hint, c, w, o, extra) => SG.HS.unit('en', id, Object.assign({ hint, facts: c.map(C).concat(w.map(W), o.map(O)) }, extra || {}));

  // ---------- 品詞・文型 ----------
  U('h-e-bunkei', '動詞のあとの形（O・C・原形・to 不定詞・分詞）に注目しよう…', [
    `The news made her ___.|happy|happily/happiness/to happy|その知らせは彼女を幸せにした。|SVOC（第5文型）。C には形容詞が入る。`,
    `We ___ the problem for hours.|discussed|discussed about/talked/spoke|私たちはその問題について何時間も話し合った。|discuss（〜について話し合う）は他動詞。about は不要。`,
    `Please ___ the room quietly.|enter|enter into/get/arrive|静かに部屋に入ってください。|enter（〜に入る）は他動詞。`,
    `She ___ her son a new bike.|bought|bought for/bought to/was bought|彼女は息子に新しい自転車を買ってあげた。|SVOO（第4文型）：buy 人 物。`,
    `I had my bike ___ yesterday.|repaired|repair/repairing/to repair|私は昨日、自転車を修理してもらった。|have＋O＋過去分詞「O を〜してもらう」。`,
    `My mother made me ___ my room.|clean|to clean/cleaning/cleaned|母は私に部屋を掃除させた。|使役動詞 make＋O＋原形不定詞「（むりやり）〜させる」。`,
    `My father let me ___ his car.|use|to use/using/used|父は私に車を使わせてくれた。|let＋O＋原形「O に〜させてやる（許可）」。`,
    `I heard someone ___ my name.|call|to call/called/calls|だれかが私の名前を呼ぶのが聞こえた。|知覚動詞 hear＋O＋原形「O が〜するのが聞こえる」。`,
    `I saw a cat ___ across the road.|running|to run/ran/runs|ネコが道を走って横切っているのが見えた。|知覚動詞 see＋O＋〜ing「O が〜しているところを見る」。`,
    `I got him ___ my homework.|to check|check/checking/checked|私は彼に宿題をチェックしてもらった。|get＋O＋to 不定詞「O に〜してもらう」。`,
    `The soup tastes ___.|good|well/goodly/to good|そのスープはおいしい。|SVC：taste のあとは形容詞。`,
    `He ___ on the sofa and fell asleep.|lay|laid/lied/layed|彼はソファーに横になり、眠ってしまった。|lie（横になる）- lay - lain。laid は lay（〜を横たえる）の過去形。`,
    `She ___ her bag on the desk.|laid|lay/lied/lain|彼女はかばんを机の上に置いた。|lay（〜を置く・横たえる）- laid - laid は他動詞。`,
    `The sun ___ in the east.|rises|raises/rise/is raised|太陽は東からのぼる。|rise（上がる）は自動詞、raise（〜を上げる）は他動詞。`,
    `Please ___ your hand if you know the answer.|raise|rise/arise/rising|答えがわかったら手を挙げてください。|raise は他動詞「〜を上げる」。`,
    `Can I ___ you a question?|ask|say/speak/talk|質問してもいいですか。|ask 人 物（第4文型）。`,
    `This machine will ___ you a lot of time.|save|keep from/spend/protect|この機械を使えば、時間が大いに節約できる。|save 人 物「人の〜を省く」。`,
    `We ___ him our captain.|elected|voted/chose for/elected to|私たちは彼をキャプテンに選んだ。|SVOC：elect O C「O を C に選ぶ」。`,
    `Leave the door ___.|open|opening/opens/to open|ドアを開けたままにしておいて。|leave O C「O を C のままにしておく」。open は形容詞。`,
    `The teacher ___ us to be quiet.|told|said/spoke/talked|先生は私たちに静かにするように言った。|tell＋O＋to 不定詞「O に〜するように言う」。`,
    `I will ___ you know the result.|let|make/get/tell|結果をお知らせします。|let＋O＋know「O に知らせる」。`,
    `Her parents wouldn't ___ her go to the concert alone.|let|allow/permit/make to|両親は、彼女が一人でコンサートに行くのを許さなかった。|allow・permit なら allow her to go の形になる。`
  ], [
    `私は彼女が歌うのを聞いた。|I heard her ___ a song.|sing,singing|sang/to sing/sung|知覚動詞 hear＋O＋原形（〜ing でもよい）。`,
    `私は髪を切ってもらった。|I had my hair ___.|cut|cutting/to cut/cuts|have＋O＋過去分詞。cut の過去分詞は cut。`,
    `その映画は私を悲しくさせた。|The movie made me ___.|sad|sadly/sadness/to sad|SVOC：make O C。`,
    `メアリーは私に本を貸してくれた。|Mary lent ___ a book.|me|I/my/mine|SVOO：lend 人 物。`,
    `彼は息子を医者にした。|He made his son a ___.|doctor|doctors/doctoring/doctored|SVOC：make O C「O を C にする」。`
  ], [
    `その知らせを聞いて、彼女はとてもうれしくなった。|The news made her very happy.`,
    `母は私に毎日ピアノを練習させる。|My mother makes me practice the piano every day.|make＋O＋原形。`,
    `父は私に車を運転させてくれなかった。|My father didn't let me drive his car.|let＋O＋原形。`,
    `私はだれかがドアをノックするのを聞いた。|I heard someone knock on the door.|hear＋O＋原形。`
  ]);

  // ---------- 時制 ----------
  U('h-e-tense', '「いつのことか」と「その時点までの継続・完了か」を考えよう…', [
    `I ___ in Osaka since 2015.|have lived|lived/am living/live|私は2015年から大阪に住んでいる。|since があるので現在完了（継続）。`,
    `When I got to the station, the train ___.|had already left|has already left/already leaves/is already leaving|私が駅に着いたとき、電車はもう出発していた。|過去のある時点より前に完了したこと → 過去完了。`,
    `I will call you when he ___ home.|comes|will come/came/would come|彼が帰ってきたら電話します。|時を表す副詞節の中では、未来のことも現在形で表す。`,
    `If it ___ tomorrow, the game will be canceled.|rains|will rain/rained/rain|明日雨が降れば、試合は中止になるだろう。|条件を表す副詞節の中では、未来のことも現在形。`,
    `I don't know if he ___ tomorrow.|will come|comes/came/has come|彼が明日来るかどうかわからない。|この if 節は know の目的語（名詞節）なので、未来は will で表す。`,
    `Water ___ at 100℃.|boils|is boiling/boiled/will have boiled|水は100℃で沸騰する。|変わらない真理は現在形。`,
    `She ___ TV when I called her.|was watching|watches/has watched/is watching|私が電話したとき、彼女はテレビを見ていた。|過去のある時点で進行中の動作 → 過去進行形。`,
    `By next year, I ___ here for ten years.|will have worked|have worked/will work/had worked|来年で、私はここで10年働いたことになる。|未来のある時点までの継続 → 未来完了。`,
    `I ___ this book three times so far.|have read|read/am reading/had been reading|私はこれまでにこの本を3回読んだことがある。|経験は現在完了。`,
    `He ___ to London last year.|went|has gone/has been/goes|彼は昨年ロンドンに行った。|last year など過去を表す語句は、現在完了といっしょに使えない。`,
    `He ___ to London, so he isn't here now.|has gone|has been/had gone/is going|彼はロンドンに行ってしまって、今ここにいない。|have gone to「〜に行ってしまった（今はいない）」。`,
    `I ___ for an hour when she finally arrived.|had been waiting|have been waiting/am waiting/will be waiting|彼女がようやく着いたとき、私は1時間待ち続けていた。|過去の時点までの動作の継続 → 過去完了進行形。`,
    `It has been five years since we ___.|met|have met/meet/had met|私たちが出会ってから5年になる。|since の後は過去形。`,
    `I ___ him since we graduated.|haven't seen|didn't see/don't see/wasn't seeing|卒業以来、彼に会っていない。|since＋過去 → 主節は現在完了。`,
    `When ___ you buy that bag?|did|have/do/had|そのかばんはいつ買ったの？|When は過去の一点をたずねるので、現在完了とは使わない。`,
    `This bag ___ to me.|belongs|is belonging/belonged by/belong|このかばんは私のものです。|belong は状態動詞なので、ふつう進行形にしない。`,
    `I ___ to Kyoto next week.|am going|went/have gone/had gone|私は来週京都に行く予定です。|現在進行形で近い未来の予定を表せる。`,
    `The train ___ at 9:00 tomorrow morning.|leaves|left/has left/had left|電車は明朝9時に出発する。|時刻表など確定した予定は現在形で表せる。`,
    `I lost the pen that my father ___ me.|had given|has given/gives/will give|私は父がくれたペンをなくした。|なくした（過去）より前のこと → 過去完了（大過去）。`,
    `How long ___ you known each other?|have|did/do/are|あなたたちは知り合ってどのくらいですか。|How long＋現在完了で継続の期間をたずねる。`
  ], [
    `私はちょうど宿題を終えたところだ。|I have just ___ my homework.|finished|finish/finishing/to finish|現在完了（完了）。`,
    `彼が来たとき、私はもう夕食を食べてしまっていた。|When he came, I had already ___ dinner.|eaten,had|ate/eat/eating|過去完了。eat - ate - eaten。`,
    `明日晴れたら、ピクニックに行こう。|If it ___ sunny tomorrow, let's go on a picnic.|is|will be/was/be|条件の副詞節では未来のことも現在形。`,
    `私は3年間ずっと英語を勉強している。|I have ___ studying English for three years.|been|be/being/was|現在完了進行形 have been 〜ing。`,
    `ロンドンに行ったことがありますか。|Have you ever ___ to London?|been|gone/went/go|have been to「〜に行ったことがある」。`
  ], [
    `彼が戻ってくるまでここで待ちます。|I will wait here until he comes back.|時の副詞節の中は現在形。`,
    `私は子どものころからずっと彼を知っている。|I have known him since I was a child.`,
    `私が駅に着いたとき、電車はもう出てしまっていた。|The train had already left when I arrived at the station.|過去完了。`
  ]);

  // ---------- 助動詞 ----------
  U('h-e-aux', '助動詞＋have＋過去分詞は「過去のことへの推量・後悔」だよ…', [
    `He ___ be sick. He looks pale.|must|can't/needn't/shouldn't|彼は具合が悪いにちがいない。顔色が悪い。|must「〜にちがいない」。`,
    `She ___ be Mary. Mary is in Paris now.|can't|must/should/will|彼女がメアリーのはずがない。メアリーは今パリにいる。|can't「〜のはずがない」。`,
    `You ___ have seen him yesterday. He was in the hospital.|can't|must/should/would|昨日彼を見たはずがない。彼は入院していた。|can't have＋過去分詞「〜したはずがない」。`,
    `The ground is wet. It ___ have rained last night.|must|can't/should/needn't|地面がぬれている。昨夜雨が降ったにちがいない。|must have＋過去分詞「〜したにちがいない」。`,
    `You ___ have studied harder. Then you would have passed.|should|must/can/would|もっと勉強すべきだったのに。そうすれば合格していただろう。|should have＋過去分詞「〜すべきだったのに（しなかった）」。`,
    `You ___ have bought it. I already had one.|needn't|mustn't/can't/won't|それを買う必要はなかったのに。もう持っていたよ。|need not have＋過去分詞「〜する必要はなかったのに」。`,
    `You ___ not park here.|must|need/have/will|ここに駐車してはいけない。|must not「〜してはいけない（禁止）」。`,
    `You ___ to see a doctor.|ought|should/must/can|医者にみてもらうべきだ。|ought to＋原形「〜すべきだ」。`,
    `You ___ better go home now.|had|would/should/have|もう家に帰ったほうがいい。|had better＋原形「〜したほうがよい」。`,
    `You had better ___ late again.|not be|be not/don't be/not to be|二度と遅刻しないほうがいい。|had better の否定は had better not＋原形。`,
    `I ___ rather stay home than go out.|would|had/should/will|出かけるより家にいたい。|would rather A than B「B するより A したい」。`,
    `We used ___ in this town.|to live|living/live/lived|私たちは以前この町に住んでいた。|used to＋原形「以前は〜だった（今はちがう）」。`,
    `I'm used to ___ up early.|getting|get/got/be getting|私は早起きに慣れている。|be used to 〜ing「〜することに慣れている」。to は前置詞。`,
    `He ___ often go fishing when he was young.|would|used/should/must|彼は若いころ、よく釣りに行ったものだ。|would (often)「よく〜したものだ（過去の習慣）」。`,
    `You ___ well be right.|may|must/should/can|あなたはたぶん正しいだろう。|may well「たぶん〜だろう／〜するのももっともだ」。`,
    `You might as ___ throw your money away as lend it to him.|well|good/much/soon|彼に金を貸すくらいなら、捨てたほうがましだ。|might as well A as B「B するくらいなら A したほうがましだ」。`,
    `I cannot ___ laughing at his joke.|help|stop to/avoid to/keep|彼の冗談に笑わずにはいられない。|cannot help 〜ing「〜せずにはいられない」。`,
    `You cannot be too ___ when you drive.|careful|carefully/care/caring|運転するときは、いくら注意してもしすぎることはない。|cannot … too 〜「いくら〜してもしすぎることはない」。`,
    `It is necessary that he ___ there.|go|going/went/will go|彼がそこに行くことが必要だ。|必要・提案などを表す that 節では、should＋原形か原形を使う。`,
    `She suggested that we ___ a break.|take|took/taking/will take|彼女は私たちが休憩をとることを提案した。|suggest that S (should)＋原形。`,
    `Shall ___ dance?|we|you/they/us|踊りましょうか。|Shall we 〜?「（いっしょに）〜しましょうか」。`,
    `___ you mind opening the window?|Would|Shall/May/Must|窓を開けていただけませんか。|Would you mind 〜ing?「〜していただけませんか」。`
  ], [
    `もっと早く起きるべきだった。|I should have ___ up earlier.|got,gotten|get/getting/to get|should have＋過去分詞。`,
    `彼は家にいるにちがいない。|He ___ be at home.|must|can't/may/should|must「〜にちがいない」。`,
    `傘を持って行ったほうがいい。|You had ___ take an umbrella.|better|best/good/well|had better＋原形。`,
    `私は以前、この川でよく泳いだものだ。|I ___ to swim in this river.|used|use/using/was used|used to＋原形。`,
    `彼がそんなことを言ったはずがない。|He can't ___ said such a thing.|have|has/had/be|can't have＋過去分詞。`
  ], [
    `彼女は試験に合格したにちがいない。|She must have passed the exam.|must have＋過去分詞。`,
    `暗くなる前に帰ったほうがいい。|You had better go home before it gets dark.|had better＋原形。`,
    `あなたが駅で彼を見たはずがない。|You cannot have seen him at the station.|cannot have＋過去分詞。`
  ]);

  // ---------- 受動態 ----------
  U('h-e-pass', '「〜される」は be＋過去分詞。by 以外の前置詞にも注意…', [
    `This temple ___ in the 8th century.|was built|built/has built/is building|この寺は8世紀に建てられた。|受動態 be＋過去分詞。`,
    `English ___ in many countries.|is spoken|speaks/is speaking/has spoken|英語は多くの国で話されている。`,
    `The bridge ___ now.|is being repaired|is repairing/has repaired/repairs|その橋は今修理されているところだ。|進行形の受動態 be being＋過去分詞。`,
    `The work ___ by tomorrow.|will be finished|will finish/is finishing/finishes|その仕事は明日までに仕上げられるだろう。|助動詞の受動態 will be＋過去分詞。`,
    `The letter ___ already.|has been sent|has sent/was sending/is sending|その手紙はすでに送られた。|完了形の受動態 have been＋過去分詞。`,
    `I was spoken ___ by a stranger.|to|by/with/at|私は見知らぬ人に話しかけられた。|speak to の受動態 → be spoken to by。`,
    `The baby was taken care ___ by her aunt.|of|for/with/to|その赤ちゃんはおばに世話をされた。|take care of の受動態 → be taken care of by。`,
    `He was seen ___ the building.|to enter|enter/entered/to entering|彼はその建物に入るところを見られた。|知覚動詞の受動態では原形が to 不定詞になる。`,
    `She was made ___ the work alone.|to do|do/doing/done|彼女は一人でその仕事をさせられた。|使役 make の受動態 → be made to do。`,
    `The mountain is covered ___ snow.|with|by/of/from|その山は雪でおおわれている。|be covered with 〜。`,
    `I was surprised ___ the news.|at|of/in/with|私はその知らせに驚いた。|be surprised at 〜。`,
    `He is known ___ everyone in this town.|to|with/for/as|彼はこの町のみんなに知られている。|be known to 〜「〜に知られている」。`,
    `This city is known ___ its beautiful temples.|for|to/as/by|この町は美しい寺で有名だ。|be known for 〜「〜で有名だ」。`,
    `Wine is made ___ grapes.|from|of/by/into|ワインはぶどうから作られる。|原料（形が変わる）は be made from。`,
    `This desk is made ___ wood.|of|from/by/with|この机は木でできている。|材料（見た目に残る）は be made of。`,
    `Many people were ___ in the accident.|injured|injuring/injure/injury|その事故で多くの人がけがをした。|be injured「けがをする」。`,
    `The meeting was put ___ because of the storm.|off|out/up/on|嵐のため会議は延期された。|put off「延期する」の受動態。`,
    `It is said ___ he is a genius.|that|what/which/as|彼は天才だと言われている。|It is said that 〜「〜と言われている」。`,
    `He is said ___ rich when he was young.|to have been|to be/being/that he was|彼は若いころ金持ちだったと言われている。|S is said to have＋過去分詞（述語より前のこと）。`,
    `By whom ___ this picture painted?|was|did/has/is being|この絵はだれによって描かれたのですか。|By whom was 〜 done?`,
    `I got my wallet ___ on the train.|stolen|steal/stealing/to steal|私は電車で財布を盗まれた。|get（have）＋O＋過去分詞「O を〜される（被害）」。`
  ], [
    `この本は多くの人に読まれている。|This book is ___ by many people.|read|reading/reads/readed|受動態。read の過去分詞は read。`,
    `その部屋は毎日掃除される。|The room is ___ every day.|cleaned|clean/cleaning/cleans|受動態 be＋過去分詞。`,
    `その窓はだれかに割られた。|The window was ___ by someone.|broken|broke/breaking/break|break - broke - broken。`,
    `このカメラは日本で作られた。|This camera was ___ in Japan.|made|make/making/maked|make - made - made。`,
    `彼はみんなに笑われた。|He was laughed ___ by everyone.|at|to/of/by|laugh at の受動態 → be laughed at by。`
  ], [
    `この歌は世界中で愛されている。|This song is loved all over the world.`,
    `その会議は来週開かれる予定だ。|The meeting will be held next week.|助動詞の受動態 will be＋過去分詞。`,
    `その少女は祖母に育てられた。|The girl was brought up by her grandmother.|bring up の受動態。`
  ]);

  // ---------- 不定詞 ----------
  U('h-e-inf', '名詞的・形容詞的・副詞的のどの用法かを考えよう…', [
    `It is important ___ every day.|to exercise|exercise/exercised/for exercise|毎日運動することは大切だ。|形式主語 It … to 〜。`,
    `It is difficult ___ me to solve this problem.|for|of/to/with|私がこの問題を解くのは難しい。|不定詞の意味上の主語は for＋人。`,
    `It is kind ___ you to help me.|of|for/to/by|手伝ってくれるなんて親切ですね。|人の性質を表す形容詞のときは of＋人。`,
    `I have a lot of homework ___.|to do|doing/done/do|私にはやるべき宿題がたくさんある。|形容詞的用法。`,
    `She went to the library ___ some books.|to borrow|borrowing/borrow/borrowed|彼女は本を借りるために図書館に行った。|副詞的用法（目的）。`,
    `I was glad ___ the news.|to hear|hearing/heard/hear|その知らせを聞いてうれしかった。|副詞的用法（感情の原因）。`,
    `He grew up ___ a famous pianist.|to be|being/be/been|彼は成長して有名なピアニストになった。|副詞的用法（結果）。`,
    `I don't know what ___.|to do|doing/do/done|何をすればよいかわからない。|疑問詞＋to 不定詞。`,
    `Please tell me how ___ to the station.|to get|getting/get/got|駅への行き方を教えてください。|how to 〜「〜のしかた」。`,
    `He seems ___ ill yesterday.|to have been|to be/being/was|彼は昨日具合が悪かったようだ。|完了不定詞 to have＋過去分詞（述語より前のこと）。`,
    `She seems ___ happy now.|to be|to have been/being/is|彼女は今幸せそうだ。|seem to＋原形。`,
    `This box is too heavy for me ___.|to carry|carrying/carry/carried|この箱は重すぎて私には運べない。|too 〜 to …「…するには〜すぎる」。`,
    `He is rich enough ___ a house.|to buy|buying/buy/for buying|彼は家を買えるほど金持ちだ。|〜 enough to …「…できるほど〜」。`,
    `Be careful not ___ a cold.|to catch|catching/catch/to catching|かぜをひかないように気をつけて。|不定詞の否定は not to 〜。`,
    `I got up early in order ___ the first train.|to catch|catching/catch/for catching|始発電車に乗るために早起きした。|in order to 〜「〜するために」。`,
    `He worked hard so as ___ his family.|to support|support/supporting/supported|彼は家族を養うために懸命に働いた。|so as to 〜「〜するために」。`,
    `I want you ___ me.|to help|help/helping/helped|あなたに手伝ってほしい。|want＋O＋to 不定詞。`,
    `My mother told me not ___ out at night.|to go|going/go/went|母は私に夜外出しないように言った。|tell＋O＋not to 〜。`,
    `To tell the ___, I don't like him.|truth|true/fact/real|実を言うと、私は彼が好きではない。|独立不定詞 to tell the truth「実を言うと」。`,
    `___ say nothing of English, he can speak French.|To|For/With/In|英語は言うまでもなく、彼はフランス語も話せる。|to say nothing of 〜「〜は言うまでもなく」。`,
    `He is the last person ___ such a thing.|to do|doing/does/did|彼はそんなことを最もしそうにない人だ。|the last 人 to 〜「最も〜しそうにない人」。`,
    `I found it easy ___ the book.|to read|reading/read/for reading|その本を読むのは簡単だとわかった。|形式目的語 it … to 〜。`,
    `He was about ___ when the phone rang.|to leave|leaving/leave/left|電話が鳴ったとき、彼はちょうど出かけるところだった。|be about to 〜「まさに〜しようとしている」。`,
    `You are ___ finish this by noon.|to|going/will/must to|正午までにこれを終えなければならない。|be to 不定詞（義務・予定・可能など）。`
  ], [
    `彼女は医者になるために一生懸命勉強した。|She studied hard ___ become a doctor.|to,in order to,so as to|for/become/becoming|目的を表す不定詞。`,
    `何か飲むものをください。|Please give me something ___ drink.|to|for/of/in|形容詞的用法。`,
    `どこに行けばよいか教えてください。|Please tell me where ___ go.|to|I/for/can|疑問詞＋to 不定詞。`,
    `英語を話すのは楽しい。|It is fun ___ speak English.|to|for/of/that|形式主語 It … to 〜。`,
    `その知らせを聞いて悲しかった。|I was sad ___ hear the news.|to|for/of/that|感情の原因を表す不定詞。`
  ], [
    `私が毎朝走るのは簡単ではない。|It is not easy for me to run every morning.|It is … for 人 to 〜。`,
    `彼はそれを知らないふりをした。|He pretended not to know it.|不定詞の否定は not to 〜。`,
    `彼女は親切にも私を手伝ってくれた。|She was kind enough to help me.|〜 enough to …。`
  ]);

  // ---------- 動名詞 ----------
  U('h-e-ger', '動名詞をとる動詞（enjoy・finish・mind など）を思い出そう…', [
    `I enjoyed ___ with you.|talking|to talk/talk/talked|あなたと話して楽しかった。|enjoy は動名詞を目的語にとる。`,
    `He finished ___ the report.|writing|to write/write/written|彼は報告書を書き終えた。|finish 〜ing。`,
    `I want ___ abroad.|to study|studying/study/studied|留学したい。|want は不定詞を目的語にとる。`,
    `Would you mind ___ the window?|closing|to close/close/closed|窓を閉めていただけませんか。|mind 〜ing。`,
    `I remember ___ him at the party.|meeting|to meet/meet/met|パーティーで彼に会ったことを覚えている。|remember 〜ing「（過去に）〜したことを覚えている」。`,
    `Remember ___ this letter.|to send|sending/send/sent|忘れずにこの手紙を出してね。|remember to 〜「（これから）忘れずに〜する」。`,
    `I forgot ___ my homework.|to bring|bringing/bring/brought|宿題を持ってくるのを忘れた。|forget to 〜「〜し忘れる」。`,
    `He stopped ___ for his health.|smoking|to smoke/smoke/smoked|彼は健康のためにたばこをやめた。|stop 〜ing「〜するのをやめる」。`,
    `He stopped ___ a picture.|to take|taking/take/took|彼は写真を撮るために立ち止まった。|stop to 〜「〜するために立ち止まる」。`,
    `I tried ___ the door, but it was locked.|to open|opening/open/opened|ドアを開けようとしたが、鍵がかかっていた。|try to 〜「〜しようとする」。`,
    `I'm sorry for ___ late.|being|be/to be/been|遅れてすみません。|前置詞のあとは動名詞。`,
    `I look forward to ___ you.|seeing|see/seen/saw|お会いできるのを楽しみにしています。|look forward to 〜ing。to は前置詞。`,
    `I don't like ___ treated like a child.|being|be/been/to being|子どもあつかいされるのは好きではない。|動名詞の受動態 being＋過去分詞。`,
    `I'm proud of my father ___ a doctor.|being|be/is/to be|父が医者であることを誇りに思う。|動名詞の意味上の主語（my father）。`,
    `She is proud of ___ won the prize.|having|have/had/to have|彼女はその賞をとったことを誇りに思っている。|完了動名詞 having＋過去分詞（述語より前のこと）。`,
    `Do you mind ___ smoking here?|my|I/mine/for me|ここでたばこを吸ってもかまいませんか。|動名詞の意味上の主語は所有格（または目的格）。`,
    `It is no use ___ over spilt milk.|crying|to cry/cry/cried|こぼれたミルクを嘆いてもむだだ（覆水盆に返らず）。|It is no use 〜ing「〜してもむだだ」。`,
    `There is no ___ what will happen.|telling|tell/to tell/told|何が起こるかわからない。|There is no 〜ing「〜することはできない」。`,
    `I feel like ___ out tonight.|going|to go/go/went|今夜は出かけたい気分だ。|feel like 〜ing「〜したい気がする」。`,
    `This book is worth ___.|reading|to read/read/being read|この本は読む価値がある。|be worth 〜ing「〜する価値がある」。`,
    `On ___ the news, she began to cry.|hearing|hear/heard/to hear|その知らせを聞くとすぐに、彼女は泣き出した。|on 〜ing「〜するとすぐに」。`,
    `He is busy ___ for the exam.|preparing|to prepare/prepare/prepared|彼は試験の準備で忙しい。|be busy 〜ing「〜するのに忙しい」。`,
    `He gave up ___ to be a pilot.|trying|to try/try/tried|彼はパイロットになろうとするのをあきらめた。|give up 〜ing。`,
    `She avoided ___ his eyes.|meeting|to meet/meet/met|彼女は彼と目を合わせるのを避けた。|avoid 〜ing。`
  ], [
    `英語を話すことは簡単ではない。|___ English is not easy.|Speaking,To speak|Speak/Spoke/Spoken|動名詞（または不定詞）が主語。`,
    `雨がやんだ。|It stopped ___.|raining|to rain/rain/rained|stop 〜ing「〜するのをやめる」。`,
    `彼は何も言わずに出て行った。|He left without ___ anything.|saying|say/to say/said|前置詞のあとは動名詞。`,
    `テニスをするのはどうですか。|How about ___ tennis?|playing|play/to play/played|How about 〜ing?`,
    `私は早起きに慣れている。|I am used to ___ up early.|getting|get/got/gotten|be used to 〜ing。`
  ], [
    `あなたに会えるのを楽しみにしています。|I am looking forward to seeing you.|look forward to 〜ing。`,
    `彼女は私にさよならを言わずに去った。|She left without saying goodbye to me.`,
    `その映画は見る価値がある。|The movie is worth watching.|be worth 〜ing。`
  ]);

  // ---------- 分詞 ----------
  U('h-e-part', '「〜している」は現在分詞、「〜された」は過去分詞…', [
    `Look at the ___ baby.|sleeping|slept/sleep/to sleep|眠っている赤ちゃんを見て。|現在分詞「〜している」。`,
    `I have a car ___ in Germany.|made|making/make/to make|私はドイツ製の車を持っている。|過去分詞「〜された」。`,
    `The boy ___ with a dog is my brother.|playing|played/plays/to playing|犬と遊んでいる少年は私の弟だ。|分詞の後置修飾。`,
    `The game was very ___.|exciting|excited/excite/excitement|その試合はとてもわくわくするものだった。|exciting「（人を）わくわくさせる」。`,
    `I was ___ at the result.|disappointed|disappointing/disappoint/disappointment|私はその結果にがっかりした。|disappointed「（人が）がっかりした」。`,
    `She sat ___ by her children.|surrounded|surrounding/surround/to surround|彼女は子どもたちに囲まれて座っていた。|SVC の C に分詞（受け身の意味 → 過去分詞）。`,
    `He kept me ___ for an hour.|waiting|waited/wait/to wait|彼は私を1時間待たせた。|keep＋O＋〜ing「O を〜させておく」。`,
    `___ along the street, I met an old friend.|Walking|Walked/To walk/Walk|通りを歩いていると、旧友に会った。|分詞構文（時）。`,
    `___ from a distance, the rock looks like a face.|Seen|Seeing/See/To see|遠くから見ると、その岩は顔のように見える。|受け身の意味の分詞構文は過去分詞で始める。`,
    `___ what to do, I asked for help.|Not knowing|Knowing not/Don't know/Not known|何をしたらよいかわからなかったので、助けを求めた。|分詞構文の否定は not を分詞の前に置く。`,
    `___ finished my work, I went home.|Having|Being/Had/To have|仕事を終えたので、家に帰った。|完了形の分詞構文 Having＋過去分詞。`,
    `It ___ fine, we went on a picnic.|being|was/been/is|天気がよかったので、ピクニックに行った。|独立分詞構文（分詞の意味上の主語 it を残す）。`,
    `___ speaking, he is a good student.|Generally|General/Generalize/Generalized|一般的に言えば、彼はよい生徒だ。|慣用的な分詞構文 generally speaking。`,
    `He was listening to music with his eyes ___.|closed|closing/close/to close|彼は目を閉じて音楽を聞いていた。|付帯状況 with＋O＋過去分詞。`,
    `Don't talk with your mouth ___.|full|filling/fill/to fill|口にものを入れたまま話してはいけない。|with＋O＋形容詞。`,
    `She was standing with her arms ___.|folded|folding/fold/to fold|彼女は腕を組んで立っていた。|with＋O＋過去分詞。`,
    `I heard my name ___.|called|calling/call/to call|自分の名前が呼ばれるのが聞こえた。|知覚動詞＋O＋過去分詞（O が〜される）。`,
    `Do you know the language ___ in Brazil?|spoken|speaking/speaks/to speak|ブラジルで話されている言語を知っていますか。|過去分詞の後置修飾。`,
    `The ___ window was repaired.|broken|breaking/broke/break|割れた窓は修理された。|過去分詞の前置修飾。`,
    `All things ___, the plan was a success.|considered|considering/consider/to consider|すべてを考慮すると、その計画は成功だった。|all things considered「すべてを考慮すると」。`,
    `Judging ___ his accent, he is from Osaka.|from|at/with/of|なまりから判断すると、彼は大阪出身だ。|judging from 〜「〜から判断すると」。`,
    `He came ___ into the room.|running|ran/run/to run|彼は部屋に走って入ってきた。|come 〜ing「〜しながら来る」。`
  ], [
    `英語で書かれた手紙|a letter ___ in English|written|writing/wrote/write|過去分詞の後置修飾。`,
    `あそこで歌っている少女はだれですか。|Who is the girl ___ over there?|singing|sung/sing/sang|現在分詞の後置修飾。`,
    `私はその知らせに驚いた。|I was ___ at the news.|surprised|surprising/surprise/surprises|surprised「（人が）驚いた」。`,
    `左に曲がると、病院が見えます。|___ left, you will see the hospital.|Turning|Turned/Turns/To turned|分詞構文（条件）。`,
    `彼は足を組んで座っていた。|He sat with his legs ___.|crossed|crossing/cross/crosses|with＋O＋過去分詞。`
  ], [
    `窓を開けたまま寝てはいけない。|Don't sleep with the window open.|with＋O＋形容詞。`,
    `公園で走っている少年は私の弟だ。|The boy running in the park is my brother.|現在分詞の後置修飾。`,
    `私は庭で本を読みながら座っていた。|I sat reading a book in the garden.|SVC の C に現在分詞。`
  ]);

  // ---------- 関係詞 ----------
  U('h-e-rel', '先行詞は人か物か、空所のあとに主語・目的語が欠けているかを見よう…', [
    `I have a friend ___ lives in Canada.|who|which/whose/whom|私にはカナダに住んでいる友だちがいる。|先行詞が人で主格 → who。`,
    `This is the book ___ I bought yesterday.|which|who/whose/what|これは私が昨日買った本だ。|先行詞が物で目的格 → which（that）。`,
    `I know a girl ___ father is a pilot.|whose|who/which/that|お父さんがパイロットである少女を知っている。|所有格 → whose。`,
    `___ he said is true.|What|That/Which/Who|彼が言ったことは本当だ。|what＝the thing(s) which。先行詞をふくむ。`,
    `This is the house ___ I was born.|where|which/when/what|これは私が生まれた家だ。|場所の関係副詞 where。`,
    `This is the house ___ I was born in.|which|where/when/what|これは私が生まれた家だ。|前置詞 in の目的語 → 関係代名詞 which。`,
    `I remember the day ___ we first met.|when|where/which/what|私たちが初めて会った日を覚えている。|時の関係副詞 when。`,
    `That is the reason ___ I was late.|why|which/what/where|それが私が遅れた理由だ。|理由の関係副詞 why。`,
    `This is ___ he solved the problem.|how|what/which/the way how|このようにして彼はその問題を解いた。|how（＝the way）。the way how とは言わない。`,
    `He said nothing, ___ made her angry.|which|that/what/it|彼は何も言わなかったが、そのことが彼女を怒らせた。|非制限用法の which は前の文全体を先行詞にできる。that は非制限用法で使えない。`,
    `The man ___ I talked with was kind.|whom|whose/what/which|私が話した男性は親切だった。|前置詞の目的語（人）→ whom（who・that も可）。`,
    `The man with ___ I talked was kind.|whom|who/that/which|私が話した男性は親切だった。|前置詞の直後には whom を使う（who・that は不可）。`,
    `You can take ___ you like.|whatever|whenever/however/wherever|好きなものは何でも取っていいよ。|複合関係代名詞 whatever「〜するものは何でも」。`,
    `___ hard you try, you can't finish it in a day.|However|Whatever/Whenever/Whoever|どんなに頑張っても、1日では終えられない。|However＋形容詞・副詞「どんなに〜しても」。`,
    `___ comes first will get the prize.|Whoever|Whatever/Whichever/Whenever|最初に来た人はだれでも賞をもらえる。|whoever「〜する人はだれでも」。`,
    `You can visit us ___ you like.|whenever|whatever/whoever/however|いつでも好きなときに訪ねてきていいよ。|whenever「〜するときはいつでも」。`,
    `He is not ___ he used to be.|what|which/that/who|彼は昔の彼ではない。|what S used to be「昔の S」。`,
    `This is the most beautiful place ___ I have ever visited.|that|what/where/whose|ここは私が今まで訪れた中で最も美しい場所だ。|visited の目的語なので関係代名詞。最上級の先行詞には that がよく使われる。`,
    `Kyoto, ___ I visited last year, is a beautiful city.|which|where/that/what|京都は、私が昨年訪れたのだが、美しい町だ。|visit の目的語なので which。非制限用法で that は使えない。`,
    `Kyoto, ___ I stayed for a week, is a beautiful city.|where|which/that/what|京都は、私が1週間滞在したのだが、美しい町だ。|stay は自動詞なので関係副詞 where。`,
    `He is a man ___ I believe is honest.|who|whom/which/whose|彼は、私が正直だと信じている人だ。|I believe をはさんでも、is の主語なので who。`
  ], [
    `私には英語を上手に話す姉がいる。|I have a sister ___ speaks English well.|who,that|which/whose/whom|主格の関係代名詞 who（that）。`,
    `これは私がずっとほしかったカメラだ。|This is the camera ___ I have wanted for a long time.|which,that|who/whose/what|目的格の関係代名詞 which（that）。`,
    `あなたに必要なのは休息だ。|___ you need is a rest.|What|Which/That/Who|what「〜もの・こと」。`,
    `ここは私たちがよく遊んだ公園だ。|This is the park ___ we often played.|where|which/when/what|関係副詞 where。`,
    `屋根が赤い家が見えますか。|Can you see the house ___ roof is red?|whose|which/that/what|所有格 whose。`
  ], [
    `これは私の父が作ったいすだ。|This is the chair which my father made.|目的格の関係代名詞。`,
    `彼が言ったことは本当ではなかった。|What he said was not true.|what＝the thing which。`,
    `私は彼が生まれた町を訪れた。|I visited the town where he was born.|関係副詞 where。`
  ]);

  // ---------- 比較 ----------
  U('h-e-comp', '原級・比較級・最上級と、比較の慣用表現を思い出そう…', [
    `This bag is ___ than that one.|lighter|light/lightest/more light|このかばんはあのかばんより軽い。|比較級＋than。`,
    `He is the ___ student in our class.|tallest|taller/tall/most tall|彼は私たちのクラスで一番背が高い生徒だ。|the＋最上級。`,
    `This question is ___ difficult than that one.|more|much/most/very|この問題はあの問題より難しい。|長い形容詞は more＋原級。`,
    `My room is ___ larger than yours.|much|very/more/most|私の部屋はあなたの部屋よりずっと広い。|比較級の強調は much・far・even など。very は使えない。`,
    `She is as ___ as her mother.|tall|taller/tallest/more tall|彼女は母親と同じくらいの背の高さだ。|as＋原級＋as。`,
    `This room is three times as ___ as that one.|large|larger/largest/more large|この部屋はあの部屋の3倍の広さだ。|倍数＋as＋原級＋as。`,
    `He is not so ___ as he looks.|old|older/oldest/more old|彼は見かけほど年をとっていない。|not so（as）＋原級＋as「〜ほど…でない」。`,
    `Please answer as soon as ___.|possible|possibly/possibility/you possible|できるだけ早く答えてください。|as 〜 as possible「できるだけ〜」。`,
    `The ___ you practice, the better you will play.|more|most/much/many|練習すればするほど、上手になる。|The＋比較級 〜, the＋比較級 …「〜すればするほど…」。`,
    `It is getting ___.|colder and colder|cold and cold/coldest and coldest/more and more cold|ますます寒くなっている。|比較級 and 比較級「ますます〜」。`,
    `Tokyo is larger than ___ other city in Japan.|any|all/every/some|東京は日本のほかのどの都市よりも大きい。|比較級＋than any other＋単数名詞（最上級の意味）。`,
    `___ other mountain in Japan is as high as Mt. Fuji.|No|Any/All/Not|日本のほかのどの山も富士山ほど高くない。|No other＋単数名詞＋as＋原級＋as（最上級の意味）。`,
    `Mt. Fuji is the highest mountain ___ Japan.|in|of/at/among|富士山は日本で一番高い山だ。|最上級の範囲：場所・集団は in。`,
    `He is the youngest ___ the five.|of|in/at/than|彼は5人の中で一番若い。|最上級の範囲：複数の人・物は of。`,
    `This is ___ the best movie I have ever seen.|by far|very/more/so|これは今まで見た中でずば抜けて最高の映画だ。|最上級の強調は by far・much など。`,
    `I prefer tea ___ coffee.|to|than/from/over than|私はコーヒーより紅茶が好きだ。|prefer A to B。than は使わない。`,
    `He is superior ___ me in math.|to|than/from/for|彼は数学で私より優れている。|superior to 〜（than は使わない）。`,
    `I have no ___ than 1,000 yen.|more|less/most/much|私は千円しか持っていない。|no more than＝only「〜しか」。`,
    `He has no ___ than ten cars.|less|more/most/much|彼は10台もの車を持っている。|no less than＝as many（much）as「〜も」。`,
    `She is ___ a singer than an actress.|more|much/most/better|彼女は女優というよりむしろ歌手だ。|more A than B「B というよりむしろ A」。`,
    `He can't swim, ___ less run a marathon.|much|more/very/even|彼は泳げない、ましてマラソンなど走れない。|much（still）less「まして〜ない」。`,
    `This is the ___ interesting book that I have ever read.|most|more/much/very|これは今まで読んだ中で最もおもしろい本だ。|the most＋原級。`
  ], [
    `私の兄は私より3歳年上だ。|My brother is three years ___ than I.|older|elder/old/oldest|差を表す語句は比較級の前に置く。`,
    `これは世界で一番長い川だ。|This is the ___ river in the world.|longest|longer/long/most long|最上級。`,
    `できるだけゆっくり話してください。|Please speak as slowly as ___.|possible,you can|possibly/can/able|as 〜 as possible（as you can）。`,
    `彼は私ほど速く走れない。|He can't run as ___ as I.|fast|faster/fastest/more fast|not as＋原級＋as。`,
    `早ければ早いほどよい。|The sooner, the ___.|better|good/best/well|The＋比較級, the＋比較級。`
  ], [
    `この本はあの本の2倍の厚さだ。|This book is twice as thick as that one.|倍数＋as＋原級＋as。`,
    `彼女はクラスのほかのどの生徒よりも速く走る。|She runs faster than any other student in her class.|比較級＋than any other＋単数名詞。`,
    `健康ほど大切なものはない。|Nothing is more important than health.|Nothing is＋比較級＋than 〜（最上級の意味）。`
  ]);

  // ---------- 仮定法 ----------
  U('h-e-subj', '仮定法は「時制を1つ過去にずらす」。今のこと→過去形、過去のこと→過去完了…', [
    `If I ___ rich, I would buy a big house.|were|am/will be/had been|もし私が金持ちなら、大きな家を買うのに。|仮定法過去：If S＋過去形（be は were）, S would＋原形。`,
    `If I had known the truth, I ___ you.|would have told|would tell/will tell/had told|もし真実を知っていたら、あなたに話していただろう。|仮定法過去完了：If S had＋過去分詞, S would have＋過去分詞。`,
    `If I ___ the bus, I would have arrived on time.|had caught|caught/have caught/would catch|もしバスに間に合っていたら、時間通りに着いていただろう。|仮定法過去完了。`,
    `I wish I ___ a bird.|were|am/will be/have been|鳥だったらいいのに。|I wish＋仮定法過去（今の願望）。`,
    `I wish I ___ harder when I was young.|had studied|studied/have studied/would study|若いころもっと勉強していたらよかったのに。|I wish＋仮定法過去完了（過去への後悔）。`,
    `He talks as if he ___ everything.|knew|has known/had known/will know|彼はまるで何でも知っているかのように話す。|as if＋仮定法過去。`,
    `She looked as if she ___ a ghost.|had seen|saw/sees/has seen|彼女はまるで幽霊でも見たかのような顔をしていた。|as if＋仮定法過去完了（それより前のこと）。`,
    `If it ___ for your help, I couldn't finish the work.|were not|is not/had not been/was being|もしあなたの助けがなければ、その仕事は終えられないだろう。|If it were not for 〜「もし〜がなければ」。`,
    `If it had not ___ for his advice, I would have failed.|been|be/being/was|もし彼の助言がなかったら、私は失敗していただろう。|If it had not been for 〜「もし〜がなかったら」。`,
    `___ your help, I couldn't have succeeded.|Without|Unless/If/Except|あなたの助けがなければ、成功できなかっただろう。|Without 〜（＝But for 〜）。`,
    `___ I you, I wouldn't do that.|Were|If/Am/Had|もし私があなたなら、そんなことはしないだろう。|if の省略による倒置：Were I you＝If I were you。`,
    `___ I known that, I would have helped you.|Had|If/Have/Did|それを知っていたら、手伝ったのに。|Had I known＝If I had known。`,
    `It's time you ___ to bed.|went|go/will go/had gone|もう寝る時間だよ。|It's time＋仮定法過去「もう〜してよいころだ」。`,
    `If you ___ win the lottery, what would you do?|were to|are/will/had|万一宝くじに当たったら、どうしますか。|If S were to 〜（実現の可能性が低い仮定）。`,
    `If you ___ need help, please call me.|should|would/were/had|万一助けが必要なら、電話してください。|If S should 〜「万一〜なら」。`,
    `If I had taken the medicine last night, I ___ better now.|would feel|would have felt/will feel/felt|昨夜その薬を飲んでいたら、今ごろ気分がよいだろうに。|if 節は過去完了、主節は would＋原形（今のこと）。`,
    `I would rather you ___ home now.|went|go/will go/have gone|あなたには今、家に帰ってほしいのだが。|would rather＋S＋仮定法過去。`,
    `A wise man ___ not do such a thing.|would|will/does/had|賢い人ならそんなことはしないだろう。|主語に「もし〜なら」の意味がふくまれている。`,
    `If only I ___ more time!|had|have/will have/had had|もっと時間があればなあ。|If only＋仮定法過去（＝I wish）。`,
    `Suppose you ___ a million yen, what would you buy?|had|have/will have/would have|100万円あるとしたら、何を買う？|Suppose（that）〜＝If 〜。`
  ], [
    `もし私があなたなら、彼に謝るだろう。|If I ___ you, I would apologize to him.|were|had/am/be|仮定法過去（be 動詞は were）。`,
    `空を飛べたらいいのに。|I wish I ___ fly.|could|can/will/may|I wish＋仮定法過去。`,
    `もし雨が降らなかったら、試合に勝っていただろう。|If it had not rained, we would ___ won the game.|have|had/has/be|仮定法過去完了。`,
    `彼はまるで王様のようにふるまう。|He behaves as ___ he were a king.|if,though|so/like/that|as if（as though）＋仮定法過去。`,
    `水がなければ、何も生きられない。|___ water, nothing could live.|Without,But for|With/Unless/Except|Without 〜＝If it were not for 〜。`
  ], [
    `時間があれば、あなたを手伝うのに。|I would help you if I had time.|仮定法過去。`,
    `彼女の電話番号を知っていればなあ。|I wish I knew her phone number.|I wish＋仮定法過去。`,
    `彼はまるで何事もなかったかのように話した。|He talked as if nothing had happened.|as if＋仮定法過去完了。`
  ]);

  // ---------- 否定・疑問・話法 ----------
  U('h-e-neg', '部分否定・準否定語・付加疑問・間接疑問の語順に注意…', [
    `Not ___ students like math.|all|every/any/each|すべての生徒が数学を好きなわけではない。|部分否定 not all。`,
    `I don't ___ agree with you.|always|never/ever/seldom|私はいつもあなたに賛成するわけではない。|部分否定 not always「いつも〜とは限らない」。`,
    `Rich people are not ___ happy.|necessarily|never/hardly/any|金持ちが必ずしも幸せとは限らない。|not necessarily「必ずしも〜とは限らない」。`,
    `I ___ know what to say.|hardly|hard/almost/nearly|何と言えばよいかほとんどわからない。|hardly「ほとんど〜ない」（準否定語）。`,
    `He ___ goes out on weekends.|seldom|always/often/usually|彼は週末にめったに外出しない。|seldom・rarely「めったに〜ない」。`,
    `There were ___ people in the park.|few|a few/little/a little|公園にはほとんど人がいなかった。|few＋数えられる名詞「ほとんどない」。`,
    `I have ___ money left.|little|few/a few/many|お金がほとんど残っていない。|little＋数えられない名詞「ほとんどない」。`,
    `She is a teacher, ___ she?|isn't|is/doesn't/wasn't|彼女は先生ですよね。|付加疑問：肯定文には否定の付加疑問。`,
    `You don't like cats, ___ you?|do|don't/are/aren't|あなたはネコが好きではないよね。|否定文には肯定の付加疑問。`,
    `Let's go shopping, ___ we?|shall|will/don't/do|買い物に行きましょうよ。|Let's 〜, shall we?`,
    `Open the window, ___ you?|will|shall/do/are|窓を開けてくれますか。|命令文の付加疑問は will you?`,
    `Do you know ___?|where he lives|where does he live/where lives he/does he live where|彼がどこに住んでいるか知っていますか。|間接疑問は「疑問詞＋S＋V」の語順。`,
    `___ do you think he is?|Who|Do/Does/If|彼はだれだと思いますか。|do you think の文では疑問詞を文頭に置く。`,
    `He said that he ___ tired.|was|is/be/has|彼は疲れていると言った。|時制の一致：主節が過去なら that 節も過去にする。`,
    `She said to me, "I like you." → She told me that she ___ me.|liked|likes/like/had liked|彼女は私に「あなたが好き」と言った。|直接話法 → 間接話法：時制の一致、代名詞の変化。`,
    `He asked me ___ I was busy.|if|that/what/which|彼は私に忙しいかどうかたずねた。|Yes/No 疑問文の間接話法は if（whether）。`,
    `My teacher told me ___ late.|not to be|to not being/don't be/not be|先生は私に遅刻しないように言った。|否定の命令文 → tell＋O＋not to 〜。`,
    `I never see this picture ___ thinking of my mother.|without|with/but/unless|この写真を見ると必ず母を思い出す。|never A without B「A すると必ず B する」。`,
    `He is ___ from perfect.|far|free/long/apart|彼は決して完璧ではない。|far from 〜「決して〜ではない」。`,
    `This is the ___ thing I expected.|last|least/first/latest|これは私が最も予想しなかったことだ。|the last 〜「最も〜しそうにない」。`,
    `He is anything ___ a gentleman.|but|than/without/only|彼は決して紳士なんかではない。|anything but 〜「決して〜ではない」。`
  ], [
    `彼女は何も言わなかった。|She said ___.|nothing|anything/something/everything|nothing「何も〜ない」。`,
    `彼がいつ来るか知っていますか。|Do you know when ___ come?|he will|will he/does he/he does|間接疑問：疑問詞＋S＋V。`,
    `あなたは疲れていますよね。|You are tired, ___ you?|aren't|are/don't/isn't|付加疑問。`,
    `彼は私にそこにいるように言った。|He told me ___ stay there.|to|that/for/not|命令文 → tell＋O＋to 〜。`,
    `お金がすべてではない。|Money is not ___.|everything|nothing/anything/something|not everything「すべてではない」（部分否定）。`
  ], [
    `私は彼がどこに住んでいるのか知らない。|I don't know where he lives.|間接疑問の語順。`,
    `すべての鳥が飛べるわけではない。|Not all birds can fly.|部分否定。`,
    `その本はどこで買えると思いますか。|Where do you think I can buy the book?|疑問詞＋do you think＋S＋V？`
  ]);

  // ---------- 名詞・冠詞・代名詞・前置詞・接続詞 ----------
  U('h-e-noun', '数えられる名詞か、どの前置詞・接続詞を使うかを考えよう…', [
    `I need some ___.|information|informations/an information/many information|情報が必要だ。|information は数えられない名詞。`,
    `He gave me a lot of ___.|advice|advices/an advice/many advice|彼は私にたくさんの助言をくれた。|advice は数えられない名詞。`,
    `We bought two pieces of ___.|furniture|furnitures/a furniture/furnitured|私たちは家具を2点買った。|furniture は数えられない名詞。数えるときは a piece of。`,
    `She plays ___ piano very well.|the|a/an/（なし）|彼女はとても上手にピアノをひく。|楽器には the をつける。`,
    `He goes to school by ___.|bus|a bus/the bus/buses|彼はバスで通学している。|by＋交通手段は冠詞をつけない。`,
    `I met ___ honest man.|an|a/（なし）/any|私は正直な男性に会った。|honest は母音の音で始まるので an。`,
    `This is my friend's bike, not ___.|mine|my/me/I|これは友だちの自転車で、私のではない。|所有代名詞 mine「私のもの」。`,
    `I lost my umbrella, so I have to buy ___.|one|it/that/this|かさをなくしたので、（新しいのを）買わなければならない。|不特定の同じ種類の物は one。特定の物は it。`,
    `I have two brothers. One is a doctor, and ___ is a teacher.|the other|another/other/others|兄が2人いる。1人は医者で、もう1人は先生だ。|2つのうち残りの1つは the other。`,
    `This shirt is too small. Show me ___.|another|the other/other/others|このシャツは小さすぎます。別のを見せてください。|不特定の別の1つは another。`,
    `Some people like dogs, and ___ like cats.|others|another/the other/other|犬が好きな人もいれば、猫が好きな人もいる。|Some 〜, others …「〜な人もいれば…な人もいる」。`,
    `The population of Tokyo is larger than ___ of Osaka.|that|this/it/one|東京の人口は大阪の人口より多い。|同じ名詞のくり返しをさけるには that（複数なら those）。`,
    `Please help ___ to the cake.|yourself|you/your/yours|ケーキをご自由にどうぞ。|help oneself to 〜「〜を自由にとって食べる」。`,
    `I will be back ___ an hour.|in|after/for/since|1時間後に戻ります。|in＋時間「（今から）〜後に」。`,
    `Please finish it ___ Friday.|by|until/till/since|金曜日までにそれを終えてください。|by「〜までに（期限）」、until「〜までずっと（継続）」。`,
    `I waited for him ___ six o'clock.|until|by/at/in|私は6時まで彼を待った。|until「〜までずっと」。`,
    `She has been sick ___ last week.|since|for/from/during|彼女は先週から病気だ。|since＋起点。`,
    `I stayed in Kyoto ___ the summer vacation.|during|while/for/since|夏休みの間、京都に滞在した。|during＋名詞、while＋文。`,
    `I fell asleep ___ I was watching TV.|while|during/for/by|テレビを見ている間に眠ってしまった。|while＋S＋V。`,
    `___ it was raining, we went out.|Though|Despite/Because/In spite of|雨が降っていたけれど、私たちは出かけた。|though＋文、despite・in spite of＋名詞。`,
    `We went out ___ the rain.|in spite of|though/although/even if|雨にもかかわらず私たちは出かけた。|in spite of＋名詞。`,
    `Hurry up, ___ you will miss the bus.|or|and/but/so|急ぎなさい、さもないとバスに乗り遅れるよ。|命令文, or …「〜しなさい、さもないと…」。`,
    `He is ___ a good singer but also a good dancer.|not only|both/either/neither|彼は歌が上手なだけでなく、ダンスも上手だ。|not only A but also B。`,
    `You can have ___ tea or coffee.|either|both/neither/not only|紅茶かコーヒーのどちらかを飲めます。|either A or B。`,
    `I will tell him ___ he comes back.|as soon as|so that/even though/unless|彼が戻ったらすぐに伝えます。|as soon as「〜するとすぐに」。`,
    `Speak louder ___ everyone can hear you.|so that|as soon as/even if/unless|みんなに聞こえるように、もっと大きな声で話して。|so that S can 〜「〜できるように」。`
  ], [
    `彼女は毎日ピアノを練習する。|She practices ___ piano every day.|the|a/an/this|楽器には the。`,
    `この辞書は私のものだ。|This dictionary is ___.|mine|my/me/I|所有代名詞。`,
    `私は月曜日から金曜日まで働く。|I work ___ Monday to Friday.|from|since/at/in|from A to B。`,
    `もし明日雨なら、家にいます。|I will stay home ___ it rains tomorrow.|if|unless/though/while|条件の if。`,
    `彼は疲れていたので、早く寝た。|He went to bed early ___ he was tired.|because,as,since|though/if/so|理由の because。`
  ], [
    `彼女は英語だけでなくフランス語も話す。|She speaks not only English but also French.|not only A but also B。`,
    `急がないと、電車に乗り遅れるよ。|Hurry up or you will miss the train.|命令文, or …。`,
    `寒かったけれど、彼は上着を着なかった。|He didn't wear a jacket though it was cold.|though＋S＋V。`
  ]);

  // ---------- 特殊構文 ----------
  U('h-e-special', '強調構文は It is 〜 that …。否定語が文頭に出ると倒置が起こる…', [
    `It was Tom ___ broke the window.|that|what/which/when|窓を割ったのはトムだった。|強調構文 It is（was）〜 that …。`,
    `It was in this room ___ the meeting was held.|that|which/what/who|会議が開かれたのはこの部屋だった。|強調構文で副詞句（in this room）を強調。`,
    `Never ___ such a beautiful sunset.|have I seen|I have seen/I saw/seen I have|こんなに美しい夕日は見たことがない。|否定語が文頭に出ると倒置（疑問文の語順）。`,
    `Little ___ that he was watching me.|did I know|I knew/I did know/knew I|彼が私を見ているとは少しも知らなかった。|Little＋倒置「少しも〜ない」。`,
    `Not until yesterday ___ the news.|did I hear|I heard/heard I/I did hear|昨日になって初めてその知らせを聞いた。|Not until 〜＋倒置「〜して初めて…」。`,
    `Hardly had I arrived ___ it started to rain.|when|than/then/that|到着するとすぐに雨が降り始めた。|Hardly had S＋過去分詞 when（before）…「〜するとすぐに…」。`,
    `No sooner had I left home ___ it began to rain.|than|when/then/before|家を出るとすぐに雨が降り出した。|No sooner had S＋過去分詞 than …。`,
    `"I'm tired." "So ___ I."|am|do/have/did|「疲れた」「私も」|So＋be 動詞・助動詞＋S「S もそうだ」。`,
    `"I don't like coffee." "Neither ___ I."|do|am/don't/like|「コーヒーは好きじゃない」「私も」|Neither（Nor）＋助動詞＋S「S も〜ない」。`,
    `Here ___ the bus.|comes|come/coming/is come|ほら、バスが来た。|Here＋V＋S（名詞が主語のときは倒置）。`,
    `This road will ___ you to the station.|take|bring up/go/come|この道を行けば駅に出ます。|無生物主語：This road will take you to 〜。`,
    `A few minutes' walk ___ me to the park.|brought|went/came/arrived|数分歩くと公園に着いた。|無生物主語：「数分の歩きが私を公園に連れてきた」。`,
    `Heavy snow ___ us from going out.|prevented|kept off/let/made|大雪のため、私たちは外出できなかった。|prevent（keep）O from 〜ing「O が〜するのを妨げる」。`,
    `What ___ you come to Japan?|made|let/caused/did|なぜ日本に来たのですか。|What made you 〜?「何があなたに〜させたのか」→「なぜ〜したのか」。`,
    `I do ___ you are right.|think|thinking/thought/to think|あなたは本当に正しいと思う。|動詞の強調：do（does・did）＋原形。`,
    `While ___ in London, he studied art.|staying|stayed/stay/stays|ロンドンに滞在中、彼は美術を勉強した。|接続詞のあとの「S＋be 動詞」の省略（While he was staying）。`,
    `What on ___ are you doing?|earth|world/ground/time|いったい何をしているの？|疑問詞＋on earth（in the world）で強調。`,
    `He didn't come to the party, ___ did his wife.|nor|or/so/but|彼はパーティーに来なかったし、彼の妻も来なかった。|nor＋倒置「〜もまた…ない」。`,
    `Only then ___ the truth.|did I realize|I realized/realized I/I did realize|そのとき初めて真実に気づいた。|Only＋副詞（句）が文頭 → 倒置。`,
    `So tired ___ that he fell asleep at once.|was he|he was/he is/is he|彼はとても疲れていたので、すぐに眠った。|So＋形容詞が文頭 → 倒置＋that …。`,
    `It is not what you say ___ how you say it that matters.|but|and/or/also|大切なのは何を言うかではなく、どう言うかだ。|It is not A but B that 〜（強調構文）。`,
    `This photo ___ me of my childhood.|reminds|remembers/recalls/memorizes|この写真を見ると子どものころを思い出す。|remind A of B「A に B を思い出させる」（無生物主語）。`
  ], [
    `その本を書いたのは彼女だった。|It was she ___ wrote the book.|that,who|what/which/whom|強調構文。`,
    `私は二度とそこへは行かない。|Never again ___ I go there.|will,shall|do/am/won't|否定語が文頭 → 倒置。`,
    `その知らせを聞いて私たちは驚いた。|The news ___ us.|surprised|surprise/surprising/was surprised|無生物主語。`,
    `「私は泳げる」「私もです」|"I can swim." "So ___ I."|can|do/am/will|So＋助動詞＋S。`,
    `いったいだれがそんなことを言ったのか。|Who ___ the world said such a thing?|in|on/at/of|疑問詞＋in the world。`
  ], [
    `私が昨日会ったのはケンだった。|It was Ken that I met yesterday.|強調構文。`,
    `この写真を見ると楽しい日々を思い出す。|This picture reminds me of happy days.|remind A of B。`,
    `そんなことが起こるとは夢にも思わなかった。|Little did I dream that such a thing would happen.|Little＋倒置。`
  ]);

  // ---------- 語彙・熟語 ----------
  const WORDS = [
    ['achieve', '達成する'], ['acquire', '習得する・手に入れる'], ['adapt', '適応する'], ['analyze', '分析する'], ['appreciate', '正しく評価する・感謝する'],
    ['assume', '仮定する・思いこむ'], ['attitude', '態度'], ['available', '利用できる・手に入る'], ['avoid', '避ける'], ['benefit', '利益・恩恵'],
    ['capable', '能力がある'], ['consequence', '（よくない）結果・影響'], ['consider', 'よく考える'], ['contribute', '貢献する'], ['convenient', '便利な'],
    ['decline', '減少する・断る'], ['demand', '需要・要求'], ['determine', '決定する'], ['efficient', '効率のよい'], ['environment', '環境'],
    ['essential', '不可欠な'], ['evidence', '証拠'], ['expand', '拡大する'], ['factor', '要因'], ['generation', '世代'],
    ['identify', '特定する・見分ける'], ['impact', '影響・衝撃'], ['indicate', '示す'], ['maintain', '維持する'], ['obvious', '明らかな'],
    ['opportunity', '機会'], ['participate', '参加する'], ['prefer', '〜のほうを好む'], ['previous', '以前の'], ['reduce', '減らす'],
    ['require', '必要とする'], ['resource', '資源'], ['significant', '重要な・かなりの'], ['sufficient', '十分な'], ['tradition', '伝統']
  ];
  const IDIOMS = [
    ['look forward to', '〜を楽しみに待つ'], ['take part in', '〜に参加する'], ['put off', '〜を延期する'], ['look up to', '〜を尊敬する'], ['look down on', '〜を見下す'],
    ['get along with', '〜とうまくやっていく'], ['come up with', '〜を思いつく'], ['give up', '〜をあきらめる'], ['carry out', '〜を実行する'], ['make up for', '〜の埋め合わせをする'],
    ['turn down', '〜を断る'], ['figure out', '〜を理解する・解決する'], ['run out of', '〜を使い果たす'], ['put up with', '〜をがまんする'], ['take after', '（親など）に似ている'],
    ['depend on', '〜に頼る・〜次第である'], ['deal with', '〜に対処する'], ['be responsible for', '〜に責任がある'], ['be likely to', '〜しそうである'], ['in spite of', '〜にもかかわらず'],
    ['instead of', '〜の代わりに'], ['according to', '〜によれば'], ['as a result', 'その結果'], ['on purpose', 'わざと'], ['by chance', '偶然に']
  ];
  function vocab(list, tag) {
    const out = [];
    list.forEach(([en, ja], j) => {
      const others = list.filter((_, k) => k !== j);
      out.push({ tag, inp: 'en', mode: 'choice', q: `「${en}」の意味として最も適切なものはどれか。`, a: ja, ch: others.map(x => x[1]), exp: `${en}：${ja}` });
      // 同じ文字で始まる語を先に、足りなければ近くの語でうめる（3つだけ渡す）
      const near = list.slice(j + 1).concat(list.slice(0, j)).map(x => x[0]);
      const ch = SG.HS.uniq(near.filter(w => w[0] === en[0]).concat(near)).slice(0, 3);
      out.push({ tag, inp: 'en', q: `「${ja}」を表す英語を書きなさい。（${en[0]} で始まる）`, a: en, ch, exp: `${en}：${ja}`, hint: `最初の文字は「${en[0]}」だよ…` });
    });
    return out;
  }
  SG.HS.en.vocab = vocab;
  SG.HS.unit('en', 'h-e-vocab', { hint: '単語は意味とつづりをセットで覚えよう…', facts: vocab(WORDS, '重要単語').concat(vocab(IDIOMS, '重要熟語')) });

  // ---------- 長文読解・英文解釈 ----------
  const PASS = [
    [`Every year, millions of tons of plastic end up in the ocean. Much of it comes from things we use only once, such as bags, bottles, and straws. Sea animals often mistake plastic for food, and many of them die as a result. Some countries have started to ban plastic bags, and many shops now charge customers for them. However, laws alone cannot solve the problem. Each of us needs to think about how much plastic we use in our daily lives. Carrying your own bag and bottle is a small but important step.`, [
      ['本文の内容によると、多くの海の動物が死ぬ理由は何か。', 'プラスチックを食べ物とまちがえるから', ['海水の温度が上がっているから', '漁船にぶつかるから', 'レジ袋の値段が上がったから']],
      ['筆者の考えに最も近いものはどれか。', '法律だけでなく、一人ひとりの行動も必要だ', ['法律を作れば問題はすぐに解決する', 'プラスチックは今後いっさい使ってはいけない', '店はレジ袋を無料で配るべきだ']],
      ['本文の内容と合うものはどれか。', 'レジ袋を禁止し始めた国がある', ['すべての国がレジ袋を禁止した', '海のプラスチックの大部分は工場から出る', '自分の水筒を持ち歩くことは意味がない']]
    ]],
    [`Many high school students do not get enough sleep. They stay up late to study, play games, or use social media. Scientists say that teenagers need about eight to ten hours of sleep every night. When we sleep, our brain organizes the information we learned during the day. This means that sleeping well can actually help us remember things better. If you want to do well on a test, staying up all night may not be a good idea. Instead, try to go to bed at the same time every day and put your phone away an hour before bedtime.`, [
      ['科学者によると、10代に必要な睡眠時間はどれくらいか。', '毎晩およそ8〜10時間', ['毎晩およそ5〜6時間', '毎晩およそ6〜7時間', '毎晩12時間以上']],
      ['眠っている間に脳がしていることとして、本文に書かれているものはどれか。', '昼間に学んだ情報を整理している', ['新しい言葉を作っている', '体温を上げている', '次の日の予定を立てている']],
      ['筆者がすすめていることはどれか。', '毎日同じ時間に寝て、寝る1時間前にはスマホをしまう', ['テストの前日は徹夜で勉強する', '寝る直前までSNSを使う', '週末にまとめて長く寝る']]
    ]],
    [`Dear Yuki,\nWe are so happy that you will stay with us this summer! Our house is about twenty minutes from the airport by car, so we will pick you up when you arrive. Please bring some warm clothes, because it can get cold at night even in August. Our daughter, Emma, is the same age as you, and she is looking forward to showing you around the city. If you have any food allergies, please let us know before you come.\nBest wishes,\nThe Brown Family`, [
      ['ブラウン家の人たちは、ユキが到着したらどうするつもりか。', '空港まで車でむかえに行く', ['駅でバスを待つように伝える', 'タクシーを予約しておく', '家の前で待っている']],
      ['ユキが持ってくるように頼まれているものは何か。', '暖かい服', ['水着', '日本のお菓子', '辞書']],
      ['ユキが来る前に知らせるように頼まれていることは何か。', '食べ物のアレルギーがあるかどうか', ['到着する飛行機の便名', 'エマへのプレゼント', '好きなスポーツ']]
    ]],
    [`Machine translation has improved greatly in recent years. Today, anyone with a smartphone can translate a sentence into dozens of languages in seconds. Some people say that we no longer need to learn foreign languages. However, others disagree. They point out that language is not just a tool for exchanging information. When we learn a language, we also learn about the culture and the way of thinking of the people who speak it. Moreover, machines still make mistakes, especially with jokes and expressions that depend on context.`, [
      ['外国語を学ぶ必要はないと言う人がいる理由として、本文から読み取れるものはどれか。', '機械翻訳が大きく進歩したから', ['外国語は難しすぎるから', '世界中の人が英語を話すようになったから', '外国に行く人が減ったから']],
      ['反対する人たちの考えとして、本文に書かれているものはどれか。', '言語を学ぶことで、その文化や考え方も学べる', ['機械翻訳はまったく役に立たない', 'スマートフォンは高すぎる', '外国語は一つだけ学べば十分だ']],
      ['機械がまだよくまちがえるものとして挙げられているのはどれか。', '冗談や文脈に左右される表現', ['数字や日付', '短いあいさつ', '人の名前や地名']]
    ]],
    [`When Ken was ten, he found a small bird with a broken wing in the park. He took it home and took care of it every day. He gave it water and food and kept it warm in a box. After three weeks, the bird could fly again. Ken was sad to say goodbye, but he knew it belonged in the sky. He opened the window, and the bird flew away. Years later, Ken became an animal doctor. He says that the little bird taught him how important it is to help those who cannot help themselves.`, [
      ['ケンが公園で見つけたのはどんな鳥か。', '翼が折れた小さな鳥', ['巣から落ちたひな鳥', '足をけがした大きな鳥', 'かごから逃げた鳥']],
      ['鳥が再び飛べるようになったのはいつか。', '3週間後', ['3日後', '1週間後', '3か月後']],
      ['ケンが大人になってついた仕事は何か。', '獣医', ['動物園の飼育員', 'パイロット', '学校の先生']]
    ]],
    [`City Library Notice\nFrom April 1, the library will open at 9:00 a.m. instead of 10:00 a.m. on weekdays. On weekends, opening hours will not change (10:00 a.m. to 6:00 p.m.). The library will be closed every Monday. Students can now borrow up to ten books at a time, but DVDs are limited to two. Books must be returned within two weeks. If you return a book late, you will not be able to borrow anything for one week.`, [
      ['4月1日から、平日の開館時刻はどう変わるか。', '午前10時から午前9時に早くなる', ['午前9時から午前10時に遅くなる', '午前8時から午前9時に遅くなる', '変わらない']],
      ['学生が一度に借りられるDVDの数はいくつか。', '2枚まで', ['10枚まで', '5枚まで', '1枚まで']],
      ['本の返却が遅れるとどうなるか。', '1週間、何も借りられなくなる', ['罰金を払わなければならない', '2週間、図書館に入れなくなる', 'DVDだけ借りられなくなる']]
    ]]
  ];
  const TRANS = [
    ['It was not until I lost my health that I realized its value.', '健康を失って初めて、その大切さに気づいた。', ['健康を失うまで、その大切さに気づかないことはなかった。', '健康を失ったが、その大切さには気づかなかった。', '健康の大切さに気づいたので、健康を失わなかった。'], 'It is not until 〜 that …「〜して初めて…」'],
    ['The book is too difficult for me to read.', 'その本は難しすぎて私には読めない。', ['その本は難しいが、私は読むことができる。', '私はその本を読むのが難しいとは思わない。', 'その本を読むために、私は難しい勉強をした。'], 'too 〜 to …「…するには〜すぎる」'],
    ['He is not so much a scholar as a writer.', '彼は学者というよりむしろ作家だ。', ['彼は作家というよりむしろ学者だ。', '彼は学者でも作家でもない。', '彼は学者であり、作家でもある。'], 'not so much A as B「A というよりむしろ B」'],
    ['I cannot see this picture without remembering my school days.', 'この写真を見ると、必ず学生時代を思い出す。', ['この写真を見なければ、学生時代を思い出せない。', '学生時代を思い出さずに、この写真を見ることができる。', 'この写真を見ても、学生時代は思い出せない。'], 'cannot A without B「A すると必ず B する」'],
    ['What made you change your mind?', 'なぜ考えを変えたのですか。', ['何があなたの心を作ったのですか。', 'あなたは何を変えたいのですか。', 'だれがあなたの考えを変えさせたのですか。'], '無生物主語：What made you 〜?「なぜ〜したのか」'],
    ['Had it not been for your advice, I would have failed.', 'あなたの助言がなかったら、私は失敗していただろう。', ['あなたの助言があったのに、私は失敗した。', 'あなたの助言がなかったので、私は失敗した。', 'あなたの助言がなくても、私は失敗しなかっただろう。'], 'Had it not been for 〜＝If it had not been for 〜'],
    ['No one knows what will happen tomorrow.', '明日何が起こるかはだれにもわからない。', ['明日起こることを知っている人がいる。', 'だれも明日のことを気にしない。', '明日はだれにも何も起こらない。'], 'No one〜「だれも〜ない」'],
    ['The more you read, the more you learn.', '読めば読むほど、多くを学ぶ。', ['多く読むより、多く学ぶほうがよい。', '読んだこと以上に多くを学ぶ。', '読む量が多いと、学ぶことは少なくなる。'], 'The＋比較級 〜, the＋比較級 …'],
    ['Not every student passed the exam.', 'すべての生徒が試験に合格したわけではない。', ['どの生徒も試験に合格しなかった。', 'すべての生徒が試験に合格した。', '試験を受けなかった生徒がいる。'], '部分否定 not every'],
    ['She left the room without saying a word.', '彼女は一言も言わずに部屋を出て行った。', ['彼女は一言だけ言って部屋を出て行った。', '彼女は部屋を出ずに、一言も言わなかった。', '彼女は言葉を残して部屋を出て行った。'], 'without 〜ing「〜せずに」'],
    ['It is said that he lived in Paris when he was young.', '彼は若いころパリに住んでいたと言われている。', ['彼は若いころパリに住みたいと言っていた。', '彼は若い人がパリに住んでいると言った。', '彼は今パリに住んでいると言われている。'], 'It is said that 〜「〜と言われている」'],
    ['Little did I dream that I would win the prize.', '自分が賞をとるとは夢にも思わなかった。', ['自分が賞をとる夢を少しだけ見た。', '賞をとることが小さいころからの夢だった。', '賞をとったが、うれしくはなかった。'], 'Little＋倒置「少しも〜ない」']
  ];
  const readF = [];
  PASS.forEach(([text, qs]) => qs.forEach(([q, a, ch]) => readF.push({ tag: '長文読解', mode: 'choice', q: `次の英文を読んで、問いに答えなさい。\n\n${text}\n\n問　${q}`, a, ch, exp: `答え：${a}` })));
  TRANS.forEach(([en, ja, ch, pt]) => readF.push({ tag: '英文解釈', mode: 'choice', q: `次の英文の意味として最も適切なものはどれか。\n${en}`, a: ja, ch, exp: `${en}\n→ ${ja}\n${pt}` }));
  SG.HS.unit('en', 'h-e-read', { hint: '問いを先に読んで、答えがありそうな文をさがそう…', facts: readF });

  // ---------- 会話表現・英作文 ----------
  SG.HS.unit('en', 'h-e-comm', {
    hint: '場面と相手の言葉に合う返事を考えよう…',
    sets: [
      { tag: '会話の決まり文句', qa: '「{t}」の意味として最も適切なものはどれか。', qb: '次の場面で使う英語として最も適切なものはどれか。\n「{d}」', list: [
        ['Here you are.', '（物を手渡して）はい、どうぞ。'], ['Take it easy.', '無理しないでね・気楽にね。'], ['Long time no see.', '久しぶりだね。'], ['It\'s up to you.', 'あなた次第だよ。'],
        ['I\'m just looking.', '（店で）見ているだけです。'], ['Help yourself.', '（食べ物などを）ご自由にどうぞ。'], ['I\'m afraid I can\'t.', '残念ながら、できません。'], ['Never mind.', '気にしないで。']
      ] }
    ],
    facts: [
      `A: Thank you for helping me.\nB: ___|You're welcome.|Yes, I do./That's too bad./Here you are.|A「手伝ってくれてありがとう」B「どういたしまして」`,
      `A: Would you like some more tea?\nB: ___|No, thank you. I'm full.|Yes, I would like./No, I wouldn't./Yes, you would.|A「紅茶をもう少しいかがですか」B「いいえ、けっこうです。おなかがいっぱいです」`,
      `A: I failed the test again.\nB: ___|That's too bad. Don't give up.|Congratulations!/You're welcome./Me neither.|A「またテストに落ちた」B「それは残念。あきらめないで」`,
      `A: Excuse me. Could you tell me the way to the station?\nB: ___|Sure. Go straight and turn left at the second corner.|Yes, it is a station./I'm going to school./It costs ten yen.|A「すみません、駅への道を教えていただけますか」B「いいですよ。まっすぐ行って、2つ目の角を左に曲がってください」`,
      `A: May I use your pen?\nB: ___|Sure. Go ahead.|No, you may./Yes, I may./Not at all, thanks.|A「ペンを使ってもいい？」B「どうぞ」`,
      `A: Do you mind if I open the window?\nB: ___|Not at all.|Yes, please open it./Sure, I mind./No, I mind.|A「窓を開けてもかまいませんか」B「ええ、どうぞ（まったくかまいません）」　mind は「いやがる」なので、OK のときは No や Not at all で答える。`,
      `A: How about going to the movies this weekend?\nB: ___|That sounds great!|Yes, I went./I'm fine, thank you./It's on the desk.|A「今週末、映画に行かない？」B「いいね！」`,
      `A: Hello. May I speak to Mr. Sato?\nB: ___|I'm sorry, he's out right now.|Speaking of which./Yes, you speak./I'm Mr. Sato's.|A「もしもし、佐藤さんはいらっしゃいますか」B「すみません、今外出しています」`,
      `A: Can I take a message?\nB: ___|Yes, please tell him to call me back.|No, I can't take it./Yes, take it with you./Here you are.|A「伝言をうかがいましょうか」B「はい、折り返し電話するよう伝えてください」`,
      `A: What's wrong? You look pale.\nB: ___|I have a terrible headache.|I'm looking at it./Nothing is better./Yes, I'm wrong.|A「どうしたの？顔色が悪いよ」B「ひどい頭痛がするんだ」`,
      `A: I'm going to study abroad next year.\nB: ___|Really? That's wonderful!|Sorry to hear that./You're welcome./Same to you.|A「来年留学するんだ」B「本当？すばらしいね！」`,
      `A: Could you help me carry this box?\nB: ___|Sure. Where should I put it?|No, I couldn't./Yes, you could./Thank you for the box.|A「この箱を運ぶのを手伝ってもらえますか」B「いいですよ。どこに置きましょうか」`,
      `A: Have a nice weekend!\nB: ___|Thanks. You too.|Yes, I have./No, I don't./I'm sorry.|A「よい週末を！」B「ありがとう。あなたもね」`,
      `A: I'm sorry I'm late.\nB: ___|That's all right.|You're welcome./Me too./Good idea.|A「遅れてごめんなさい」B「だいじょうぶだよ」`,
      `A: Which do you like better, summer or winter?\nB: ___|I like summer better.|Yes, I like both./No, I don't./I like it very much.|A「夏と冬、どちらが好き？」B「夏のほうが好き」`,
      `A: Shall I carry your bag?\nB: ___|Thank you. That's very kind of you.|Yes, let's./No, you shan't./Yes, I shall.|A「かばんを持ちましょうか」B「ありがとう。ご親切に」`
    ].map(D).concat([
      `私は将来、医者になりたい。|I want to ___ a doctor in the future.|be,become|being/became/to be|want to＋原形。`,
      `駅までどのくらい時間がかかりますか。|How long does it ___ to get to the station?|take|takes/spend/cost|It takes＋時間＋to 〜。`,
      `窓を開けてもいいですか。|___ I open the window?|May,Can|Shall/Will/Must|許可を求める May（Can）I 〜?`,
      `私の意見では、制服は必要だ。|In my ___, school uniforms are necessary.|opinion|think/thought/idea|In my opinion「私の意見では」。`,
      `まず第一に、運動は健康によい。|First of ___, exercise is good for your health.|all|first/every/them|First of all「まず第一に」。`,
      `たとえば、毎日歩くことができる。|For ___, you can walk every day.|example,instance|examples/sample/case|For example（For instance）「たとえば」。`,
      `そういうわけで、私は彼に賛成だ。|That is ___ I agree with him.|why|because/what/how|That is why 〜「そういうわけで〜」。`,
      `その一方で、欠点もある。|On the other ___, there are some disadvantages.|hand|side/way/part|On the other hand「その一方で」。`
    ].map(l => Object.assign(W(l), { tag: '英作文' })), [
      `駅への行き方を教えていただけますか。|Could you tell me how to get to the station?|Could you 〜?「〜していただけますか」。`,
      `もう一度言っていただけますか。|Could you say that again?`,
      `私はあなたの意見に賛成です。|I agree with your opinion.|agree with 〜「〜に賛成する」。`
    ].map(O))
  });
})(SG);
