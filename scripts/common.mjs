// common.mjs - finds the programs, reads a project. MIT, Argonova (argonova.app).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import vm from 'node:vm'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
export const die = m => { console.error('ERROR: ' + m); process.exit(1); };
// tools.json next to SKILL.md (written by "doctor --ffmpeg ... --chrome ... --python ...") and environment variables come before the search
export const TOOLS = path.join(SKILL, 'tools.json');
let saved = {}; try { saved = JSON.parse(fs.readFileSync(TOOLS, 'utf8')); } catch { }
const own = k => process.env[k] || saved[k] || null;
const first = l => l.find(p => p && !p.startsWith('undefined') && fs.existsSync(p)) || null;
const runs = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true }); return !r.error && r.status === 0 ? (r.stdout || '') + (r.stderr || '') : null; };

export function findBrowser() {
  if (own('CHROME_PATH')) return first([own('CHROME_PATH')]); const E = process.env, home = os.homedir();
  if (WIN) { const r = [E.PROGRAMFILES, E['PROGRAMFILES(X86)'], E.LOCALAPPDATA]; return first(['Google/Chrome/Application/chrome.exe', 'Chromium/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'].flatMap(p => r.map(d => d + '/' + p))); }
  if (MAC) return first(['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser'].flatMap(n => ['', home].map(d => `${d}/Applications/${n}.app/Contents/MacOS/${n}`)));
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser']; return first(names.flatMap(n => [...(E.PATH || '').split(':'), '/usr/bin', '/snap/bin'].map(d => `${d}/${n}`)));
}
export function findFfmpeg() {
  const list = own('FFMPEG') ? [own('FFMPEG')] : ['ffmpeg', ...(WIN ? [process.env.LOCALAPPDATA + '/Microsoft/WinGet/Links/ffmpeg.exe', 'C:/ffmpeg/bin/ffmpeg.exe', os.homedir() + '/scoop/shims/ffmpeg.exe', 'C:/ProgramData/chocolatey/bin/ffmpeg.exe'] : ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg', '/snap/bin/ffmpeg'])];
  for (const c of list) { const v = runs(c, ['-hide_banner', '-version']); if (v) return { cmd: c, version: v.split('\n')[0].trim() }; } return null;
}
export function findPython() {
  let bare = null; for (const c of own('PYTHON') ? [[own('PYTHON')]] : [['python3'], ['python'], ['py', '-3']]) {
    const v = runs(c[0], [...c.slice(1), '-c', 'import sys;print(sys.version_info[0],sys.version_info[1]);import numpy;print(numpy.__version__)']); if (v && +v.split(' ')[0] === 3) return { cmd: c, version: 'Python ' + v.split('\n')[0].trim().replace(' ', '.') + ', numpy ' + v.trim().split('\n').pop().trim() };
    if (!bare && /Python 3/.test(runs(c[0], [...c.slice(1), '--version']) || '')) bare = c.join(' ');
  } return { cmd: null, bare };
}
export const need = { browser: () => findBrowser() || die('no Chrome, Edge or Chromium found. Run: node short.mjs doctor'), ffmpeg: () => findFfmpeg()?.cmd || die('ffmpeg not found. Run: node short.mjs doctor'), python: () => findPython().cmd || die('Python 3 with numpy not found. Run: node short.mjs doctor') };

// words.js (only with voice or captions) and timeline.js are plain scripts. The page loads them with <script>, this function runs them in Node:
// picture and sound therefore always read the same numbers.
export function loadTimeline(dir) {
  const tf = path.join(dir, 'timeline.js'); if (!fs.existsSync(tf)) die(`${tf} does not exist. Give the project folder, or make one with: node short.mjs new build-up|test-ladder FOLDER`);
  const wf = path.join(dir, 'words.js'), code = (fs.existsSync(wf) ? fs.readFileSync(wf, 'utf8') + '\n;' : '') + fs.readFileSync(tf, 'utf8') + '\n;JSON.stringify(TIMELINE)';
  let T; try { T = JSON.parse(vm.runInNewContext(code, { console }, { filename: 'words.js+timeline.js' })); } catch (e) { die('timeline.js does not run: ' + e.message + (/WORDS/.test(e.message) ? '  (words.js is missing: run "voice plan" first)' : '')); }
  if (!(T.fps > 0 && T.dur > 0)) die('TIMELINE needs fps and dur'); T.w ||= 1080; T.h ||= 1920; T.frames = Math.round(T.dur * T.fps); T.dur = T.frames / T.fps;
  T.cues = (T.cues || []).map(([t, file, gain = 0, o = {}]) => ({ t, file, gain, ...o })).sort((a, b) => a.t - b.t); T.beats ||= []; return T;
}
export function findSound(dir, name) { for (const d of [path.join(dir, 'sfx'), path.join(SKILL, 'assets', 'sfx')]) for (const e of ['', '.wav', '.flac', '.ogg', '.mp3']) { const f = path.join(d, name + e); if (fs.existsSync(f) && fs.statSync(f).isFile()) return f; } return null; }
