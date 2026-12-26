# code-drawn-shorts (free agent skill by Argonova)

Make vertical cartoon Shorts that are drawn completely in code: no video model, no video editor, no account. Two formats:
- **Build-it-up explainer**: a creature or thing is built part by part. Every "but" is a problem, every "so you" adds a part. Word captions, voice optional.
- **Test ladder**: a contest without words. Characters take turns against tougher and tougher materials, with counters and a surprise winner.

Two small films are included as working examples: `examples/build-up` (an anglerfish) and `examples/test-ladder` (a bite test).

![Frames of the two included examples](docs/preview.jpg)

The skill comes from the video *I Reverse-Engineered 3 Viral Shorts* by Blip. It covers the woodpecker and the headbutt test. The look of the fly book is in [neon-pixel-shorts](https://github.com/TrimlyxMedia/neon-pixel-shorts).

## Install
One command, for your program:
```
git clone https://github.com/TrimlyxMedia/code-drawn-shorts ~/.claude/skills/code-drawn-shorts      Claude Code
git clone https://github.com/TrimlyxMedia/code-drawn-shorts ~/.agents/skills/code-drawn-shorts      Codex
```

Without git:
1. Press **Code**, then **Download ZIP**, unzip it and rename the folder to `code-drawn-shorts`.
2. Put the whole folder in ONE of these places:
   - for all your projects: `~/.claude/skills/code-drawn-shorts/` (Windows: `%USERPROFILE%\.claude\skills\code-drawn-shorts\`)
   - for one project only: `<your project>/.claude/skills/code-drawn-shorts/`
   The file `SKILL.md` must be directly inside that folder.
3. Start (or restart) Claude Code in any folder.

Other agents that read the Agent Skills format can use the same folder. You can also follow `SKILL.md` by hand.

## Start it
> Make a build-it-up explainer Short about a cactus.

> Make a test-ladder Short: who can jump over the highest wall?

The agent asks at most four short questions, shows you a beat plan and waits for your yes before it draws.

## See the examples first
```
node code-drawn-shorts/scripts/short.mjs doctor
node code-drawn-shorts/scripts/short.mjs new build-up my-fish
node code-drawn-shorts/scripts/short.mjs video my-fish
node code-drawn-shorts/scripts/short.mjs mix my-fish
node code-drawn-shorts/scripts/short.mjs finish my-fish
```
The film is in `my-fish/out/`. The same with `new test-ladder my-test`.

## What you need
Node.js 18 or newer, Chrome (or Edge or Chromium), ffmpeg, Python 3 with numpy. `doctor` checks them and says how to get what is missing; it installs nothing. No graphics card. Tested on Windows 10; macOS and Linux should work but are untested.

## Licences
Code: MIT. Ten sound effects: CC0, listed with their sources in `LICENSES/CREDITS.md`. No music, no fonts and no voice are included.
