// Layers from a mockup: turn one painted mockup into the cut-paper sheets of a scene.
//   node engine/cli/picture-book.js layers-from <slug> <scene> [--redo id,id]
// Reads books/<slug>/art/<scene>/layers.json:
//   { "mockup": "mockup.png", "seed": 7, "layers": [
//       { "id": "needle", "what": "the Space Needle tower, from its top down to the ground",
//         "place": [40, 60, 140, 400], "z": 2.8, "colours": 4, "ground": false, "torn": 0 } ] }
// For each layer: the local image model isolates it from the mockup on flat magenta, whole (art/<scene>/<id>.png,
// kept, so a re-run only re-asks for --redo layers); the backdrop is keyed out (a ground layer is filled down to the
// bottom edge); potrace traces its outline, which is the cut; the model's painting itself is the paper, so a render prints
// it on the cut card (art/<scene>/<id>-cut.png). The layer is fitted inside `place` (stage units x0 y0 x1 y1, bottom on y1,
// centred); a ground layer is stretched to the full width of its box. Everything comes from the one mockup, so palette,
// light and scale agree from layer to layer. Drawn flat (no render), a layer is its outline in its main colour.
// Writes books/<slug>/data/<scene>.js: const <SCENE>_SHEETS=[{id,z,svg,torn,print}], which the book's helpers can use.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { decodePNG, encodePNG, keyLayer } = require('./sprite.js');

const EDIT = path.join(os.homedir(), '.local/bin/mflux-generate-flux2-edit'), DEPTH = path.join(os.homedir(), '.local/bin/mflux-save-depth');
const POTRACE = ['/opt/homebrew/bin/potrace', '/usr/local/bin/potrace'].find(f => fs.existsSync(f)) || 'potrace';

/* the model: one layer, whole, on magenta */
function isolate(mockup, what, seed, out, full) {
  const prompt = full || `Show only ${what} from this image, as one complete cut-paper piece in exactly the same paper, colours and style, `
    + `with any part hidden behind nearer things filled in so it is whole. Remove everything else, including the sky, clouds `
    + `and everything in front of it, and put it on a perfectly flat solid magenta #FF00FF background.`;
  const { w, h } = decodePNG(fs.readFileSync(mockup));
  fs.rmSync(out, { force: true });   // mflux writes <name>_1.png rather than replace a file
  execFileSync(EDIT, ['--model', 'flux2-klein-9b', '--image-paths', mockup, '--seed', String(seed), '--width', String(Math.round(w / 16) * 16),
    '--height', String(Math.round(h / 16) * 16), '--output', out, '--prompt', prompt], { stdio: 'ignore' });
}

/* ---------- where a layer sits in the mockup ----------
   The layer was cut from the mockup, so its true place is there. Slide the cut-out over the mockup at a range of sizes
   and keep the fit whose colours agree best on the cut-out's own paper. Differences are capped, so the parts hidden
   behind nearer things in the mockup (which cannot match) only count so much. Coarse first, then refined. */
