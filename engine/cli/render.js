// Render a page as a real paper diorama in Blender.
//   node engine/cli/picture-book.js render <slug> <page> [--still T] [--samples N] [--frames N] [--layers [--only a,b]]
// --layers bakes each sheet on its own (once per hour in the spec's layers.hours, or once) into renders/<page>-layers/,
// for the browser to move on the scene's own clocks (rendered layers in engine/runtime/diorama.js).
// The page's scene.js carries a `blender` spec (see engine/docs/RENDER.md). Each sheet is the SVG the page already
// draws; Blender cuts it from cardstock, stands it at its depth, lights it, and renders every frame.
// Output: books/<slug>/renders/<page>/ with numbered JPEG frames (for a slider) or loop.mp4 (for a scene that plays),
// and render.json, which the build reads. --still renders one frame to out/render-<slug>-<page>.png to look at.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), { spawnSync, execFileSync } = require('child_process');

const BLENDER = ['/opt/homebrew/bin/blender', '/Applications/Blender.app/Contents/MacOS/Blender'].find(f => fs.existsSync(f)) || 'blender';

/* The page in a bare context: the runtime's shape helpers and the book's helpers, no DOM. */
function pageSpec(b, page) {
  const p = b.pages.find(q => q.name === page);
  if (!p) throw new Error(`no page ${page} in books/${b.slug}/cut.js`);
  const ctx = vm.createContext({ console, Math });
  vm.runInContext('var SPRITES={},SPRITE_BASE="",SPRITE_DATA={},RENDERS={},RENDER_BASE="",RENDER_DATA={};', ctx);
  for (const f of ['shapes.js', 'cast.js', 'scenery.js', 'diorama.js', 'sky.js']) vm.runInContext(fs.readFileSync(path.join(ENG(), 'runtime', f), 'utf8'), ctx, { filename: f });
  vm.runInContext(b.helpers, ctx, { filename: `books/${b.slug}/helpers.js` });
  const scene = vm.runInContext('(' + p.scene + ')', ctx, { filename: `books/${b.slug}/pages/${page}/scene.js` });
  if (!scene.blender) throw new Error(`books/${b.slug}/pages/${page}/scene.js has no blender spec (see engine/docs/RENDER.md)`);
  return scene.blender;
}
let ENGDIR = ''; const ENG = () => ENGDIR;

/* A sheet's SVG, cleaned for Blender's importer: no filters, defs or images; every shape gets an id that carries
   its fold (a folded() sheet's clip line: Blender creases it there instead of painting the shaded half) and opacity. */
