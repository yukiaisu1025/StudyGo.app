/* Study Go — ふわりんバレー（v1.5.0）
   ふわりんとバレーの勝負をしながら、英単語をおぼえるゲーム。
   ボールが落ちてくるまでに単語を打つと打ち返せる。打ち返すたびに、ふわりんの体力がへって、0 で勝ち。
   ハートがなくなったら負け。続けて正解するほど、ボールが速くなる（回答時間が短くなる）。 */
(function (SG) {
  'use strict';
  const K = () => SG.kit, S = () => SG.kit.state();
  // hp: ふわりんの体力 / t0→t1: 回答時間（秒。連続正解で t0 から t1 へ近づく） / c: 短くなる速さ / life: ハート / heal: 何回連続でハートが1つもどるか / hint: ヒント
  // 体力は、だいたい イージー1〜3分・ノーマル4〜6分・ハード6〜10分・ふわドリーム20〜30分で0になるように決めた
  const LV = {
    easy: { name: 'イージー', time: '1〜3分', hp: 238, t0: 20, t1: 11, c: 10, life: 5, heal: 5, hint: 2, xp: 10, bg: 'beach', msg: 'まずは軽く…あそぼう…' },
    normal: { name: 'ノーマル', time: '4〜6分', hp: 600, t0: 16, t1: 8.5, c: 14, life: 5, heal: 10, hint: 1, xp: 30, bg: 'gym', msg: 'ちょっと本気だよ…' },
    hard: { name: 'ハード', time: '6〜10分', hp: 960, t0: 13, t1: 7, c: 16, life: 5, heal: 15, hint: 0, xp: 60, bg: 'yuu', msg: '負けないよ…！' },
    dream: { name: 'ふわドリーム', time: '20〜30分', hp: 3000, t0: 12, t1: 5, c: 26, life: 6, heal: 15, hint: 0, xp: 150, bg: 'dream', msg: '夢の中のふわりんは…とっても強いよ…' }
  };
  const DIR = { je: '日本語 → 英語', ej: '英語 → 日本語', mix: 'ミックス' };
  const WLV = [['auto', 'おまかせ'], [7, '小学生'], [1, '中1'], [2, '中2'], [3, '中3'], [8, '高校']];
  const FLY = 900, SERVE = 650; // 打ち返したボール／ふわりんが打つまでの時間（ミリ秒）
  const def = () => ({ d: 'easy', dir: 'je', lv: 'auto', best: {}, win: {}, miss: {}, plays: 0 });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- 答えの照合 ----------
  const RO = {}; // ローマ字 → ひらがな（日本語入力がなくても答えられる）
  (() => {
    const set = (c, v) => c.split(' ').forEach((k, i) => { if (v[i] && v[i] !== '・') RO[k] = v[i]; });
    set('a i u e o', 'あいうえお'); set('ka ki ku ke ko', 'かきくけこ'); set('sa si su se so', 'さしすせそ'); set('ta ti tu te to', 'たちつてと'); set('na ni nu ne no', 'なにぬねの'); set('ha hi hu he ho', 'はひふへほ');
    set('ma mi mu me mo', 'まみむめも'); set('ya yu yo', 'やゆよ'); set('ra ri ru re ro', 'らりるれろ'); set('la li lu le lo', 'らりるれろ'); set('wa wo', 'わを'); set('ga gi gu ge go', 'がぎぐげご'); set('za zi zu ze zo', 'ざじずぜぞ');
    set('da di du de do', 'だぢづでど'); set('ba bi bu be bo', 'ばびぶべぼ'); set('pa pi pu pe po', 'ぱぴぷぺぽ'); set('shi chi tsu fu ji', 'しちつふじ');
    [['ky', 'き'], ['sy', 'し'], ['sh', 'し'], ['ty', 'ち'], ['ch', 'ち'], ['cy', 'ち'], ['ny', 'に'], ['hy', 'ひ'], ['my', 'み'], ['ry', 'り'], ['gy', 'ぎ'], ['zy', 'じ'], ['jy', 'じ'], ['j', 'じ'], ['dy', 'ぢ'], ['by', 'び'], ['py', 'ぴ']].forEach(([c, k]) => { RO[c + 'a'] = k + 'ゃ'; RO[c + 'u'] = k + 'ゅ'; RO[c + 'o'] = k + 'ょ'; });
    Object.assign(RO, { she: 'しぇ', che: 'ちぇ', je: 'じぇ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', thi: 'てぃ', dhi: 'でぃ', ti: 'ち', we: 'うぇ', wi: 'うぃ', va: 'ゔぁ', vi: 'ゔぃ', vu: 'ゔ', ve: 'ゔぇ', vo: 'ゔぉ', xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ', xtu: 'っ', ltu: 'っ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ' });
  })();
  function roma(s) {
    let o = '', i = 0; s = s.toLowerCase().replace(/ō/g, 'ou').replace(/ū/g, 'uu').replace(/[^a-z'-]/g, '');
    while (i < s.length) {
      const c = s[i];
      if (c === '-') { o += 'ー'; i++; continue; } if (c === "'") { i++; continue; }
      if (c === 'n' && !/[aiueoy]/.test(s[i + 1] || '')) { o += 'ん'; i += s[i + 1] === 'n' && !/[aiueoy]/.test(s[i + 2] || '') ? 2 : 1; continue; }
      if (c === 'm' && /[bmp]/.test(s[i + 1] || '')) { o += 'ん'; i++; continue; }
      if (c === s[i + 1] && /[kstcpgzjdbhfr]/.test(c)) { o += 'っ'; i++; continue; }
      if (c === 't' && s.slice(i + 1, i + 3) === 'ch') { o += 'っ'; i++; continue; }
      let n = 4; for (; n > 0; n--) { const k = RO[s.slice(i, i + n)]; if (k && s.slice(i, i + n).length === n) { o += k; i += n; break; } }
      if (!n) { o += c; i++; }
    }
    return o;
  }
  const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
  const half = s => s.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  // 日本語の答え：カタカナ・のばす音・記号・「〜」「を」のちがいや、語尾の「する」「な」「の」のあるなしは見ない
  const jaN = s => hira(half(String(s)).toLowerCase()).replace(/[\s〜~・、。,.()（）「」'"-]/g, '').replace(/ー/g, '');
  const tail = s => { const t = s.replace(/(する|している|した|な|の|だ|に|です)$/, ''); return t.length > 1 ? t : s; };
  const enN = s => half(String(s)).toLowerCase().replace(/^\s*(a|an|the|to)\s+/, '').replace(/[^a-z]/g, '');
  const all = () => SG.VALLEY_WORDS;
  // 日本語→英語：同じ意味の別の単語も正解にする
  let SYN = null;
  function syn(w) {
    if (!SYN) { SYN = {}; all().forEach(x => x.ja.forEach(j => { (SYN[j.t] = SYN[j.t] || []).push(x.en, ...x.alt); })); }
    const s = new Set([w.en, ...w.alt]); w.ja.slice(0, 2).forEach(j => SYN[j.t].forEach(e => s.add(e))); return [...s];
  }
  // 答えがあっているか（full=Enter で送ったとき。打っているとちゅうは、語尾のちがいを見のがさない）
  function judge(q, raw, full) {
    const v = String(raw).trim(); if (!v) return false;
    if (q.dir === 'je') return q.ok.includes(enN(v));
    const a = jaN(v), b = /^[a-zA-Z\s'-]+$/.test(half(v)) ? jaN(roma(half(v))) : null;
    if (q.ok.includes(a) || (b && q.ok.includes(b))) return true;
    return !!full && [a, b].some(x => x && q.okt.includes(tail(x)));
  }

  // ---------- 出題 ----------
  const words = lv => {
    if (lv !== 'auto') return all().filter(w => w.lv === +lv);
    const g = (S().profile && S().profile.grade) || 1; return all().filter(w => w.lv === 7 || (w.lv <= g && w.lv < 7));
  };
  const mk = (w, dir) => ({
    w, dir, miss: false, text: dir === 'je' ? w.ja.slice(0, 2).map(j => j.t).join('・') : w.en,
    ans: dir === 'je' ? w.en : w.ja.slice(0, 2).map(j => j.t).join('・'), yomi: dir === 'ej' && w.ja[0].r[1] ? w.ja[0].r[1] : '',
    ok: dir === 'je' ? syn(w).map(enN) : [...new Set(w.ja.flatMap(j => j.r.map(jaN)))],
    okt: dir === 'je' ? [] : [...new Set(w.ja.flatMap(j => j.r.map(r => tail(jaN(r)))))],
    len: dir === 'je' ? w.en.length : Math.round(jaN(w.ja[0].r[1] || w.ja[0].t).length * 1.7)
  });
  function next() {
    const g = G; let w = null;
    // まちがえた単語は、少しあとでもう一度出す
    const r = g.again.findIndex(x => x.at <= g.n); if (r >= 0) w = g.again.splice(r, 1)[0].w;
    if (!w) { if (!g.deck.length) g.deck = deal(g.pool); w = g.deck.pop(); if (g.q && g.q.w === w && g.deck.length) { g.deck.unshift(w); w = g.deck.pop(); } }
    return mk(w, g.dir === 'mix' ? (Math.random() < 0.5 ? 'je' : 'ej') : g.dir);
  }
  // 前にまちがえた単語が早めに出るようにまぜる
  function deal(pool) { const m = S().valley.miss || {}; return pool.map(w => ({ w, k: Math.random() * (m[w.en] ? 0.55 : 1) })).sort((a, b) => b.k - a.k).map(x => x.w); }
  const limit = (L, combo, len) => (L.t1 + (L.t0 - L.t1) * Math.exp(-combo / L.c) + 0.28 * Math.max(0, len - 5)) * 1000;
  // ラリーが長いほど、ふわりんもつかれる（速く打つ人もゆっくりの人も、だいたい同じ時間で決着する）
  const damage = sec => 6.9 + clamp(sec, 3, 12);

  // ---------- 試合 ----------
  let G = null, raf = 0;
  const now = () => performance.now();
  function begin() {
    const c = S().valley, L = LV[c.d]; const pool = words(c.lv);
    G = { L, d: c.d, dir: c.dir, lv: c.lv, pool, deck: deal(pool), again: [], hp: L.hp, life: L.life, combo: 0, max: 0, n: 0, hit: 0, score: 0, spike: 0, ms: 0, ph: 'ready', t: 0, dur: 2200, q: null, wrong: [], pause: false, last: now(), rally: 0, face: 'smile', say: L.msg };
    c.plays++; K().save();
  }
  const setPh = (ph, dur) => { G.ph = ph; G.t = 0; G.dur = dur; };
  function serve() {
    const g = G; g.n++; g.q = next(); g.rally = 0;
    setPh('come', limit(g.L, g.combo, g.q.len)); g.face = g.hp < g.L.hp * 0.25 ? 'panic' : g.hp < g.L.hp * 0.5 ? 'fight' : 'grin'; g.say = '';
    paintQ(); hud(); K().beep('tap'); bump('.vl-fu');
  }
  function good() {
    const g = G; if (!g || g.ph !== 'come' || g.pause) return; const fast = g.t < g.dur * 0.3;
    g.combo++; g.hit++; g.max = Math.max(g.max, g.combo); if (fast) g.spike++;
    g.score += 100 + Math.min(g.combo, 50) * 4 + (fast ? 60 : 0);
    g.hp = Math.max(0, g.hp - damage((g.t + FLY + SERVE) / 1000));
    const heal = g.combo % g.L.heal === 0 && g.life < g.L.life; if (heal) g.life++;
    const m = S().valley.miss; if (m && m[g.q.w.en]) { m[g.q.w.en]--; if (m[g.q.w.en] <= 0) delete m[g.q.w.en]; }
    g.p0 = ballAt(g.t / g.dur); setPh('back', fast ? FLY * 0.8 : FLY); g.fast = fast;
    note(g.hp <= 0 ? 'きまった！' : heal ? 'ハートがもどった！' : fast ? 'スパイク！' : g.combo >= 5 ? `${g.combo}回連続！` : 'ナイス！', 'ok');
    clearIn(); hud(); K().beep('ok'); bump('.vl-me'); const c = el('.vl-q'); if (c) { c.classList.add('ok'); }
    const a = el('.vl-ans'); if (a) a.innerHTML = `<b>${K().esc(g.q.dir === 'je' ? g.q.w.en : g.q.ans)}</b>`;
  }
  function bad(pass) {
    const g = G; if (!g || g.ph !== 'come') return; const w = g.q.w;
    g.combo = 0; g.life--; g.face = 'smug'; g.say = g.life > 0 ? 'ふふ…おしいね…' : '';
    const m = S().valley.miss; m[w.en] = Math.min(3, (m[w.en] || 0) + 2); const ks = Object.keys(m); if (ks.length > 200) delete m[ks[0]];
    if (!g.wrong.some(x => x.w === w)) g.wrong.push({ w, dir: g.q.dir }); g.again.push({ w, at: g.n + 4 });
    setPh('drop', 2400); note(pass ? 'パス…' : '落ちちゃった…', 'ng'); clearIn(); hud(); K().beep('ng');
    const c = el('.vl-q'); if (c) c.classList.add('ng');
    const a = el('.vl-ans'); if (a) a.innerHTML = `<small>こたえ</small><b>${K().esc(g.q.ans)}</b>${g.q.yomi ? `<small>${K().esc(g.q.yomi)}</small>` : ''}`;
  }
  function step(dt) {
    const g = G; g.t += dt; if (g.ph !== 'ready' && g.ph !== 'end') g.ms += dt;
    if (g.ph === 'come' && g.t >= g.dur) bad(false);
    else if (g.t >= g.dur) {
      if (g.ph === 'ready') serve();
      else if (g.ph === 'back') { if (g.hp <= 0) { g.face = 'cry'; g.say = 'まけちゃった…'; setPh('end', 1700); g.won = true; hud(); K().beep('done'); } else { setPh('toss', SERVE); g.face = 'fight'; } }
      else if (g.ph === 'toss') serve();
      else if (g.ph === 'drop') { if (g.life <= 0) { g.face = 'sparkle'; g.say = 'ふわりんの勝ち…！'; setPh('end', 1500); g.won = false; hud(); } else serve(); }
      else if (g.ph === 'end') { finish(); return; }
    }
    draw();
  }
  function loop() {
    if (!G) return; const t = now(), dt = Math.min(250, t - G.last); G.last = t;
    if (!G.pause) step(dt); if (G) raf = requestAnimationFrame(loop);
  }

  // ---------- コートの絵 ----------
  // 横から見たコート（左＝自分、右＝ふわりん）。座標はコートの 0〜100%
  const ME = [17, 62], FU = [82, 58];
  const arc = (a, b, h, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - h * 4 * t * (1 - t)];
  // ふわりん → 自分：高く上がって、最後に落ちてくる。時間がたつほど近づく
  const ballAt = t => arc([FU[0] - 5, FU[1] - 14], [ME[0] + 5, 82], 58, clamp(t, 0, 1));
  function draw() {
    const g = G, b = el('.vl-ball'); if (!b) return; let p; const k = clamp(g.t / g.dur, 0, 1);
    if (g.ph === 'come') p = ballAt(k);
    else if (g.ph === 'back') p = arc(g.p0 || [ME[0], 60], g.hp <= 0 ? [FU[0] + 3, 88] : [FU[0] - 5, FU[1] - 12], g.fast ? 16 : 40, k);
    else if (g.ph === 'toss' || g.ph === 'ready') p = [FU[0] - 5, FU[1] - 13 - Math.abs(Math.sin(k * Math.PI * (g.ph === 'ready' ? 3 : 1))) * 16];
    else if (g.ph === 'drop') p = [ME[0] + 5 + k * 6, 88 - Math.abs(Math.sin(Math.min(1, k * 1.6) * Math.PI * 2)) * 12 * (1 - Math.min(1, k * 1.6))];
    else p = g.won ? [FU[0] + 5, 88] : [ME[0] + 11, 88];
    const box = b.parentElement, w = box.clientWidth, h = box.clientHeight;
    b.style.transform = `translate(${(p[0] / 100 * w).toFixed(1)}px, ${(p[1] / 100 * h).toFixed(1)}px) rotate(${Math.round(g.ms / (g.ph === 'back' ? 2 : 7)) % 360}deg)`;
    const sh = el('.vl-sd'); if (sh) { const z = clamp((90 - p[1]) / 90, 0, 1); sh.style.transform = `translate(${(p[0] / 100 * w).toFixed(1)}px, ${(0.905 * h).toFixed(1)}px) scale(${(1 - z * 0.55).toFixed(2)})`; sh.style.opacity = (0.5 - z * 0.35).toFixed(2); }
    const tb = el('.vl-tb > i'); if (tb) { const r = g.ph === 'come' ? 1 - k : g.ph === 'back' || g.ph === 'toss' || g.ph === 'ready' ? 1 : 0; tb.style.transform = `scaleX(${r.toFixed(3)})`; tb.className = r < 0.25 ? 'lo' : ''; }
    const ts = el('.vl-ts'); if (ts) { const s = g.ph === 'come' ? `${Math.max(0, (g.dur - g.t) / 1000).toFixed(1)}` : ''; if (ts.textContent !== s) ts.textContent = s; }
    // とちゅうで出るヒント（ノーマル）
    if (g.ph === 'come' && g.L.hint === 1 && !g.q.h && k > 0.45) { g.q.h = true; hintUp(); }
  }
  const el = s => document.querySelector('.vl ' + s);
  function bump(s) { const e = el(s + ' > *'); if (e) K().anim(e, [{ transform: 'none' }, { transform: `translateY(-22%) rotate(${s === '.vl-fu' ? -10 : 10}deg)`, offset: 0.35 }, { transform: 'none' }], 420, K().EASE_OUT); }
  function note(t, c) { const n = el('.vl-note'); if (!n) return; n.textContent = t; n.className = 'vl-note ' + c; K().anim(n, [{ opacity: 0, transform: 'translate(-50%, 10px) scale(.8)' }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)', offset: 0.25 }, { opacity: 1, transform: 'translate(-50%, 0) scale(1)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%, -8px) scale(1)' }], 1100, 'linear', { fill: 'both' }); if (K().RM) { clearTimeout(n._t); n.style.opacity = 1; n._t = setTimeout(() => { n.style.opacity = 0; }, 1000); } }
  function hud() {
    const g = G; if (!el('.vl-hp')) return;
    el('.vl-hp > i').style.width = (g.hp / g.L.hp * 100) + '%'; el('.vl-hp').setAttribute('aria-valuenow', Math.round(g.hp / g.L.hp * 100));
    el('.vl-life').innerHTML = Array.from({ length: g.L.life }, (_, i) => `<i class="${i < g.life ? 'on' : ''}">${HEART}</i>`).join(''); el('.vl-life').setAttribute('aria-label', `のこりハート ${g.life}`);
    el('.vl-cb').textContent = g.combo > 1 ? `${g.combo}回連続` : ''; el('.vl-sc').textContent = g.score.toLocaleString();
    const f = el('.vl-fu img'), s = K().faceSrc(g.face); if (f && f.getAttribute('src') !== s) f.setAttribute('src', s);
    const b = el('.vl-say'); b.textContent = g.say ? 'ふぁ...' + g.say : ''; b.hidden = !g.say;
  }
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.9 3.7 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.4 0 5.5 3.4 4.3 6.7-1.7 4.7-9.2 9.3-9.2 9.3z"/></svg>';
  // 英語の文字数（_ _ _）。イージーは最初の1文字、ノーマルはとちゅうで最初の1文字が見える
  function hintHtml() {
    const g = G, q = g.q; const first = g.L.hint === 2 || q.h;
    if (q.dir === 'je') return `<span class="vl-hint">${[...q.w.en].map((c, i) => `<i>${i === 0 && first ? c : ''}</i>`).join('')}</span><small>${q.w.en.length}文字</small>`;
    return first ? `<small>「${K().esc((q.w.ja[0].r[1] || q.w.ja[0].t).replace('〜', '')[0])}」からはじまる</small>` : '<small>ひらがなで打ってOK（ローマ字でもOK）</small>';
  }
  function hintUp() { const a = el('.vl-ans'); if (a) a.innerHTML = hintHtml(); }
  function paintQ() {
    const g = G, q = g.q, c = el('.vl-q'); if (!c) return; c.className = 'vl-q ' + q.dir;
    c.innerHTML = `<small class="vl-dir">${q.dir === 'je' ? '英語で打とう' : '日本語で打とう'}</small><b class="${q.text.length > 12 ? 'sm' : ''}">${K().esc(q.text)}</b><div class="vl-ans">${hintHtml()}</div>`;
    inps().forEach(i => { i.lang = q.dir === 'je' ? 'en' : 'ja'; i.placeholder = q.dir === 'je' ? '英語を入力' : '日本語を入力'; });
    K().anim(c, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260, K().EASE_OUT);
  }
  // 入力らん：2つを交代で使う（日本語入力のとちゅうで正解になったとき、前の文字が残らないように）
  const inps = () => [...document.querySelectorAll('.vl .vl-in')];
  function clearIn() {
    const a = inps(); if (a.length < 2) return; const i = a.findIndex(x => !x.hidden), o = a[i], n = a[1 - i]; const f = document.activeElement === o;
    n.value = ''; n.hidden = false; if (f) n.focus({ preventScroll: true }); o.hidden = true; o.value = ''; setTimeout(() => { if (o.hidden) o.value = ''; }, 60);
  }
  const focusIn = () => { const i = inps().find(x => !x.hidden); if (i) i.focus({ preventScroll: true }); };
  // 画面のキーボードが出たら、見えているところにおさめる
  function fit() { const v = window.visualViewport, e = document.querySelector('.vl'); if (!e) return; if (!v) { e.style.height = window.innerHeight + 'px'; return; } e.style.height = v.height + 'px'; e.style.transform = `translateY(${v.offsetTop}px)`; e.classList.toggle('kb', v.height < 430); }
  if (window.visualViewport) { ['resize', 'scroll'].forEach(n => window.visualViewport.addEventListener(n, fit)); } window.addEventListener('resize', fit);

  function pause() {
    const g = G; if (!g || g.pause || g.ph === 'end') return; g.pause = true; const k = K();
    g.close = k.modal({ title: 'ポーズ中', dismiss: false, focus: false, body: k.fuwa(g.L.name + '…ちょっと休けいしよう…', 'sleepy', 'sm'),
      buttons: [{ label: '続ける', cls: 'primary', act: () => { resume(); } }, { label: 'やめる', cls: 'danger', act: () => { g.pause = false; quit(); } }] });
  }
  function resume() { if (!G) return; G.pause = false; G.close = null; G.last = now(); focusIn(); }
  function quit() { stop(); K().go('valley', {}, { replace: true }); }
  function stop() { if (!G) return; const c = G.close; G = null; cancelAnimationFrame(raf); if (c) c(); window.scrollTo(0, 0); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && G) pause(); });

  function finish() {
    const g = G, c = S().valley, k = K(); cancelAnimationFrame(raf); G = null; try { document.activeElement.blur(); } catch (e) { /* ignore */ }
    const b = c.best[g.d] || null, rec = !b || g.score > b.s; if (rec) c.best[g.d] = { s: g.score, m: Math.max(g.max, b ? b.m : 0), t: Date.now() }; else b.m = Math.max(b.m, g.max);
    if (g.won) c.win[g.d] = (c.win[g.d] || 0) + 1;
    // 負けても、とちゅうまでの分の経験値をもらえる
    const xp = g.won ? g.L.xp : Math.floor(g.L.xp * 0.6 * (1 - g.hp / g.L.hp));
    const lv = k.gainXp(xp); k.save();
    k.go('valley', { r: { d: g.d, dir: g.dir, won: g.won, ms: g.ms, hit: g.hit, n: g.n, max: g.max, score: g.score, spike: g.spike, wrong: g.wrong, rec: rec && !!b, xp, lv, left: Math.round(g.hp / g.L.hp * 100) } }, { replace: true });
  }

  // ---------- 画面 ----------
  const chip = (a, v, l, on) => `<button class="chip ${on ? 'on' : ''}" data-act="${a}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
  function menu(p) {
    const k = K(), c = S().valley, r = p && p.r; const bt = k.esc;
    const res = r ? `<section class="card vl-res ${r.won ? 'won' : ''}">
        <h2>${r.won ? 'あなたの勝ち！' : 'ふわりんの勝ち'}</h2>
        ${k.fuwa(r.won ? '強いね…またあそんでね…' : r.left < 25 ? 'あぶなかった…もう少しで負けるところだったよ…' : 'まちがえた単語をおぼえて、またしょうぶしよう…', r.won ? 'cry' : 'smug', 'sm')}
        <div class="stat-row"><div class="stat"><b>${r.score.toLocaleString()}</b><span>スコア${r.rec ? '（新記録）' : ''}</span></div><div class="stat"><b>${r.hit}<small style="font-size:12px">回</small></b><span>打ち返した</span></div><div class="stat"><b>${r.max}<small style="font-size:12px">回</small></b><span>最大連続</span></div></div>
        <div class="kv"><span>難易度</span><b>${LV[r.d].name}（${DIR[r.dir]}）</b></div><div class="kv"><span>時間</span><b>${SG.fmtClock(r.ms)}</b></div>${r.won ? '' : `<div class="kv"><span>ふわりんののこり体力</span><b>${r.left}%</b></div>`}<div class="kv"><span>経験値</span><b>+${r.xp}${r.lv ? `（Lv.${r.lv} にアップ！）` : ''}</b></div>
        ${r.wrong.length ? `<h3 class="vl-wh">おぼえたい単語（${r.wrong.length}）</h3><div class="vl-ws">${r.wrong.slice(0, 40).map(x => `<div><b lang="en">${bt(x.w.en)}</b><span>${bt(x.w.ja.map(j => j.t).join('・'))}</span></div>`).join('')}</div>` : r.hit ? '<p class="sub" style="text-align:center;margin-top:10px">1回も落とさなかったよ！</p>' : ''}
      </section>` : '';
    const n = words(c.lv).length;
    const body = `${res}
      ${r ? '' : `<section class="vl-top"><div class="vl-hero ${LV[c.d].bg}">${scene(LV[c.d].bg)}<span class="vl-hb">${BALL}</span><img src="${k.faceSrc('fight')}" alt="ふわりん"></div><p>ボールが落ちる前に単語を打って、ふわりんに打ち返そう。打ち返すたびに、ふわりんの体力がへるよ。</p></section>`}
      <section class="card"><h3>難易度</h3><div class="vl-lv">${Object.entries(LV).map(([d, L]) => `<button class="${c.d === d ? 'on' : ''} ${d}" data-act="d" data-v="${d}" aria-pressed="${c.d === d}"><b>${L.name}</b><small>勝負の時間 ${L.time}</small><small>${c.best[d] ? `ベスト ${c.best[d].s.toLocaleString()}${c.win[d] ? `・${c.win[d]}勝` : ''}` : `勝つと経験値 +${L.xp}`}</small></button>`).join('')}</div>
        <h3>出しかた</h3><div class="chips vl-c">${Object.entries(DIR).map(([v, l]) => chip('dir', v, l, c.dir === v)).join('')}</div>
        <h3>単語のレベル <small class="sub">${n}語</small></h3><div class="chips vl-c">${WLV.map(([v, l]) => chip('lv', v, l, String(c.lv) === String(v))).join('')}</div></section>
      <button class="btn primary block vl-start" data-act="go">${k.ICON.play}${r ? 'もう一度しょうぶする' : 'しょうぶする'}</button>
      <details class="card vl-how"><summary>あそびかた</summary><ul><li>上の時間のバーがなくなる前に、単語を打とう。正しく打てたら、そのまま打ち返すよ。</li><li>続けて正解すると、ボールがどんどん速くなる（答える時間が短くなる）よ。落とすと、もとの速さにもどるよ。</li><li>ボールを落とすとハートが1つへる。連続で正解すると、ハートがもどることがあるよ。</li><li>ふわりんの体力が0になったら勝ち、ハートが0になったら負け。</li><li>日本語は、ひらがな・カタカナ・漢字のどれでもOK。ローマ字で打っても正解になるよ。</li><li>まちがえた単語は、あとでもう一度出てくるよ。</li></ul></details>`;
    return { html: k.layout({ back: true, title: 'ふわりんバレー', body }), docTitle: 'ふわりんバレー', h: {
      d(b) { c.d = b.dataset.v; k.save(); k.beep('tap'); if (p) p.r = null; k.render(); }, dir(b) { c.dir = b.dataset.v; k.save(); k.beep('tap'); if (p) p.r = null; k.render(); }, lv(b) { c.lv = b.dataset.v === 'auto' ? 'auto' : +b.dataset.v; k.save(); k.beep('tap'); if (p) p.r = null; k.render(); },
      go() { begin(); k.beep('start'); k.go('valleyRun', {}, { replace: true }); focusIn(); }
    } };
  }
  const BALL = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="vlb" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#ffe9c9"/><stop offset="1" stop-color="#e9b98a"/></radialGradient></defs><circle cx="20" cy="20" r="18.5" fill="url(#vlb)"/><g fill="none" stroke="#5b8fd6" stroke-width="2.6" stroke-linecap="round"><path d="M20 20C15 13 14 7 16 2"/><path d="M20 20c8-3 14-1 18 3"/><path d="M20 20c-3 8-9 12-15 13"/></g><circle cx="20" cy="20" r="18.5" fill="none" stroke="#c98f5a" stroke-width="1.4" opacity=".6"/></svg>';
  function scene(bg) {
    const star = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 47) % 118}" r="${0.7 + (i % 4) * 0.45}" fill="#fff" opacity="${0.45 + (i % 5) * 0.12}"/>`).join('');
    const cl = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="11"/><circle cx="-13" cy="-8" r="13"/><circle cx="6" cy="-13" r="17"/><circle cx="21" cy="-4" r="10"/></g>`;
    const B = {
      beach: ['#8fd0f5', '#dff4fb', `${cl(70, 44, 1, 0.95)}${cl(290, 32, 0.8, 0.85)}<rect y="112" width="400" height="46" fill="#39a9c9"/><path d="M0 128q25-6 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#bdeaf3" stroke-width="2"/><path d="M0 150q100-14 200-4t200-6v110H0z" fill="#f3dba6"/><path d="M0 176h400v74H0z" fill="#ecca8b"/>`],
      gym: ['#f4e3c4', '#fbf2df', `<g fill="#cfe6f5" stroke="#b99b6b" stroke-width="3">${[20, 100, 180, 260, 340].map(x => `<rect x="${x}" y="18" width="52" height="46" rx="2"/>`).join('')}</g><rect y="92" width="400" height="60" fill="#e2c79a"/><rect y="92" width="400" height="4" fill="#c9a872"/><path d="M0 150h400v100H0z" fill="#d9964f"/><g stroke="#c17f3c" stroke-width="1.5">${[166, 184, 206, 232].map(y => `<path d="M0 ${y}h400"/>`).join('')}</g><path d="M14 236 56 172h288l42 64z" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>`],
      yuu: ['#6a4a8f', '#ff9d6b', `<circle cx="300" cy="112" r="24" fill="#fff0c4"/><path d="M0 128 60 96l46 26 60-42 70 50 62-34 102 44v90H0z" fill="#5a2f5c"/><path d="M0 156h400v94H0z" fill="#8a4a55"/><path d="M14 236 56 174h288l42 62z" fill="#a95c58" stroke="#ffe3c0" stroke-width="3.5"/>`],
      dream: ['#1d1650', '#8d5fc4', `${star}<circle cx="330" cy="40" r="22" fill="#fff4cf"/><circle cx="321" cy="35" r="20" fill="#35246f"/><path d="M-10 170q210-220 420 0" fill="none" stroke="#ff9fc6" stroke-width="7" opacity=".5"/><path d="M4 170q196-204 392 0" fill="none" stroke="#ffe08a" stroke-width="7" opacity=".5"/><path d="M18 170q182-188 364 0" fill="none" stroke="#8fe3ff" stroke-width="7" opacity=".5"/>${[[30, 196, 1.7], [120, 202, 1.9], [215, 198, 1.9], [310, 202, 1.9], [390, 196, 1.7]].map(([x, y, s]) => cl(x, y, s, 1)).join('')}<path d="M0 200h400v50H0z" fill="#fff"/><path d="M0 216h400v34H0z" fill="#eadcff"/>`]
    }[bg];
    const net = '<g><path d="M198 74v148" stroke="#6b7a90" stroke-width="5" stroke-linecap="round"/><path d="M190 80h20v62h-20z" fill="#fff" opacity=".85"/><path d="M190 90h20M190 100h20M190 110h20M190 120h20M190 130h20M196 80v62M203 80v62" stroke="#6b7a90" stroke-width="1"/><path d="M189 80h22" stroke="#ff7a59" stroke-width="5" stroke-linecap="round"/></g>';
    return `<svg class="vl-sc-bg" viewBox="0 0 400 250" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="vls${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${B[0]}"/><stop offset=".7" stop-color="${B[1]}"/></linearGradient></defs><rect width="400" height="250" fill="url(#vls${bg})"/>${B[2]}</svg><svg class="vl-net" viewBox="180 70 40 156" aria-hidden="true">${net}</svg>`;
  }
  function runScr() {
    const k = K(), g = G; if (!g) { setTimeout(() => { if (k.scr() === 'valleyRun') k.go('valley', {}, { replace: true }); }, 0); return { html: '<main class="no-nav"></main>' }; }
    const inp = h => `<input class="vl-in" type="text" ${h ? 'hidden' : ''} data-in="ans" data-key="key" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="答えを入力">`;
    const html = `<div class="vl run ${g.L.bg}">
      <div class="vl-hud"><button class="icon-btn" data-act="pause" aria-label="ポーズ"><svg viewBox="0 0 24 24" class="ic" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button><div class="grow"><div class="vl-r1"><span>ふわりん（${g.L.name}）</span><span class="vl-sc">0</span></div><div class="vl-hp" role="progressbar" aria-label="ふわりんの体力" aria-valuemin="0" aria-valuemax="100"><i></i></div></div></div>
      <div class="vl-court">${scene(g.L.bg)}<div class="vl-life" role="img"></div><div class="vl-cb"></div><i class="vl-sd"></i><div class="vl-me">${k.avatar(64)}<em>あなた</em></div><div class="vl-fu"><img src="${k.faceSrc(g.face)}" alt="ふわりん"></div><div class="vl-say" hidden></div><i class="vl-ball">${BALL}</i><div class="vl-note" aria-live="polite"></div></div>
      <div class="vl-pn"><div class="vl-tb"><i></i></div><span class="vl-ts" aria-hidden="true"></span><div class="vl-q"><b>はじまるよ！</b><div class="vl-ans"><small>単語が出たら、すぐに打とう</small></div></div>
      <div class="vl-ip">${inp(false)}${inp(true)}<button class="btn ghost" data-act="pass">パス</button></div></div></div>`;
    return { html, docTitle: 'ふわりんバレー', after() { fit(); hud(); if (g.q && g.ph !== 'ready') paintQ(); draw(); cancelAnimationFrame(raf); g.last = now(); raf = requestAnimationFrame(loop); if (!g.pause) focusIn(); }, h: {
      pause() { pause(); },
      pass() { if (G && !G.pause && G.ph === 'come') bad(true); focusIn(); },
      ans(b) { if (G && G.ph === 'come' && !G.pause && judge(G.q, b.value, false)) good(); },
      key(b, e) {
        if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || !G || G.ph !== 'come' || G.pause) return; e.preventDefault(); if (!b.value.trim()) return;
        if (judge(G.q, b.value, true)) good(); else { note('ちがうよ', 'ng'); K().anim(b, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 260); b.select(); }
      }
    } };
  }
  const card = () => { const k = K(), c = S().valley; const b = Object.keys(LV).reverse().find(d => c.win[d]); return `<button class="vl-card" data-act="nav" data-to="valley"><span class="vl-cs"><i>${BALL}</i><img src="${k.faceSrc('fight')}" alt=""></span><span class="grow"><b>ふわりんバレー</b><small>${b ? `${LV[b].name}で${c.win[b]}勝・` : ''}ふわりんとしょうぶして単語をおぼえよう</small></span>${k.ICON.chev}</button>`; };
  // 「戻る」ボタン・ほかの画面へ移るとき
  const back = () => { if (!G) return false; if (!G.pause) pause(); return true; };
  SG.valley = { def, menu, runScr, stop, back, card, on: () => !!G, _: { judge, mk, roma, limit, damage, LV, words, FLY, SERVE, g: () => G, good, bad } };
})(window.SG);