function shrink(img, W) {   // box-average downscale to W wide, keeping alpha
  const k = img.w / W, H = Math.max(1, Math.round(img.h / k)), out = new Float32Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let sy = Math.floor(y * k); sy < Math.min(img.h, Math.ceil((y + 1) * k)); sy++) for (let sx = Math.floor(x * k); sx < Math.min(img.w, Math.ceil((x + 1) * k)); sx++) {
      const i = (sy * img.w + sx) * 4, al = img.px[i + 3] / 255; r += img.px[i] * al; g += img.px[i + 1] * al; b += img.px[i + 2] * al; a += al; n++; }
    const o = (y * W + x) * 4; out[o] = a ? r / a : 0; out[o + 1] = a ? g / a : 0; out[o + 2] = a ? b / a : 0; out[o + 3] = n ? a / n : 0; }
  return { w: W, h: H, px: out };
}
function locate(mock, cut) {
  const fit = (MW, widths, around) => {
    const M = shrink(mock, MW); let best = { score: 1e9 };
    for (const cw of widths) {
      const C = shrink(cut, Math.max(4, Math.round(cw))), pts = [];
      for (let i = 0; i < C.w * C.h; i++) if (C.px[i * 4 + 3] > .85) pts.push(i);
      const step = Math.max(1, Math.floor(pts.length / 500)), S = pts.filter((_, j) => j % step === 0);
      if (S.length < 12) continue;
      const xr = around ? [around.x * MW - 3, around.x * MW + 3] : [-.15 * C.w, M.w - .85 * C.w], yr = around ? [around.y * MW - 3, around.y * MW + 3] : [-.15 * C.h, M.h - .85 * C.h];
      for (let y = Math.floor(yr[0]); y <= yr[1]; y++) for (let x = Math.floor(xr[0]); x <= xr[1]; x++) {
        // the pattern of light and dark must agree (normalised correlation, which a flat patch cannot fake),
        // and the colours roughly too
        let n = 0, st = 0, sm = 0, stt = 0, smm = 0, stm = 0, sum = 0;
        for (const i of S) { const cx = i % C.w, cy = (i - cx) / C.w, mx = x + cx, my = y + cy;
          if (mx < 0 || my < 0 || mx >= M.w || my >= M.h) continue;
          const a = i * 4, b = (my * M.w + mx) * 4, lt = C.px[a] * .3 + C.px[a + 1] * .59 + C.px[a + 2] * .11, lm = M.px[b] * .3 + M.px[b + 1] * .59 + M.px[b + 2] * .11;
          st += lt; sm += lm; stt += lt * lt; smm += lm * lm; stm += lt * lm;
          sum += Math.min(90, Math.abs(C.px[a] - M.px[b]) + Math.abs(C.px[a + 1] - M.px[b + 1]) + Math.abs(C.px[a + 2] - M.px[b + 2])); n++; }
        if (n < S.length * .6) continue;
        const vt = stt / n - (st / n) ** 2, vm = smm / n - (sm / n) ** 2, ncc = vt > 1 && vm > 1 ? (stm / n - st * sm / n / n) / Math.sqrt(vt * vm) : 0;
        const score = 100 * (1 - ncc) + .25 * sum / n + 40 * (1 - n / S.length);
        if (score < best.score) best = { score, x: x / MW, y: y / MW, w: C.w / MW, h: C.h / MW };
      } }
    return best;
  };
  const coarse = fit(120, Array.from({ length: 34 }, (_, i) => 120 * .08 * Math.pow(13.5, i / 33)));
  const fine = fit(320, Array.from({ length: 9 }, (_, i) => 320 * coarse.w * (.92 + .02 * i)), coarse);
  const b = fine.score < 1e9 ? fine : coarse, k = mock.w;   // in mockup pixels
  return { x: b.x * k, y: b.y * k, w: b.w * k, h: b.h * k, score: b.score };
}

/* a few papers: k-means over the layer's opaque pixels, most-used colour first */
function papers(img, k) {
  const { w, h, px } = img, idx = [];
  for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 128) idx.push(i);
  if (!idx.length) throw new Error('nothing left after keying');
  const sample = idx.filter((_, j) => j % Math.max(1, Math.floor(idx.length / 20000)) === 0);
  let C = Array.from({ length: k }, (_, j) => { const i = sample[Math.floor((j + .5) / k * sample.length)] * 4; return [px[i], px[i + 1], px[i + 2]]; });
  const near = i => { let b = 0, bd = 1e9; for (let c = 0; c < C.length; c++) { const d = (px[i] - C[c][0]) ** 2 + (px[i + 1] - C[c][1]) ** 2 + (px[i + 2] - C[c][2]) ** 2; if (d < bd) { bd = d; b = c; } } return b; };
  for (let it = 0; it < 12; it++) {
    const S = C.map(() => [0, 0, 0, 0]);
    for (const p of sample) { const c = near(p * 4), s = S[c]; s[0] += px[p * 4]; s[1] += px[p * 4 + 1]; s[2] += px[p * 4 + 2]; s[3]++; }
    C = C.map((c, j) => S[j][3] ? S[j].slice(0, 3).map(v => v / S[j][3]) : c);
  }
  const label = new Int8Array(w * h).fill(-1), count = C.map(() => 0);
  for (const i of idx) { const c = near(i * 4); label[i] = c; count[c]++; }
  const order = C.map((_, j) => j).sort((a, b) => count[b] - count[a]).filter(j => count[j] > idx.length * .004);
  const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  return { label, order, colours: C.map(hex) };
}

/* potrace one mask (1 = paper); returns its path data and the transform potrace wraps them in */
function trace(mask, w, h, work, name) {
  const row = Math.ceil(w / 8), buf = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) buf[y * row + (x >> 3)] |= 0x80 >> (x & 7);
  const pbm = path.join(work, name + '.pbm'), svg = path.join(work, name + '.svg');
  fs.writeFileSync(pbm, Buffer.concat([Buffer.from(`P4\n${w} ${h}\n`), buf]));
  execFileSync(POTRACE, ['-s', '-t', '24', '-a', '1.1', '-O', '0.4', '-o', svg, pbm]);
  const s = fs.readFileSync(svg, 'utf8');
  return { tf: (/<g transform="([^"]+)"/.exec(s) || [, ''])[1], ds: [...s.matchAll(/<path d="([^"]+)"/g)].map(m => m[1].replace(/\s+/g, ' ')) };
}

