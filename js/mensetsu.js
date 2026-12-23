/* Study Go — 面接テストのしくみ：質問の選び方・具体的に聞く質問・採点
   答えは引数で受け取るだけで、どこにも保存しない（保存する処理は書かないこと） */
(function (SG) {
  'use strict';
  const TOTAL_MIN = 20;
  const MAX = { t: 15, s: 20, r: 15 }; // 話せているか・具体的か・質問に合っているか
  const NAME = { t: 'ちゃんと話せているか', s: '具体的に答えられているか', r: '質問に合った答えか' };

  // ================= 文字の整理 =================
  const norm = s => String(s || '').normalize('NFKC').replace(/[\s\u3000]+/g, '').replace(/!/g, '！').replace(/\?/g, '？');
  // 話すときのつなぎ言葉（えーと・あの など）
  const FILL = /え[ーえ～〜]*っ?と[ーぉお～〜]?|えー+|うーん+|んー+|あー+|あの[ーぉお～〜]+|その[ーぉお～〜]+|なんか/g;
  const strip = s => norm(s).replace(FILL, '').replace(/[、。，．,.！？…・「」『』（）()ー〜～\-]/g, '');
  const YES = /^(はい|ええ|そうです|あります|できます|守れます)/;
  const NO = /^(いいえ|いえ|ありません|していません|特に|とくに|ないです|参加していません|行っていません|知りません)|(入って|参加して|行って|所属して|読んで|見て|決まって|決めて|考えて|持って|知って|やって)(い)?(ません|ないです|なかった)|(特に|とくに)(あり|な)|まだ(決|考え|わか|分か)|(いいえ|いえ)[、。]|(?:は|が|も|こと)(ありません|ないです)(?!か)/;
  // 「まだ決めていません」「いません」「帰宅部でした」のように、「ない」とだけ答えた文
  const NONE = /^(はい、)?(特に|とくに|あまり|ほとんど|何も|なにも|まだ|だれも|誰も|今は|今のところ)*(、)?((家|家で|勉強|スマホ|スマートフォン|委員会|係|友達|尊敬する人|本)(は|を|も)?)?(ほとんど|特に|何も|まだ|あまり)?(していません|していませんでした|してません|していないです|やっていません|やっていませんでした|いません|いないです|持っていません|持ってません|持っていないです|読みません|読まないです|緊張しません|緊張しないです|決めていません|決まっていません|覚えていません|言われたことがありません)$|(行けませんでした|行けなかったです|参加できませんでした|参加できなかったです)$|^(私は|僕は)?(帰宅部)(です|でした)$|^どちらも(苦手|得意ではない|得意ではありません)/;
  const DUNNO = /^(すみません|すいません|申し訳ありません|ごめんなさい)?(、|。)?(ちょっと|よく)?(わかりません|分かりません|わからないです|分からないです|思いつきません|思いうかびません|答えられません|知りません)(。)?$/;
  const YESONLY = /^(はい|ええ)?(、)?(あります|ありました|います|いました|しています|していました|知っています|持っています|あると思います|そうです)?$/;
  const DUNNO2 = /(わかりません|分かりません|わからないです|分からないです|思いつきません)$/;
  const POLITE = /(です|ます|でした|ました|ません|でしょう|でしょうか|ください|ございます|ございました|願います|ですか|ますか|ませんか)[ねよ]?$/;
  const POLITE_IN = /(です|ます|でした|ました|ません|ございます)/;
  const CASUAL = /マジ|まじで|ヤバ|やば[いくかす]|っていうか|てゆーか|じゃん|だよね?(?:$|。)|だし(?:$|。)|めんど|だるい|うざ|ウザ|ウケる|っす(?:$|。|ね)|だもん|かなー?(?:$|。)|みたいな(?:$|。)|超(?=[ぁ-んァ-ヶ一-龠])|めっちゃ/g;
  const HALF = /(が|を|は|に|と|で|て|の|も|けど|し|から|ので|とか|へ)$/;

  // 意味のない文字の並び（同じ文字のくり返し・日本語がない など）
  function junk(s) {
    const c = strip(s); if (!c) return false;
    if (!/[ぁ-んァ-ヶ一-龠々]/.test(c)) return !/^\d+(分|時間|回|人|冊|級|点)?$/.test(c);
    const u = new Set(c).size;
    return (c.length >= 5 && u <= 2) || (c.length >= 12 && u / c.length < 0.28);
  }
  // 答えの種類：none=答えなし / junk / dunno=わかりません / no=いいえ・ありません / short=短い / long
  function kind(q, a) {
    const n = norm(a); const c = strip(a);
    if (!c) return 'none';
    if (junk(a)) return 'junk';
    if (DUNNO.test(n.replace(FILL, ''))) return 'dunno';
    const nf = n.replace(FILL, ''), nt = nf.replace(/[。！…]+$/, '');
    if ((q.ty === 'yn' || q.no) && c.length <= 45 && ((NO.test(nf) && !YES.test(n)) || NONE.test(nt))) return 'no';
    if (c.length <= 22 && !/が、|ので|けど/.test(nt) && DUNNO2.test(nt)) return 'dunno';
    if (c.length <= 38) return 'short';
    if (c.length <= 60 && detail(c) < 2) return 'short';
    return 'long';
  }

  // ================= 具体性の手がかり =================
  const WHY = /から(?!ない|出|来|の|も|は|、?始)|ので|ため(?!に[はも])|ためです|理由|きっかけ|なぜなら|おかげ/;
  const EVENT = /とき|時に|時は|例えば|たとえば|年生|年のとき|小学|中学|(?:[いきぎしちにびみりっんえけせてねべめれ])(?:ました|た[。、とのら時])|てきました|経験|大会|試合|発表会|文化祭|体育祭|修学旅行|説明会|見学|先日|昨日|去年|今年|夏休み|冬休み|春|秋|前に|前は|以前|最初/;
  const NUM = /[0-9一二三四五六七八九十百何数]+(?:年|回|人|時間|分|点|位|日|週|か月|ヶ月|カ月|冊|級|ページ|個|度|倍|時|歳|才|つ|キロ|メートル|月|曜)|毎日|毎朝|毎晩|毎週|毎月|週末|平日|休日|半分|[ァ-ヶー]{4,}|「[^」]+」|『[^』]+』/;
  const GROW = /学び|学ん|身につ|できるように|なりました|成長|気づ|大切|感じ|嬉し|うれし|思いました|思います|考え|今後|これから|高校では|高校でも|入学|たいです|たいと|生か|活か|つもり|目標|続け/;
  const detail = c => [WHY, EVENT, NUM, GROW].filter(r => r.test(c)).length;
  const VAGUE = /いろいろ|色々|さまざま|様々|なんとなく|何となく|ふつう|普通に|特に(?:ありません|ない)|とりあえず/;

  // 具体的に聞く質問の型ごとに、合っている答えに出てくる言葉
  const TY = {
    why: /から|ので|ため|理由|きっかけ|思|好き|たい|感じ|おかげ|必要|大切|そうです/,
    ex: /とき|時|例えば|たとえば|した|ました|ます|経験|大会|試合|年|ている|ありません|こと/,
    how: /ように|して|する|します|毎日|時間|方法|工夫|まず|相談|決め|ます|たい/,
    next: /たい|つもり|目標|予定|思|頑張|ます|将来|高校|今後|これから/,
    learn: /学|身につ|気づ|できるように|大切|変わ|成長|思|感じ|なり|役に立|こと/,
    what: /です|ます|こと|もの/, open: /です|ます|こと/, yn: /はい|いいえ|あります|ありません|です|ます/,
    num: /[0-9一二三四五六七八九十半]+(?:分|時間|時|回|日)|くらい|ぐらい|ほど|約/
  };

  // ================= 面接官の質問 =================
  // 「はい！野球部です。」→「野球部」。使えそうにないときは空にする
  function echo(a) {
    let s = norm(a).replace(FILL, '').replace(/^(はい|ええ|そうですね|いいえ)[！、。]*/, '');
    s = s.replace(/[。！]+$/, '');
    if (/[。！？]/.test(s) || !/(です|でした|と思います|だと思います)$/.test(s)) return '';
    s = s.replace(/(だと思います|と思います|のほうです|でした|なところです|ところです|ことです|です)$/, m => (m === 'なところです' ? 'なところ' : m === 'ところです' ? 'ところ' : m === 'ことです' ? 'こと' : ''));
    s = s.replace(/^[、]+/, '').replace(/^(一言で(?:表すと|言うと)|どちらかというと|どちらかと言うと|たぶん|やはり|やっぱり)、?/, '');
    s = s.replace(/^(私の|僕の|ぼくの|自分の)?(趣味|特技|夢|長所|強み|将来の夢|目標|私|僕|理由|得意な教科|尊敬する人|部活動?|一番[^はが、]{1,10}の)(は|が)、?/, '');
    s = s.replace(/^(私|僕|ぼく)(は|が)、?/, '').replace(/^[、]+|[、]+$/g, '');
    const len = s.replace(/[、「」『』]/g, '').length;
    if (len < 2 || len > 16) return '';
    if (!/こと$/.test(s) && /(から|ので|けど|が|は|を|に|で|と|も|て|の|し|ある|ない|いい|よかった|そう|それ|これ|あれ|どれ|同じ)$/.test(s)) return '';
    if (!/[ァ-ヶ一-龠A-Za-z]/.test(s) && s.length < 3) return '';
    return s;
  }
  // 「〜ことのことですが」にならないようにする。もともと「 」がついている言葉には、もう一度つけない
  const fillX = (t, x) => t.replace(/\[\[([^\]]*)\]\]/g, (m, y) => (!x || (/こと$/.test(x) && /とのこと/.test(y)) ? '' : /^「[^」]*」$/.test(x) ? y.replace('「{x}」', x) : y.replace('{x}', x.replace(/「/g, '『').replace(/」/g, '』'))));

  /* 答えではなく、面接官へのお願いや確認のとき（この間は採点しない）
     again=もう一度聞きたい / think=少し考えたい / ok=「漫画でもいいですか？」 */
  function meta(q, a) {
    const n = norm(a).replace(FILL, ''), c = strip(a); if (!c || c.length > 40 || q.last) return null;
    if (/もう(一|1)(度|回).{0,14}(お願い|言って|おっしゃって|いい|よろし|聞|ください)|(聞き取れ|聞きとれ|聞こえ)(ません|なかった|ない)/.test(n)) return { t: 'again', say: 'はい、もう一度言いますね。' };
    if (/(考え|時間|お時間|待って|待た).{0,12}(ください|よろしい|いいですか|お願い|もらえ|いただけ)/.test(n) && /少し|ちょっと|すこし|時間|待/.test(n)) return { t: 'think', say: 'はい、どうぞ。ゆっくり考えてください。' };
    if (/(でも|ても)(いい|よい|よろしい|だいじょうぶ|大丈夫)(です|でしょう)か[？。]?$/.test(n)) return { t: 'ok', say: 'はい、かまいません。' };
    return null;
  }

  /* 次に具体的に聞くことを選ぶ。
     はみでの法則（はい！・短く・です）のように短く答えたとき、つづけて具体的に聞く（1つの質問につき2回まで）。
     長くくわしく答えたときは、そのまま次の質問へ進む */
  const FU_MAX = 2;
  function follow(q, turns, R) {
    const last = turns[turns.length - 1]; const fuN = turns.length - 1;
    if (!last || fuN >= FU_MAX) return null;
    const k = kind(q, last.a);
    if (k === 'none' || k === 'junk' || k === 'dunno') return null; // 答えられなかったときは、次の質問へ
    if (fuN === 0 && k === 'no') return q.no ? { ty: 'open', q: q.no, no: true } : null;
    // 「はい、あります。」だけのときは、まず中身を聞く
    if (fuN === 0 && q.yes && YESONLY.test(strip(last.a))) return { ty: 'what', q: q.yes, part: true };
    // 「長所と短所は？」のように2つ聞いたのに、片方しか答えていないときは、もう片方を聞く
    if (fuN === 0 && q.parts) { const n0 = norm(last.a); const p = q.parts.find(z => !z.re.test(n0) && (!z.when || z.when.test(n0))); if (p) return { ty: p.ty || 'what', q: fillX(p.q, turnFit(q, last, 0) >= 0.5 ? echo(last.a) : ''), part: true }; }
    if (k === 'long') return null;
    const all = strip(turns.map(t => t.a).join(''));
    if (fuN >= 1 && (strip(last.a).length > 30 || detail(all) >= 3)) return null; // 具体的に答えられたら次へ
    if (last.no) return null;
    const used = turns.map(t => t.fi).filter(v => v !== undefined);
    let L = q.fu.map((f, i) => ({ ty: f[0], q: f[1], fi: i })).filter(f => !used.includes(f.fi));
    if (!L.length) return null;
    // もう答えに入っていることは聞かない（理由を言っていたら、理由ではなくできごとを聞く など）
    const skip = L.filter(f => !((f.ty === 'why' && WHY.test(all)) || (f.ty === 'learn' && /学び|学ん|身につ/.test(all))));
    if (skip.length) L = skip;
    const f = fuN === 0 ? L[0] : L[Math.floor((R || Math.random)() * L.length)];
    return { ty: f.ty, fi: f.fi, q: fillX(f.q, fuN === 0 && turnFit(q, last, 0) >= 0.5 ? echo(last.a) : '') };
  }

  // ================= 質問の順番 =================
  // ジャンルごとに、最初の質問（key）→ のこりをまぜた順。before に前回の質問を入れると、うしろに回す
  function plan(before, R) {
    R = R || Math.random; const old = new Set(before || []);
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return SG.MEN_GEN.map((g, gi) => {
      const L = SG.MEN_Q.filter(q => q.g === gi && !q.last);
      const rest = mix(L.filter(q => !q.key)); const ord = rest.filter(q => !old.has(q.id)).concat(rest.filter(q => old.has(q.id)));
      const out = L.filter(q => q.key).concat(ord);
      // 「短所を直すために…」は「長所と短所は？」のあとに聞く
      out.filter(q => q.after).forEach(q => { const i = out.indexOf(q), j = out.findIndex(z => z.id === q.after); if (j > i) { out.splice(i, 1); out.splice(out.findIndex(z => z.id === q.after) + 1, 0, q); } });
      return out.map(q => q.id);
    });
  }
  const byId = id => SG.MEN_Q.find(q => q.id === id) || null;
  // ジャンルの終わりの目安（分）：2・7・10・13・17・20
  const ENDS = SG.MEN_GEN.reduce((a, g) => a.concat((a[a.length - 1] || 0) + g.min), []);

  /* 次に何をするか。st = { g, plan, sets:[{id, turns}], }、ms = 始めてからの時間
     { t:'q', g, id } 次の質問 / { t:'end', over } 終わり
     ・ジャンルの時間がすぎたら次のジャンルへ。
     ・20分をこえたら、そのジャンルが終わったところで面接も終わり。 */
  function next(st, ms) {
    const min = ms / 60000; let g = st.g;
    const asked = new Set(st.sets.map(s => s.id)); const G = SG.MEN_GEN.length - 1;
    const setOf = id => st.sets.find(s => s.id === id);
    const can = id => {
      const q = byId(id); if (!q || asked.has(id)) return false;
      if (q.after && !asked.has(q.after)) return false;
      if (q.dep) { const d = setOf(q.dep); if (!d || !['short', 'long'].includes(kind(byId(q.dep), d.turns[0].a))) return false; }
      return true;
    };
    const last = SG.MEN_Q.find(q => q.last);
    const doneG = st.sets.some(s => byId(s.id).g === g);
    if (asked.has(last.id)) return { t: 'end', over: false };
    const over = min >= TOTAL_MIN;
    if (g === G) {
      // さいごのジャンル：のこり1分になったら「最後に…」を聞いて終わる
      const id = min >= TOTAL_MIN - 1 && doneG ? null : st.plan[g].find(can);
      return { t: 'q', g, id: id || last.id };
    }
    if (doneG && over) return { t: 'end', over: true };
    if (!doneG || min < ENDS[g]) { const id = st.plan[g].find(can); if (id) return { t: 'q', g, id }; }
    return next(Object.assign({}, st, { g: g + 1 }), ms);
  }

  // ================= 採点（文の形と言葉を見る目安） =================
  const clamp = v => Math.max(0, Math.min(1, v));
  function turnTalk(q, t, i) {
    const k = kind(q, t.a); const bad = [];
    if (k === 'none' || k === 'junk') return { v: 0, bad: ['none'] };
    const n = norm(t.a); const c = strip(t.a); let v = 1;
    const tail = n.replace(/[。！？…、]+$/, '');
    if (!POLITE.test(tail)) {
      const pol = POLITE_IN.test(n);
      if (HALF.test(tail) && c.length > 4) { v -= pol ? 0.2 : 0.4; bad.push('half'); }
      else if (/^はい$|^いいえ$/.test(c)) { v -= i === 0 && q.ty === 'yn' ? 0.35 : 0.5; bad.push('one'); }
      else { v -= pol ? 0.2 : 0.4; bad.push('polite'); }
    }
    const cas = (n.match(CASUAL) || []).length; if (cas) { v -= Math.min(0.35, 0.18 * cas); bad.push('casual'); }
    const fil = (n.match(FILL) || []).length; if (fil >= 2 && fil / Math.max(1, c.length / 40) > 1) { v -= Math.min(0.25, 0.06 * fil); bad.push('filler'); }
    if (t.by === 'mic') {
      if (t.sec >= 3 && c.length >= 12) { const cps = c.length / t.sec; if (cps < 1.8) { v -= 0.15; bad.push('slow'); } else if (cps > 11) { v -= 0.1; bad.push('fast'); } }
      if (t.wait > 12) { v -= 0.1; bad.push('wait'); }
    }
    if (k === 'dunno') v = Math.min(v, 0.5);
    return { v: clamp(v), bad };
  }
  // その質問らしい言葉がどれだけ出てくるか。どの質問の答えにも出てくる言葉（毎日・続け など）は軽く数える
  const altW = {};
  function alts(q) {
    if (altW[q.id]) return altW[q.id];
    const L = q.k.source.split('|').filter(Boolean).map(w => new RegExp(w, q.k.flags));
    return (altW[q.id] = L.map(re => { const df = SG.MEN_Q.filter(z => z !== q && !z.last && re.test(norm(z.ex))).length; return { re, w: df <= 2 ? 1 : df <= 5 ? 0.6 : df <= 12 ? 0.3 : 0.1 }; }));
  }
  const hit = (q, n) => alts(q).reduce((a, x) => a + (x.re.test(n) ? x.w : 0), 0);
  function turnFit(q, t, i, prev) {
    const k = kind(q, t.a);
    if (k === 'none' || k === 'junk') return 0;
    if (t.rep) return 0.15; // ほかの質問と同じ答えのくり返し
    const n = norm(t.a), c = strip(t.a);
    if (q.none && (NO.test(n) || YES.test(n) || /か[？。]*$/.test(n))) return 1; // 最後の「質問はありますか？」には、質問で答えてもよい
    if (k === 'dunno') return 0.25;
    if (i === 0) {
      if (k === 'no') return q.nf || 1; // 「いいえ」と正直に答えるのも、質問に合った答え（「自己PRは？」に「ありません」などは低め：nf）
      const h = hit(q, n);
      if (q.need === 'num') return TY.num.test(n) && (h >= 0.3 || c.length <= 24) ? 1 : h > 0 ? 0.5 : 0.25;
      // 短い答えは、質問に合う言葉が1つでもあればよい。長い答えは、その質問らしい言葉がどれだけあるかを見る
      if (h >= 1 || (h > 0 && c.length <= 24)) return 1;
      if (h >= 0.6) return 0.85;
      if (q.ty === 'yn' && YES.test(n)) return c.length <= 24 ? 0.8 : 0.65;
      if (q.ty === 'why' && c.length <= 24 && WHY.test(n + '。')) return 0.8; // 「楽しそうだからです」のように、理由だけを短く答えたとき
      return h > 0 ? 0.6 : q.ty === 'open' ? 0.5 : 0.35;
    }
    const ty = TY[t.ty] || TY.open; const kw = q.k.test(n);
    // 前の答えと同じ言葉が出てくるか（話がつながっているか）
    const words = (norm(prev).match(/[ァ-ヶー]{3,}|[一-龠々]{2,}/g) || []); const link = words.some(w => n.includes(w));
    if (ty.test(n) && (kw || link)) return 1;
    if (t.part && !kw) return ty.test(n) ? 0.5 : 0.3; // 「では、苦手な教科は？」のように、中身を聞いた質問
    if (kw || link) return 0.85;
    return ty.test(n) ? (detail(c) >= 2 ? 0.75 : 0.6) : 0.35;
  }
  function specific(q, turns) {
    const live = turns.filter(t => !t.rep && !['none', 'junk', 'dunno'].includes(kind(q, t.a)));
    if (!live.length) return { v: 0, miss: ['none'] };
    const raw = norm(live.map(t => t.a + '。').join('')); const c = strip(raw); const miss = [];
    if (q.none && NO.test(raw) && c.length < 20) return { v: 0.5, miss: ['add'] };
    let v = 0;
    const has = { why: WHY.test(raw), ev: EVENT.test(raw), num: NUM.test(raw), grow: GROW.test(raw) };
    v += (has.why ? 0.2 : 0) + (has.ev ? 0.24 : 0) + (has.num ? 0.16 : 0) + (has.grow ? 0.16 : 0);
    const [lo, hi] = q.lite ? [6, 40] : [10, 60];
    v += 0.48 * clamp((c.length - lo) / (hi - lo));
    if (q.lite) v += 0.1;
    if (q.need === 'num' && !TY.num.test(raw)) { v -= 0.2; miss.push('num'); }
    if (VAGUE.test(raw) && c.length < 60) { v -= 0.12; miss.push('vague'); }
    if (!has.why) miss.push('why'); if (!has.ev) miss.push('ev'); if (!has.num && !has.grow) miss.push('num');
    if (c.length < hi * 0.6) miss.push('vol');
    // 質問をそのまま言っただけの答え
    if (norm(q.q).includes(c) || c === strip(q.q)) return { v: 0, miss: ['none'] };
    return { v: clamp(v), miss };
  }
  /* 1つの質問（具体的に聞かれたぶんもふくむ）の点。t・s・r とも 0〜1。
     はみでの法則を使ったかどうかは見ない：短く答えてから具体的に答えても、はじめから長く答えても、同じように全部の答えを合わせて採点する */
  function grade(set) {
    const q = byId(set.id); const T = set.turns;
    const tk = T.map((t, i) => turnTalk(q, t, i)); const w = T.map((_, i) => (i === 0 ? 1 : 0.8)); const W = w.reduce((a, b) => a + b, 0);
    const t = tk.reduce((a, x, i) => a + x.v * w[i], 0) / W;
    const fit = T.map((x, i) => turnFit(q, x, i, i ? T.slice(0, i).map(y => y.a).join('。') : ''));
    // はじめの答えが質問とずれていたら、そのあとの答えも半分だけ数える
    const r = T.length === 1 ? fit[0] : fit[0] * 0.55 + (fit.slice(1).reduce((a, b) => a + b, 0) / (T.length - 1)) * (fit[0] < 0.5 ? 0.22 : 0.45);
    const sp = specific(q, T);
    // 質問と関係のない答えは、くわしくても具体的に答えたことにはしない
    const s = sp.v * (r < 0.5 ? 0.5 : clamp(0.3 + 0.9 * r));
    return { t: clamp(t), s: clamp(s), r: clamp(r), bad: [...new Set(tk.flatMap(x => x.bad).concat(T.some(x => x.rep) ? ['rep'] : []))], miss: sp.miss, fit };
  }
  // 全体の点（話せているか15・具体的か20・合っているか15 ＝ 50点）
  function total(sets) {
    // 前と同じ答えをそのまま使ったところに印をつける（短い答えは、たまたま同じこともあるので見ない）
    const seen = []; const same = c => c.length >= 14 && seen.some(z => z === c || (Math.min(z.length, c.length) / Math.max(z.length, c.length) > 0.8 && (z.includes(c) || c.includes(z))));
    const L = sets.map(s => grade({ id: s.id, turns: s.turns.map(t => { const c = strip(t.a), rep = same(c); if (c) seen.push(c); return rep ? Object.assign({}, t, { rep: true }) : t; }) })); const n = L.length;
    const avg = k => (n ? L.reduce((a, x) => a + x[k], 0) / n : 0);
    const pt = { t: Math.round(avg('t') * MAX.t), s: Math.round(avg('s') * MAX.s), r: Math.round(avg('r') * MAX.r) };
    return { pt, sum: pt.t + pt.s + pt.r, max: MAX.t + MAX.s + MAX.r, L, n };
  }
  const BADTXT = {
    rep: '同じ答えを、ちがう質問にも使っていました。聞かれたことに合わせて、答えを変えましょう。',
    none: '答えられなかった質問がありました。わからないときも「すみません、わかりません」と声に出して伝えましょう。',
    half: '文の途中で終わっている答えがありました。「〜です」「〜ます」まで言い切りましょう。',
    one: '「はい」だけで終わる答えがありました。自分の考えや理由も、言葉にして伝えましょう。',
    polite: '「です・ます」で終わっていない答えがありました。面接では、ていねいな言葉で話しましょう。',
    casual: '友達と話すときの言葉がまざっていました。ふだんから、ていねいな言い方に直す練習をしましょう。',
    filler: '「えーと」「あの」などが多めでした。言葉につまったら、だまって一呼吸おいても大丈夫です。',
    slow: '間があいた答えがありました。あわてなくて大丈夫。いちばん伝えたいことから話しましょう。',
    fast: '早口になっている答えがありました。ひとつの文ごとに、少し間をあけましょう。',
    wait: '話し始めるまでに時間がかかった質問がありました。まよったときは「少し考えてもよろしいですか」と伝えても大丈夫です。'
  };
  const MISSTXT = {
    why: '「〜からです」と、理由を入れましょう。', ev: '「〇年生のとき、〜しました」と、本当にあった出来事を入れましょう。',
    num: '時間・回数・人数などの数字を入れると、様子が伝わりやすくなります。', vol: '一言で終わらず、もう一文つけ足してみましょう。',
    vague: '「いろいろ」「なんとなく」を、中身がわかる言葉にかえましょう。', none: '答えが短すぎて、内容が伝わりませんでした。', add: '入学したい気持ちをひとこと足すと、よい印象で終われます。'
  };
  // よく出た注意点を多い順に
  function advice(L) {
    const cnt = {}; const add = (k, v) => { cnt[k] = (cnt[k] || 0) + v; };
    L.forEach(x => { x.bad.forEach(k => add('b:' + k, 1)); if (x.s < 0.75) x.miss.forEach(k => add('m:' + k, k === 'vol' ? 0.6 : 0.8)); if (x.r < 0.6 && !x.bad.includes('none')) add('r', 1.2); });
    const txt = k => (k === 'r' ? '質問とちがう内容になっている答えがありました。質問の言葉をくり返してから答えると、ずれにくくなります。' : k[0] === 'b' ? BADTXT[k.slice(2)] : MISSTXT[k.slice(2)]);
    const lim = Math.max(1, L.length * 0.12);
    return Object.keys(cnt).filter(k => cnt[k] >= lim).sort((a, b) => cnt[b] - cnt[a]).slice(0, 4).map(txt);
  }

  SG.men = { TOTAL_MIN, MAX, NAME, ENDS, norm, strip, kind, echo, meta, follow, plan, next, grade, total, advice, byId, MISSTXT, BADTXT };
})(SG);