function sheetSvg(id, svg, marker) {
  const folds = {};
  svg = svg.replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/<filter[\s\S]*?<\/filter>/g, '').replace(/<(radialGradient|linearGradient)[\s\S]*?<\/\1>/g, '')
    .replace(/<image[^>]*\/>/g, '').replace(/<clipPath id="([^"]+)"><rect x="([-0-9.]+)"[^>]*\/><\/clipPath>/g, (_, c, x) => { folds[c] = +x; return ''; })
    .replace(/ (filter|mask|class)="[^"]*"/g, '');
  const els = [], re = /<(path|rect|circle|ellipse|polygon)\b([^>]*?)\/?>(?:<\/\1>)?/g;
  let n = 0, out = svg.replace(re, (m, tag, attrs) => {
    const clip = /clip-path="url\(#([^)]+)\)"/.exec(attrs);
    if (clip) { if (els.length && folds[clip[1]] !== undefined) els[els.length - 1].fold = folds[clip[1]]; return ''; }   // the shaded half
    if (/fill="(none|url)/.test(attrs) || !/fill="#/.test(attrs)) return '';
    const soft = / data-soft="([.0-9]+)"/.exec(attrs);   // a soft glow: full opacity in the id, faded in the material
    const e = { k: `@@${els.length}@@`, op: soft ? +soft[1] : +(/ opacity="([.0-9]+)"/.exec(attrs) || [, 1])[1], soft: !!soft };
    els.push(e);
    const rest = attrs.replace(/ (id|opacity|fill-opacity|data-soft)="[^"]*"/g, ''), d = / d="([^"]+)"/.exec(rest);
    // a path of several parts (a fern's petals) becomes one shape per part: Blender fills overlapping parts even-odd
    const parts = tag === 'path' && d ? d[1].split(/(?=[Mm])/).filter(q => q.trim()) : [null];
    if (parts.length > 1 && /m/.test(d[1].replace(/^\s*m/, ''))) parts.splice(0, parts.length, null);   // relative moves: keep whole
    return parts.map((q, j) => { const e2 = j ? { k: `@@${els.length}@@`, op: e.op, soft: e.soft } : e; if (j) els.push(e2);
      return `<${tag} id="${e2.k}"${q ? rest.replace(d[0], ` d="${q}"`) : rest}/>`; }).join('');
  });
  for (const e of els) {
    const name = `${id}--${n++}` + (e.fold !== undefined ? `-f${String(e.fold).replace('-', 'm')}` : '') + (e.op < 1 || e.soft ? `-a${Math.round(e.op * 100)}` : '') + (e.soft ? '-s' : '');
    out = out.replace(e.k, name);
  }
  const mk = marker ? '<rect id="frame" x="0" y="0" width="800" height="500" fill="#ff0000"/>' : '';
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">${mk}${out}</svg>`, count: n };
}

function render(args, { loadBook, ENG: eng, ROOT }) {
  ENGDIR = eng;
  const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
  const [slug, page] = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--')));
  if (!slug || !page) throw new Error('usage: picture-book render <slug> <page> [--still T] [--samples N] [--frames N]');
  const b = loadBook(slug), spec = pageSpec(b, page), still = opt('still');
  if (args.includes('--layers')) return renderLayers(b, page, spec, opt, { eng, ROOT });
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `pb-render-${slug}-${page}-`));
  const sheets = spec.sheets().map((s, i) => { const { svg, count } = sheetSvg(s.id, s.svg, i === 0), file = path.join(work, s.id + '.svg');
    fs.writeFileSync(file, svg); return { id: s.id, z: s.z, file, count, pivot: s.pivot || null, glow: s.glow || 0, torn: s.torn ?? spec.torn ?? 0, rim: s.rim ?? true,
      print: s.print ? { ...s.print, file: path.join(b.dir, s.print.file) } : null }; });
  const loop = spec.play === 'loop', N = still !== null ? 1 : +(opt('frames') || spec.frames || 24);
  const ts = still !== null ? [+still] : Array.from({ length: N }, (_, i) => loop ? i / N : N > 1 ? i / (N - 1) : 0);
  const size = spec.size || [1200, 750];
  const job = { size, lens: spec.lens || 200, focus: spec.focus ?? 4, fstop: spec.fstop || 5.6, thick: spec.thick || .04,
    paper: spec.paper || 'card', textures: path.join(eng, 'cli/blender/textures'),
    samples: +(opt('samples') || spec.samples || 64), exposure: spec.exposure || 0, mist: spec.mist || [], sheets,
    frames: ts.map(t => spec.frame(t)) };
  fs.writeFileSync(path.join(work, 'job.json'), JSON.stringify(job));
  console.log(`${sheets.length} sheets (${sheets.reduce((a, s) => a + s.count, 0)} pieces), ${N} frame(s) at ${size.join('×')} → ${work}`);
  const r = spawnSync(BLENDER, ['-b', '--python', path.join(eng, 'cli/blender/diorama.py'), '--', path.join(work, 'job.json'), work], { stdio: ['ignore', 'ignore', 'inherit'] });
  const frame = i => path.join(work, `f${String(i).padStart(3, '0')}.png`);
  if (r.status !== 0 || !fs.existsSync(frame(N - 1))) throw new Error(`Blender failed (exit ${r.status}); job in ${work}`);
  if (still !== null) {
    const out = path.join(ROOT, 'out', `render-${slug}-${page}.png`); fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.copyFileSync(frame(0), out); return console.log(path.relative(process.cwd(), out));
  }
  const dir = path.join(b.dir, 'renders', page);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let meta;
  if (loop) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(spec.fps || 12), '-i', path.join(work, 'f%03d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
      '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', path.join(dir, 'loop.mp4')]);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', frame(0), '--out', path.join(dir, 'poster.jpg')], { stdio: 'ignore' });
    meta = { kind: 'video', video: 'loop.mp4', poster: 'poster.jpg', fps: spec.fps || 12, n: N, w: size[0], h: size[1] };
  } else {
    for (let i = 0; i < N; i++) execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', frame(i), '--out', path.join(dir, `f${String(i).padStart(3, '0')}.jpg`)], { stdio: 'ignore' });
    meta = { kind: 'frames', ext: 'jpg', n: N, w: size[0], h: size[1] };
  }
  fs.writeFileSync(path.join(dir, 'render.json'), JSON.stringify(meta, null, 2) + '\n');
  const bytes = fs.readdirSync(dir).reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0);
  console.log(`${path.relative(process.cwd(), dir)}  ${meta.kind}, ${N} frames, ${(bytes / 1e6).toFixed(1)} MB`);
  fs.rmSync(work, { recursive: true, force: true });
}

