// "Can you design this fish?" - build-it-up example: every "But" is a problem, every "So you" adds one part.
const KEY = new Set(['fish', 'black', 'lamp', 'away', 'needle', 'teeth', 'anglerfish']), LINE = '#0d1a33';
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); };
const mixc = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;

/* ---------- the sea: d = depth 0..1 ---------- */
function sea(g, t, d, px = 0) {
  g.fillStyle = lin(g, 0, 0, 0, 1920, mixc([72, 190, 226], [9, 34, 78], d), mixc([24, 118, 186], [7, 22, 60], d), mixc([12, 62, 128], [4, 10, 34], d)); g.fillRect(0, 0, 1080, 1920);
  if (d < 1) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = (1 - d) * .5; g.translate(0, -900 * d); for (let i = 0; i < 6; i++) { const x = 60 + i * 200 + 40 * Math.sin(t * .7 + i * 2); g.fillStyle = lin(g, 0, 0, 0, 1300, 'rgba(190,240,255,.55)', 'rgba(190,240,255,0)'); g.fill(P(`M${x} -40 L${x + 90} -40 L${x - 120} 1400 L${x - 380} 1400Z`)); } g.restore(); }
  g.save(); g.translate(px, 620 * (1 - d)); put(g, sprite('floor', -100, 1180, 1280, 760, .6, g => { // sea floor comes up when the fish has arrived
    const weeds = () => { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = [30, 74, 120, 905, 950, 990, 1030, 690, 725][i]; g.strokeStyle = ['#17407c', '#12336a'][i % 2]; g.lineWidth = 22; g.beginPath(); g.moveTo(x, 1760); g.bezierCurveTo(x - 40, 1660, x + 40, 1580, x + (hash(i) - .5) * 60, 1470 - hash(i + 4) * 90 + (i > 6 ? 110 : 0)); g.stroke(); } };
    for (const [y, c, s, b] of [[1440, '#0c2450', 5, 9], [1610, '#081a3f', 9, 3]]) { if (y > 1500) weeds(); g.save(); g.filter = `blur(${b * .6}px)`; g.fillStyle = c; g.beginPath(); g.moveTo(-100, 1940); for (let x = -100; x <= 1180; x += 20) g.lineTo(x, y + noise(x * .006 + s) * 90 + noise(x * .03 + s) * 18); g.lineTo(1180, 1940); g.fill(); g.restore(); } })); g.restore();
  for (let i = 0; i < 70; i++) { const z = .4 + hash(i + 9), y = ((hash(i) * 2100 + t * 34 * z - d * 2600 * z) % 2000 + 2000) % 2000 - 40, x = hash(i + 50) * 1120 - 20 + 14 * Math.sin(t * .8 + i); g.fillStyle = `rgba(205,235,255,${.1 + .22 * hash(i + 3)})`; g.fill(ell(x, y, 2 + 3 * z, 2 + 3 * z)); }
}
function bubbles(g, t, t0, x, y, n, seed = 1) { for (let i = 0; i < n; i++) { const d = t - t0 - i * .06, L = 1 + hash(i + seed) * .6; if (d < 0 || d > L) continue; const r = 8 + 16 * hash(i + seed * 3), X = x + (hash(i + 7 + seed) - .5) * 90 + 16 * Math.sin(d * 9 + i), Y = y - 330 * d; g.save(); g.globalAlpha = 1 - prog(d, L - .3, L); g.lineWidth = 5; g.strokeStyle = '#d9f4ff'; g.fillStyle = 'rgba(190,235,255,.25)'; const p = ell(X, Y, r, r); g.fill(p); g.stroke(p); g.fillStyle = '#fff'; g.fill(ell(X - r * .35, Y - r * .35, r * .2, r * .2)); g.restore(); } }

