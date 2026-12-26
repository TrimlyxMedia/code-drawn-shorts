// ink.js - drawing kit and page driver for films drawn on one Canvas 2D page. MIT, Argonova (argonova.app).
// Rule: a picture depends on the time t only. Same t, same picture. Never use Date, performance.now, Math.random
// or a counter that lives between frames: two browsers draw different halves of the film at the same time.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));                      // 0 before a, 1 after b
// easing: io = slow both ends, out3 = fast start, in3 = fast end, back = overshoots a little, elast = wobbles
const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out3 = k => 1 - Math.pow(1 - k, 3), in3 = k => k * k * k;
const back = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const elast = k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * TAU / 3) + 1;
// repeatable "random": rng(seed)() gives the same row every time, hash(n) one value 0..1, noise(x) a smooth -1..1
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };

/* ---------- sprites: draw something costly once, then stamp it on every frame ---------- */
let INKZ = 1;                                                           // current zoom; soft edges follow it (see cam and sprite)
const _sp = {};
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
// box x,y,w,h in your own coordinates, s = pixels per unit (use at least the largest zoom at which it is shown)
function sprite(key, x, y, w, h, s, fn) {
  if (!_sp[key]) { const c = mk(w * s, h * s), g = c.getContext('2d', { willReadFrequently: true }), o = INKZ; g.scale(s, s); g.translate(-x, -y); INKZ = s; fn(g); INKZ = o; _sp[key] = { c, x, y, w, h }; }
  return _sp[key];
}
function put(g, sp, a = 1) { if (a <= 0) return; const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(sp.c, sp.x, sp.y, sp.w, sp.h); g.globalAlpha = o; }

/* ---------- shapes and gradients ---------- */
const P = d => new Path2D(d);
const ell = (x, y, rx, ry, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, TAU); return p; };
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const _stops = (r, st) => { st.forEach((s, i) => Array.isArray(s) ? r.addColorStop(s[0], s[1]) : r.addColorStop(i / (st.length - 1), s)); return r; };
const lin = (g, x0, y0, x1, y1, ...st) => _stops(g.createLinearGradient(x0, y0, x1, y1), st);
const rad = (g, x, y, r0, r1, ...st) => _stops(g.createRadialGradient(x, y, r0, x, y, r1), st);