/* ---------- the sky, found by the model ----------
   The image model, asked to change nothing but paint the sky and clouds magenta, keeps the picture in place, so the
   magenta is an exact sky mask (art/<scene>/sky.png, kept). Depth cannot find the sky: a depth model puts far mountains
   at the same distance as the sky, and they would be lost with it. */
function skyMask(art, mockup, seed) {
  const file = path.join(art, 'sky.png'), prompt = 'Keep this image exactly as it is, at the same size and in the same position, and change nothing '
    + 'except the sky. Paint only the sky and the clouds solid flat magenta #FF00FF, right down to the tops of the mountains, hills, trees and buildings.';
  // the model sometimes leaves the sky alone; then try again with the next seed, up to three times
  for (let attempt = 0, s = seed; ; attempt++, s += 4) {
    if (!fs.existsSync(file)) isolate(mockup, null, s, file, prompt);
    const got = readSky(file);
    if (got.share >= .03 || attempt === 2) { if (attempt) console.log(`sky: seed ${s} (after ${attempt} retr${attempt > 1 ? 'ies' : 'y'})`); return got; }
    fs.rmSync(file);
  }
}
function readSky(file) {
  const S = decodePNG(fs.readFileSync(file)), m = new Uint8Array(S.w * S.h);
  const mag = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) { const r = S.px[i * 4], g = S.px[i * 4 + 1], b = S.px[i * 4 + 2]; mag[i] = r > 150 && b > 150 && g < 110 && Math.abs(r - b) < 90 ? 1 : 0; }
  // the sky is the magenta that reaches the top of the picture: the model also paints the sky's reflection in water,
  // which is enclosed by land and is not sky
  const st = []; for (let i = 0; i < S.w * Math.ceil(S.h * .04); i++) if (mag[i]) { m[i] = 1; st.push(i); }   // from the top rows: a border strip may not be painted
  while (st.length) { const i = st.pop(), x = i % S.w;
    for (const j of [x > 0 ? i - 1 : -1, x < S.w - 1 ? i + 1 : -1, i - S.w, i + S.w]) if (j >= 0 && j < m.length && mag[j] && !m[j]) { m[j] = 1; st.push(j); } }
  return { w: S.w, h: S.h, m, share: m.reduce((a, b) => a + b, 0) / m.length };
}

/* ---------- split by depth (the default) ----------
   The local depth model estimates how far away each pixel of the mockup is (art/<scene>/depth.png, kept). Outside the
   sky, its depths are grouped into one band per layer, far to near. Each band keeps the mockup's own pixels, in place:
   nothing is redrawn or moved. A band runs on under every nearer band, so no cut leaves a gap; what it hides there
   is covered. A layer that moves needs "split": "model" to be redrawn whole. */
