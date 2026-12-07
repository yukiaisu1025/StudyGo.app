/* Study Go — 自由英作文の採点（条件チェック＋正確度） */
(function (SG) {
  'use strict';
  const set = s => new Set(s.trim().split(/\s+/));

  // ---------- 中学英語の単語（原形・基本形） ----------
  const FUNC = `a an the and or but so because if when while before after until till since though although than as at by for from in into of off on onto out over to up with without about above across against along among around behind below beside between beyond down during except inside near outside past through toward towards under within upon
  i me my mine myself you your yours yourself yourselves he him his himself she her hers herself it its itself we us our ours ourselves they them their theirs themselves this that these those who whom whose which what where when why how there here not no yes all any some every each both either neither none one ones other others another such same own many much more most few fewer less least little lot lots very too also just only even still already yet ever never always usually often sometimes once twice again soon later now then today tonight tomorrow yesterday ago maybe perhaps really quite rather almost enough else together away back forward home abroad anyway however therefore instead please hello hi bye goodbye thanks okay ok oh wow well like
  be am is are was were been being do does did done doing have has had having can could will would shall should may might must let
  zero two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million first second third fourth fifth sixth seventh eighth ninth tenth twelfth twentieth half percent`;
  const NOUN = `time day week month year hour minute morning afternoon evening night noon weekend holiday vacation season spring summer fall autumn winter monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december birthday future past present date century moment
  person people man men woman women boy girl child children baby kid family father mother dad mom mum parent brother sister grandfather grandmother grandma grandpa grandparent uncle aunt cousin son daughter husband wife friend classmate teacher student doctor nurse pilot player singer artist scientist engineer farmer police officer chef driver writer volunteer neighbor neighbour member team captain leader host guest visitor tourist stranger fan hero king queen prince princess everyone everybody someone somebody anyone anybody nobody nothing something anything everything staff clerk worker coach athlete designer programmer astronaut vet veterinarian lawyer firefighter actor actress president
  school class classroom lesson subject english japanese math mathematics science history music art homework test exam club gym library desk chair pencil pen notebook textbook book dictionary blackboard bag uniform rule grade junior high elementary university college report speech contest festival trip excursion graduation ceremony question answer word sentence language culture study course schedule event activity
  house room kitchen bedroom bathroom garden yard park station airport hospital shop store supermarket restaurant cafe museum zoo aquarium temple shrine castle city town village country world earth place street road bridge river lake sea ocean beach mountain hill forest island area center centre building hotel office factory farm field stadium theater theatre cinema post bank church tower japan america australia canada china korea india france germany italy spain england britain brazil egypt kyoto tokyo osaka hokkaido okinawa nara hiroshima fuji asia europe africa side
  thing car bus train bike bicycle plane airplane ship boat taxi phone smartphone computer internet tablet camera television tv radio video game movie picture photo letter email message card gift money ticket map watch clock table bed door window wall floor box ball bat racket guitar piano violin drum song dance story news newspaper magazine comic manga anime toy clothes shirt shoe hat cap jacket umbrella key cup glass bottle plate dish food water tea coffee milk juice rice bread breakfast lunch dinner meal sushi ramen curry pizza hamburger sandwich salad soup cake cookie chocolate ice cream fruit apple banana orange strawberry vegetable tomato potato carrot egg meat fish chicken beef pork sugar salt snack candy noodle bento onigiri tempura
  animal dog cat bird horse cow pig rabbit bear lion tiger elephant monkey panda whale dolphin insect tree flower plant leaf grass sun moon star sky cloud rain snow wind weather air light fire energy nature environment pollution garbage trash plastic paper climate temperature
  idea dream goal plan way reason problem point example opinion experience memory life health peace war love hope fun job work hobby interest sport soccer baseball basketball tennis volleyball swimming badminton running skiing skating judo kendo karate practice match tournament race skill chance power information knowledge mind heart body head hand eye ear face hair leg foot feet arm voice name number color colour size shape kind type part end beginning top bottom middle front advice help support effort success mistake difference technology society community nation government law right safety danger accident trouble damage disaster earthquake typhoon e-book ebook screen data result cost price rest sleep habit lifestyle stress smile tear treasure memory ability character personality challenge chance view sound noise speed space system service product brand gift message thanks luck trouble meaning matter fact truth secret topic theme purpose`;
  const VERB = `accept act add agree allow answer appear arrive ask attend become begin believe belong borrow break bring build buy call carry catch celebrate change cheer choose clean climb close collect come communicate compare continue cook copy cost count create cross cry cut dance decide deliver depend describe design destroy develop die discover discuss do draw dream drink drive drop eat encourage end enjoy enter escape exchange excite expect experience explain fall feel fight fill find finish fix fly follow forget forgive get give go graduate grow guess happen hate have hear help hide hit hold hope hurry hurt imagine improve increase introduce invent invite join jump keep kill know laugh learn leave lend let lie like listen live look lose love make marry mean meet miss move need notice open order paint pass pay pick plan plant play practice practise prefer prepare protect pull push put rain reach read realize realise recycle reduce relax remember repeat reply respect rest return reuse ride ring rise run save say see sell send serve set shake share shine shop shout show sing sit skate ski sleep smell smile snow solve sound speak spend stand start stay steal stop study succeed support surprise swim take talk taste teach tell thank think throw touch travel try turn understand use visit wait wake walk want wash waste watch wear win wish wonder work worry write check choose spend train relax belong cover throw guide raise wake vote fail pray hang seem receive arrive solve`;
  const ADJ = `good bad big small large long short tall high low new old young great nice beautiful pretty cute cool kind friendly happy sad glad sorry angry tired sleepy hungry thirsty sick ill fine busy free easy difficult hard soft simple important necessary useful helpful interesting interested exciting excited boring bored surprising surprised amazing wonderful fantastic famous popular favorite favourite special different same similar real true false right wrong correct clean dirty quiet noisy loud fast slow quick early late near far close full empty rich poor expensive cheap safe dangerous healthy strong weak heavy light dark bright warm hot cold fresh delicious sweet bitter spicy whole main local foreign international traditional modern natural public private open closed ready able careful careless clever smart wise funny serious lucky unlucky convenient comfortable uncomfortable possible impossible several various certain sure afraid alone alive dead perfect terrible horrible excellent major elderly sunny rainy cloudy snowy windy colorful colourful peaceful wonderful unique useful usual unusual nervous proud brave gentle polite honest active shy calm crowded fun green blue red yellow white black brown pink purple gray grey golden physical mental social global digital electric online daily`;
  const MORE = `last next page note emergency experiment battery patient cherry countryside review seafood pet glove kangaroo koala dear deer smell lake event action sweets firework fireworks kimono yukata souvenir soba udon tofu matcha jam novel poem poster project presentation diary calendar comedy drama concert band chorus orchestra brass festival parade marathon volunteer recycling plastic bottle bag tablet bread pasta steak grape peach melon lemon onion cabbage corn bean beans soy miso natto tuna salmon shrimp octopus squid noodles dessert sweets pie pudding candy gum nut garden balcony sofa towel soap toothbrush mirror shelf stairs elevator roof ceiling fence gate pool playground beach coast valley desert jungle volcano planet universe galaxy rocket robot ai smartphone app application website blog keyboard mouse printer battery charger cable message chat video channel podcast sticker luggage passport ticket tour guide hotel airport flight pilot seat menu bill coin wallet price sale discount customer staff manager company business shop owner interview resume career skill license
  explain introduce suggest recommend realize decide prepare arrange organize search check grow raise feed water cut wipe sweep vacuum fold iron hang dry trust thank apologize promise forgive admire respect support cheer encourage inspire motivate achieve fail pass score lose gain earn spend save borrow lend rent own manage lead follow obey hope wish pray care worry
  cure cancer solar vaccine drone predict medical chore mars`;
  const BIG = `ability absent according activity actor address adult advanced adventure afraid ahead aim alarm album alike aloud alright amount ancient angle ankle announce annoy ant anxious anyway apart apply argue army arrange arrow article ashamed aside asleep attack attention attract audience author average avoid awake award aware awful background bake bakery balance balloon bamboo bar barber basket bath bathe battle beard beat beauty bee beg behave belief bell belt bench bend benefit berry bet bill billion biology birth biscuit bit bite blank blanket blind block blood blossom blow board boil bone boot border boss bow bowl brain branch brave breath breathe brick brief brilliant broad brush bubble bucket budget bug burn bury bush butter butterfly button cage calculate calm campaign camping cancel candle capital career carpet cartoon case cash cause cave cell cent central chain chalk champion channel chapter character charge charity chart chase cheat cheek cheerful cheese chemistry chest chief chin chip choice circle citizen claim clap classic clay clear click client cliff clinic cloth coast coat code collection column comb comfort common communication compete competition complain complete condition confident confuse congratulations connect consider contact contain contest conversation corner cotton cough couple courage court crash crazy creature credit crew crime crop crowd crown cruel cultural cupboard curious current curtain custom cycle deaf deal death debate decision deep degree delay delight demand dentist deny depth deserve desire destination detail detective device diamond diet dinosaur direct direction director disappear disease distance divide dizzy document doll dollar double doubt downstairs downtown dozen dress dry duck dust duty eager eagle earn earring ease east eastern economy edge education effect elbow electricity entrance envelope equal equipment eraser error essay eventually evidence exact examine except exercise exhibition exit expensive expert explore export express expression extra extremely fail fair faith familiar fancy fare fashion fat fault fear feather feature fee female figure final finger firm fit flag flame flat flavor flavour float flood flour flow flu focus fog folk following fond forecast former fortune fox frame freedom freeze fridge frightened frog front frozen fry fuel function fund furniture gallery gap garage gas general generation gesture ghost giant giraffe glue goat god gold golf goods grab gram grammar grand graph grateful grave greet ground group guard guilty habit hall handle handsome harbor harm harmony headache heal heat heaven height helmet highway hike hint hire hole holy honey honor hook horror hostel housework huge human humid humor hunt ideal identity ignore illness image immediately importance impress impression include income indeed independent indoor industry inform injure injury ink instance instruction instrument intelligent intend invention iron item jeans jewel jewelry joke journey joy judge jump junk justice kick kilometer kingdom kiss knee knife knock label lady land landscape lane laptop latest laundry lawn layer lazy league lean leather lecture lens level lid lift limit link lip liquid list liter litter loan lock lonely loose loss lottery lovely machine magic mail male mall manner mark market mask mass master mat material measure medal medicine medium melt mention mess metal method midnight mild mind minor mix model monster mood moral motor mouth movement mud muscle mushroom musician mystery nail narrow native naughty navy neat neck necklace negative nephew nest net network niece nose novel obey object offer official oil opposite option ordinary organization origin original outdoor oven owl pack package pain painting pair palace pale pan pants paragraph pardon parking particular partner party passenger passion path patience pattern pause pear penguin pepper perform performance perfume period permission personal phrase pick picnic piece pile pill pin pipe pity platform pleasant pleased pleasure plenty pocket poet poison pole polite pond pop population port position positive pot pound pour poverty powder practical precious press pressure pretend prevent previous pride print prison prize process produce profession professor profit program progress proper prove provide pump punish pupil purse puzzle quality quantity quarter queue quiz rail rainbow range rare rate raw react reality receipt receive recent recipe record recover rectangle refrigerator refuse region regular relationship relative release religion remain remind remote remove repair replace request require rescue research reserve resource respond responsibility retire rhythm riddle risk rival rob rock role roll root rope rose rough round route row royal rub rubbish rude ruin ruler rush safety sail sailor salary sand satisfy sauce sausage scale scare scarf scene scenery scholarship scissors score scream sculpture seat secretary section security seed seek seem seldom select selfish semester sense sensitive separate servant session setting settle shade shadow shallow shame sharp shell shelter shift shock shoot shore shoulder shower shut sight sign signal silent silk silly silver sincerely single sink site situation skin skirt slice slide slim slip slope smoke smooth snake sneakers sock soil soldier solid solution sore soul sour source south southern spare spell spider spirit split spoon spot spray square stage stair stamp standard statue steady steam steel steep stick sticky stiff stomach stone storm straight strange stream strength stretch strict string stripe structure stuff style subway success sudden suit suitcase sum sunrise sunset sunshine supper supply surf surface surround survey survive suspect swallow sweat sweater switch symbol tail talent tank tap task tax teamwork teammate teenager telephone tent term terrible terrific text thick thief thin thread throat tidy tie tight tiny tip tire title toast toe toilet tomb tongue tool tooth total tough track trade tradition traffic tragedy trap treat trend trial triangle trick trophy tropical truck tube tune tunnel turtle twin ugly underground unless upset upstairs urban urgent useless valley valuable value vase vegetarian vehicle version victim victory view violent visa vision vocabulary volume vote wage waist wallet wardrobe warn wave wealth weapon web wedding weekday weigh weight welcome west western wet wheel whisper whistle wide wild wing wire witch wolf wood wool worm worth wound wrap wrist yell yoga youth zone milky snowboarding snowboard hot spring springs anywhere somewhere everywhere nowhere cheer cheerful seem`;
  const ADV = `well slowly quickly carefully easily happily really actually finally especially probably certainly suddenly recently usually generally clearly simply exactly hard fast early late together abroad outside inside everywhere somewhere anywhere nowhere online forever someday also`;
  // 不規則変化（原形 → [過去形, 過去分詞]）
  const IRR = {
    be: ['was', 'been'], become: ['became', 'become'], begin: ['began', 'begun'], break: ['broke', 'broken'], bring: ['brought', 'brought'], build: ['built', 'built'], buy: ['bought', 'bought'], catch: ['caught', 'caught'], choose: ['chose', 'chosen'], come: ['came', 'come'], cost: ['cost', 'cost'], cut: ['cut', 'cut'], do: ['did', 'done'], draw: ['drew', 'drawn'], drink: ['drank', 'drunk'], drive: ['drove', 'driven'], eat: ['ate', 'eaten'], fall: ['fell', 'fallen'], feel: ['felt', 'felt'], fight: ['fought', 'fought'], find: ['found', 'found'], fly: ['flew', 'flown'], forget: ['forgot', 'forgotten'], get: ['got', 'gotten'], give: ['gave', 'given'], go: ['went', 'gone'], grow: ['grew', 'grown'], have: ['had', 'had'], hear: ['heard', 'heard'], hide: ['hid', 'hidden'], hit: ['hit', 'hit'], hold: ['held', 'held'], hurt: ['hurt', 'hurt'], keep: ['kept', 'kept'], know: ['knew', 'known'], leave: ['left', 'left'], lend: ['lent', 'lent'], let: ['let', 'let'], lose: ['lost', 'lost'], make: ['made', 'made'], mean: ['meant', 'meant'], meet: ['met', 'met'], pay: ['paid', 'paid'], put: ['put', 'put'], read: ['read', 'read'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'], rise: ['rose', 'risen'], run: ['ran', 'run'], say: ['said', 'said'], see: ['saw', 'seen'], sell: ['sold', 'sold'], send: ['sent', 'sent'], set: ['set', 'set'], shake: ['shook', 'shaken'], shine: ['shone', 'shone'], show: ['showed', 'shown'], sing: ['sang', 'sung'], sit: ['sat', 'sat'], sleep: ['slept', 'slept'], speak: ['spoke', 'spoken'], spend: ['spent', 'spent'], stand: ['stood', 'stood'], steal: ['stole', 'stolen'], swim: ['swam', 'swum'], take: ['took', 'taken'], teach: ['taught', 'taught'], tell: ['told', 'told'], think: ['thought', 'thought'], throw: ['threw', 'thrown'], understand: ['understood', 'understood'], wake: ['woke', 'woken'], wear: ['wore', 'worn'], win: ['won', 'won'], write: ['wrote', 'written'], hang: ['hung', 'hung'], lie: ['lay', 'lain']
  };
  const IRR_ADJ = { good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], many: ['more', 'most'], much: ['more', 'most'], little: ['less', 'least'], far: ['farther', 'farthest'] };
  const IRR_PL = { child: 'children', man: 'men', woman: 'women', foot: 'feet', tooth: 'teeth', mouse: 'mice', person: 'people', fish: 'fish', sheep: 'sheep' };
  const EXTRA = `can't won't don't doesn't didn't isn't aren't wasn't weren't haven't hasn't hadn't couldn't wouldn't shouldn't mustn't i'm you're he's she's it's we're they're that's there's here's what's who's where's let's i'll you'll he'll she'll we'll they'll it'll i've you've we've they've i'd you'd he'd she'd we'd they'd cannot better best worse worst more most less least farther further children men women feet teeth mice people`;

  const D = new Set();
  [FUNC, NOUN, VERB, ADJ, ADV, EXTRA, MORE, BIG].forEach(s => set(s).forEach(w => D.add(w)));
  Object.entries(IRR).forEach(([b, f]) => { D.add(b); f.forEach(x => D.add(x)); });
  const VB = set(VERB); Object.keys(IRR).forEach(b => VB.add(b));
  const AD = set(ADJ);
  const PAST2BASE = {}; Object.entries(IRR).forEach(([b, [p, pp]]) => { if (p !== b) PAST2BASE[p] = b; if (pp !== b) PAST2BASE[pp] = PAST2BASE[pp] || b; });
  const VOW = /^[aeiou]/;

  // ---------- inflection ----------
  const DOUBLE_EXTRA = set('begin forget prefer admit occur refer control regret permit travel');
  const cvc = b => b.length <= 4 && /[^aeiou][aeiou][^aeiouwxy]$/.test(b) && !/^(open|visit|enter|listen|happen)$/.test(b);
  function inflect(b, suf) {
    if (suf === 's') {
      if (b === 'have') return 'has'; if (b === 'be') return 'is';
      if (/(s|sh|ch|x|z|o)$/.test(b) && b !== 'piano' && b !== 'photo') return b + 'es';
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies';
      return b + 's';
    }
    if (suf === 'ed') {
      if (/e$/.test(b)) return b + 'd';
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
      if (cvc(b) || DOUBLE_EXTRA.has(b)) return b + b.slice(-1) + 'ed';
      return b + 'ed';
    }
    if (suf === 'ing') {
      if (/ie$/.test(b)) return b.slice(0, -2) + 'ying';
      if (/[^eoy]e$/.test(b) && b !== 'be') return b.slice(0, -1) + 'ing';
      if (cvc(b) || DOUBLE_EXTRA.has(b)) return b + b.slice(-1) + 'ing';
      return b + 'ing';
    }
    if (suf === 'er' || suf === 'est') {
      if (/e$/.test(b)) return b + (suf === 'er' ? 'r' : 'st');
      if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'i' + suf;
      if (cvc(b)) return b + b.slice(-1) + suf;
      return b + suf;
    }
    return b + suf;
  }
  const longAdj = b => b.length >= 7 || /(ful|ous|ing|ive|ed|ble|ant|ent|al|ic|less)$/.test(b);

  // 単語の判定 → {ok:true} / {ok:false, kind, fix}
  function checkWord(w) {
    if (D.has(w) || /^\d/.test(w) || w.length === 1) return { ok: true };
    const base = w.replace(/'s$|s'$/, '');
    if (base !== w && (D.has(base) || checkWord(base).ok)) return { ok: true };
    // 不規則動詞に -ed をつけた形
    const m = w.match(/^(.+?)(ed|d)$/);
    if (m) {
      for (const b of [m[1], m[1] + 'e', m[1].replace(/(.)\1$/, '$1')]) {
        if (IRR[b] && IRR[b][0] !== b + 'ed') return { ok: false, kind: 'irr', fix: IRR[b][0], base: b };
      }
    }
    // 複数形の不規則
    for (const [b, pl] of Object.entries(IRR_PL)) if (w === b + 's' || w === b + 'es') return { ok: false, kind: 'pl', fix: pl, base: b };
    // 比較級・最上級
    const mc = w.match(/^(.+?)(er|est|r|st)$/);
    if (mc) {
      const suf = mc[2].replace(/^(r|st)$/, x => (x === 'r' ? 'er' : 'est'));
      for (const b of [mc[1], mc[1] + 'e', mc[1].replace(/i$/, 'y'), mc[1].replace(/(.)\1$/, '$1')]) {
        if (IRR_ADJ[b] && AD.has(b) || IRR_ADJ[b] && b === 'much') return { ok: false, kind: 'cmp', fix: IRR_ADJ[b][suf === 'er' ? 0 : 1], base: b };
        if (AD.has(b)) {
          if (longAdj(b)) return { ok: false, kind: 'more', fix: (suf === 'er' ? 'more ' : 'most ') + b, base: b };
          if (inflect(b, suf) === w) return { ok: true };
          return { ok: false, kind: 'spell', fix: inflect(b, suf), base: b };
        }
      }
    }
    // 規則変化（-s / -ed / -ing / -er / -ly など）
    const tries = [];
    const add = (b, suf) => tries.push([b, suf]);
    let x;
    if ((x = w.match(/^(.+)ies$/))) add(x[1] + 'y', 's');
    if ((x = w.match(/^(.+)es$/))) add(x[1], 's');
    if ((x = w.match(/^(.+)s$/))) add(x[1], 's');
    if ((x = w.match(/^(.+)ied$/))) add(x[1] + 'y', 'ed');
    if ((x = w.match(/^(.+)ed$/))) { add(x[1], 'ed'); add(x[1] + 'e', 'ed'); add(x[1].replace(/(.)\1$/, '$1'), 'ed'); }
    if ((x = w.match(/^(.+)d$/))) add(x[1], 'ed');
    if ((x = w.match(/^(.+)ying$/))) add(x[1] + 'ie', 'ing');
    if ((x = w.match(/^(.+)ing$/))) { add(x[1], 'ing'); add(x[1] + 'e', 'ing'); add(x[1].replace(/(.)\1$/, '$1'), 'ing'); }
    if ((x = w.match(/^(.+)ily$/))) add(x[1] + 'y', 'ly');
    if ((x = w.match(/^(.+)ly$/))) { add(x[1], 'ly'); add(x[1] + 'le', 'ly'); }
    if ((x = w.match(/^(.+)ally$/))) add(x[1], 'ly');
    if ((x = w.match(/^(.+)(ful|less|ness|ment|er|or|ist|ion|ation|y)$/))) { add(x[1], x[2]); add(x[1] + 'e', x[2]); add(x[1].replace(/(.)\1$/, '$1'), x[2]); add(x[1].replace(/i$/, 'y'), x[2]); }
    let verbFix = null;
    for (const [b, suf] of tries) {
      if (!D.has(b)) continue;
      if (VB.has(b) && (suf === 's' || suf === 'ed' || suf === 'ing')) {
        if (suf === 'ed' && IRR[b] && IRR[b][0] !== inflect(b, 'ed')) { verbFix = verbFix || { ok: false, kind: 'irr', fix: IRR[b][0], base: b }; continue; }
        if (inflect(b, suf) === w || (suf === 's' && b + 's' === w && !/[^aeiou]y$/.test(b)) || (b === 'travel' && (w === 'traveled' || w === 'traveling'))) return { ok: true };
        verbFix = verbFix || { ok: false, kind: 'spell', fix: inflect(b, suf), base: b };
        continue;
      }
      return { ok: true };
    }
    if (verbFix) return verbFix;
    // スペルミス候補
    const near = nearest(w);
    if (near) return { ok: false, kind: 'spell', fix: near };
    return { ok: true, unknown: true };
  }
  // Damerau（OSA）距離
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      let rowMin = 1e9;
      for (let j = 1; j <= b.length; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v; if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
    }
    return d[a.length][b.length];
  }
  const DL = [...D].filter(w => /^[a-z]+$/.test(w) && w.length >= 2);
  function nearest(w) {
    if (w.length < 3) return null;
    const max = w.length <= 4 ? 1 : 2;
    let best = null, bd = max + 1;
    for (const c of DL) { const v = dist(w, c, max); if (v < bd || (v === bd && best && Math.abs(c.length - w.length) < Math.abs(best.length - w.length))) { bd = v; best = c; } }
    return bd <= max ? best : null;
  }

  // ---------- tokenize ----------
  const EXP = { "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "don't": ['do', 'not'], "doesn't": ['does', 'not'], "didn't": ['did', 'not'], "isn't": ['is', 'not'], "aren't": ['are', 'not'], "wasn't": ['was', 'not'], "weren't": ['were', 'not'], "haven't": ['have', 'not'], "hasn't": ['has', 'not'], "couldn't": ['could', 'not'], "wouldn't": ['would', 'not'], "shouldn't": ['should', 'not'], "mustn't": ['must', 'not'], "i'm": ['i', 'am'], "you're": ['you', 'are'], "we're": ['we', 'are'], "they're": ['they', 'are'], "he's": ['he', 'is'], "she's": ['she', 'is'], "it's": ['it', 'is'], "that's": ['that', 'is'], "there's": ['there', 'is'], "let's": ['let', 'us'], "i'll": ['i', 'will'], "you'll": ['you', 'will'], "we'll": ['we', 'will'], "they'll": ['they', 'will'], "he'll": ['he', 'will'], "she'll": ['she', 'will'], "it'll": ['it', 'will'], "i've": ['i', 'have'], "you've": ['you', 'have'], "we've": ['we', 'have'], "they've": ['they', 'have'] };
  const NOAPOS = { dont: "don't", doesnt: "doesn't", didnt: "didn't", cant: "can't", wont: "won't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't", havent: "haven't", hasnt: "hasn't", couldnt: "couldn't", shouldnt: "shouldn't", im: "i'm", ive: "i've", thats: "that's", whats: "what's", lets: "let's", youre: "you're", theyre: "they're" };
  function sentences(text) {
    const t = String(text).replace(/[’‘`]/g, "'").replace(/\r/g, '');
    const parts = []; const re = /[^.!?\n]+[.!?]*/g; let m;
    while ((m = re.exec(t))) { const s = m[0].trim(); if (s) parts.push(s); }
    return parts.map(s => {
      const raw = s.match(/[A-Za-z]+(?:'[A-Za-z]+)*|\d+(?:[.,]\d+)?/g) || [];
      const toks = [];
      raw.forEach((r, k) => { let lw = r.toLowerCase(); if (NOAPOS[lw]) lw = NOAPOS[lw]; (EXP[lw] || [lw]).forEach(x => toks.push({ w: x, o: r, k })); });
      return { s, raw, toks, end: /[.!?]$/.test(s) };
    });
  }

  // ---------- grammar ----------
  const SUBJ3 = set('he she it');
  const SUBJ_PL = set('i you we they');
  const MODAL = set('can could will would should must may might shall');
  const DOAUX = set('do does did');
  const TO_V = set('want wants wanted like likes liked need needs needed hope hopes hoped decide decides decided try tries tried plan plans planned going used able have has had would love loves loved began begin start started learn learned forget forgot remember remembered wish');
  const NOT_AFTER_BE = set('like love live open close clean free work rest dream plan help fun need cut set hit fly');
  const POSS = set('my his her our their your');
  const SING_N = set('father mother brother sister friend teacher dog cat grandfather grandmother uncle aunt family town city school country');
  const AN_OK = set('hour honest honor honour');
  const A_OK = set('uniform university unique useful usual user european one once unit union');
  const baseOf3s = w => { if (w === 'has') return 'have'; if (w === 'does') return 'do'; if (w === 'goes') return 'go'; if (w === 'is') return 'be'; let b; if (/ies$/.test(w) && VB.has(b = w.slice(0, -3) + 'y')) return b; if (/es$/.test(w) && VB.has(b = w.slice(0, -2))) return b; if (/s$/.test(w) && VB.has(b = w.slice(0, -1))) return b; return null; };
  const isPast = w => !!PAST2BASE[w] || (/ed$/.test(w) && (VB.has(w.slice(0, -2)) || VB.has(w.slice(0, -1)) || VB.has(w.slice(0, -3) + 'y') || VB.has(w.slice(0, -3))));
  const isBase = w => VB.has(w);
  function adjBase(w, suf) {
    if (!w.endsWith(suf)) return null; const st = w.slice(0, -suf.length);
    for (const b of [st, st.slice(0, -1), st + 'e', st.replace(/i$/, 'y')]) if (b && AD.has(b) && inflect(b, suf) === w) return b;
    return null;
  }

  function grammar(sts, issues, mark) {
    sts.forEach((S, si) => {
      const T = S.toks; if (!T.length) return;
      // 文頭の大文字
      const first = S.raw[0];
      if (first && /^[a-z]/.test(first) && first !== 'i') { issues.push({ t: 'cap', m: '文の最初は大文字で書こう', s: first }); mark(si, 0); }
      // 文末のピリオド
      if (!S.end && T.length >= 2) { issues.push({ t: 'punct', m: '文の終わりにピリオド（.）や ? をつけよう', s: '…' + S.raw.slice(-2).join(' ') }); mark(si, S.raw.length - 1); }
      for (let k = 0; k < T.length; k++) {
        const a = T[k], b = T[k + 1], c = T[k + 2];
        // i は大文字
        if (a.w === 'i' && a.o === 'i') { issues.push({ t: 'cap', m: '「I（わたしは）」はいつも大文字', s: a.o }); mark(si, a.k); }
        if (!b) continue;
        // 同じ単語のくり返し
        if (a.w === b.w && a.k !== b.k && !/^(that|very|had|ha)$/.test(a.w)) { issues.push({ t: 'gram', m: `同じ単語「${b.o}」が2回続いているよ`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // a / an
        if (a.w === 'a' && VOW.test(b.w) && !A_OK.has(b.w) && !/^(u[nb]i|eu|one|use)/.test(b.w)) { issues.push({ t: 'gram', m: `母音で始まる語の前は「an」：an ${b.o}`, s: a.o + ' ' + b.o }); mark(si, a.k); }
        if (a.w === 'an' && !VOW.test(b.w) && !AN_OK.has(b.w)) { issues.push({ t: 'gram', m: `子音で始まる語の前は「a」：a ${b.o}`, s: a.o + ' ' + b.o }); mark(si, a.k); }
        // 主語と be 動詞
        const prev = T[k - 1] ? T[k - 1].w : '';
        if (a.w === 'i' && (b.w === 'is' || b.w === 'are')) { issues.push({ t: 'gram', m: '主語が I のときは「am / was」', s: a.o + ' ' + b.o }); mark(si, b.k); }
        if ((a.w === 'you' || a.w === 'we' || a.w === 'they') && (b.w === 'is' || b.w === 'am' || (b.w === 'was' && prev !== 'if'))) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは「are / were」`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        if (SUBJ3.has(a.w) && (b.w === 'are' || b.w === 'am' || (b.w === 'were' && prev !== 'if' && prev !== 'wish'))) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは「is / was」`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        if (SUBJ3.has(a.w) && b.w === 'do' && !(c && c.w === 'you')) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは do ではなく does（否定は doesn't）`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // 三単現
        if (SUBJ3.has(a.w) && isBase(b.w) && !MODAL.has(b.w) && !DOAUX.has(b.w) && b.w !== 'be' && !(T[k - 1] && /^(let|make|made|help|helps|see|saw|watch|hear|heard)$/.test(T[k - 1].w))) {
          issues.push({ t: 'gram', m: `主語が ${a.o} のとき、現在の文では動詞に s をつけよう：${inflect(b.w, 's')}`, s: a.o + ' ' + b.o }); mark(si, b.k);
        }
        if (POSS.has(a.w) && SING_N.has(b.w) && c && isBase(c.w) && !MODAL.has(c.w) && !DOAUX.has(c.w) && !/^(and|or)$/.test(c.w) && c.w !== 'be' && T[k + 3] && !/^(and|or)$/.test(T[k + 3].w)) {
          issues.push({ t: 'gram', m: `主語が「${a.o} ${b.o}」（3人称単数）なので、動詞に s をつけよう：${inflect(c.w, 's')}`, s: `${a.o} ${b.o} ${c.o}` }); mark(si, c.k);
        }
        if (SUBJ_PL.has(a.w) && baseOf3s(b.w) && b.w !== 'is' && !(a.w === 'you' && prev === 'thank')) { issues.push({ t: 'gram', m: `主語が ${a.o} のときは s をつけない：${baseOf3s(b.w) === 'have' ? 'have' : baseOf3s(b.w)}`, s: a.o + ' ' + b.o }); mark(si, b.k); }
        // 助動詞の後は原形
        if (MODAL.has(a.w)) {
          let n = b, nk = k + 1; if (n.w === 'not' && T[k + 2]) { n = T[k + 2]; nk = k + 2; }
          if (n.w === 'to') { issues.push({ t: 'gram', m: `${a.o} の後に to はいらないよ`, s: a.o + ' ' + n.o }); mark(si, n.k); }
          else if ((baseOf3s(n.w) && n.w !== 'is') || isPast(n.w) && !isBase(n.w) || /ing$/.test(n.w) && VB.has(n.w.replace(/ing$/, ''))) {
            const bb = baseOf3s(n.w) || PAST2BASE[n.w] || n.w.replace(/(ing|ied|ed|d)$/, '');
            issues.push({ t: 'gram', m: `${a.o} の後は動詞の原形：${a.o} ${VB.has(bb) ? bb : '（原形）'}`, s: a.o + ' ' + n.o }); mark(si, n.k);
          } else if (n.w === 'is' || n.w === 'am' || n.w === 'are' || n.w === 'was' || n.w === 'were') { issues.push({ t: 'gram', m: `${a.o} の後は be（原形）：${a.o} be`, s: a.o + ' ' + n.o }); mark(si, n.k); }
          void nk;
        }
        // do / does / did の後は原形
        if (DOAUX.has(a.w) && k > 0) {
          let n = b; if ((n.w === 'not' || SUBJ_PL.has(n.w) || SUBJ3.has(n.w)) && T[k + 2]) n = T[k + 2];
          if (n !== b || b.w === 'not') {
            if ((isPast(n.w) && !isBase(n.w)) || (baseOf3s(n.w) && n.w !== 'is' && VB.has(baseOf3s(n.w)) && n !== b)) { const bb = baseOf3s(n.w) || PAST2BASE[n.w] || n.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `${a.o} の後は動詞の原形：${bb}`, s: a.o + ' … ' + n.o }); mark(si, n.k); }
          }
        }
        if (DOAUX.has(a.w) && k === 0 && c && (SUBJ_PL.has(b.w) || SUBJ3.has(b.w)) && ((isPast(c.w) && !isBase(c.w)) || (baseOf3s(c.w) && c.w !== 'is'))) {
          const bb = baseOf3s(c.w) || PAST2BASE[c.w] || c.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `疑問文の ${a.o} の後は動詞の原形：${bb}`, s: `${a.o} ${b.o} ${c.o}` }); mark(si, c.k);
        }
        // want to など to の後は原形
        if (a.w === 'to' && T[k - 1] && TO_V.has(T[k - 1].w) && !(T[k - 1].w === 'used' && false)) {
          if ((isPast(b.w) && !isBase(b.w)) || (baseOf3s(b.w) && b.w !== 'is')) { const bb = baseOf3s(b.w) || PAST2BASE[b.w] || b.w.replace(/(ied|ed|d)$/, ''); issues.push({ t: 'gram', m: `to の後は動詞の原形：to ${bb}`, s: `to ${b.o}` }); mark(si, b.k); }
        }
        // be動詞＋一般動詞の原形
        if (/^(am|is|are|was|were)$/.test(a.w) && isBase(b.w) && !NOT_AFTER_BE.has(b.w) && !AD.has(b.w) && !(c && c.w === 'to') && b.w !== 'be') {
          issues.push({ t: 'gram', m: `be動詞（${a.o}）と一般動詞（${b.o}）が並んでいるよ（${b.o}ing か、be動詞をとる）`, s: a.o + ' ' + b.o }); mark(si, b.k);
        }
        // more + 比較級
        if ((a.w === 'more' && (adjBase(b.w, 'er') || b.w === 'better' || b.w === 'worse')) || (a.w === 'most' && (adjBase(b.w, 'est') || b.w === 'best' || b.w === 'worst'))) {
          issues.push({ t: 'gram', m: `「${a.o} ${b.o}」は比較の形が二重になっているよ。${a.o} をとろう`, s: a.o + ' ' + b.o }); mark(si, a.k);
        }
      }
    });
  }

  // ---------- conditions ----------
  const COND = {
    sent: c => ({ label: `${c.n}文以上で書く`, test: (A) => [A.nSent >= c.n, `${A.nSent}文`] }),
    words: c => ({ label: `${c.n}語以上で書く`, test: (A) => [A.nWords >= c.n, `${A.nWords}語`] }),
    use: c => ({ label: c.label || `「${c.w[0]}」を使う`, test: (A) => { const hit = c.w.some(w => new RegExp(`(^|[^a-z'])${w.toLowerCase().replace(/ /g, '\\s+')}(?![a-z])`, 'i').test(A.text)); return [hit, hit ? '使えている' : '見つからない']; } }),
    reason: () => ({ label: '理由を書く（because / so など）', test: (A) => { const hit = /\b(because|so|that's why|that is why|the reason|first|for example|since)\b/i.test(A.text); return [hit, hit ? '書けている' : '理由の表現が見つからない']; } }),
    opinion: () => ({ label: '自分の考えを書く（I think など）', test: (A) => { const hit = /\b(i think|i don't think|i do not think|in my opinion|i agree|i disagree|i believe|i want|i like|i prefer|i would like|i'd like|i'd rather|i hope)\b/i.test(A.text); return [hit, hit ? '書けている' : '考えを表す表現が見つからない']; } }),
    side: c => ({ label: c.label, test: (A) => { const hit = c.w.some(w => new RegExp(`\\b${w}\\b`, 'i').test(A.text)); return [hit, hit ? '立場がわかる' : '立場が書かれていない']; } }),
    past: c => ({ label: `過去形を${c.n || 2}回以上使う`, test: (A) => { const n = A.toks.filter(t => isPast(t.w) || t.w === 'was' || t.w === 'were').length; return [n >= (c.n || 2), `${n}回`]; } }),
    future: () => ({ label: '未来の表現（will / be going to）を使う', test: (A) => { const hit = /\b(will|going to|'ll)\b/i.test(A.text) || /\b(i|you|he|she|we|they|it)'ll\b/i.test(A.text); return [hit, hit ? '使えている' : '見つからない']; } }),
    comp: () => ({ label: '比較の表現（〜er than / more 〜 than / better）を使う', test: (A) => { const hit = /\b([a-z]+er|more [a-z]+|better|worse|less [a-z]+) than\b/i.test(A.text) || /\b(the )?(best|most [a-z]+|[a-z]+est)\b/i.test(A.text) && /\b(best|most|est)\b/i.test(A.text); return [hit, hit ? '使えている' : '見つからない']; } }),
    ask: () => ({ label: '相手への質問を1つ入れる', test: (A) => { const hit = /\?/.test(A.text); return [hit, hit ? '入っている' : '？の文がない']; } }),
    topic: c => ({ label: c.label || 'テーマに合った内容', test: (A) => { const hit = c.w.some(w => new RegExp(`\\b${w}`, 'i').test(A.text)); return [hit, hit ? 'OK' : 'テーマの語が見つからない']; } })
  };

  // 採点
  function grade(q, text) {
    text = String(text || '');
    const ja = (text.match(/[぀-ヿ㐀-鿿！-～]/g) || []).length;
    const sts = sentences(text.replace(/[぀-ヿ㐀-鿿]+/g, ' '));
    const toks = []; sts.forEach(S => S.toks.forEach(t => toks.push(t)));
    const words = []; sts.forEach((S, si) => S.raw.forEach((r, k) => words.push({ si, k, r })));
    const nWords = words.length;
    const seen = new Set(); let nSent = 0;
    sts.forEach(S => { const key = S.raw.join(' ').toLowerCase(); if (S.raw.length >= 2 && !seen.has(key)) { seen.add(key); nSent++; } });
    const dup = sts.filter(S => S.raw.length >= 2).length - nSent;
    const issues = []; const bad = new Set();
    const mark = (si, k) => bad.add(si + ':' + k);
    // spelling / word forms
    sts.forEach((S, si) => S.raw.forEach((r, k) => {
      const lw = r.toLowerCase().replace(/^'+|'+$/g, '');
      if (/^\d/.test(lw)) return;
      const startCap = k === 0;
      const isCap = /^[A-Z]/.test(r);
      if (isCap && !startCap && !D.has(lw)) return; // 固有名詞
      if (NOAPOS[lw] && lw !== 'lets') { issues.push({ t: 'spell', m: `アポストロフィ（'）をつけよう → ${NOAPOS[lw].replace(/^i'/, "I'")}`, s: r }); mark(si, k); return; }
      const res = checkWord(lw);
      if (res.ok) return;
      if (isCap && startCap && res.kind === 'spell' && !(lw.length >= 5 && dist(lw, res.fix.split(' ').pop(), 1) <= 1)) return;
      const msg = { irr: `「${res.base}」は不規則動詞。過去形は ${res.fix}`, pl: `「${res.base}」の複数形は ${res.fix}`, cmp: `「${res.base}」の比較級・最上級は ${res.fix}`, more: `長い形容詞は「${res.fix}」の形にしよう`, spell: `つづりを確認しよう → ${res.fix}` }[res.kind];
      issues.push({ t: res.kind === 'spell' ? 'spell' : 'gram', m: msg, s: r });
      mark(si, k);
    }));
    grammar(sts, issues, mark);
    if (ja) issues.unshift({ t: 'ja', m: '日本語が入っているよ。英語だけで書こう', s: '' });
    if (dup > 0) issues.push({ t: 'dup', m: `同じ文が${dup}回くり返されているよ（文の数に数えない）`, s: '' });
    let acc = nWords ? Math.round((nWords - bad.size) / nWords * 100) : 0;
    if (ja) acc = Math.max(0, acc - Math.min(40, ja * 2));
    if (nWords < 5) acc = Math.min(acc, 40);
    const A = { text: text, toks, nWords, nSent };
    const conds = [{ label: '英語で書く', ok: !ja && nWords > 0, detail: ja ? '日本語が入っている' : 'OK' }].concat((q.conds || []).map(c => { const d = COND[c.k](c); const [ok, detail] = d.test(A); return { label: d.label, ok, detail }; }));
    const okConds = conds.every(c => c.ok);
    return { acc, conds, okConds, ok: okConds && acc >= 80, issues: issues.slice(0, 12), nIssues: issues.length, nWords, nSent, wrongWords: bad.size };
  }
  const condLabels = q => (q.conds || []).map(c => COND[c.k](c).label);
  function counts(text) { const sts = sentences(text); let w = 0, s = 0; const seen = new Set(); sts.forEach(S => { w += S.raw.length; const key = S.raw.join(' ').toLowerCase(); if (S.raw.length >= 2 && !seen.has(key)) { seen.add(key); s++; } }); return { w, s }; }

  SG.essay = { grade, condLabels, counts, checkWord, _dict: D };
})(SG);