/* ---------- the two looks ---------- */
const INK = '#1b1330', YEL = '#ffe23d';
// solid: airbrushed volume (soft dark edge bottom right, soft light edge top left). For the build-up film.
function solid(g, p, o) {
  const d = o.d || 16, z = INKZ; g.save(); g.lineJoin = 'round'; g.fillStyle = o.f; g.fill(p); g.save(); g.clip(p); if (o.tex) o.tex(g);
  if (o.sh !== 0) { g.save(); g.filter = `blur(${d * .7 * z}px)`; g.globalCompositeOperation = 'multiply'; g.lineWidth = d * 2; g.strokeStyle = o.sh || 'rgba(60,40,90,.6)'; g.translate(-d * .45, -d * .55); g.stroke(p); g.restore(); }
  if (o.hi !== 0) { g.save(); g.filter = `blur(${d * .45 * z}px)`; g.globalCompositeOperation = 'screen'; g.lineWidth = d * .9; g.strokeStyle = o.hi || 'rgba(255,245,230,.55)'; g.translate(d * .55, d * .6); g.stroke(p); g.restore(); }
  g.restore(); if (o.lw !== 0) { g.lineWidth = o.lw || 4; g.strokeStyle = o.ink || INK; g.stroke(p); } g.restore();
}
// cel: flat cartoon volume (one crisp shade edge, one crisp light edge, heavy outline). For the test ladder.
function cel(g, p, f, o = {}) {
  const d = o.d ?? 20; g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = f; g.fill(p); g.save(); g.clip(p); if (o.tex) o.tex(g);
  if (o.sh !== 0) { g.lineWidth = d * 2; g.strokeStyle = o.sh || 'rgba(52,14,96,.26)'; g.translate(-d * .55, -d * .62); g.stroke(p); g.translate(d * .55, d * .62); }
  if (o.hi !== 0) { g.lineWidth = d * .62; g.strokeStyle = o.hi || 'rgba(255,255,255,.42)'; g.translate(d * .5, d * .56); g.stroke(p); }
  g.restore(); if (o.lw !== 0) { g.lineWidth = o.lw || 9; g.strokeStyle = o.ink || INK; g.stroke(p); } g.restore();
}
function line(g, p, w = 7, c = INK) { g.save(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(typeof p === 'string' ? P(p) : p); g.restore(); }

/* ---------- text ---------- */
// Arial Black ships with Windows and macOS. Elsewhere set TIMELINE.font to a font file in the project folder.
let FONT = '"Arial Black","Archivo Black",Impact,"DejaVu Sans",sans-serif';
// o: f fill, ow outline width (0 = none), ink outline colour, max = widest allowed (shrinks to fit), sc scale, rot, a alpha, al align, shadow
function txt(g, s, x, y, sz, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sc != null) g.scale(Math.max(.001, o.sc), Math.max(.001, o.sc)); g.globalAlpha *= o.a ?? 1;
  g.font = `900 ${sz}px ${FONT}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (o.max) { const m = g.measureText(s).width; if (m > o.max) g.scale(o.max / m, o.max / m); }
  const ow = o.ow ?? sz * .24; if (o.shadow) { g.save(); g.fillStyle = g.strokeStyle = o.shadow; g.lineWidth = ow; g.strokeText(s, 0, sz * .09); g.restore(); }
  if (ow) { g.lineWidth = ow; g.strokeStyle = o.ink || INK; g.strokeText(s, 0, 0); } g.fillStyle = o.f || '#fff'; g.fillText(s, 0, 0); g.restore();
}
// two-line title. t0 < 0 means: complete in frame 0, which is what a Short needs
function title(g, a, b, t, t0, t1, y = 250) {
  const A = prog(t, t0, t0 + .16) * (1 - prog(t, t1 - .25, t1)); if (A <= 0) return; const s = t0 < 0 ? 1 : lerp(.7, 1, back(prog(t, t0, t0 + .22)));
  txt(g, a, 540, y, 104, { a: A, sc: s, ow: 26, max: 960, shadow: 'rgba(10,5,20,.4)' }); if (b) txt(g, b, 540, y + 116, 104, { a: A, sc: s, f: YEL, ow: 26, max: 960, shadow: 'rgba(10,5,20,.4)' });
}
// one word at a time, exactly when it is spoken. keys = Set of lower-case words shown yellow and in capitals
function captions(g, t, words, keys = new Set(), y = 1500) {
  for (let i = 0; i < words.length; i++) {
    const [s, a, b] = words[i], e = Math.min(b + .32, words[i + 1] ? words[i + 1][1] : b + 1); if (t < a || t >= e) continue;
    const c = s.replace(/[.,!?;:"]/g, ''), k = keys.has(c.toLowerCase()), pop = lerp(.82, 1, out3(prog(t, a, a + .09))) + .06 * Math.sin(Math.PI * prog(t, a + .05, a + .2));
    txt(g, k ? c.toUpperCase() : c, 540, y, k ? 124 : 118, { f: k ? YEL : '#fff', sc: pop, ow: k ? 28 : 27, max: 960, shadow: 'rgba(10,5,20,.45)' }); return;
  }
}
// name with a line to the part it names: text at x,y, target at tx,ty, a = progress 0..1
function label(g, s, x, y, tx, ty, a, sz = 62) {
  if (a <= 0) return; const k = out3(clamp(a)); g.save(); g.globalAlpha *= clamp(a * 2); g.lineCap = 'round';
  for (const [c, w] of [[INK, 13], ['#fff', 6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, tx, k), lerp(y, ty, k)); g.stroke(); }
  if (k > .9) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(tx, ty, 12, 0, TAU); g.fill(); g.stroke(); } g.restore();
  txt(g, s, x, y - sz * .62, sz, { f: YEL, sc: back(clamp(a)), ow: sz * .27, max: 900 });
}

/* ---------- camera and effects: all take t and the moment t0 at which they start ---------- */
// zoom z on the world point x,y; f draws the world
function cam(g, z, x, y, f, rot = 0, sx = 0, sy = 0) { g.save(); g.translate(540 + sx, 960 + sy); g.rotate(rot); g.scale(z, z); g.translate(-x, -y); const o = INKZ; INKZ = z; f(); INKZ = o; g.restore(); }
function shake(t, t0, a, d = .35) { const k = t - t0; return k < 0 || k > d ? 0 : a * (1 - k / d) * Math.sin(k * 95); }
function flash(g, a, c = '255,255,255') { if (a > 0) { g.fillStyle = `rgba(${c},${a})`; g.fillRect(0, 0, 1080, 1920); } }
// flying pieces with gravity. o: n, dir, spread, v speed, size, gr gravity, life, pal colours, seed, w/h size of the birth area
function bits(g, t, t0, x, y, o = {}) {
  const d = t - t0, L = o.life || 1; if (d < 0 || d > L) return; const R = rng(o.seed || 5), pal = o.pal || ['#ffe0a6', '#e7b06a'];
  for (let i = 0; i < (o.n || 16); i++) {
    const a = (o.dir ?? -Math.PI / 2) + (R() - .5) * (o.spread ?? 2), v = (o.v || 800) * (.35 + R() * .75), X = x + (R() - .5) * (o.w || 0) + Math.cos(a) * v * d, Y = y + (R() - .5) * (o.h || 0) + Math.sin(a) * v * d + (o.gr ?? 1400) * d * d * .5;
    const r = (o.size || 20) * (.4 + R() * .9), rot = R() * 6 + d * (R() - .5) * 22; g.save(); g.globalAlpha *= 1 - prog(d, L * .7, L); g.translate(X, Y); g.rotate(rot);
    const p = new Path2D(); p.moveTo(-r, -r * .35); p.lineTo(r * .5, -r * .6); p.lineTo(r * 1.05, r * .1); p.lineTo(r * .2, r * .6); p.lineTo(-r * .8, r * .35); p.closePath(); g.fillStyle = pal[i % pal.length]; g.fill(p); g.lineJoin = 'round'; g.lineWidth = Math.max(2.5, r * .2); g.strokeStyle = o.ink || INK; g.stroke(p); g.restore();
  }
}
function puff(g, t, t0, x, y, o = {}) {
  const d = t - t0, L = o.life || .8; if (d < 0 || d > L) return; const R = rng(o.seed || 2), c = o.c || '255,255,255'; g.save();
  for (let i = 0; i < (o.n || 14); i++) { const a = R() * TAU, v = (o.v || 220) * (.3 + R() * .8), k = out3(d / L), X = x + Math.cos(a) * v * k, Y = y + Math.sin(a) * v * k - 40 * k, r = (o.size || 46) * (.5 + R() * .7) * (.5 + k); g.globalAlpha = (o.a || .5) * (1 - d / L); g.fillStyle = rad(g, X, Y, 0, r, `rgba(${c},1)`, `rgba(${c},0)`); g.fill(ell(X, Y, r, r)); } g.restore();
}
function star(g, x, y, r, a = 1, n = 10, f = '#fff', rot = 0) { if (a <= 0 || r <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= a; g.beginPath(); for (let i = 0; i < n * 2; i++) { const k = i * Math.PI / n - Math.PI / 2, R = i % 2 ? r * .45 : r * (n > 6 ? .8 + .35 * hash(i) : 1); g.lineTo(Math.cos(k) * R, Math.sin(k) * R); } g.closePath(); g.fillStyle = f; g.strokeStyle = INK; g.lineWidth = Math.max(4, r * .08); g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); }
function cross(g, x, y, s, a) { if (a <= 0) return; const k = back(clamp(a)); g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; for (const [c, w] of [[INK, s * .52], ['#ff3b30', s * .3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s); g.stroke(); } g.restore(); }
function tick(g, x, y, s, a) { if (a <= 0) return; const k = back(clamp(a)); g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; for (const [c, w] of [[INK, s * .56], ['#4dea8f', s * .32]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-s, 0); g.lineTo(-s * .25, s * .75); g.lineTo(s, -s * .8); g.stroke(); } g.restore(); }
// cartoon eye. st: n normal, a angry, c squeezed shut, d dizzy, h happy. o: lid colour, look -1..1
function eye(g, x, y, r, st = 'n', o = {}) {
  g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; const lw = Math.max(5, r * .2);
  if (st === 'c' || st === 'h') { g.lineWidth = lw * 1.5; g.beginPath(); if (st === 'c') { g.moveTo(-r * .8, -r * .75); g.lineTo(r * .55, 0); g.lineTo(-r * .8, r * .75); } else g.arc(0, r * .35, r * .85, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore(); return; }
  const ball = ell(0, 0, r * .92, r); g.fillStyle = '#fff'; g.fill(ball); g.save(); g.clip(ball);
  if (st === 'd') { g.lineWidth = lw * .9; g.beginPath(); for (let a = 0; a < TAU * 2.3; a += .2) { const k = r * .8 * a / (TAU * 2.3); g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.stroke(); }
  else { const px = r * .3 * (o.look ?? 1); g.fillStyle = INK; g.fill(ell(px, 0, r * .46, r * .52)); g.fillStyle = '#fff'; g.fill(ell(px - r * .17, -r * .22, r * .17, r * .17)); if (st === 'a') { g.fillStyle = o.lid || '#888'; g.beginPath(); g.moveTo(-r * 1.3, -r * 1.4); g.lineTo(r * 1.4, -r * 1.4); g.lineTo(r * 1.4, r * .02); g.lineTo(-r * 1.3, -r * .62); g.fill(); g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(-r * 1.2, -r * .6); g.lineTo(r * 1.2, 0); g.stroke(); } }
  g.restore(); g.lineWidth = lw; g.stroke(ball); g.restore();
}
function vignette(g, c = '10,8,30', a = .38) { put(g, sprite('vig' + c + a, 0, 0, 1080, 1920, .25, g => { g.fillStyle = rad(g, 540, 900, 620, 1250, `rgba(${c},0)`, `rgba(${c},${a})`); g.fillRect(0, 0, 1080, 1920); })); }

/* ---------- page driver ---------- */
// film({ render(g, t, i), ready? }): size, fps and length come from TIMELINE, the same object the sound mixer reads
async function film(M) {
  const T = TIMELINE, W = T.w || 1080, H = T.h || 1920, F = Math.round(T.dur * T.fps), c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }), q = new URLSearchParams(location.search);
  const post = (u, b) => fetch(u, { method: 'POST', body: b }), blob = (c, k = 'image/png') => new Promise(r => c.toBlob(r, k, .9)), mode = q.get('mode');
  if (T.font) { const f = new FontFace('FilmFont', `url(${encodeURI(T.font)})`); await f.load(); document.fonts.add(f); FONT = '"FilmFont",' + FONT; }
  if (M.ready) await M.ready(); const fr = i => { g.reset(); M.render(g, i / T.fps, i); };
  if (mode === 'still') { let k = 0; for (const s of q.get('t').split(',')) { const i = clamp(Math.round(+s * T.fps), 0, F - 1); fr(i); await post(`/still?n=${String(k++).padStart(2, '0')}_${(i / T.fps).toFixed(2)}s`, await blob(c)); } return post('/done?w=s'); }
  if (mode === 'sheet') {
    const ts = q.get('t').split(',').map(Number), n = Math.min(+q.get('cols') || 8, ts.length), w = +q.get('width') || 240, h = Math.round(w * H / W), s = mk(n * w, Math.ceil(ts.length / n) * (h + 26)), sg = s.getContext('2d'); sg.fillStyle = '#000'; sg.fillRect(0, 0, s.width, s.height); sg.imageSmoothingQuality = 'high';
    ts.forEach((t, k) => { const i = clamp(Math.round(t * T.fps), 0, F - 1), x = k % n * w, y = Math.floor(k / n) * (h + 26); fr(i); sg.drawImage(c, x, y, w, h); sg.fillStyle = '#fff'; sg.font = '16px sans-serif'; sg.fillText(`${(i / T.fps).toFixed(2)} s  (frame ${i})`, x + 5, y + h + 19); });
    await post('/still?n=sheet', await blob(s, 'image/jpeg')); return post('/done?w=s');
  }
  if (mode === 'frames') { const w = q.get('w'); for (let i = +q.get('from'); i < +q.get('to'); i++) { fr(i); await post('/frame?w=' + w, g.getImageData(0, 0, W, H).data.buffer); } return post('/done?w=' + w); }
  // no mode: preview with a slider and a play button (no sound)
  document.body.style.cssText = 'margin:0;background:#16131f;color:#fff;font:15px sans-serif;text-align:center'; c.style.cssText = 'height:90vh;display:block;margin:0 auto'; const r = document.createElement('input'), b = document.createElement('button'), l = document.createElement('span'); r.type = 'range'; r.max = F - 1; r.value = 0; r.style.width = '60vw'; b.textContent = 'play';
  const show = () => { fr(+r.value); l.textContent = ` ${(r.value / T.fps).toFixed(2)} s`; }; let on = 0, s0 = 0; const loop = n => { if (!on) return; if (!s0) s0 = n - r.value / T.fps * 1000; const i = Math.floor((n - s0) / 1000 * T.fps); if (i >= F) { s0 = n; r.value = 0; } else r.value = i; show(); requestAnimationFrame(loop); };
  b.onclick = () => { on = !on; s0 = 0; b.textContent = on ? 'pause' : 'play'; requestAnimationFrame(loop); }; r.oninput = () => { on = 0; b.textContent = 'play'; show(); }; document.body.append(c, b, r, l); show();
}
// any mistake on the page stops the capture with its text and line (also a file that does not load)
if (location.search.includes('mode=')) {
  const tell = m => fetch('/log', { method: 'POST', body: String(m) });
  addEventListener('error', e => tell(e.message ? `${e.message}  (${(e.filename || '').split('/').pop()}:${e.lineno})` : 'file not loaded: ' + (e.target.src || e.target.href)), true);
  addEventListener('unhandledrejection', e => tell(e.reason && e.reason.stack || e.reason));
}