/* ---------- the fish: origin = middle of the body, it looks to the right ---------- */
const BODY = P('M-290 -30 C-262 -150 -150 -262 10 -268 C150 -272 262 -196 296 -92 C308 -30 300 40 276 96 C236 196 130 262 6 262 C-130 262 -236 170 -290 40 Z');
const PLAIN = ['#e6f1f5', '#a9c6d6', '#6b90ad'], SKIN = ['#a4617a', '#6a3657', '#321637'];
const wart = (g, n, seed) => { const R = rng(seed); for (let i = 0; i < n; i++) { const x = -270 + R() * 540, y = -250 + R() * 480, r = 6 + R() * 15; g.fillStyle = R() < .5 ? 'rgba(40,10,45,.42)' : 'rgba(226,140,150,.34)'; g.fill(ell(x, y, r, r * .85)); } };
const body = s => sprite('body' + s, -340, -330, 680, 640, 1.75, g => {
  if (s) for (let i = 0; i < 9; i++) { const a = -2.75 + i * .22, x = Math.cos(a) * 286, y = Math.sin(a) * 262; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); solid(g, P('M-20 16 Q-8 -22 4 -52 Q14 -16 22 16Z'), { f: lin(g, 0, -50, 0, 16, '#e79aa0', '#5a2a4c'), d: 8, ink: '#1d0c26' }); g.restore(); }
  solid(g, BODY, { f: lin(g, -60, -270, 60, 262, ...(s ? SKIN : PLAIN)), d: 46, lw: 7, ink: s ? '#1d0c26' : LINE, sh: s ? 'rgba(30,5,50,.75)' : 'rgba(40,70,130,.6)', hi: s ? 'rgba(255,190,190,.45)' : 'rgba(255,255,255,.8)', tex: g => { if (s) wart(g, 90, 4); else { g.strokeStyle = 'rgba(60,100,140,.28)'; g.lineWidth = 5; g.setLineDash([16, 14]); for (const x of [-150, -20, 110]) { g.beginPath(); g.ellipse(x - 60, 0, 90, 300, 0, -1.4, 1.4); g.stroke(); } g.setLineDash([]); } } }); });
const fin = (key, d, rays, s) => sprite('fin' + key + s, -190, -190, 380, 380, 1.75, g => { const p = P(d); solid(g, p, { f: lin(g, 0, -150, 0, 150, ...(s ? ['#c9727f', '#7a3c5e'] : ['#d3e8f2', '#86adc6'])), d: 20, lw: 6, ink: s ? '#1d0c26' : LINE, hi: 'rgba(255,255,255,.5)', tex: g => { g.lineWidth = 5; g.strokeStyle = s ? 'rgba(40,10,45,.5)' : 'rgba(50,90,130,.45)'; for (const [x, y] of rays) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * .5, y * .35, x, y); g.stroke(); } } }); });
const TAIL = 'M20 -34 C-40 -60 -100 -130 -168 -138 C-150 -92 -158 -60 -140 -34 C-156 -10 -156 18 -140 38 C-158 64 -148 100 -166 142 C-98 132 -40 62 20 36Z', PEC = 'M18 -22 C-30 -46 -90 -40 -140 -8 C-128 6 -134 22 -122 34 C-128 50 -112 66 -104 78 C-50 76 0 50 22 22Z', DOR = 'M70 40 C40 -40 -10 -92 -80 -106 C-72 -80 -84 -66 -76 -44 C-92 -30 -84 0 -90 40Z';
// mouth: hinge H, upper lip to U, lower jaw turns around H
const H = [50, 52], UP = [H, [140, 40], [236, -2], [306, -92]], LOW = [H, [150, 74], [262, 40], [338, -66]];
const jawS = s => sprite('jaw' + s, -60, -120, 460, 420, 1.75, g => solid(g, P(`M${H} C150 74 262 40 338 -66 C372 20 332 146 236 206 C140 256 50 226 14 150 C8 110 24 72 ${H}Z`), { f: lin(g, 0, -60, 60, 230, ...(s ? ['#b56d80', '#6a3657', '#2c1232'] : PLAIN)), d: 34, lw: 7, ink: s ? '#1d0c26' : LINE, sh: s ? 'rgba(30,5,50,.75)' : 'rgba(40,70,130,.6)', hi: s ? 'rgba(255,190,190,.5)' : 'rgba(255,255,255,.8)', tex: g => { if (s) wart(g, 70, 9); } }));
function teeth(g, C, n, dir, k, seed) { // k = 0..1: one tooth after the other
  for (let i = 0; i < n; i++) { const a = back(prog(k * n, i, i + 1.4)); if (k * n <= i) continue; const u = .16 + .8 * i / (n - 1), [x, y] = bez(...C, u), [x2, y2] = bez(...C, Math.min(1, u + .02)), l = (52 + 56 * hash(i + seed)) * a, w = 13; g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x)); g.scale(1, dir); const p = P(`M${-w} 8 Q${-w * .5} ${-l * .6} ${-w * .9} ${-l} Q${w * .9} ${-l * .5} ${w} 8Z`); g.lineJoin = 'round'; g.fillStyle = lin(g, 0, -l, 0, 8, '#ffffff', '#f3ecc9', '#b9a779'); g.fill(p); g.lineWidth = 4.5; g.strokeStyle = LINE; g.stroke(p); g.restore(); } }
