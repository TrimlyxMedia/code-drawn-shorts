# The engine in one page

## How a film is made
`film.html` loads `engine/ink.js`, `words.js` (only with words), `timeline.js`, `film.js`. `film.js` ends with `film({ render })`. `render(g, t, i)` draws one complete picture for the time `t` in seconds and nothing else. The capture tool opens the page in hidden browsers, each draws its share of the frames and sends the raw picture to ffmpeg. So:
- Same `t`, same picture. No `Math.random`, no `Date`, no variable that remembers the last frame. Use `rng(seed)`, `hash(n)`, `noise(x)`.
- A slow frame is not a dropped frame. It only takes longer.
- To test the page by hand: `preview PROJECT`. To change the engine for one film: copy `engine/` into the project, the copy wins.

## TIMELINE (timeline.js, read by picture and sound)
| field | meaning |
|---|---|
| `title`, `fps`, `dur` | name, 30 or 60, seconds. Optional `w`, `h` (1080, 1920), `font: 'fonts/file.ttf'` |
| `beats` | `[time, 'what is new']`, only for the 1.5 s check |
| `cues` | `[time, 'file', gain, options]`. Gain 0 is a normal hit, -10 is small. Options: `rate` (0.8 lower and slower, 1.3 higher), `max` seconds, `fade`, `in`, `pan` -1..1, `ss` start inside the file, `again: true` |
| `bed` | `{ file, gain, rate }`: steady sound, looped under the film |
| `voice` | `WORDS.voice`, set by `voice fit` |
| `music` | `{ file: 'music/x.mp3', under: 15 }`: your own music, dB under the voice level, 3 dB lower while somebody speaks |

`WORDS` (words.js): `words` = `[word, start, end, line]`, `starts` = start of each line, `dur`. Hang every moment on a word: `const lamp = word(2, 4)`.

## Helpers in ink.js
| for | use |
|---|---|
| time | `prog(t, a, b)` 0..1 between two moments; `io`, `out3`, `in3`, `back` (overshoot), `elast` (wobble); `lerp`, `clamp` |
| costly drawing | `sprite(name, x, y, w, h, scale, g => ...)` draws once, `put(g, sprite)` stamps it. One name per look (`'head' + state`) |
| shapes | `P('M...Z')` SVG path, `ell`, `rr` round rectangle, `lin` and `rad` gradients |
| volume | `solid(g, path, { f, d, lw, ink, sh, hi, tex })` airbrushed; `cel(g, path, fill, { ... })` flat cartoon; `line`. `d` = width of the shading, `tex` = draw inside the shape. `solid` blurs: only inside sprites, or for small things |
| text | `txt`, `title`, `captions(g, t, WORDS.words, KEY)`, `label` (name with a line to the part) |
| camera | `cam(g, zoom, x, y, () => { world })`, `shake(t, t0, pixels)`, `flash`, `vignette` |
| effects | `bits` (flying pieces), `puff` (dust), `star`, `cross`, `tick` |
| faces | `eye(g, x, y, r, state)`: n normal, a angry, c squeezed shut, d dizzy, h happy |

## When something goes wrong
- "the page stopped": the message names file and line. "file not loaded": a script is missing.
- A sprite looks soft: raise its `scale` to the largest zoom at which it is shown. A sprite is cut off: its box is too small.
- Cut line between two browsers (a jump in the middle of the film): something depends on the frame before. Find it and make it depend on `t`.
- Slow: too much `filter`, gradients or shadows per frame. Move them into sprites.
- "no picture from the browser": the computer is too busy, or `film.js` has an endless loop. Try `still` first; if that works, close other heavy programs and use `--workers 1` or a larger `--wait` (seconds).
- `out/.tmp-...` stays: a run was cut off. The next run removes it.
