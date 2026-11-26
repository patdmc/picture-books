// Play a world: a page whose scene repeats sideways (engine/runtime/world.js), flown over by a camera.
//   node engine/cli/picture-book.js world <slug> <page>
// Needs the page's layer bake (render <slug> <page> --layers). Writes site/worlds/<slug>-<page>/index.html with the
// bake beside it: the runtime, the book's helpers, the page's scene, and a canvas player with an hour, a speed and keys.
'use strict';
const fs = require('fs'), path = require('path');

function world(args, { loadBook, RUNTIME, ENG, ROOT, renderSets, renderFiles }) {
  const [slug, page] = args.filter(a => !a.startsWith('--'));
  if (!slug || !page) throw new Error('usage: picture-book world <slug> <page>');
  const b = loadBook(slug), p = b.pages.find(q => q.name === page);
  if (!p) throw new Error(`no page ${page} in books/${slug}/cut.js`);
  const key = page + '-layers', r = renderSets(b)[key];
  if (!r) throw new Error(`books/${slug}/renders/${key}/ has no bake: picture-book render ${slug} ${page} --layers`);
  const out = path.join(ROOT, 'site', 'worlds', `${slug}-${page}`);
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'renders', key), { recursive: true });
  for (const f of renderFiles(r)) fs.copyFileSync(path.join(b.dir, 'renders', key, f), path.join(out, 'renders', key, f));
  const js = [...RUNTIME.map(f => fs.readFileSync(path.join(ENG, 'runtime', f), 'utf8')),
    'const SPRITES={},SPRITE_BASE="",SPRITE_DATA={};',
    `const RENDERS=${JSON.stringify({ [key]: r })},RENDER_BASE="renders/",RENDER_DATA={};`,
    b.helpers, `const SCENE=(${p.scene});`, BOOT(page)].join('\n\n');
  fs.writeFileSync(path.join(out, 'index.html'), HTML(`${b.config.title}: ${page}`, js));
  return path.relative(process.cwd(), path.join(out, 'index.html'));
}

const BOOT = page => `
// ?x=camera&hour=0..1&speed=units/s: start from a given view (and share it)
const Q=new URLSearchParams(location.search),q=(k,d)=>Q.has(k)?+Q.get(k):d;
const W=playWorld(document.getElementById('world'),${JSON.stringify(page)},{layers:SCENE.blender.layers,world:SCENE.world},{speed:q('speed',60),clocks:{day:{at:q('hour',.2)}}});
W.cam.x=q('x',0);
const $=id=>document.getElementById(id),hour=$('hour'),speed=$('speed'),turn=$('turn');
hour.value=W.clocks.day.at;speed.value=W.cam.v;
const fit=()=>{const c=$('world'),d=devicePixelRatio||1,w=c.clientWidth;c.width=Math.round(w*d);c.height=Math.round(w*5/8*d)};
addEventListener('resize',fit);fit();
const showHour=()=>{const t=W.clocks.day.at,h=(12+t*24)%24;$('clock').textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0')};
hour.oninput=()=>{W.clocks.day.at=+hour.value;showHour()};
speed.oninput=()=>{W.cam.v=+speed.value};
turn.onchange=()=>{W.clocks.day.rate=turn.checked?1/120:0};
let held=0;addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){held=e.key==='ArrowRight'?1:-1;e.preventDefault()}
  if(e.key===' '){W.cam.v=W.cam.v?0:+speed.value||60;e.preventDefault()}});
addEventListener('keyup',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')held=0});
(function tick(){if(held)W.cam.v=Math.max(-400,Math.min(400,W.cam.v+held*12));speed.value=W.cam.v;if(W.clocks.day.rate)hour.value=W.clocks.day.at;showHour();requestAnimationFrame(tick)})();
W.loaded.then(()=>$('wait').remove(),e=>{$('wait').textContent=e.message});`;

const HTML = (title, js) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title.replace(/</g, '&lt;')}</title>
<style>
:root{--paper:#efe8da;--ink:#2d2a26;--soft:#6f685d}
body{margin:0;background:var(--paper);color:var(--ink);font:14px -apple-system,BlinkMacSystemFont,sans-serif}
main{max-width:1200px;margin:0 auto;padding:16px}
.stage{position:relative}
canvas{display:block;width:100%;aspect-ratio:8/5;border-radius:4px;box-shadow:0 2px 10px #0002;background:#cfe0e6}
#wait{position:absolute;inset:0;display:grid;place-items:center;color:var(--soft)}
.bar{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-top:12px}
label{display:flex;gap:8px;align-items:center}
input[type=range]{width:180px}
#clock{font-variant-numeric:tabular-nums;min-width:3.2em}
.keys{color:var(--soft)}
</style></head><body><main>
<div class="stage"><canvas id="world"></canvas><div id="wait">Cutting the paper…</div></div>
<div class="bar">
  <label>Hour <input id="hour" type="range" min="0" max="0.999" step="0.001" value="0.2"> <span id="clock"></span></label>
  <label><input id="turn" type="checkbox"> Day turns</label>
  <label>Speed <input id="speed" type="range" min="-400" max="400" step="1" value="60"></label>
  <span class="keys">← → to steer, space to stop</span>
</div></main>
<script>
${js}
</script></body></html>
`;

module.exports = { world };