/* Bake a page's sheets one by one for live composition. Each sheet's region (stage units) is what the browser can
   show of it as it moves; its pictures are lit at each hour of layers.hours, or once (at an hour, or 'glow': by its own
   backlight alone). The manifest lists them back to front. */
function renderLayers(b, page, spec, opt, { eng }) {
  const L = spec.layers; if (!L) throw new Error(`books/${b.slug}/pages/${page}/scene.js: blender.layers is missing (see engine/docs/RENDER.md)`);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `pb-layers-${b.slug}-${page}-`));
  const sheets = spec.sheets().map((s, i) => { const { svg, count } = sheetSvg(s.id, s.svg, i === 0), file = path.join(work, s.id + '.svg');
    fs.writeFileSync(file, svg); return { id: s.id, z: s.z, file, count, pivot: s.pivot || null, glow: s.glow || 0, torn: s.torn ?? spec.torn ?? 0, rim: s.rim ?? true,
      print: s.print ? { ...s.print, file: path.join(b.dir, s.print.file) } : null }; });
  const only = opt('only') ? opt('only').split(',') : null;   // --only a,b: re-bake just these layers, keep the rest
  const hours = L.hours, once = L.once || {}, need = [...new Set([...hours, ...Object.values(once).filter(v => typeof v === 'number')])];
  const job = { mode: 'layers', size: [800, 500], lens: spec.lens || 200, focus: spec.focus ?? 4, fstop: 8, thick: spec.thick || .04,
    paper: spec.paper || 'card', textures: path.join(eng, 'cli/blender/textures'), samples: +(opt('samples') || spec.samples || 64), exposure: spec.exposure || 0,
    mist: [], sheets, frames: [], hourFrames: Object.fromEntries(need.map(t => [String(t), spec.frame(t)])),
    layers: { scale: L.scale || 1.25, regions: L.regions || {}, once, hours, skyGlow: L.skyGlow, quality: L.quality, shadowless: L.shadowless || [], only } };
  fs.writeFileSync(path.join(work, 'job.json'), JSON.stringify(job));
  console.log(`${sheets.length} layers, ${hours.length} hours → ${work}`);
  const r = spawnSync(BLENDER, ['-b', '--python', path.join(eng, 'cli/blender/diorama.py'), '--', path.join(work, 'job.json'), work], { stdio: ['ignore', 'ignore', 'inherit'] });
  const files = id => once[id] !== undefined ? [`${id}.webp`] : hours.map((_, i) => `${id}-h${i}.webp`);
  const baked = sheets.filter(s => !only || only.includes(s.id));
  const missing = baked.flatMap(s => files(s.id)).filter(f => !fs.existsSync(path.join(work, f)));
  if (r.status !== 0 || missing.length) throw new Error(`Blender failed (exit ${r.status}; missing ${missing.slice(0, 3).join(', ')}); job in ${work}`);
  const dir = path.join(b.dir, 'renders', page + '-layers');
  if (!only) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const s of baked) for (const f of files(s.id)) fs.copyFileSync(path.join(work, f), path.join(dir, f));
  const meta = { kind: 'layers', hours, scale: job.layers.scale,
    layers: sheets.map(s => ({ id: s.id, region: (L.regions || {})[s.id] || [-60, -60, 860, 560], files: files(s.id) })) };
  fs.writeFileSync(path.join(dir, 'render.json'), JSON.stringify(meta, null, 2) + '\n');
  const bytes = fs.readdirSync(dir).reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0);
  console.log(`${path.relative(process.cwd(), dir)}  ${meta.layers.length} layers, ${meta.layers.reduce((a, l) => a + l.files.length, 0)} pictures, ${(bytes / 1e6).toFixed(1)} MB`);
  fs.rmSync(work, { recursive: true, force: true });
}
module.exports = { render, sheetSvg };
