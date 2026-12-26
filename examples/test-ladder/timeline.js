// The one clock. The page (picture) and the mixer (sound) both read this file, so a hit is written down once.
const FOOD = [['COOKIE', 'crunch'], ['COCONUT', 'plank'], ['ROCK', 'rock']]; // easy to hard, with the sound of each
// pass = how many the contestant breaks. d = length of each test, h = moment of the hit inside it. The last one is the surprise.
const CAST = [
  { id: 'hamster', name: 'HAMSTER', pass: 1, intro: .55, d: [.95, 1.7], h: [.5, .62], bg: ['#ffd98a', '#ff9e6b'] },
  { id: 'croc', name: 'CROCODILE', pass: 2, intro: .5, d: [.62, .9, 1.8], h: [.36, .46, .66], bg: ['#9ff0c8', '#36b7a4'] },
  { id: 'limpet', name: 'LIMPET', pass: 3, intro: .8, d: [.52, .52, 3.1], h: [.3, .3, .55], bg: ['#a9c8ff', '#7a73f0'] },
];
const TESTS = []; let clock = 0;
for (const c of CAST) {
  c.t0 = clock; clock += c.intro; c.tests = c.d.map((d, m) => { const e = { who: c, m, ok: m < c.pass, s: clock, hit: clock + c.h[m], e: clock + d, last: m === c.d.length - 1 }; clock += d; return e; }); c.t1 = clock; TESTS.push(...c.tests); delete c.d; delete c.h;
}
const FINAL = TESTS[TESTS.length - 1], GRIND = FINAL.hit + .12, SPLIT = FINAL.hit + 1.15; // the limpet scrapes the rock, then it breaks
const cues = [[0, 'bubble', -8]], beats = [[0, 'title, first contestant, first food']], again = {};
const cue = (t, f, gain, o = {}) => { const n = again[f] = (again[f] || 0) + 1; cues.push([t, f, gain, n > 1 ? { again: true, rate: [1, .86, 1.16, .76, 1.3, .93, 1.08, .8][(n - 1) % 8], ...o } : o]); };
for (const c of CAST) if (c.t0) { beats.push([c.t0, c.name]); cue(c.t0, 'whoosh', -9); }
for (const e of TESTS) {
  beats.push([e.s, FOOD[e.m][0]], [e.hit, e.ok ? 'breaks' : 'fails']);
  if (!e.last || !e.ok) cue(e.hit, FOOD[e.m][1], e.ok ? 0 : 2);
  if (!e.ok) { cue(e.hit + .06, 'spring', -8, { max: .7, fade: .25 }); cue(e.hit + .5, 'power-down', -7, { max: .5, fade: .1, rate: e.m === 1 ? 1.7 : 1.45 }); }
  else if (e !== FINAL) cue(e.hit + .14, 'ding', -12, { max: .3, fade: .1 });
}
for (let k = 0; k < 3; k++) cue(GRIND + k * .33, 'ratchet', -3 + k, { max: .33, rate: [1, 1.14, 1.28][k], again: true });
cue(SPLIT, 'rock', 3, { rate: .8 }); cue(SPLIT + .03, 'plank', -3, { rate: .7 }); cue(SPLIT + .16, 'ding', -5, { rate: 1, max: 1 });
beats.push([GRIND + .1, 'sparks'], [SPLIT, 'rock breaks'], [SPLIT + .35, 'winner text'], [SPLIT + 1.1, 'confetti falls']);
const TIMELINE = { title: 'Bite test', fps: 60, dur: clock, beats, cues, bed: { file: 'hum', gain: -24 } };
