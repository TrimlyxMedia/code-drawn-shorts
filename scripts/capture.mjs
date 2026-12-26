// capture.mjs - serves the project on 127.0.0.1, opens it in headless Chrome and receives the finished canvas pictures. MIT, Argonova.
// The page asks for nothing from the clock: frame i is drawn, posted, then frame i+1. A slow computer gives the same film, only later.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { SKILL, WIN, need, die } from './common.mjs';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wav': 'audio/wav' };
const inside = (root, u) => { const f = path.resolve(root, '.' + u); return (f === root || f.startsWith(root + path.sep)) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };

function serve(dir, onPost, port = 0) {
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'); if (q.method === 'POST') { const ch = []; q.on('data', d => ch.push(d)); q.on('end', () => onPost ? onPost(u, Buffer.concat(ch), r) : r.end()); return; }
    let p; try { p = decodeURIComponent(u.pathname); } catch { r.statusCode = 400; return r.end(); } if (p === '/') p = '/film.html';
    const f = inside(path.resolve(dir), p) || (p.startsWith('/engine/') ? inside(SKILL, p) : null); // a copy of engine/ in the project wins over the one of the skill
    if (!f) { r.statusCode = 404; return r.end('not found'); } r.setHeader('content-type', MIME[path.extname(f).toLowerCase()] || 'application/octet-stream'); r.setHeader('cache-control', 'no-store'); fs.createReadStream(f).pipe(r);
  }); return new Promise((ok, no) => { srv.on('error', no); srv.listen(port, '127.0.0.1', () => ok(srv)); });
}
export async function preview(dir, port) { const s = await serve(dir, null, port); console.log(`preview: http://127.0.0.1:${s.address().port}/   (picture only, Ctrl+C stops)`); }

// job: { mode: 'still'|'sheet', query, save(name) } or { mode: 'video', T, out, workers, threads, crf, from, to }
export async function capture(dir, job) {
  const chrome = need.browser(), ff = job.mode === 'video' ? need.ffmpeg() : null, outDir = path.join(dir, 'out'), tmp = path.join(outDir, '.tmp-' + process.pid); fs.mkdirSync(tmp, { recursive: true });
  for (const d of fs.readdirSync(outDir)) { const pid = +d.match(/^\.tmp-(\d+)$/)?.[1]; if (pid && pid !== process.pid) { let alive = true; try { process.kill(pid, 0); } catch (e) { alive = e.code === 'EPERM'; } if (!alive) try { fs.rmSync(path.join(outDir, d), { recursive: true, force: true }); } catch { } } } // left over from a run that was cut off
  const kids = [], segs = []; let last = Date.now(), end, ended = false; const over = new Promise(r => end = r), stop = (err) => { if (!ended) { ended = true; end(err); } };
  const srv = await serve(dir, (u, b, r) => {
    last = Date.now(); const w = u.searchParams.get('w');
    if (u.pathname === '/log') { r.end(); return stop('the page stopped: ' + b.toString().slice(0, 900)); }
    if (u.pathname === '/still') { fs.writeFileSync(job.save(u.searchParams.get('n')), b); return r.end(); }
    if (u.pathname === '/frame') { const s = segs[w]; if (ended || s.ff.stdin.destroyed) return r.end(); s.n++; if (s.ff.stdin.write(b)) r.end(); else s.ff.stdin.once('drain', () => r.end()); return; }
    if (u.pathname === '/done') { r.end(); if (w === 's') return stop(null); segs[w].closed = true; segs[w].ff.stdin.end(); return; } r.end();
  });
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const open = (q, i) => {
    const env = { ...process.env, TEMP: tmp, TMP: tmp, TMPDIR: tmp }, flags = ['--headless=new', '--disable-gpu', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--force-color-profile=srgb', '--window-size=600,400', '--user-data-dir=' + path.join(tmp, 'p' + i)];
    if (process.platform === 'linux') { flags.push('--disable-dev-shm-usage'); if (process.getuid?.() === 0) flags.push('--no-sandbox'); } // Chrome refuses to start as root (containers) without it; the page is our own local file
    const k = spawn(chrome, [...flags, base + 'film.html?' + q], { stdio: 'ignore', env, windowsHide: true }); k.on('error', e => stop('the browser did not start: ' + e.message)); k.on('exit', c => setTimeout(() => { if (!ended && !segs[i]?.closed) stop(`the browser closed early (code ${c})`); }, 2000)); kids.push(k);
  };
  const wait = job.wait || (job.mode === 'video' ? 600 : 180), t0 = Date.now(); let show, told = 0; // a full processor can stop the browser for minutes, so do not give up early
  const watch = setInterval(() => { const q = Math.round((Date.now() - last) / 1000); if (q > wait) stop(`no picture from the browser for ${wait} s. Either the computer is too busy (close other heavy programs, then --workers 1 or --wait ${wait * 3}) or film.js never finishes a picture (an endless loop)`); else if (q >= told + 60) { told = q; console.log(`waiting for the browser since ${q} s, the computer is busy (giving up after ${wait} s)`); } else if (q < 60) told = 0; }, 5000);
  if (job.mode !== 'video') open(`mode=${job.mode}&${job.query}`, 0);
  else {
    const { T, out, workers: N, threads, crf, from, to } = job; let left = N;
    for (let i = 0; i < N; i++) {
      const a = Math.round(from + (to - from) * i / N), b = Math.round(from + (to - from) * (i + 1) / N), file = path.join(tmp, `part${i}.mp4`);
      const p = spawn(ff, ['-v', 'error', '-y', '-threads', threads, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${T.w}x${T.h}`, '-r', String(T.fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-threads', threads, '-preset', 'medium', '-crf', crf, '-g', String(T.fps), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', file], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true });
      segs[i] = { ff: p, n: 0, want: b - a }; p.stdin.on('error', () => { }); p.on('error', e => stop('ffmpeg did not start: ' + e.message));
      p.on('close', c => { if (ended) return; if (c || segs[i].n !== segs[i].want) return stop(`part ${i}: ffmpeg code ${c}, ${segs[i].n} of ${segs[i].want} frames`); if (--left) return;
        const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, segs.map((_, k) => `file 'part${k}.mp4'`).join('\n')); const m = spawn(ff, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out], { stdio: ['ignore', 'inherit', 'inherit'], windowsHide: true }); m.on('close', c => stop(c ? 'joining the parts failed' : null)); });
      open(`mode=frames&w=${i}&from=${a}&to=${b}`, i);
    }
    show = setInterval(() => console.log(segs.map(s => `${s.n}/${s.want}`).join('  '), `frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`), 15000);
  }
  const sig = () => { stop('stopped by the user'); }; process.once('SIGINT', sig); process.once('SIGTERM', sig);
  const err = await over; clearInterval(watch); clearInterval(show); process.off('SIGINT', sig); process.off('SIGTERM', sig);
  await Promise.all(kids.map(k => k.exitCode !== null || k.signalCode ? 0 : new Promise(r => { k.once('exit', r); if (WIN) spawnSync('taskkill', ['/pid', String(k.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true }); else k.kill(); setTimeout(r, 5000); }))); for (const s of segs) if (s.ff.exitCode === null) s.ff.kill();
  srv.closeAllConnections?.(); srv.close(); for (let i = 0; i < 40; i++) { try { fs.rmSync(tmp, { recursive: true, force: true }); break; } catch { await new Promise(r => setTimeout(r, 300)); } }
  if (fs.existsSync(tmp)) console.log('note: ' + tmp + ' is still in use, the next run removes it'); if (err) die(err); return (Date.now() - t0) / 1000;
}
