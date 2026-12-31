{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOLD = '#F7CE91', SURF = '#AFDBD6';

  function fit(c) {
    const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    return [g, r.width, r.height];
  }
  const turn = ([x, y, z], a, b) => {
    const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a);
    return [X, y * Math.cos(b) - Z * Math.sin(b), y * Math.sin(b) + Z * Math.cos(b)];
  };
  const V = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
  const E = []; V.forEach((p, i) => V.forEach((q, j) => { if (i < j && p.filter((v, k) => v !== q[k]).length === 1) E.push([i, j]); }));
  const T = V.map((p, i) => i).filter(i => V[i][0] * V[i][1] * V[i][2] > 0);
  const line = (g, a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const dot = (g, p, r, fill, ring) => {
    if (ring) { g.beginPath(); g.arc(p[0], p[1], r * 1.6, 0, 7); g.fillStyle = '#0a2a40'; g.fill(); g.strokeStyle = fill; g.lineWidth = 1.3; g.stroke(); }
    g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = fill; g.fill();
  };

  // The drawing of the cover, free to turn
  const solid = $('#solid');
  if (solid) {
    let a = .5, b = .42, drag = null, seen = true;
    const draw = () => {
      const [g, w, h] = fit(solid), cx = w / 2, cy = h / 2, R = Math.min(w, h) * .37, u = R / Math.sqrt(3);
      g.lineWidth = 1; g.strokeStyle = SURF;
      for (const [k, o] of [[1, .4], [1.12, .3], [1.15, .45], [1.27, .16], [1.34, .1]]) { g.globalAlpha = o; g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.stroke(); }
      for (let i = 0; i < 96; i++) {
        const t = i * Math.PI / 48, l = i % 12 ? .012 : .045; g.globalAlpha = i % 12 ? .35 : .7;
        line(g, [cx + R * 1.15 * Math.cos(t), cy + R * 1.15 * Math.sin(t)], [cx + R * (1.15 + l) * Math.cos(t), cy + R * (1.15 + l) * Math.sin(t)]);
      }
      g.globalAlpha = .28;                                   // great circles of the common sphere
      for (const n of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
        const e = n[0] ? [0, 1, 0] : [1, 0, 0], f = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]];
        g.beginPath();
        for (let i = 0; i <= 72; i++) { const t = i * Math.PI / 36, p = turn(e.map((v, k) => v * Math.cos(t) + f[k] * Math.sin(t)), a, b); g.lineTo(cx + R * p[0], cy - R * p[1]); }
        g.stroke();
      }
      g.globalAlpha = 1; g.strokeStyle = GOLD; g.lineWidth = 1.6;
      for (const [s, e] of [[-2.75, -1.5], [-.15, 1.9]]) { g.beginPath(); g.arc(cx, cy, R * 1.12, s, e); g.stroke(); for (const t of [s, e]) dot(g, [cx + R * 1.12 * Math.cos(t), cy + R * 1.12 * Math.sin(t)], 3, GOLD); }
      const P = V.map(v => { const p = turn(v, a, b); return [cx + u * p[0], cy - u * p[1], p[2]]; });
      g.lineCap = 'round';
      const cube = front => { for (const [i, j] of E) { const z = P[i][2] + P[j][2]; if ((z > 0) !== front) continue; g.strokeStyle = SURF; g.globalAlpha = front ? .95 : .45; g.lineWidth = 1.7; line(g, P[i], P[j]); } g.globalAlpha = 1; };
      cube(false);
      const faces = T.map(k => T.filter(i => i !== k)).sort((x, y) => x.reduce((s, i) => s + P[i][2], 0) - y.reduce((s, i) => s + P[i][2], 0));
      for (const f of faces) {
        const [p, q, r] = f.map(i => P[i]);
        g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath();
        const gr = g.createLinearGradient(p[0], p[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); gr.addColorStop(0, '#5aa6ab70'); gr.addColorStop(1, '#1b617360'); g.fillStyle = gr; g.fill();
        g.strokeStyle = SURF; g.lineWidth = .6; g.globalAlpha = .22;
        for (let i = 1; i < 16; i++) { const t = i / 16, m = (x, y) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t]; line(g, m(p, q), m(p, r)); }
        g.globalAlpha = 1;
      }
      g.strokeStyle = GOLD; g.lineWidth = 2.6;
      T.forEach((i, m) => T.forEach((j, n) => { if (m < n) line(g, P[i], P[j]); }));
      cube(true);
      P.forEach((p, i) => T.includes(i) ? dot(g, p, 5.5, GOLD, true) : dot(g, p, 3.2, SURF, true));
    };
    const step = () => { if (seen && !drag && !still) { a += .0028; draw(); } requestAnimationFrame(step); };
    solid.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; solid.setPointerCapture(e.pointerId); });
    solid.addEventListener('pointermove', e => { if (!drag) return; a += (e.clientX - drag[0]) * .008; b = Math.max(-1.4, Math.min(1.4, b + (e.clientY - drag[1]) * .008)); drag = [e.clientX, e.clientY]; draw(); });
    for (const t of ['pointerup', 'pointercancel']) solid.addEventListener(t, () => { drag = null; });
    new IntersectionObserver(x => { seen = x[0].isIntersecting; }).observe(solid);
    new ResizeObserver(draw).observe(solid);
    draw(); step();
  }

  // The room of the preface: sides sqrt(1+s), sqrt(1-s), 1
  const room = $('#room'), sl = $('#s');
  if (room) {
    const COL = ['#995122', '#006769', '#c4533b', '#4f7f3a'];
    const draw = () => {
      const s = sl.value / 100, L = [Math.sqrt(1 + s), Math.sqrt(1 - s), 1];
      const [g, w, h] = fit(room), cx = w / 2, cy = h / 2, u = Math.min(w, h) * .56;
      const at = (v, l) => { const p = turn([v[0] * l[0] / 2, v[1] * l[1] / 2, v[2] * l[2] / 2], .55, .38); return [cx + u * p[0], cy - u * p[1]]; };
      const Q = V.map(v => at(v, [1, 1, 1])), P = V.map(v => at(v, L));
      g.lineCap = 'round'; g.lineWidth = 1.2; g.strokeStyle = '#9fb9bd'; g.setLineDash([4, 6]); for (const [i, j] of E) line(g, Q[i], Q[j]);
      g.setLineDash([]); g.lineWidth = 2; g.strokeStyle = '#102E43'; for (const [i, j] of E) line(g, P[i], P[j]);
      g.lineWidth = 4; [0, 1, 2, 3].forEach(i => { g.strokeStyle = COL[i]; line(g, P[i], P[7 - i]); });
      [0, 1, 2, 3].forEach(i => { for (const k of [i, 7 - i]) { g.beginPath(); g.arc(P[k][0], P[k][1], 6, 0, 7); g.fillStyle = COL[i]; g.fill(); } });
      $('#sd').textContent = L.map(x => x.toFixed(2)).join(', ');
      $('#vol').textContent = (L[0] * L[1] * L[2]).toFixed(3);
      $('#r4').textContent = Math.hypot(...L).toFixed(3);
    };
    sl.addEventListener('input', draw); new ResizeObserver(draw).observe(room); draw();
  }

  // Chapters of a film
  for (const b of all('[data-video]')) b.addEventListener('click', () => {
    const v = document.getElementById(b.dataset.video), go = () => { v.currentTime = +b.dataset.t; v.play().catch(() => {}); };
    if (v.readyState > 0) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.preload = 'metadata'; v.load(); }
  });
  // One film at a time
  document.addEventListener('play', e => { for (const v of all('video')) if (v !== e.target) v.pause(); }, true);

  // Search of the articles
  const find = $('#find');
  if (find) {
    let part = '0';
    const run = () => {
      const q = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let n = 0;
      for (const s of all('.grp')) {
        let k = 0;
        for (const c of s.querySelectorAll('.card')) { const ok = (part === '0' || c.dataset.part === part) && q.every(w => c.dataset.find.includes(w)); c.hidden = !ok; if (ok) k++; }
        s.hidden = !k; n += k;
      }
      $('#count').textContent = n === 0 ? 'No article matches. Try another word.' : n + (n === 1 ? ' article' : ' articles');
    };
    find.addEventListener('input', run);
    for (const b of all('.chips button')) b.addEventListener('click', () => { part = b.dataset.part; for (const x of all('.chips button')) x.setAttribute('aria-pressed', x === b); run(); });
    run();
  }
}
