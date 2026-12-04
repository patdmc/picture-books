#!/usr/bin/env node
/* Turns a built book into a video you can share: just the stage, no board or captions, a cut at each page,
   with the book's voice lines (DC_VOICES, if it has them) laid in where they play.
     node engine/cli/video.js <slug> [--out out/<slug>.mp4] [--width 1920]
   Build the book first (picture-book build <slug>). Needs Google Chrome and ffmpeg. Nothing is installed:
   Chrome is driven headless over its DevTools socket with Node's own WebSocket.
   Timing: a page with a voice line lasts until the line ends plus the book's auto-advance pause (DC_AUTO_AFTER[who],
   else DC_AUTO, else 2.5 s); a silent shot runs its own length plus a second; a still page holds HOLD seconds.
   VIDEO is set true in the page before drawing, so a book can leave out its on-screen controls.
   Sound: if the book defines SOUNDTRACK(pages), its whole mix (rendered offline in the page) is used; else the
   voice lines alone. */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn, execFileSync } = require('child_process');

const args = process.argv.slice(2), slug = args.find(a => !a.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d };
if (!slug) { console.error('usage: video.js <slug> [--out file.mp4] [--width 1920]'); process.exit(2) }
const ROOT = path.resolve(__dirname, '../..'), SITE = path.join(ROOT, 'site'), FPS = 12, WIDTH = +opt('width', 1920), HOLD = { cover: 2.5, last: 5, still: 3 };
const PAGES = require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'books', slug, 'cut.js'), 'utf8'));   // the page order, by name
const OUT = path.resolve(opt('out', path.join(ROOT, 'out', slug + '.mp4')));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(path.join(SITE, slug, 'index.html'))) { console.error(`no site/${slug}/index.html: run picture-book build ${slug}`); process.exit(1) }

const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'book-video-')), frames = path.join(tmp, 'frames');
  fs.mkdirSync(frames);
  /* the built site, served on a free local port */
  const server = http.createServer((q, s) => {
    const f = path.join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end() }
    s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}/${slug}/index.html`;

  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${path.join(tmp, 'profile')}`,
    '--hide-scrollbars', '--mute-audio', '--no-first-run', '--window-size=1400,1000', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((res, rej) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\S+)/); if (m) res(m[1]) }); chrome.once('exit', () => rej(new Error('chrome exited'))) });
  const port = new URL(wsUrl).port, target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const wait = new Map(), events = [];
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id) } else if (m.method) events.push(m.method) });
  const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })) });
  const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error'); return r.result.value };
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });

  const load = async i => { events.length = 0; await cdp('Page.navigate', { url: `${base}?page=${i}` });
    for (let k = 0; k < 100 && !events.includes('Page.loadEventFired'); k++) await sleep(50); await sleep(1500) };
  await load(0);
  const book = await js(`({n:SC.length,voices:typeof DC_VOICES!=='undefined'?DC_VOICES:{},auto:typeof DC_AUTO!=='undefined'?DC_AUTO:2.5,after:typeof DC_AUTO_AFTER!=='undefined'?DC_AUTO_AFTER:{}})`);

  let frame = 0, clock = 0; const lines = [], timeline = [];
  const shoot = async (clip, n) => { const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip });
    const buf = Buffer.from(r.data, 'base64'); for (let k = 0; k < n; k++) fs.writeFileSync(path.join(frames, String(frame++).padStart(5, '0') + '.jpg'), buf) };
  for (let i = 0; i < book.n; i++) {
    if (i) await load(i);
    /* stop the page's own clock, its auto-turn and its sound; this script is the clock now */
    const p = await js(`(()=>{window.VIDEO=true;render(false);ACT.tok++;cancelAnimationFrame(ACT.raf);ACT.raf=0;
      if(typeof dcAutoNext==='function')window.dcAutoNext=()=>{};if(typeof dcSpeak==='function')window.dcSpeak=()=>{};
      const sc=SC[idx];window.__cast=sc.play?sc.play(S):null;const r=document.getElementById('stage').getBoundingClientRect();
      return {x:r.x,y:r.y,w:r.width,h:r.height,end:window.__cast&&isFinite(window.__cast.end)?window.__cast.end:-1,play:!!window.__cast}})()`);
    const clip = { x: p.x, y: p.y, width: p.w, height: p.h, scale: WIDTH / p.w };
    const key = PAGES[i], V = book.voices[key];
    const len = V ? V.at + V.dur + (book.after[V.who] ?? book.auto) : !p.play ? (i ? (i === book.n - 1 ? HOLD.last : HOLD.still) : HOLD.cover) : p.end >= 0 ? p.end + 1 : (i === book.n - 1 ? HOLD.last : HOLD.still);
    if (V) lines.push({ at: clock + V.at, src: V.src, key });
    const n = Math.round(len * FPS);
    if (!p.play) await shoot(clip, n);
    else for (let k = 0; k < n; k++) { await js(`document.getElementById('actors').innerHTML=__cast.draw(${k / FPS})`); await shoot(clip, 1) }
    console.log(`page ${String(i).padStart(2)} ${String(key).padEnd(6)} ${len.toFixed(2)}s`);
    timeline.push({ name: key, start: clock, len: n / FPS });
    clock += n / FPS;
  }
  /* the book's own soundtrack (beds, score, voices) if it has one, rendered offline in the page; else voices only */
  console.log('soundtrack...');
  /* the WAV is tens of MB of base64: kept in the page and read across in pieces, since one DevTools reply that size stalls */
  const t0 = Date.now(), size = await js(`typeof SOUNDTRACK==='function'?SOUNDTRACK(${JSON.stringify(timeline)}).then(b=>(window.__track=b).length):0`);
  let track = '';
  for (let i = 0; i < size; i += 4e6) track += await js(`window.__track.slice(${i},${i + 4e6})`);
  track = track || null;
  console.log(track ? `soundtrack: ${(track.length / 1.37e6).toFixed(1)} MB in ${((Date.now() - t0) / 1000).toFixed(1)}s` : 'no SOUNDTRACK: voices only');
  ws.close(); chrome.kill(); server.close();

  /* the voices, each at its place on the timeline, over silence the length of the video */
  const audio = path.join(tmp, 'voices.wav'), ins = [], fl = [];
  if (track) fs.writeFileSync(audio, Buffer.from(track, 'base64')); else {
  lines.forEach((l, j) => { const f = path.join(tmp, `v${j}.mp3`); fs.writeFileSync(f, Buffer.from(l.src.split(',')[1], 'base64')); ins.push('-i', f);
    const ms = Math.round(l.at * 1000); fl.push(`[${j + 1}:a]aresample=44100,adelay=${ms}|${ms}[a${j}]`) });
  const mix = `${fl.join(';')}${fl.length ? ';' : ''}[0:a]${lines.map((_, j) => `[a${j}]`).join('')}amix=inputs=${lines.length + 1}:normalize=0:duration=first[out]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-t', String(clock), '-i', 'anullsrc=r=44100:cl=stereo', ...ins, '-filter_complex', mix, '-map', '[out]', audio]);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(frames, '%05d.jpg'), '-i', audio,
    '-vf', `scale=${WIDTH}:-2:flags=lanczos,fps=24`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', OUT]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${OUT}  ${clock.toFixed(1)}s, ${frame} frames, ${lines.length} lines, sound: ${track ? 'the book\'s soundtrack' : 'voices only'}`);

})().catch(e => { console.error(e.message || e); process.exit(1) });