const ROD = [[70, -250], [60, -430], [270, -520], [372, -352]], lampAt = (t, o) => { const [x, y] = bez(...ROD, 1); return [x + 9 * Math.sin(t * 2.6), y + 8 * Math.sin(t * 3.3)]; };
// o: fins, tail, rod, jaw, teeth 0..1 = how far the part is added; open 0..1 mouth; s 1 = finished skin; mood, look
function fish(g, t, o) {
  const s = o.s || 0, w = Math.sin(t * 5), at = (x, y, k, r, f) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); f(); g.restore(); };
  at(-272, 0, back(o.tail), .13 * w, () => put(g, fin('tail', TAIL, [[-150, -120], [-140, -40], [-136, 40], [-150, 124]], s)));
  at(-96, -232, back(o.fins), .05 * w, () => put(g, fin('dor', DOR, [[-70, -96], [-74, -40], [-80, 24]], s)));
  if (o.rod > 0) { g.save(); g.lineCap = 'round'; const p = new Path2D(); for (let i = 0; i <= 30; i++) { const u = i / 30 * o.rod, [x, y] = bez(...ROD, u), q = lampAt(t); p.lineTo(x + (q[0] - ROD[3][0]) * u * u, y + (q[1] - ROD[3][1]) * u * u); } line(g, p, 25, s ? '#1d0c26' : LINE); line(g, p, 13, s ? '#b56d80' : '#b9d3e0'); g.restore(); }
  put(g, body(s));
  if (o.jaw > 0) {
    const k = back(o.jaw), a = .1 + .62 * o.open; g.save(); g.translate(...H); g.scale(k, k); g.translate(-H[0], -H[1]); const c = Math.cos(a), n = Math.sin(a), r = ([x, y]) => [H[0] + (x - H[0]) * c - (y - H[1]) * n, H[1] + (x - H[0]) * n + (y - H[1]) * c], [, A, B, D] = LOW.map(r);
    const hole = P(`M${H} C${UP[1]} ${UP[2]} ${UP[3]} L${D} C${B} ${A} ${H}Z`); g.fillStyle = rad(g, 200, 60, 10, 260, '#7a1230', '#30061c', '#12030f'); g.fill(hole); line(g, hole, 7, s ? '#1d0c26' : LINE); teeth(g, UP, 7, -1, o.teeth, 3);
    g.save(); g.translate(...H); g.rotate(a); g.translate(-H[0], -H[1]); put(g, jawS(s)); teeth(g, LOW, 8, 1, o.teeth, 20); g.restore(); g.restore();
  } else { const m = 10 + 30 * o.open; if (o.open > .05) { const p = ell(262, 34, 14 + 12 * o.open, m); g.fillStyle = '#5a1230'; g.fill(p); line(g, p, 7, LINE); } else line(g, 'M206 56 Q246 78 284 40', 9, LINE); }
  at(-46, 96, back(o.fins), -.12 + .22 * w, () => put(g, fin('pec', PEC, [[-126, -4], [-116, 32], [-100, 70]], s)));
  // eye
  const ex = 148, ey = -118, R = 56, shut = o.mood === 'h' || o.blink; if (shut) { g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = LINE; g.beginPath(); g.arc(ex, ey + (o.mood === 'h' ? 22 : -14), 42, ...(o.mood === 'h' ? [Math.PI * 1.12, Math.PI * 1.88] : [.4, Math.PI - .4])); g.stroke(); }
  else { const ball = ell(ex, ey, R, R); solid(g, ball, { f: rad(g, ex - 14, ey - 16, 4, R * 1.3, '#ffffff', '#f3f7e8', '#b8cbb8'), d: 12, lw: 7, ink: LINE }); const [lx, ly] = o.look || [18, 0]; g.fillStyle = rad(g, ex + lx, ey + ly, 4, 32, '#ffd84a', '#f08a1c'); g.fill(ell(ex + lx, ey + ly, 32, 32)); g.fillStyle = '#0a0f1f'; g.fill(ell(ex + lx * 1.15, ey + ly * 1.15, o.scare ? 11 : 19, o.scare ? 11 : 19)); g.fillStyle = '#fff'; g.fill(ell(ex + lx - 10, ey + ly - 12, 8, 8)); if (s) { g.save(); g.clip(ball); g.fillStyle = '#6a3657'; g.fill(P(`M${ex - 80} ${ey - 80} L${ex + 80} ${ey - 80} L${ex + 80} ${ey - 4} L${ex - 80} ${ey - 40}Z`)); g.restore(); line(g, `M${ex - 56} ${ey - 34} L${ex + 58} ${ey - 8}`, 11, '#1d0c26'); } }
}
// darkness: everything goes dark except a circle around the lamp (world x,y)
function dark(g, a, x, y, lit) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = lit > 0 ? rad(g, x, y, 0, 300 + 640 * lit, [0, '#ffffff'], [.35, mixc([14, 22, 52], [214, 236, 226], lit)], [.7, mixc([14, 22, 52], [104, 146, 176], lit)], [1, mixc([14, 22, 52], [52, 78, 120], lit)]) : 'rgb(14,22,52)'; g.fillRect(-900, -900, 3000, 3700); g.restore(); }
function lamp(g, t, x, y, k) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; const f = 1 + .06 * noise(t * 9); g.fillStyle = rad(g, x, y, 0, 330 * k * f, 'rgba(255,250,190,.95)', 'rgba(120,255,220,.4)', 'rgba(60,200,220,0)'); g.fill(ell(x, y, 340 * k, 340 * k)); g.restore(); const p = ell(x, y, 34 * k, 40 * k); solid(g, p, { f: rad(g, x - 6, y - 8, 2, 44, '#ffffff', '#fff6a8', '#6df0cf'), d: 8, lw: 6, ink: '#12403f', sh: 0 }); }
function lunch(g, t, x, y, s, scared) { g.save(); g.translate(x, y + 8 * Math.sin(t * 6)); g.scale(s, Math.abs(s)); const w = Math.sin(t * (scared ? 40 : 14)); solid(g, P(`M34 0 L82 ${-34 + 10 * w} Q70 0 82 ${34 + 10 * w}Z`), { f: '#ff8a3c', d: 8, lw: 5, ink: '#5a1c10' }); solid(g, ell(0, 0, 56, 36), { f: lin(g, 0, -36, 0, 36, '#ffc45a', '#ff7a30'), d: 14, lw: 5, ink: '#5a1c10' }); g.lineWidth = 6; g.strokeStyle = '#fff3d8'; g.beginPath(); g.arc(20, 0, 26, 2.2, 4.1); g.stroke(); g.fillStyle = '#fff'; g.fill(ell(-26, -8, 14, 14)); line(g, ell(-26, -8, 14, 14), 4, '#5a1c10'); g.fillStyle = '#1a0a0a'; g.fill(ell(-29, -8, scared ? 4 : 7, scared ? 4 : 7)); g.restore(); }