function depthBands(art, mockup, n, sky, seed) {
  const dfile = path.join(art, 'depth.png');
  if (!fs.existsSync(dfile)) {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-depth-')), src = path.join(work, 'mockup.png');
    fs.copyFileSync(mockup, src); execFileSync(DEPTH, ['--image-path', src], { cwd: work, stdio: 'ignore' });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(work, 'mockup_depth.png'), '-pix_fmt', 'rgb24', dfile]);   // 8-bit, for our decoder
    fs.rmSync(work, { recursive: true, force: true });
  }
  const D = decodePNG(fs.readFileSync(dfile)), d = new Float32Array(D.w * D.h);
  for (let i = 0; i < d.length; i++) d[i] = D.px[i * 4] / 255;   // brighter is nearer
  const SK = sky ? skyMask(art, mockup, seed) : null;
  if (SK && (SK.w !== D.w || SK.h !== D.h)) throw new Error(`the sky mask is ${SK.w}x${SK.h} but the depth map is ${D.w}x${D.h}`);
  const isSky = i => SK ? SK.m[i] === 1 : false;
  // 1-D k-means over the depths outside the sky, k = layers, from evenly spaced starts
  const k = n; let C = Array.from({ length: k }, (_, j) => (j + .5) / k);
  for (let it = 0; it < 30; it++) { const S = C.map(() => [0, 0]);
    for (let i = 0; i < d.length; i += 3) { if (isSky(i)) continue; let b = 0; for (let c = 1; c < k; c++) if (Math.abs(d[i] - C[c]) < Math.abs(d[i] - C[b])) b = c; S[b][0] += d[i]; S[b][1]++; }
    C = C.map((c, j) => S[j][1] ? S[j][0] / S[j][1] : c).sort((a, b) => a - b); }
  const band = new Int8Array(d.length);
  for (let i = 0; i < d.length; i++) { if (isSky(i)) { band[i] = -1; continue; } let b = 0; for (let c = 1; c < k; c++) if (Math.abs(d[i] - C[c]) < Math.abs(d[i] - C[b])) b = c; band[i] = b; }
  // clean the bands: each pixel takes the most common band in its 7x7 neighbourhood, twice
  for (let pass = 0; pass < 2; pass++) { const src = band.slice();
    for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) { const cnt = new Int16Array(k + 1);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && xx >= 0 && yy < D.h && xx < D.w) cnt[src[yy * D.w + xx] + 1]++; }
      let b = 0; for (let c = 1; c <= k; c++) if (cnt[c] > cnt[b]) b = c; band[y * D.w + x] = b - 1; } }
  // the horizon: the lowest the sky comes down anywhere (the sky is one connected region, so there are no stray specks),
  // so the hidden half of the sky's wheel never shows in a gap between towers or a valley between peaks
  const low = []; for (let x = 0; x < D.w; x += 4) { let y = -1; for (let yy = 0; yy < D.h; yy++) if (band[yy * D.w + x] === -1) y = yy; if (y >= 0) low.push(y); }
  low.sort((a, b) => a - b);
  return { w: D.w, h: D.h, band, centres: C, horizon: sky && low.length ? low[low.length - 1] : null };
}

