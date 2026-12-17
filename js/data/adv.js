/* Study Go — 応用モード（国語・英語・理科・社会）
   ふだんの問題データから、むずかしい形式の問題をつくる。
   ・正誤の組み合わせ／誤っているもの／正しいものの数（理科・社会）
   ・用語を漢字で書く、2〜3問の連問（すべて正解で得点）
   ・英文の誤りを見つけて直す、和文英訳、不要な語が1つある並べかえ（英語）
   ・誤字の訂正、作品名と作者、季語と季節と作者（国語）
   連問は w:'fill'（図なし）で、blanks に {k, q, a, acc, inp} を入れる */
(function (SG) {
  'use strict';
  const A = SG.advGen = SG.advGen || {};
  const KK = ['ア', 'イ', 'ウ', 'エ', 'オ'];
  const NUMS = ['1', '2', '3'];
  const uniq = a => [...new Set(a)];
  const rot = (T) => function (i, R) { return T[i >= 2520 ? R.int(0, T.length - 1) : i % T.length](R, i); };
  // 連問（すべて正解で得点）
  function multi(o) {
    const blanks = o.parts.map((p, j) => ({ k: NUMS[j], q: p.q, a: String(p.a), acc: p.acc || [], inp: p.inp || 'kana', un: p.un || '', ph: p.ph || '' }));
    return { q: o.q, w: 'fill', mode: 'fill', blanks, a: blanks.map(b => `（${b.k}）${b.a}`).join('　'), tag: o.tag, exp: o.exp || '', hint: o.hint || 'ひとつずつ落ちついて考えよう…', passage: o.passage };
  }
  // 2つの問いの答えの組み合わせ（選択式）
  function combo(o) {
    const [x, y] = o.items; const f = (a, b) => `（1）${a}　（2）${b}`;
    const wx = x.ch.filter(c => c !== x.a), wy = y.ch.filter(c => c !== y.a); if (!wx.length || !wy.length) return null;
    const ans = f(x.a, y.a);
    const ch = uniq([f(x.a, wy[0]), f(wx[0], y.a), f(wx[wx.length > 1 ? 1 : 0], wy[wy.length > 1 ? 1 : 0])]).filter(c => c !== ans);
    return { q: `${o.q}\n（1）${x.q}\n（2）${y.q}`, a: ans, ch, mode: 'choice', tag: o.tag, exp: o.exp || `（1）${x.a}　（2）${y.a}`, hint: o.hint || '2つとも正しいものだけが正解だよ…', passage: o.passage };
  }

  // ================= 理科・社会：用語集（G）・知識（F）・年表（E）・テンプレート（C）から =================
  const stmt = (g, d) => `「${g.t}」は、${d}である。`;
  // にせの説明：同じ分野で、同じ種類のもの（「〜法則」「〜人物」など語尾が同じ）の説明と入れかえる
  const tail = d => String(d).slice(-2);
  const swapD = (G, g, R) => {
    const pool = G.filter(x => x !== g && x.d !== g.d && x.t !== g.t);
    const tiers = [x => x.tag === g.tag && tail(x.d) === tail(g.d), x => tail(x.d) === tail(g.d), x => x.tag === g.tag, () => true];
    for (const f of tiers) { const c = pool.filter(f); if (c.length) return R.pick(c).d; }
    return null;
  };
  function knowFormats(gen, field) {
    const G = gen.G || [], F = gen.F || [], E = (gen.E || []), C = gen.C || [];
    const T = [];
    const pickG = (R, k) => { for (let t = 0; t < 20; t++) { const s = R.sample(G, k); if (new Set(s.map(x => x.t)).size === k && new Set(s.map(x => x.d)).size === k) return s; } return null; };
    if (G.length >= 6) {
      // 正誤の組み合わせ
      T.push(R => {
        const s = pickG(R, 2); if (!s) return null; const tv = [R.chance(0.5), R.chance(0.5)];
        const ds = s.map((g, j) => (tv[j] ? g.d : swapD(G, g, R))); if (ds.some(d => !d)) return null;
        const lab = v => (v ? '正' : '誤'); const a = `X：${lab(tv[0])}　Y：${lab(tv[1])}`;
        const all = ['X：正　Y：正', 'X：正　Y：誤', 'X：誤　Y：正', 'X：誤　Y：誤'];
        return { q: `次の文 X・Y の正誤の組み合わせとして正しいものを選びなさい。\nX　${stmt(s[0], ds[0])}\nY　${stmt(s[1], ds[1])}`, a, ch: all.filter(c => c !== a), mode: 'choice', tag: '正誤の判断', exp: s.map((g, j) => `${'XY'[j]}：${tv[j] ? '正しい' : '誤り'}。「${g.t}」は${g.d}。`).join('\n'), hint: 'どちらか一方だけ知っていても選べないよ。1文ずつ正誤を決めよう…' };
      });
      // 誤っているものを選ぶ（4文）
      T.push(R => {
        const s = pickG(R, 4); if (!s) return null; const k = R.int(0, 3); const d = swapD(G, s[k], R); if (!d) return null;
        const lines = s.map((g, j) => `${KK[j]}　${stmt(g, j === k ? d : g.d)}`);
        return { q: `次のうち、誤っているものを1つ選びなさい。\n${lines.join('\n')}`, a: KK[k], ch: KK.slice(0, 4).filter((_, j) => j !== k), mode: 'choice', tag: '誤りの発見', exp: `${KK[k]} が誤り。「${s[k].t}」は${s[k].d}。（${d}のは「${(G.find(x => x.d === d) || {}).t || '別の用語'}」）`, hint: '4つすべての文を確かめよう。用語と説明の組み合わせに注意…' };
      });
      // 正しいものの数
      T.push(R => {
        const s = pickG(R, 4); if (!s) return null; const tv = s.map(() => R.chance(0.5)); if (!tv.some(Boolean)) tv[R.int(0, 3)] = true; const n = tv.filter(Boolean).length;
        const ds = s.map((g, j) => (tv[j] ? g.d : swapD(G, g, R))); if (ds.some(d => !d)) return null;
        return { q: `次の文のうち、正しいものはいくつあるか。\n${s.map((g, j) => `${KK[j]}　${stmt(g, ds[j])}`).join('\n')}`, a: `${n}つ`, ch: ['1', '2', '3', '4'].filter(v => +v !== n).map(v => v + 'つ'), mode: 'choice', tag: '正誤の判断', exp: s.map((g, j) => `${KK[j]}：${tv[j] ? '正' : '誤（「' + g.t + '」は' + g.d + '）'}`).join('\n') + `\n正しいものは ${n} つ。`, hint: '「ぜんぶ正しい」こともあるよ。1文ずつ確かめよう…' };
      });
      // 用語を漢字（またはカタカナ）で書く
      T.push(R => {
        const g = R.pick(G); const kan = /[\u4e00-\u9fff]/.test(g.t);
        return { q: `${g.d}を何というか。${kan ? '漢字' : 'カタカナ'}で書きなさい。`, a: g.t, acc: g.alt.filter(x => /[\u4e00-\u9fff]/.test(x) || !kan), inp: 'ja', mode: 'input', tag: g.tag || '用語', exp: `${g.t}（${g.r}）：${g.d}。`, hint: `${g.t.length}文字の用語だよ…` };
      });
      // 用語2つの連問
      T.push(R => {
        const s = pickG(R, 2); if (!s) return null;
        return multi({ q: '次の（1）・（2）にあてはまる用語をそれぞれ書きなさい（ひらがなでもよい）。', parts: s.map(g => ({ q: g.d, a: g.t, acc: [g.r].concat(g.alt), inp: 'kana' })), tag: '用語の連問', exp: s.map((g, j) => `（${j + 1}）${g.t}：${g.d}。`).join('\n') });
      });
    }
    if (F.length >= 2) {
      // 知識問題2つの組み合わせ
      T.push(R => {
        const s = R.sample(F.filter(f => (f[2] || []).length >= 2 && String(f[1]).length <= 22 && !(f[5] && f[5].fig)), 2); if (s.length < 2 || s[0][0] === s[1][0]) return null;
        return combo({ q: '次の（1）・（2）の答えの組み合わせとして正しいものを選びなさい。', items: s.map(f => ({ q: f[0], a: String(f[1]), ch: f[2].map(String) })), tag: '知識の組み合わせ', exp: s.map((f, j) => `（${j + 1}）${f[1]}。${f[4] || ''}`).join('\n') });
      });
    }
    if (C.length) {
      // 計算・図の問題を記述で（選択肢なし）
      T.push((R, i) => {
        for (let t = 0; t < 8; t++) { let q = null; try { q = R.pick(C)(R, R.int(0, 2519)); } catch (e) { q = null; } if (q && q.mode !== 'choice' && !q.w) { q = Object.assign({}, q, { mode: 'input' }); q.tag = q.tag || '計算'; return q; } }
        return null;
      });
      // 計算2つの連問
      T.push(R => {
        const qs = [];
        for (let t = 0; t < 16 && qs.length < 2; t++) { let q = null; try { q = R.pick(C)(R, R.int(0, 2519)); } catch (e) { q = null; } if (q && q.inp === 'num' && !q.fig && !q.w && !qs.some(x => x.q === q.q)) qs.push(q); }
        if (qs.length < 2) return null;
        return multi({ q: '次の（1）・（2）に答えなさい（数字で）。', parts: qs.map(q => ({ q: q.q, a: q.a, acc: q.acc, inp: 'num', un: q.un })), tag: '計算の連問', exp: qs.map((q, j) => `（${j + 1}）${q.exp || q.a}`).join('\n'), hint: '単位に気をつけて、1問ずつ計算しよう…' });
      });
    }
    if (E.filter(e => !e.ap).length >= 6) {
      // 4つのできごとを古い順に（記号の並べかえ）
      T.push(R => {
        let s = null; for (let t = 0; t < 30; t++) { const c = R.sample(E.filter(e => e.y > -5000), 4); if (c.length === 4 && new Set(c.map(e => e.y)).size === 4) { s = c; break; } } if (!s) return null;
        const lab = KK.slice(0, 4); const sorted = s.map((e, k) => [e, lab[k]]).sort((a, b) => a[0].y - b[0].y); const ans = sorted.map(x => x[1]);
        return { q: `次のできごとを古い順に並べかえ、記号で答えなさい。\n${s.map((e, k) => `${lab[k]}　${e.ev}`).join('\n')}`, a: ans.join('→'), order: ans, w: 'order', sep: '→', mode: 'order', tag: '年代の並べかえ', exp: sorted.map(x => `${x[1]}（${SG.SO ? SG.SO.yTxt(x[0]) : x[0].y + '年'}）`).join('→'), hint: 'まず、いちばん古いものと新しいものを決めよう…' };
      });
      // 年の連問
      T.push(R => {
        const ad = E.filter(e => e.y > 0 && !e.ap); const s = R.sample(ad, 2); if (s.length < 2 || s[0].y === s[1].y) return null;
        return multi({ q: '次のできごとが起こった年を、それぞれ西暦で答えなさい。', parts: s.map(e => ({ q: e.ev, a: String(e.y), inp: 'num', un: '年' })), tag: '年代', exp: s.map((e, j) => `（${j + 1}）${e.y}年：${e.ev}`).join('\n'), hint: '前後のできごととのつながりで年を思い出そう…' });
      });
    }
    return T;
  }

  // ================= 英語 =================
  const EN = s => s;
  // 「（　）」をふくむ問題から、完成した英文と日本語訳をとり出す
  function enSrc(q) {
    if (q.passage || q.w) return null;
    const lines = String(q.q).split('\n'); if (lines.length < 2) return null;
    const ix = lines.findIndex((l, k) => k > 0 && /（　）/.test(l) && /[A-Za-z]/.test(l)); if (ix < 0) return null;
    const ln = lines[ix]; if ((ln.match(/（　）/g) || []).length !== 1 || /=|—|\?\s*—|A:|B:/.test(ln)) return null;
    const ja = (lines[ix + 1] || '').match(/^（(.+)）$/); if (!ja) return null;
    const eng = ln.replace(/\s*\([a-z ]+\)\s*$/, '').trim(); if (!/[.?!]$/.test(eng)) return null;
    const full = eng.replace('（　）', q.a);
    return { tpl: eng, full, ja: ja[1], a: q.a, ch: (q.ch || []).filter(c => c && c !== q.a) };
  }
  function orderSrc(q) {
    if (q.w !== 'order' || !q.order) return null;
    const m = String(q.q).split('\n'); const ja = m[m.length - 1];
    if (!/[ぁ-んァ-ヶ一-龯]/.test(ja)) return null;
    return { tokens: q.order.slice(), full: q.a, ja, wrongs: (q.ch || []) };
  }
  const tok = s => String(s).replace(/[.?!,]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const CONF = { is: 'are', are: 'is', am: 'is', was: 'were', were: 'was', do: 'does', does: 'do', did: 'does', have: 'has', has: 'have', a: 'an', an: 'a', to: 'for', for: 'to', in: 'at', at: 'in', on: 'in', than: 'then', which: 'who', who: 'which', can: 'could', will: 'would', it: 'its', him: 'his', her: 'she', me: 'my', my: 'me', them: 'their', us: 'our', by: 'with', with: 'by', of: 'in', been: 'be', be: 'been', more: 'most', most: 'more', the: 'a' };
  function extraWord(src, R) {
    // 不要な語：まちがいの文にだけある語、なければよく似た語
    const have = new Set(src.tokens.map(t => t.toLowerCase()));
    const cands = [];
    src.wrongs.forEach(w => tok(w).forEach(t => { if (!have.has(t.toLowerCase())) cands.push(t); }));
    const c2 = uniq(cands.filter(t => /^[a-zA-Z']+$/.test(t)));
    if (c2.length) return R.pick(c2);
    const conf = src.tokens.map(t => CONF[t.toLowerCase()]).filter(t => t && !have.has(t));
    return conf.length ? R.pick(conf) : null;
  }
  function enFormats(bank) {
    const fills = bank.map(enSrc).filter(Boolean);
    const ords = bank.map(orderSrc).filter(Boolean);
    const writes = bank.filter(q => !q.passage && !q.w && q.mode !== 'choice' && q.inp === 'en' && String(q.a).split(' ').length <= 4);
    const reads = bank.filter(q => q.passage && q.mode === 'choice');
    const T = [];
    if (fills.length) {
      // 誤りを見つけて直す
      T.push(R => {
        const s = R.pick(fills); if (!s.ch.length) return null; const wrong = R.pick(s.ch);
        const pre = s.tpl.split('（　）')[0], post = s.tpl.split('（　）')[1];
        const preT = pre.trim().split(/\s+/).filter(Boolean), postT = post.trim().split(/\s+/).filter(Boolean);
        const words = []; preT.forEach((w, k) => words.push({ w, k: 'p' + k })); words.push({ w: wrong, k: 'X' }); postT.forEach((w, k) => words.push({ w, k: 's' + k }));
        const plain = words.filter(x => x.k !== 'X' && /^[A-Za-z']+[.,?!]?$/.test(x.w) && x.w.replace(/[.,?!]$/, '').length >= 2);
        if (plain.length < 3) return null;
        const marks = new Set(R.sample(plain, 3).map(x => x.k).concat(['X']));
        let n = 0; const labOf = {}; words.forEach(x => { if (marks.has(x.k)) labOf[x.k] = KK[n++]; });
        const sent = words.map(x => { if (!marks.has(x.k)) return x.w; const m = x.w.match(/^(.*?)([.,?!]?)$/); return `**${labOf[x.k]}**〔${m[1]}〕${m[2]}`; }).join(' ');
        return multi({ q: `次の英文には誤りが1か所ある。（1）誤っている部分の記号と、（2）正しい形を答えなさい。\n${sent}\n（${s.ja}）`, parts: [{ q: '誤っている部分の記号（ア〜エ）', a: labOf.X, inp: 'kana' }, { q: '正しい形（英語）', a: s.a, inp: 'en' }], tag: '誤りの訂正', exp: `${labOf.X} の「${wrong}」が誤り。正しくは「${s.a}」。\n${s.full}`, hint: '日本語の意味と、文法（時制・主語・語の形）を1語ずつ確かめよう…' });
      });
      // 和文英訳
      T.push(R => {
        const s = R.pick(fills); const n = tok(s.full).length; if (n < 3 || n > 12) return null;
        return { q: `次の日本語を英語に直しなさい（${n}語）。\n${s.ja}`, a: s.full, inp: 'en', mode: 'input', tag: '和文英訳', exp: s.full, hint: `「${tok(s.full)[0]}」で始まる ${n} 語の文だよ…` };
      });
      // 2つの空所を記述で
      T.push(R => {
        const s = R.sample(fills, 2); if (s.length < 2 || s[0].tpl === s[1].tpl) return null;
        return multi({ q: '次の英文の（　）に入る語句を、それぞれ英語で書きなさい。', parts: s.map(x => ({ q: `${x.tpl}\n（${x.ja}）`, a: x.a, inp: 'en' })), tag: '語形・語句の連問', exp: s.map((x, j) => `（${j + 1}）${x.full}`).join('\n'), hint: '日本語の意味から、時制や語の形を考えよう…' });
      });
    }
    if (ords.length) {
      // 不要な語が1つある並べかえ
      T.push(R => {
        const s = R.pick(ords); const ex = extraWord(s, R); if (!ex) return null;
        return { q: `日本語に合うように、語を並べかえなさい。ただし、不要な語が1つある。\n${s.ja}`, a: s.full, order: s.tokens, extra: [ex], w: 'order', mode: 'order', inp: 'en', tag: '並べかえ（不要語あり）', exp: `${s.full}（不要な語：${ex}）`, hint: 'まず主語と動詞を決めよう。使わない語が1つあるよ…' };
      });
      // 並べかえの文を自分で書く
      T.push(R => {
        const s = R.pick(ords); const n = s.tokens.length;
        return { q: `次の日本語を英語に直しなさい（${n}語）。\n${s.ja}`, a: s.full, inp: 'en', mode: 'input', tag: '和文英訳', exp: s.full, hint: `「${s.tokens[0]}」で始まる ${n} 語の文だよ…` };
      });
    }
    if (writes.length >= 2) {
      T.push(R => {
        const s = R.sample(writes, 2); if (s.length < 2 || s[0].q === s[1].q) return null;
        return multi({ q: '次の（1）・（2）に英語で答えなさい。', parts: s.map(q => ({ q: q.q, a: q.a, acc: q.acc, inp: 'en' })), tag: '英語の連問', exp: s.map((q, j) => `（${j + 1}）${q.a}`).join('\n') });
      });
    }
    if (reads.length) {
      // 同じ本文の2問の組み合わせ
      T.push(R => {
        const q1 = R.pick(reads); const same = reads.filter(q => q.passage === q1.passage && q.q !== q1.q && String(q.a).length <= 40); if (!same.length || String(q1.a).length > 40) return null;
        const q2 = R.pick(same);
        return combo({ q: '本文について、次の（1）・（2）の答えの組み合わせとして正しいものを選びなさい。', items: [q1, q2].map(q => ({ q: q.q, a: String(q.a), ch: (q.ch || []).map(String) })), tag: '長文読解（組み合わせ）', passage: q1.passage, exp: `（1）${q1.a}　（2）${q2.a}` });
      });
      // 短い答えを英語で書く
      T.push(R => {
        const c = reads.filter(q => /^[A-Za-z]/.test(q.q) && tok(q.a).length <= 3); if (!c.length) return null; const q = R.pick(c);
        const a = String(q.a).replace(/\.$/, ''); const core = a.replace(/^(In|At|On|By|To|For) /, '');
        return { q: `${q.q}\n本文の内容に合うように、英語で答えなさい（語句でよい）。`, a, acc: uniq([core, q.a, `${core}.`]), inp: 'en', mode: 'input', passage: q.passage, tag: '長文読解（記述）', exp: q.a, hint: '質問の中のキーワードを本文から探そう…' };
      });
    }
    return T;
  }

  // ================= 国語 =================
  function kokuFormats(id) {
    const K = SG.kokuData; const T = [];
    const kata = K.toKata;
    const kanjiW = R => { const e = R.pick(K.KANJI); return e; };
    if (id === 'k-kanji' || id === 'k-nyushi') {
      T.push(R => { // 書き取り3問
        const s = R.sample(K.KANJI, 3); if (new Set(s.map(e => e.w)).size < 3) return null;
        return multi({ q: '次の――線部のカタカナを漢字に直しなさい（送りがなが必要なものはひらがなで）。', parts: s.map(e => ({ q: e.s.replace(`〔${e.w}〕`, `〔${kata(e.r)}〕`), a: e.w, inp: 'ja' })), tag: '漢字の書き（連問）', exp: s.map((e, j) => `（${j + 1}）${e.w}（${e.r}）`).join('\n'), hint: '同じ読みの別の漢字に気をつけよう…' });
      });
      T.push(R => { // 誤字の訂正
        for (let t = 0; t < 20; t++) {
          const e = kanjiW(R); const cs = [...e.w].map((c, k) => [c, k]).filter(([c]) => K.SIM[c]); if (!cs.length) continue;
          const [c, k] = R.pick(cs); const w = R.pick([...K.SIM[c]]); if (!/[\u4e00-\u9fff]/.test(w)) continue;
          const bad = [...e.w]; bad[k] = w; const sent = e.s.replace(`〔${e.w}〕`, bad.join(''));
          return multi({ q: `次の文には、まちがって使われている漢字が1字ある。（1）まちがっている字と（2）正しい字を書きなさい。\n${sent}`, parts: [{ q: 'まちがっている字', a: w, inp: 'ja' }, { q: '正しい字', a: c, inp: 'ja' }], tag: '誤字の訂正', exp: `「${bad.join('')}」→「${e.w}（${e.r}）」`, hint: '形や音の似た漢字に注意して、熟語を1つずつ確かめよう…' });
        }
        return null;
      });
      T.push(R => { // 読み3問
        const s = R.sample(K.KANJI, 3); if (new Set(s.map(e => e.w)).size < 3) return null;
        return multi({ q: '次の――線部の読みを、ひらがなで書きなさい。', parts: s.map(e => ({ q: e.s, a: e.r, inp: 'kana' })), tag: '漢字の読み（連問）', exp: s.map((e, j) => `（${j + 1}）${e.w}：${e.r}`).join('\n') });
      });
      T.push(R => { // 同音異義語の書き分け
        const c = K.KANJI.filter(e => e.h.length); if (!c.length) return null; const e = R.pick(c);
        return { q: `次の――線部のカタカナを漢字に直しなさい。（同じ読みの「${e.h.join('・')}」とまちがえないように）\n${e.s.replace(`〔${e.w}〕`, `〔${kata(e.r)}〕`)}`, a: e.w, inp: 'ja', mode: 'input', tag: '同音異義語', exp: `${e.w}（${e.r}）。同じ読みの「${e.h.join('・')}」は意味がちがう。`, hint: '文の意味に合う熟語を選ぼう…' };
      });
    }
    if (id === 'k-koten' || id === 'k-nyushi') {
      T.push(R => { const w = R.pick(K.WORKS.filter(x => x[4])); return multi({ q: `次の文で始まる作品について答えなさい。\n「${w[4]}」`, parts: [{ q: '作品名', a: w[0], inp: 'ja' }, { q: '作者（作者不明の場合は「作者不明」）', a: w[1], inp: 'ja', acc: w[1] === '兼好法師' ? ['吉田兼好'] : [] }], tag: '古典の作品', exp: `${w[0]}（${w[1]}・${w[2]}・${w[3]}）`, hint: '冒頭の文はよく出るので覚えておこう…' }); });
      T.push(R => { const h = R.pick(K.HAIKU); return multi({ q: `次の俳句について答えなさい。\n${h[0]}`, parts: [{ q: '季語', a: h[1], inp: 'ja' }, { q: '季節（春・夏・秋・冬）', a: h[2], inp: 'ja' }, { q: '作者', a: h[3], inp: 'ja' }], tag: '俳句', exp: `季語「${h[1]}」（${h[2]}）・作者 ${h[3]}`, hint: '季語の季節は、昔のこよみ（旧暦）で考えるよ…' }); });
      T.push(R => { const s = R.sample(K.KANA, 3); return multi({ q: '次の歴史的仮名遣いを、現代仮名遣いに直してひらがなで書きなさい。', parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'kana' })), tag: '歴史的仮名遣い（連問）', exp: s.map((x, j) => `（${j + 1}）${x[0]} → ${x[1]}`).join('\n'), hint: 'は行→わ行、ゐ・ゑ・を→い・え・お、「au」→「ô」…' }); });
      T.push(R => { const s = R.sample(K.KOGO, 2); return combo({ q: '次の古語の意味の組み合わせとして正しいものを選びなさい。', items: s.map(x => ({ q: `「${x[0]}」`, a: x[1], ch: R.sample(K.KOGO.filter(y => y !== x).map(y => y[1]), 2) })), tag: '古語の意味', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n') }); });
      T.push(R => { const k = R.pick(K.KANBUN); return { q: k[0] + '（ひらがなと漢字で書きなさい）', a: k[1], inp: 'ja', mode: 'input', tag: '漢文（書き下し）', exp: k[1], hint: k[3] || '返り点の順に読もう…' }; });
      T.push(R => { const k = R.pick(K.KOJI); return { q: `「${k[1]}」という意味の故事成語を書きなさい。`, a: k[0], inp: 'ja', mode: 'input', tag: '故事成語', exp: `${k[0]}：${k[1]}`, hint: `${[...k[0]].length}文字の言葉だよ…` }; });
    }
    if (id === 'k-bunpo' || id === 'k-nyushi') {
      T.push(R => { const s = R.sample(K.POS, 3); return multi({ q: `次の単語の品詞名を書きなさい（${K.POSL.join('・')}）。`, parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '品詞（連問）', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n'), hint: '活用するか、言い切りの形は何か、を考えよう…' }); });
      T.push(R => { const k = R.pick(K.KEIGO.filter(x => x[1] && x[2])); return multi({ q: `「${k[0]}」を敬語に直しなさい（特別な動詞で）。`, parts: [{ q: '尊敬語', a: k[1], inp: 'ja' }, { q: '謙譲語', a: k[2], inp: 'ja' }], tag: '敬語', exp: `${k[0]}：尊敬語「${k[1]}」・謙譲語「${k[2]}」`, hint: '相手を高めるのが尊敬語、自分がへりくだるのが謙譲語…' }); });
      T.push(R => { const k = R.pick(K.KFORM); const v = R.pick(K.KATSU); return multi({ q: '次の問いに答えなさい。', parts: [{ q: `「${k[0]}」の「${k[1]}」の活用形`, a: k[2], inp: 'ja' }, { q: `動詞「${v[0]}」の活用の種類`, a: v[1], inp: 'ja', acc: [v[1].replace('活用', '')] }], tag: '活用（連問）', exp: `（1）${k[2]}　（2）${v[1]}`, hint: '「ない」をつけて、直前の音で活用の種類を見分けよう…' }); });
      T.push(R => { const s = R.sample(K.TECH, 2); if (s[0][1] === s[1][1]) return null; return multi({ q: `次の文に使われている表現技法を書きなさい（${K.TECHS.join('・')}）。`, parts: s.map(x => ({ q: x[0], a: x[1], inp: 'ja' })), tag: '表現技法（連問）', exp: s.map((x, j) => `（${j + 1}）${x[1]}`).join('\n') }); });
      T.push(R => { const s = R.sample(K.KEIGO_T, 3); return multi({ q: '次の文の――線部の敬語の種類を書きなさい（尊敬語・謙譲語・丁寧語）。', parts: s.map(x => ({ q: x[0], a: x[1], inp: 'ja' })), tag: '敬語の種類（連問）', exp: s.map((x, j) => `（${j + 1}）${x[1]}`).join('\n'), hint: 'だれの動作かを考えよう…' }); });
    }
    if (id === 'k-nyushi') {
      T.push(R => { const s = R.sample(K.TAIGI, 3); return multi({ q: '次の熟語の対義語を漢字で書きなさい。', parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '入試：対義語', exp: s.map((x, j) => `（${j + 1}）${x[0]} ⇔ ${x[1]}`).join('\n') }); });
      T.push(R => { const y = R.pick(K.YOJI); return { q: `「${y[1]}」という意味の四字熟語を漢字で書きなさい。`, a: y[0], inp: 'ja', mode: 'input', tag: '入試：四字熟語', exp: `${y[0]}：${y[1]}`, hint: '数字が入る四字熟語も多いよ…' }; });
      T.push(R => { const s = R.sample(K.KANYO, 2); return multi({ q: '次の意味になるように、慣用句の（　）に入る漢字1字を書きなさい。', parts: s.map(x => ({ q: `${x[0].replace(x[2], '（　）')}（${x[1]}）`, a: x[2], inp: 'ja' })), tag: '入試：慣用句', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${x[1]}`).join('\n') }); });
      T.push(R => { const s = R.sample(K.KOSEI, 3); return multi({ q: `次の熟語の構成を書きなさい（${Object.keys(K.KOSEI_L).join('・')}）。`, parts: s.map(x => ({ q: `「${x[0]}」`, a: x[1], inp: 'ja' })), tag: '入試：熟語の構成', exp: s.map((x, j) => `（${j + 1}）${x[0]}：${K.KOSEI_L[x[1]]}`).join('\n') }); });
    }
    return T;
  }

  // ================= 単元ごとに組み立てる =================
  function srcGen(u) {
    if (u.sub === 'sc') return SG.sciGen[u.id];
    if (u.sub === 'so') return SG.socGen[u.id];
    return null;
  }
  const NY = { sc: 's-nyushi', so: 'so-nyushi', en: 'e-nyushi' };
  function build(u) {
    if (u.sub === 'ma') return null; // 数学は adv-math.js
    let T = [];
    if (u.sub === 'sc' || u.sub === 'so') {
      if (u.nyushi) {
        const ids = SG.UNITS.filter(x => x.sub === u.sub && !x.nyushi && !x.elem && !x.hs).map(x => x.id);
        return function (i, R) { const src = ids[(i * 7 + Math.floor(i / ids.length)) % ids.length]; const q = SG.advBuild(src)(i * 3 + 1, R); if (q) q.tag = '入試：' + (SG.UNIT_NAMES[src] || q.tag); return q; };
      }
      T = knowFormats(srcGen(u), u.field);
    } else if (u.sub === 'en') {
      if (u.nyushi) {
        const ids = SG.UNITS.filter(x => x.sub === 'en' && !x.nyushi && !x.elem && !x.hs).map(x => x.id); const own = enFormats(SG.bank(u.id));
        return function (i, R) { if (i % 3 === 0 && own.length) { const f = own[(i / 3) % own.length]; const q = f(R, i); if (q) { q.tag = '入試：' + q.tag; return q; } } const src = ids[(i * 5 + Math.floor(i / ids.length)) % ids.length]; const q = SG.advBuild(src)(i * 3 + 1, R); if (q) q.tag = '入試：' + (SG.UNIT_NAMES[src] || q.tag); return q; };
      }
      T = enFormats(SG.bank(u.id));
    } else if (u.sub === 'ja') {
      T = kokuFormats(u.id);
    }
    if (!T.length) return null;
    return rot(T);
  }
  // advGen は catalog.js の bank から使う（必要になったときに組み立てる）
  SG.advBuild = function (id) {
    if (A[id]) return A[id];
    const u = SG.UNIT[id]; if (!u) return null;
    const g = build(u); if (g) A[id] = g;
    return g;
  };
  void EN;
})(SG);
