// The one clock. The page (picture) and the mixer (sound) both read this file, so a moment is written down once.
// WORDS comes from words.js: estimated times now, measured times after "voice fit". Every moment hangs on a word,
// so the whole film moves with the voice.
const word = (line, n) => WORDS.words.filter(w => w[3] === line)[n][1]; // start of word n (from 0) in a line
const L = WORDS.starts;
const AT = {
  fins: word(0, 1) + .2, tail: word(0, 3) + .1,       // "build", "deep"
  dive: L[1] - .35, dark: word(1, 3), blink: word(1, 4) + .3, // "pitch"
  rod: word(2, 2), lamp: word(2, 4), glow: word(2, 4) + .14,  // "add", "lamp"
  prey: L[3] + .3, miss: word(3, 3) - .1, cross: word(3, 3) + .18, // "away"
  jaw: word(4, 1), teeth: word(4, 3), teethEnd: word(4, 4) + .4, // "you", "needle"
  skin: word(5, 1), bait: word(5, 4) - .1, bite: word(5, 4) + .85, // "just", "anglerfish"
};
const TIMELINE = {
  title: 'Can you design this fish', fps: 30, dur: AT.bite + 1.15, voice: WORDS.voice,
  bed: { file: 'hum', gain: -22, rate: .7 }, // steady quiet sound under everything
  // when something new appears. "short.mjs info" warns when the wait is longer than 1.5 s
  beats: [[0, 'title and half a fish'], [AT.fins, 'fins'], [AT.tail, 'tail'], [AT.dive, 'depth counter'], [AT.dark, 'dark'], [AT.blink, 'blink'], [AT.rod, 'rod'], [AT.lamp, 'light'], [AT.glow, 'label'],
    [AT.prey, 'lunch'], [AT.miss, 'bite misses'], [AT.cross, 'cross'], [AT.jaw, 'jaw'], [AT.teeth, 'teeth'], [AT.skin, 'skin'], [AT.bait, 'lunch again'], [AT.bite, 'bite']],
  // [time, file in sfx/ or in the skill's assets/sfx/, gain in dB, options]
  cues: [[0, 'bubble', -5], [AT.fins, 'bubble', -6, { again: true, rate: 1.35 }], [AT.tail, 'bubble', -5, { again: true, rate: 1.7 }], [AT.dive, 'whoosh', -9], [AT.dark, 'power-down', -2],
    [AT.rod, 'spring', -7, { max: .7, fade: .2 }], [AT.lamp, 'ding', -4], [AT.miss, 'whoosh', -6, { again: true, rate: 1.5 }], [AT.cross, 'power-down', -5, { again: true, rate: 1.6, max: .5, fade: .1 }], [AT.jaw, 'plank', -3], [AT.teeth, 'ratchet', -3],
    [AT.skin, 'whoosh', -6, { again: true, rate: .8 }], [AT.bite, 'crunch', 2], [AT.bite + .02, 'plank', -4, { again: true, rate: .8 }], [AT.bite + .6, 'bubble', -5, { again: true, rate: .7 }]],
};