function layersFrom(args, { BOOKS }) {
  const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
  const [slug, scene] = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--')));
  if (!slug || !scene) throw new Error('usage: picture-book layers-from <slug> <scene> [--redo id,id]');
  const art = path.join(BOOKS, slug, 'art', scene), spec = JSON.parse(fs.readFileSync(path.join(art, 'layers.json'), 'utf8'));
  const redo = (opt('redo') || '').split(',').filter(Boolean), mockup = path.join(art, spec.mockup);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), `pb-layers-from-${scene}-`)), sheets = [];
  const byDepth = spec.layers.filter(L => (L.split || spec.split || 'depth') === 'depth' && L.split !== 'piece');
  const DB = byDepth.length ? depthBands(art, mockup, byDepth.length, spec.sky !== false, spec.skySeed ?? 7) : null;
  if (DB) { // what each band holds, as a share of the frame: check_scene.py reads this
    const share = j => DB.band.reduce((a, b) => a + (b === j ? 1 : 0), 0) / DB.band.length;
    const report = { sky: +share(-1).toFixed(3), layers: Object.fromEntries(byDepth.map((L, j) => [L.id, +share(j).toFixed(3)])), centres: DB.centres.map(c => +c.toFixed(3)) };
    fs.writeFileSync(path.join(art, 'bands.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`depth bands at ${report.centres.join(', ')} far to near; sky ${(report.sky * 100).toFixed(0)}%, ${byDepth.map(L => `${L.id} ${(report.layers[L.id] * 100).toFixed(0)}%`).join(', ')}`); }
  const moves = [];   // walks, as move functions for the scene's clocks
  for (const L of spec.layers) {
    if (L.split === 'piece') {   // a ready-made cut-out (keyed, transparent), stood on the stage by its feet: at = [centre x, feet y, width]
      const img = decodePNG(fs.readFileSync(path.join(art, L.file))), { w, h } = img, [cx, feet, width] = L.at, k = width / w;
      const tx = cx - width / 2, ty = feet - h * k;
      const t = trace(Uint8Array.from({ length: w * h }, (_, i) => img.px[i * 4 + 3] > 128 ? 1 : 0), w, h, work, L.id), main = papers(img, 3).colours[0];
      const svg = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(5)})"><g transform="${t.tf}">${t.ds.map(d => `<path d="${d}" fill="${main}"/>`).join('')}</g></g>`;
      sheets.push({ id: L.id, z: L.z, svg, ...(L.torn ? { torn: L.torn } : {}), print: { file: path.relative(path.join(BOOKS, slug), path.join(art, L.file)), tx, ty, sx: k, sy: k, w, h } });
      if (L.walk) {   // across the stage from x `from` to `to` and round again, with a rocking step: one step every `stride` units
        const W = L.walk, steps = Math.max(2, Math.round(Math.abs(W.to - W.from) / (W.stride || 34)));
        moves.push(`${JSON.stringify(L.id)}:{clock:${JSON.stringify(W.clock || 'herd')},speed:${W.speed ?? 1},steps:96,move:c=>{const u=(c+${W.phase ?? 0})%1;`
          + `return {dx:${W.from}+(${W.to - W.from})*u-${cx},dy:-${W.bob ?? 2}*Math.abs(Math.sin(u*${steps}*Math.PI)),rot:${W.rock ?? 1}*Math.sin(u*${steps}*2*Math.PI)}}}`);
      }
      console.log(`${L.id}: a piece, ${Math.round(width)} wide, feet at ${feet}${L.walk ? ', walking' : ''}`);
      continue;
    }
    if (DB && byDepth.includes(L)) {   // a band of the mockup, in place
      const j = byDepth.indexOf(L), M = decodePNG(fs.readFileSync(mockup)), w = M.w, h = M.h, k = 800 / w;
      if (DB.w !== w || DB.h !== h) throw new Error(`depth map is ${DB.w}x${DB.h} but the mockup is ${w}x${h}`);
      const img = { w, h, px: Buffer.from(M.px) }; let fill = false;
      for (let i = 0; i < w * h; i++) { const on = DB.band[i] >= j; img.px[i * 4 + 3] = on ? 255 : 0; if (DB.band[i] === j) fill = true; }   // on under every nearer band
      if (!fill) { console.log(`${L.id}: empty band, skipped`); continue; }
      const { order, colours } = papers(img, 3), main = colours[order[0]];
      const t = trace(Uint8Array.from({ length: w * h }, (_, i) => img.px[i * 4 + 3] ? 1 : 0), w, h, work, L.id);
      let svg = `<g transform="scale(${k.toFixed(5)})"><g transform="${t.tf}">${t.ds.map(dd => `<path d="${dd}" fill="${main}"/>`).join('')}</g></g>`;
      if (L.ground) svg += `<path d="M-400,${(h * k - 2).toFixed(1)}L1200,${(h * k - 2).toFixed(1)}L1200,760L-400,760Z" fill="${main}"/>`;   // and on below the frame
      const cut = path.join(art, L.id + '-cut.png'); fs.writeFileSync(cut, encodePNG(img));
      // no white core on a depth band's tear unless asked: its cuts can cross one continuous surface (a river), where a pale rim reads as a seam
      sheets.push({ id: L.id, z: L.z, svg, ...(L.torn ? { torn: L.torn, rim: L.rim ?? false } : {}), print: { file: path.relative(path.join(BOOKS, slug), cut), tx: 0, ty: 0, sx: k, sy: k, w, h } });
      console.log(`${L.id}: depth band ${j + 1}, outline in ${t.ds.length} piece(s), printed in place`);
      continue;
    }
    const raw = path.join(art, L.id + '.png');
    if (!fs.existsSync(raw) || redo.includes(L.id)) { process.stdout.write(`${L.id}: asking the model… `); isolate(mockup, L.what, L.seed ?? spec.seed ?? 7, raw); }
    else process.stdout.write(`${L.id}: `);
    const img = keyLayer(decodePNG(fs.readFileSync(raw)), { fillDown: !!L.ground }), { w, h, px } = img;
    const bare = L.ground ? keyLayer(decodePNG(fs.readFileSync(raw)), { fillDown: false }) : img;   // as painted, to find it in the mockup
    // the layer's outline, and its box in the picture
    let bx0 = w, by0 = h, bx1 = 0, by1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 128) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    const { order, colours } = papers(img, 3), main = colours[order[0]];
    // where it goes: `place` if given, else where it is found in the mockup (stage = mockup scaled to 800 wide)
    let place = L.place;
    if (!place) { let ax0 = w, ay0 = h, ax1 = 0, ay1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bare.px[(y * w + x) * 4 + 3] > 128) { if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y; }
      const cut = { w: ax1 - ax0 + 1, h: ay1 - ay0 + 1, px: Buffer.alloc((ax1 - ax0 + 1) * (ay1 - ay0 + 1) * 4) };
      for (let y = 0; y < cut.h; y++) bare.px.copy(cut.px, y * cut.w * 4, ((y + ay0) * w + ax0) * 4, ((y + ay0) * w + ax1 + 1) * 4);
      const mock = decodePNG(fs.readFileSync(mockup)), at = locate(mock, cut), k = 800 / mock.w;
      // a ground layer keeps its found height and runs past both sides of the frame; its bottom is where its paper ends as painted
      const floor = (at.y + at.h) * k + (L.ground ? (by1 - ay1) * (at.h / cut.h) * k : 0);
      place = L.ground ? [-30, at.y * k, 830, floor] : [at.x * k, at.y * k, (at.x + at.w) * k, floor];
      place = place.map(v => Math.round(v));
      process.stdout.write(`found at [${place.join(', ')}] (fit ${at.score.toFixed(0)}), `);
    }
    // fit inside the box, bottom on its floor; a ground layer is stretched to the box's full width
    const [x0, y0, x1, y1] = place, bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    const sy = Math.min((y1 - y0) / bh, L.ground ? 1e9 : (x1 - x0) / bw), sx = L.ground ? (x1 - x0) / bw : sy;
    const tx = L.ground ? x0 - bx0 * sx : (x0 + x1) / 2 - (bx0 + bw / 2) * sx, ty = y1 - (by1 + 1) * sy;
    const t = trace(Uint8Array.from({ length: w * h }, (_, i) => px[i * 4 + 3] > 128 ? 1 : 0), w, h, work, L.id);
    let svg = `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${sx.toFixed(5)},${sy.toFixed(5)})"><g transform="${t.tf}">${t.ds.map(d => `<path d="${d}" fill="${main}"/>`).join('')}</g></g>`;
    if (L.ground) svg += `<path d="M-400,${(y1 - 2).toFixed(1)}L1200,${(y1 - 2).toFixed(1)}L1200,760L-400,760Z" fill="${colours[order[0]]}"/>`;   // and on below the frame
    const cut = path.join(art, L.id + '-cut.png'); fs.writeFileSync(cut, encodePNG(img));
    sheets.push({ id: L.id, z: L.z, svg, ...(L.torn ? { torn: L.torn } : {}),
      print: { file: path.relative(path.join(BOOKS, slug), cut), tx, ty, sx, sy, w, h } });
    console.log(`outline in ${t.ds.length} piece(s), printed with the painting, ${Math.round(bw * sx)}×${Math.round(bh * sy)} on stage`);
  }
  // the data: the sheets, and the scene on the day sky (skyScene in engine/runtime/sky.js)
  const BASE = scene.toUpperCase().replace(/[^A-Z0-9]+/g, '_'), NAME = BASE + '_SHEETS', out = path.join(BOOKS, slug, 'data', scene + '.js');
  const horizon = spec.scene?.horizon ?? (DB && DB.horizon !== null ? Math.round(DB.horizon * 800 / DB.w) : 300);
  const opts = { horizon, ...(spec.scene || {}) };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `/* generated by \`picture-book layers-from ${slug} ${scene}\` from art/${scene}/layers.json: do not edit by hand */\n`
    + `const ${NAME}=${JSON.stringify(sheets)};\n`
    + `const ${BASE}=skyScene({...${JSON.stringify(opts)},sheets:${NAME}${moves.length ? `,moves:{${moves.join(',')}}` : ''}});\n`);
  // the page, the first time: draws the scene on its layer bake (or plays it flat), and carries its render spec
  const page = path.join(BOOKS, slug, 'pages', scene); let made = '';
  if (!fs.existsSync(page)) {
    fs.mkdirSync(page, { recursive: true });
    const P = spec.page || {};
    fs.writeFileSync(path.join(page, 'lines.js'), `({\n  cap: ${JSON.stringify(P.cap || scene)},\n  hint: ${JSON.stringify(P.hint || 'The clouds drift by.')},\n})\n`);
    fs.writeFileSync(path.join(page, 'scene.js'), `({\n  bg: '#efe8da',\n  draw(S){return ${BASE}.draw(${JSON.stringify(scene)})},\n  blender: ${BASE}.blender,\n})\n`);
    const cut = path.join(BOOKS, slug, 'cut.js'); fs.writeFileSync(cut, fs.readFileSync(cut, 'utf8').replace(/\]\)\s*$/, `  '${scene}',\n])\n`));
    made = `; new page pages/${scene}, added to cut.js`;
  }
  fs.rmSync(work, { recursive: true, force: true });
  return `${path.relative(process.cwd(), out)}  ${sheets.length} sheets as ${NAME}, scene ${BASE} (horizon ${horizon})${made}`;
}
module.exports = { layersFrom };