/* ---------- the film ---------- */
const FX = 500, FY = 960; // the fish in the world
function render(g, t) {
  const A = AT, d = io(prog(t, A.dive, A.dark + .15)), night = io(prog(t, A.dark, A.dark + .35)), lit = back(prog(t, A.lamp, A.lamp + .35)) * (1 + .03 * noise(t * 7)), flo = 12 * Math.sin(t * 2.2);
  const o = { fins: prog(t, A.fins, A.fins + .3), tail: prog(t, A.tail, A.tail + .3), rod: out3(prog(t, A.rod, A.rod + .45)), jaw: prog(t, A.jaw, A.jaw + .35), teeth: prog(t, A.teeth, A.teethEnd), open: 0, look: [18, 0], blink: t > A.blink && t < A.blink + .14 || t > .32 && t < .42 };
  let z = 1, cx = 540, cy = 960, dx = 0, sh = 0, prey = null;
  if (t < L[2]) { z = 1.02 + .02 * t; o.look = night > .5 ? [18 * Math.sin(t * 5), 4] : [18, 6]; o.scare = night > .5; }
  else if (t < A.prey - .05) { z = lerp(1.24, 1.32, prog(t, L[2], A.prey)); cx = 650; cy = 800; o.look = [20 * prog(t, A.rod, A.rod + .3), -20 * prog(t, A.rod, A.rod + .3)]; o.scare = t < A.lamp; }
  else if (t < L[4]) { const k = prog(t, A.prey - .1, A.miss - .1), go = in3(prog(t, A.miss - .14, A.miss)), off = in3(prog(t, A.miss - .1, A.miss + .5)); cx = 600; z = 1.04; prey = [lerp(1260, 940, out3(k)) + 640 * off, lerp(860, 1000, k) - 330 * off, off > 0 ? -1 : 1, off > 0]; dx = 95 * go * (1 - io(prog(t, A.miss + .12, A.miss + .45))); o.open = t < A.miss ? go : .0; o.look = off ? [22, -14] : [22, 6]; sh = shake(t, A.miss, 9); if (t > A.cross) o.look = [6, 18]; }
  else if (t < L[5]) { const k = io(prog(t, A.jaw - .1, A.jaw + .5)); z = lerp(1.04, 1.5, k); cx = lerp(600, 690, k); cy = lerp(960, 985, k); o.open = .55 * out3(prog(t, A.jaw + .1, A.jaw + .5)) + .04 * Math.sin(t * 24) * prog(t, A.teeth, A.teeth + .1) * (1 - prog(t, A.teethEnd, A.teethEnd + .1)); o.look = [16, 20]; sh = shake(t, A.jaw + .1, 8); }
  else { const k = prog(t, A.bait - .1, A.bite - .12), go = in3(prog(t, A.bite - .13, A.bite)); z = lerp(1.0, 1.06, prog(t, L[5], TIMELINE.dur)); cx = 580; o.open = t < A.bite ? lerp(.12, 1, io(prog(t, A.bite - .5, A.bite - .12))) * (1 - in3(prog(t, A.bite - .05, A.bite))) : 0; dx = 120 * go * (1 - io(prog(t, A.bite + .1, A.bite + .5))); if (t < A.bite && t > A.bait - .1) prey = [lerp(1260, 900, io(k)) - 30 * go, lerp(700, 940, io(k)), 1, false]; sh = shake(t, A.bite, 16); if (t > A.bite + .12) o.mood = 'h'; }
  const x = FX + dx, y = FY + flo; sea(g, t, d, -(cx - 540) * .3);
  cam(g, z, cx, cy, () => {
    const lp = lampAt(t), lx = x + lp[0], ly = y + lp[1], wipe = prog(t, A.skin, A.skin + .7); if (prey) lunch(g, t, ...prey);
    g.save(); g.translate(x, y); g.rotate(.025 * Math.sin(t * 2.2)); if (wipe < 1) fish(g, t, o);
    if (wipe > 0) { const X = lerp(520, -560, io(wipe)); g.save(); if (wipe < 1) { g.beginPath(); g.moveTo(900, -900); for (let v = -900; v <= 900; v += 40) g.lineTo(X + 22 * Math.sin(v * .02 + t * 12) + v * .14, v); g.lineTo(900, 900); g.clip(); } fish(g, t, { ...o, s: 1 }); g.restore(); if (wipe < 1) { g.save(); g.globalCompositeOperation = 'screen'; g.translate(X, 0); g.rotate(-.14); g.fillStyle = lin(g, -70, 0, 70, 0, 'rgba(160,255,230,0)', 'rgba(230,255,245,.85)', 'rgba(160,255,230,0)'); g.fillRect(-70, -560, 140, 1000); g.restore(); } } g.restore();
    bubbles(g, t, A.bite + .05, 900, 960, 9, 3); bubbles(g, t, A.bite + .6, 820, 930, 3, 8); bubbles(g, t, A.miss, 880, 980, 5, 5); bits(g, t, A.bite, 900, 960, { n: 12, pal: ['#ffc45a', '#ff7a30'], v: 520, gr: 500, size: 15, seed: 4, life: .8 });
    dark(g, night * .97, lx, ly, clamp(lit) * (t > A.lamp ? 1 : 0)); lamp(g, t, lx, ly, t > A.lamp ? lit : 0);
    if (night > .3 && t < A.lamp && !o.blink) { g.save(); g.globalAlpha = prog(night, .3, 1); g.fillStyle = '#fff'; g.fill(ell(x + 148, y - 118, 54, 54)); g.fillStyle = '#0a0f1f'; g.fill(ell(x + 148 + o.look[0] * 1.15, y - 118 + o.look[1] * 1.15, 13, 13)); g.restore(); } // only the eye is left in the dark
    if (t > A.teeth && t < L[5]) { const i = Math.floor(prog(t, A.teeth, A.teethEnd) * 8), [a, b] = bez(...LOW, .16 + .8 * Math.min(i, 7) / 7); star(g, x + a, y + b + 60, 34 * (1 - prog(t, A.teethEnd, A.teethEnd + .1)), .9, 4, '#fff8c8', t * 3); }
  }, 0, sh, sh * .5);
  if (t > A.lamp && t < A.lamp + .12) flash(g, .3 * (1 - prog(t, A.lamp, A.lamp + .12)), '230,255,230'); vignette(g, '4,8,30', .4);
  // text
  title(g, 'CAN YOU DESIGN', 'THIS FISH?', t, -1, A.dive + .1);
  const dp = prog(t, A.dive + .1, A.dive + .3) * (1 - prog(t, L[2] - .15, L[2])); if (dp > 0) { txt(g, Math.round(d * 1000).toLocaleString('en-US') + ' m', 540, 262, 150, { f: YEL, ow: 34, a: dp, sc: 1 + .1 * Math.sin(Math.PI * prog(t, A.dark + .1, A.dark + .35)) }); txt(g, 'BELOW THE SURFACE', 540, 380, 58, { ow: 18, a: dp }); }
  if (t < A.prey - .05) label(g, 'GLOWING BACTERIA', 430, 330, 540 + (x + lampAt(t)[0] - 14 - cx) * z, 960 + (y + lampAt(t)[1] - 46 - cy) * z, prog(t, A.glow, A.glow + .25), 62);
  if (t > A.cross && t < L[4]) cross(g, 900, 985, 78, prog(t, A.cross, A.cross + .18));
  captions(g, t, WORDS.words, KEY);
}
film({ render });
