# Rules with numbers

The numbers come from the code, the sound logs and the finished files of our two films: **B** = "Can you design this bird?", **H** = "Headbutt Test". Where the films broke a rule, it says so.

| | B | H |
|---|---|---|
| length, frames | 61.0 s, 1830 at 30 fps | 54.98 s, 3299 at 60 fps |
| structure | 11 lines, 189 words, 15 shots of 1.4 to 6.6 s | 8 contestants, 8 materials, 41 tests |
| sounds | 110 and a voice and a quiet music bed | 235, one of them a quiet room sound that runs through |
| loudness, true peak of the MP4 | -14.0 LUFS, -2.4 dBTP | -14.5 LUFS, -1.1 dBTP |

## 1. Frame 0
The title, the subject and the question are complete in the very first frame, without fading in. B shows the title until 2.0 s, H until 1.5 s. Check with `still PROJECT 0`: would a stranger stop here?

## 2. Something new at least every 1.5 seconds
New = a part, a hit, a number, a name, another framing, a surprise. Not new = the same thing moving on. Write each one into `beats`; `info` finds the holes. Sounds show the pace of our films: a new one every 0.40 s (B) and 0.13 s (H) in the middle. The longest waits between two sounds were 2.4 s and 1.7 s, so we did not keep the rule everywhere, and B is slower at those places.

## 3. Words (build-up)
- About 3.1 words per second over the whole film, pauses included. 189 words filled 61 s.
- One word on screen at a time, from the start of the word until the next one starts, at most 0.32 s after its end. It pops from 82 % to full size in 0.09 s.
- Pattern: "But" = new problem, "So you" = the next part. Show what a sentence says in the moment it says it. Mark one or two key words per sentence yellow and in capitals.

## 4. Text sizes at 1080x1920
| text | size | place |
|---|---|---|
| B title, two lines | 104 px, outline 26 | y 250 and 366, at most 960 wide |
| H opening question, two lines | 82 and 100 px, outline 26 and 30 | around y 1330 |
| caption word | 118 px, key word 124, outline 27 | y 1500 |
| large counter | 150 to 170 px, its caption 58 to 62 | y 250 and 376 |
| label with a line | 58 to 70 px, outline 0.27 x size | above the part |
| ladder: name 62, test sign 70, score 54, film name 44 | | panels above y 262 and below y 1460 |
| smallest text used | 28 px, only in a small badge | avoid |

The caption word of B ends at about y 1560. Below that show only what a viewer can miss, like the row of portraits in a ladder: the apps lay their own text and buttons over the lower part and the right edge. How much they cover differs from app to app, and we did not measure it.

## 5. Movement
- A strike has three parts: pull back (B: 0.42 s), hold (0.08 s), hit (0.07 s; H: 0.09 s). The slow start makes the hit look hard.
- In the frame of the hit, all together: contact, sound, a white star flash (B: gone after 0.3 to 0.4 s), pieces, camera shake of 8 to 26 px that dies in 0.3 to 0.35 s (H: 9 px for a pass, 15 for the last pass, 20 for a failure).
- After a failed hit the body wobbles back for about 0.75 s, then dizzy eyes and stars.
- New parts arrive in 0.2 to 0.35 s with a small overshoot (`back`), never by a plain fade.
- Nothing stands completely still: breathing, blinking, floating, a few pixels are enough.

## 6. Pace of a ladder
- In H, passed tests got shorter from contestant to contestant: 0.72 s down to 0.50 s. A failure got 2.3 to 3.1 s, the finale 6.6 s, a new contestant 0.7 to 1.0 s.
- The same row of tests for everybody, with the counter, the marks and the progress bar always at the same place.
- The winner is the one nobody expects, and wins in another way than force.

## 7. One clock
A time is written down once, in `timeline.js`. Picture and mixer read that file. If a sound must come later, move the event, not only the sound. With a voice every moment hangs on a word, so a new recording moves the whole film.

## 8. Sound
- Target -14 LUFS (plus or minus 1) and a true peak below -1 dBTP, measured in the finished MP4, not in the WAV. AAC lifts peaks: H went from -2.8 dBTP in the mix to -1.1 in the file. That is why the mixer stops at -2.8.
- In B the voice stood at -17 LUFS, all effects together at -23.6, the music at -32.4 before the final gain.
- One recording is used once. B took 110 and H 235 different ones. The two examples here repeat some at another speed, because only ten are included.
- A quiet bed under everything. Without it the film falls into dead silence between two hits.

## 9. Check list before delivery
1. `info`: no CHECK line that you cannot explain.
2. `still 0`: title, subject, nothing cut off, readable on a phone.
3. `sheet --every 0.25`, ten seconds at a time (`--from 0 --to 10`), once before the render: every picture has one clear subject; neighbours differ; no empty stage; no text over a face or over other text.
4. `strip` at every important hit and at every entrance, 12 to 16 frames: pull back, contact, reaction. The contact frame touches. Nothing jumps or appears from nowhere.
5. `out/join_1.jpg`, made by `video`: the frames of the film where the second browser took over. The movement goes on without a jump. (`strip` cannot show this, one browser draws it.)
6. The big frames (`--at ... --width 390`): limbs attached, eyes look at the right thing, lines not torn, label points at its part.
7. Numbers on screen agree with what happened. Spelling. Facts have a source.
8. `finish`: every line [ok]. Open the contact sheet of the finished file.
9. A person listens to it once.

A real example for 3 and 4: in our bite test the cookie fell on to the table, jumped back into the air and fell a second time whenever a new contestant came in. The sheet with one picture every 0.4 seconds did not show it, a sheet every 0.3 seconds did.

## 10. What is true in the two examples
- Anglerfish: the light comes from bacteria in the lure, and below about 1,000 metres no sunlight arrives.
- Limpet: its teeth were the strongest natural material tested when they were measured (Barber, Lu and Pugno, Journal of the Royal Society Interface, 2015), and it scrapes food off rock with them. Splitting a coconut or a whole rock is a joke, and the hamster and the crocodile never took this test.
Check facts like these again before you use them in a film of your own.
