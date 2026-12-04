/* Study Go — figure renderer (SVG). Specs are plain objects produced by question generators. */
(function (SG) {
  'use strict';
  const esc = SG.esc;
  const r1 = v => Math.round(v * 10) / 10;
  const isVar = t => /^[xyzａ-ｚ]$|^x$|\?/.test(t) || t === 'x' || t === 'y';

  function txt(x, y, s, cls, anchor) {
    return `<text x="${r1(x)}" y="${r1(y)}" class="${cls || 'ft'}" text-anchor="${anchor || 'middle'}" dominant-baseline="central">${esc(s)}</text>`;
  }
  function wrap(vb, body, label) {
    return `<svg class="fig-svg" viewBox="${vb.map(r1).join(' ')}" role="img" aria-label="${esc(label || '図')}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }
  function labelCls(s) { return /^[a-z]$/i.test(s) && !/^[A-Z]$/.test(s) ? 'ft fx' : (/x|y|\?/.test(s) && s.length <= 3 ? 'ft fx' : 'ft'); }

  // ---------- generic polygon figure ----------
  // spec: {t:'poly', P:{A:[x,y]}, S:['AB',...], L:{AB:'6'}, A:[['B','A','C','50°']], R:[['C','A','B']], T:{AB:1}, C:{c:[x,y], r:..}, dash:['AD'], hide:['O'], par:['AB','DC']}
  function poly(sp) {
    const P = sp.P, keys = Object.keys(P);
    const pt = k => P[k];
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    keys.forEach(k => { const [x, y] = P[k]; minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); });
    if (sp.C) { const [cx, cy] = sp.C.c, r = sp.C.r; minX = Math.min(minX, cx - r); maxX = Math.max(maxX, cx + r); minY = Math.min(minY, cy - r); maxY = Math.max(maxY, cy + r); }
    const cx0 = keys.reduce((s, k) => s + P[k][0], 0) / keys.length, cy0 = keys.reduce((s, k) => s + P[k][1], 0) / keys.length;
    let b = '';
    if (sp.C) b += `<circle cx="${sp.C.c[0]}" cy="${sp.C.c[1]}" r="${sp.C.r}" class="fl"/>`;
    (sp.S || []).forEach(s => {
      const [a, c] = [pt(s[0]), pt(s[1])];
      const dash = (sp.dash || []).includes(s) ? ' fd' : '';
      b += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" class="fl${dash}"/>`;
    });
    (sp.X || []).forEach(l => { b += `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" class="fl${l[4] ? ' fd' : ''}"/>`; });
    // tick marks (equal segments)
    Object.entries(sp.T || {}).forEach(([s, n]) => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * 5;
        const px = mx + ux * o, py = my + uy * o;
        b += `<line x1="${r1(px + nx * 6)}" y1="${r1(py + ny * 6)}" x2="${r1(px - nx * 6)}" y2="${r1(py - ny * 6)}" class="fl ftk"/>`;
      }
    });
    // parallel arrows
    (sp.par || []).forEach(s => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      b += `<polyline points="${r1(mx - ux * 6 + nx * 5)},${r1(my - uy * 6 + ny * 5)} ${r1(mx)},${r1(my)} ${r1(mx - ux * 6 - nx * 5)},${r1(my - uy * 6 - ny * 5)}" class="fl" fill="none"/>`;
    });
    // right angle marks
    (sp.R || []).forEach(([v, p1, p2]) => {
      const o = pt(v), a = pt(p1), c = pt(p2);
      const u1 = norm2(a[0] - o[0], a[1] - o[1]), u2 = norm2(c[0] - o[0], c[1] - o[1]);
      const s = 12;
      b += `<polyline points="${r1(o[0] + u1[0] * s)},${r1(o[1] + u1[1] * s)} ${r1(o[0] + u1[0] * s + u2[0] * s)},${r1(o[1] + u1[1] * s + u2[1] * s)} ${r1(o[0] + u2[0] * s)},${r1(o[1] + u2[1] * s)}" class="fl" fill="none"/>`;
    });
    // angle arcs + labels
    (sp.A || []).forEach(([v, p1, p2, label, rad]) => {
      const o = pt(v), a = pt(p1), c = pt(p2);
      const u1 = norm2(a[0] - o[0], a[1] - o[1]), u2 = norm2(c[0] - o[0], c[1] - o[1]);
      const r = rad || 18;
      const s1 = [o[0] + u1[0] * r, o[1] + u1[1] * r], s2 = [o[0] + u2[0] * r, o[1] + u2[1] * r];
      const cross = u1[0] * u2[1] - u1[1] * u2[0];
      b += `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>`;
      let bx = u1[0] + u2[0], by = u1[1] + u2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      const d = r + 14 + Math.max(0, label.length - 3) * 3;
      b += txt(o[0] + bx * d, o[1] + by * d, label, isVar(label) ? 'ft fx' : 'ft fs');
      minX = Math.min(minX, o[0] + bx * d - 14); maxX = Math.max(maxX, o[0] + bx * d + 14);
      minY = Math.min(minY, o[1] + by * d - 10); maxY = Math.max(maxY, o[1] + by * d + 10);
    });
    // side labels
    Object.entries(sp.L || {}).forEach(([s, label]) => {
      const a = pt(s[0]), c = pt(s[1]);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      const dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy);
      let nx = -dy / L, ny = dx / L;
      // point outward from centroid (or from spec.in)
      const ref = sp.in && sp.in[s] ? -1 : 1;
      if ((mx - cx0) * nx + (my - cy0) * ny < 0) { nx = -nx; ny = -ny; }
      nx *= ref; ny *= ref;
      const d = 13 + label.length * 2.2;
      const x = mx + nx * d, y = my + ny * d;
      b += txt(x, y, label, isVar(label) ? 'ft fx' : 'ft fs');
      minX = Math.min(minX, x - 16); maxX = Math.max(maxX, x + 16); minY = Math.min(minY, y - 10); maxY = Math.max(maxY, y + 10);
    });
    // point labels
    keys.forEach(k => {
      if ((sp.hide || []).includes(k)) return;
      const [x, y] = P[k];
      let dx = x - cx0, dy = y - cy0; const l = Math.hypot(dx, dy) || 1;
      dx /= l; dy /= l;
      if (sp.lp && sp.lp[k]) { dx = sp.lp[k][0]; dy = sp.lp[k][1]; }
      const lx = x + dx * 14, ly = y + dy * 14;
      b += `<circle cx="${x}" cy="${y}" r="2.2" class="fp"/>` + txt(lx, ly, k, 'ft fv');
      minX = Math.min(minX, lx - 10); maxX = Math.max(maxX, lx + 10); minY = Math.min(minY, ly - 10); maxY = Math.max(maxY, ly + 10);
    });
    const pad = 8;
    return wrap([minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2], b, sp.label);
  }
  function norm2(x, y) { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

  // ---------- parallel lines cut by a transversal ----------
  // spec: {t:'par', th: angle(deg) of transversal (up-ray from right ray), marks:[{l:0|1,pos:'ur'|'ul'|'ll'|'lr',label}], names:['ℓ','m']}
  function par(sp) {
    const W = 320, H = 210, y0 = 70, y1 = 150;
    const th = sp.th * Math.PI / 180;
    const ux = Math.cos(th), uy = -Math.sin(th); // up-ray
    const x0 = 165 - (y1 - y0) / 2 * (ux / -uy) * 0, X0 = 150;
    const k = (y1 - y0) / (-uy); // distance along ray between lines
    const p0 = [X0 + 0, y0], p1 = [X0 - ux * k, y1];
    let b = '';
    b += `<line x1="20" y1="${y0}" x2="${W - 20}" y2="${y0}" class="fl"/>`;
    b += `<line x1="20" y1="${y1}" x2="${W - 20}" y2="${y1}" class="fl"/>`;
    const ext = 55;
    b += `<line x1="${r1(p0[0] + ux * ext)}" y1="${r1(p0[1] + uy * ext)}" x2="${r1(p1[0] - ux * ext)}" y2="${r1(p1[1] - uy * ext)}" class="fl"/>`;
    b += txt(W - 12, y0 - 10, (sp.names || ['ℓ', 'm'])[0], 'ft fi') + txt(W - 12, y1 - 10, (sp.names || ['ℓ', 'm'])[1], 'ft fi');
    (sp.marks || []).forEach(m => {
      const o = m.l === 0 ? p0 : p1;
      const rays = { r: [1, 0], l: [-1, 0], u: [ux, uy], d: [-ux, -uy] };
      const v1 = rays[m.pos[1]], v2 = rays[m.pos[0]];
      const r = 20;
      const s1 = [o[0] + v1[0] * r, o[1] + v1[1] * r], s2 = [o[0] + v2[0] * r, o[1] + v2[1] * r];
      const cross = v1[0] * v2[1] - v1[1] * v2[0];
      b += `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>`;
      let bx = v1[0] + v2[0], by = v1[1] + v2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      b += txt(o[0] + bx * 36, o[1] + by * 36, m.label, isVar(m.label) ? 'ft fx' : 'ft fs');
    });
    return wrap([0, 0, W, H], b, sp.label || '平行線と角');
  }

  // ---------- wedge between parallel lines ----------
  function wedge(sp) {
    const W = 320, H = 200, y0 = 40, y1 = 160;
    const P = [110, 100];
    const A = [230, y0], B = [230, y1];
    let b = `<line x1="40" y1="${y0}" x2="${W - 20}" y2="${y0}" class="fl"/><line x1="40" y1="${y1}" x2="${W - 20}" y2="${y1}" class="fl"/>`;
    b += `<line x1="${A[0]}" y1="${A[1]}" x2="${P[0]}" y2="${P[1]}" class="fl"/><line x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}" class="fl"/>`;
    b += txt(W - 12, y0 - 10, 'ℓ', 'ft fi') + txt(W - 12, y1 - 10, 'm', 'ft fi');
    const arc = (o, v1, v2, label, d) => {
      const r = 20, s1 = [o[0] + v1[0] * r, o[1] + v1[1] * r], s2 = [o[0] + v2[0] * r, o[1] + v2[1] * r];
      const cross = v1[0] * v2[1] - v1[1] * v2[0];
      let bx = v1[0] + v2[0], by = v1[1] + v2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
      return `<path d="M${r1(s1[0])},${r1(s1[1])} A${r},${r} 0 0 ${cross > 0 ? 1 : 0} ${r1(s2[0])},${r1(s2[1])}" class="fa"/>` + txt(o[0] + bx * (d || 36), o[1] + by * (d || 36), label, isVar(label) ? 'ft fx' : 'ft fs');
    };
    b += arc(A, [-1, 0], norm2(P[0] - A[0], P[1] - A[1]), sp.a);
    b += arc(B, [-1, 0], norm2(P[0] - B[0], P[1] - B[1]), sp.b);
    b += arc(P, norm2(A[0] - P[0], A[1] - P[1]), norm2(B[0] - P[0], B[1] - P[1]), sp.x, 34);
    return wrap([0, 0, W, H], b, 'くさび形の角');
  }

  // ---------- coordinate graph ----------
  // spec: {t:'graph', r:[xmin,xmax,ymin,ymax], fns:[{k:'lin',a,b}|{k:'inv',a}|{k:'quad',a}], pts:[{x,y,n}], step}
  function graph(sp) {
    const [x0, x1, y0, y1] = sp.r || [-6, 6, -6, 6];
    const W = 300, H = Math.round(300 * (y1 - y0) / (x1 - x0));
    const pad = 22;
    const sx = x => pad + (x - x0) / (x1 - x0) * (W - pad * 2);
    const sy = y => pad + (y1 - y) / (y1 - y0) * (H - pad * 2);
    let b = '';
    const st = sp.step || 1;
    for (let x = Math.ceil(x0); x <= x1; x += st) b += `<line x1="${r1(sx(x))}" y1="${r1(sy(y0))}" x2="${r1(sx(x))}" y2="${r1(sy(y1))}" class="fg"/>`;
    for (let y = Math.ceil(y0); y <= y1; y += st) b += `<line x1="${r1(sx(x0))}" y1="${r1(sy(y))}" x2="${r1(sx(x1))}" y2="${r1(sy(y))}" class="fg"/>`;
    b += `<line x1="${r1(sx(x0))}" y1="${r1(sy(0))}" x2="${r1(sx(x1) + 8)}" y2="${r1(sy(0))}" class="fl" marker-end="url(#ah)"/>`;
    b += `<line x1="${r1(sx(0))}" y1="${r1(sy(y0))}" x2="${r1(sx(0))}" y2="${r1(sy(y1) - 8)}" class="fl" marker-end="url(#ah)"/>`;
    b += txt(sx(x1) + 4, sy(0) + 13, 'x', 'ft fi') + txt(sx(0) + 12, sy(y1) - 6, 'y', 'ft fi') + txt(sx(0) - 9, sy(0) + 11, 'O', 'ft fs');
    const lab = sp.lab || 5;
    for (let x = Math.ceil(x0); x <= x1; x++) if (x !== 0 && x % lab === 0) b += txt(sx(x), sy(0) + 12, String(x).replace('-', '−'), 'ft ftiny');
    for (let y = Math.ceil(y0); y <= y1; y++) if (y !== 0 && y % lab === 0) b += txt(sx(0) - 12, sy(y), String(y).replace('-', '−'), 'ft ftiny');
    b += `<clipPath id="gclip${sp.id || ''}"><rect x="${pad}" y="${pad}" width="${W - pad * 2}" height="${H - pad * 2}"/></clipPath><g clip-path="url(#gclip${sp.id || ''})">`;
    (sp.fns || []).forEach(fn => {
      let d = '';
      const N = 160;
      if (fn.k === 'inv') {
        [[x0, -0.05], [0.05, x1]].forEach(([a, c]) => {
          let seg = '';
          for (let i = 0; i <= N; i++) {
            const x = a + (c - a) * i / N; if (Math.abs(x) < 0.04) continue;
            const y = fn.a / x; if (y < y0 - 5 || y > y1 + 5) { continue; }
            seg += (seg ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(y));
          }
          d += seg;
        });
      } else {
        for (let i = 0; i <= N; i++) {
          const x = x0 + (x1 - x0) * i / N;
          const y = fn.k === 'lin' ? fn.a * x + (fn.b || 0) : fn.a * x * x;
          d += (i ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(Math.max(y0 - 20, Math.min(y1 + 20, y))));
        }
      }
      b += `<path d="${d}" class="fc${fn.c ? ' fc' + fn.c : ''}"/>`;
    });
    b += '</g>';
    (sp.pts || []).forEach(p => {
      b += `<circle cx="${r1(sx(p.x))}" cy="${r1(sy(p.y))}" r="3.6" class="fpt"/>`;
      if (p.n) b += txt(sx(p.x) + (p.dx || 12), sy(p.y) + (p.dy || -10), p.n, 'ft fv');
    });
    (sp.labels || []).forEach(p => { b += txt(sx(p.x), sy(p.y), p.n, 'ft fs'); });
    const defs = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="fah"/></marker></defs>`;
    return wrap([0, 0, W, H], defs + b, sp.label || 'グラフ');
  }

  // ---------- box plot ----------
  function box(sp) {
    const W = 320, H = 120, pad = 24;
    const lo = sp.lo, hi = sp.hi;
    const sx = v => pad + (v - lo) / (hi - lo) * (W - pad * 2);
    let b = '';
    const step = sp.step || 10;
    for (let v = lo; v <= hi; v += step) {
      b += `<line x1="${r1(sx(v))}" y1="18" x2="${r1(sx(v))}" y2="82" class="fg"/>` + txt(sx(v), 98, String(v), 'ft ftiny');
    }
    const y = 50;
    b += `<line x1="${r1(sx(sp.min))}" y1="${y}" x2="${r1(sx(sp.q1))}" y2="${y}" class="fl"/><line x1="${r1(sx(sp.q3))}" y1="${y}" x2="${r1(sx(sp.max))}" y2="${y}" class="fl"/>`;
    b += `<line x1="${r1(sx(sp.min))}" y1="${y - 10}" x2="${r1(sx(sp.min))}" y2="${y + 10}" class="fl"/><line x1="${r1(sx(sp.max))}" y1="${y - 10}" x2="${r1(sx(sp.max))}" y2="${y + 10}" class="fl"/>`;
    b += `<rect x="${r1(sx(sp.q1))}" y="${y - 18}" width="${r1(sx(sp.q3) - sx(sp.q1))}" height="36" class="fbx"/>`;
    b += `<line x1="${r1(sx(sp.q2))}" y1="${y - 18}" x2="${r1(sx(sp.q2))}" y2="${y + 18}" class="fl fmed"/>`;
    if (sp.unit) b += txt(W - 4, 112, sp.unit, 'ft ftiny', 'end');
    return wrap([0, 0, W, H], b, '箱ひげ図');
  }

  function table(sp) {
    let h = '<div class="fig-table"><table><thead><tr>' + sp.head.map(c => `<th>${esc(c)}</th>`).join('') + '</tr></thead><tbody>';
    sp.rows.forEach(r => { h += '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>'; });
    return h + '</tbody></table></div>';
  }

  // dice / coin / ball illustration (simple)
  function balls(sp) {
    let b = '', x = 20;
    const W = Math.max(160, 30 + (sp.r + sp.w + (sp.b || 0)) * 30);
    b += `<path d="M10,30 Q10,95 ${W / 2},100 Q${W - 10},95 ${W - 10},30" class="fl" fill="none"/>`;
    const list = [].concat(Array(sp.r).fill('r'), Array(sp.w).fill('w'), Array(sp.b || 0).fill('b'));
    list.forEach((c, i) => { b += `<circle cx="${25 + i * 28}" cy="68" r="11" class="fball fball-${c}"/>`; });
    return wrap([0, 0, W, 110], b, '袋の中の玉');
  }

  function render(sp) {
    if (!sp) return '';
    try {
      switch (sp.t) {
        case 'poly': return poly(sp);
        case 'par': return par(sp);
        case 'wedge': return wedge(sp);
        case 'graph': return graph(sp);
        case 'box': return box(sp);
        case 'table': return table(sp);
        case 'balls': return balls(sp);
        default: return '';
      }
    } catch (e) { return ''; }
  }

  // ---- convenience builders used by generators ----
  const FIG = {
    tri(o) { // o: {V:['A','B','C'], ang:{A:'50°'}, side:{AB:'6'}, shape}
      const shapes = {
        std: { A: [110, 20], B: [20, 170], C: [230, 170] },
        right: { A: [40, 20], B: [40, 170], C: [240, 170] },
        iso: { A: [130, 20], B: [40, 170], C: [220, 170] }
      };
      const base = shapes[o.shape || 'std'];
      const V = o.V || ['A', 'B', 'C'];
      const P = {}; P[V[0]] = base.A; P[V[1]] = base.B; P[V[2]] = base.C;
      const sp = { t: 'poly', P, S: [V[0] + V[1], V[1] + V[2], V[2] + V[0]], L: o.side || {}, A: [], R: [], T: o.tick || {} };
      Object.entries(o.ang || {}).forEach(([k, label]) => {
        const others = V.filter(v => v !== k);
        sp.A.push([k, others[0], others[1], label]);
      });
      if (o.right) { const others = V.filter(v => v !== o.right); sp.R.push([o.right, others[0], others[1]]); }
      if (o.ext) { // exterior angle at third vertex, extend from V1 through V2
        const B = P[V[1]], C = P[V[2]];
        const D = [C[0] + 70, C[1]];
        sp.P = Object.assign({}, P, { D });
        sp.S.push(V[2] + 'D');
        sp.hide = ['D'];
        sp.A.push([V[2], V[0], 'D', o.ext]);
      }
      return sp;
    }
  };

  SG.fig = { render, FIG };
})(SG);
