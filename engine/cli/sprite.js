// Sprites: turn a photo of a character on a green screen into a trimmed, transparent PNG for an image cast.
//   node engine/cli/picture-book.js sprite <cast> <name> <image> [--height 560] [--layer]
// --layer: a scenery layer on a flat backdrop of any saturated hue, kept full frame and filled down to the bottom edge (see keyLayer).
// Writes engine/runtime/casts/<cast>/<name>.png and records its size in engine/runtime/casts/<cast>/sprites.json.
// Plain Node: PNG is decoded and encoded here; any other format is converted to PNG first with macOS `sips`.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), os = require('os'), { execFileSync } = require('child_process');

/* ---------- PNG in and out (8-bit RGB or RGBA, not interlaced) ---------- */
function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let p = 8, w, h, depth, type, inter, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), kind = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (kind === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; type = data[9]; inter = data[12]; }
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || (type !== 2 && type !== 6) || inter) throw new Error(`unsupported PNG (depth ${depth}, colour type ${type}, interlace ${inter}); save it as 8-bit RGB or RGBA`);
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride), q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++], line = Buffer.from(raw.subarray(q, q + stride)); q += stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      const pr = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : (() => { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; })();
      line[i] = (line[i] + pr) & 255;
    }
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, s = x * bpp; out[o] = line[s]; out[o + 1] = line[s + 1]; out[o + 2] = line[s + 2]; out[o + 3] = bpp === 4 ? line[s + 3] : 255; }
    prev = line;
  }
  return { w, h, px: out };
}
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(kind, data) { const l = Buffer.alloc(4), k = Buffer.from(kind, 'ascii'), c = Buffer.alloc(4); l.writeUInt32BE(data.length); c.writeUInt32BE(crc32(Buffer.concat([k, data]))); return Buffer.concat([l, k, data, c]); }
function encodePNG({ w, h, px }) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------- green screen out ---------- */
// How green a pixel is: green minus the larger of red and blue. The backdrop (and its shadows) score high;
// yarn, eyes and cream muzzles score near zero or below. Between the two thresholds the edge fades.
function keyGreen(img) {
  const { w, h, px } = img, gd = i => px[i + 1] - Math.max(px[i], px[i + 2]);
  const border = [];
  for (let x = 0; x < w; x += 4) { border.push(gd(x * 4), gd(((h - 1) * w + x) * 4)); }
  for (let y = 0; y < h; y += 4) { border.push(gd(y * w * 4), gd((y * w + w - 1) * 4)); }
  border.sort((a, b) => a - b);
  const bg = border[border.length >> 1];
  if (bg < 40) throw new Error(`the border is not green enough to key (greenness ${bg}); shoot on a pure green background`);
  // the backdrop colour itself: the average of border pixels that are clearly backdrop
  let br = 0, bgg = 0, bb = 0, bn = 0;
  for (let x = 0; x < w; x += 2) for (const y of [0, 1, h - 2, h - 1]) { const i = (y * w + x) * 4; if (gd(i) > bg * .7) { br += px[i]; bgg += px[i + 1]; bb += px[i + 2]; bn++; } }
  const BG = [br / bn, bgg / bn, bb / bn];
  // Key on hue and saturation. The backdrop is one hue, very saturated, at every brightness (its shadows too);
  // green yarn is the same family of hue but much less saturated, so it stays.
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0;
    if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60 < 0 ? hh * 60 + 360 : hh * 60, mx ? d / mx : 0, mx / 255]; };
  const [HB, SB] = hsv(...BG), AL = new Float32Array(w * h);
  const ramp = (v, a, b) => v <= a ? 1 : v >= b ? 0 : (b - v) / (b - a);     // 1 at a, 0 at b
  for (let k = 0; k < w * h; k++) { const i = k * 4, [hh, ss, vv] = hsv(px[i], px[i + 1], px[i + 2]);
    let bgness;
    if (vv < .16) bgness = gd(i) > 6 ? 1 : 0;                                   // too dark for hue: backdrop if still greenish
    else bgness = ramp(Math.abs(hh - HB), 14, 30) * (1 - ramp(ss, SB * .8, SB * .93));
    AL[k] = 1 - bgness; }
  // Only backdrop connected to the edge of the photo is removed: flood in from the border through
  // anything not fully opaque. Green light bouncing onto the doll (a cream muzzle, say) is left alone.
  const seen = new Uint8Array(w * h), stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) { const k = stack.pop(); if (seen[k] || AL[k] >= .995) continue; seen[k] = 1;
    const x = k % w; if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1); if (k >= w) stack.push(k - w); if (k < w * (h - 1)) stack.push(k + w); }
  // Backdrop enclosed by the doll (the gap between two legs) is not reached from the edge. A large enough
  // patch of pure backdrop is removed anyway; small ones are more likely green light on the yarn.
  const comp = new Uint8Array(w * h);
  for (let k0 = 0; k0 < w * h; k0++) { if (seen[k0] || comp[k0] || AL[k0] > .05) continue;
    const cells = [], st = [k0]; comp[k0] = 1;
    while (st.length) { const k = st.pop(); cells.push(k); const x = k % w;
      for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (n >= 0 && n < w * h && !comp[n] && !seen[n] && AL[n] <= .05) { comp[n] = 1; st.push(n); } }
    if (cells.length > w * h / 2000) for (const k of cells) { seen[k] = 1;   // grow it through its soft edge too
      const x = k % w; for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (n >= 0 && n < w * h && AL[n] < .995) seen[n] = 1; } }
  for (let k = 0; k < w * h; k++) if (!seen[k]) AL[k] = 1;
  for (let i = 0; i < px.length; i += 4) {
    const a = AL[i >> 2];
    if (a > 0 && a < 1) for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(255, (px[i + c] - (1 - a) * BG[c]) / a));   // unmix the backdrop from edge pixels
    px[i + 3] = Math.round(px[i + 3] * a * a);                                     // a squared: the edge pulls in a little
    if (a < 1) { const g2 = px[i + 1] - Math.max(px[i], px[i + 2]); if (g2 > 4) px[i + 1] = Math.max(px[i], px[i + 2]) + 4; }   // despill edges only
  }
  // keep the doll: the largest connected piece, and any other piece at least a tenth its size; drop specks
  { const lab = new Int32Array(w * h), sizes = [0]; let n = 0;
    for (let k0 = 0; k0 < w * h; k0++) { if (lab[k0] || px[k0 * 4 + 3] < 64) continue; n++; let c = 0; const st = [k0]; lab[k0] = n;
      while (st.length) { const k = st.pop(); c++; const x = k % w;
        for (const m of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * h && !lab[m] && px[m * 4 + 3] >= 64) { lab[m] = n; st.push(m); } }
      sizes.push(c); }
    const big = Math.max(...sizes);
    for (let k = 0; k < w * h; k++) { const l = lab[k]; if (l && sizes[l] < big / 10) px[k * 4 + 3] = 0;
      if (!l && px[k * 4 + 3]) { const x = k % w; let near = 0;    // faint edge pixels stay only beside a kept piece
        for (const m of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * h && lab[m] && sizes[lab[m]] >= big / 10) near = 1;
        if (!near) px[k * 4 + 3] = 0; } } }
  // drop specks: any opaque pixel with fewer than 3 opaque neighbours
  const A = Uint8Array.from({ length: w * h }, (_, k) => px[k * 4 + 3]);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x; if (!A[k]) continue;
    let n = 0; for (const d of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) if (A[k + d] > 127) n++;
    if (n < 3) px[k * 4 + 3] = 0;
  }
  return img;
}
/* ---------- scenery layers ---------- */
// A generated scenery layer: paper on a flat, saturated backdrop of any hue (magenta keeps clear of greens and browns).
// The backdrop colour is read from the top edge, since the layer's own ground runs along the bottom. A layer is a
// complete sheet, so it is not trimmed, and each column is filled down from its lowest paper to the bottom edge:
// a band that stops short in the picture still continues behind the layers in front of it.
// A picture with no saturated backdrop (the far wall of a scene) is kept whole.
function keyLayer(img, { fillDown = true } = {}) {
  const { w, h, px } = img;
  const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hh = 0;
    if (d) hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60 < 0 ? hh * 60 + 360 : hh * 60, mx ? d / mx : 0, mx / 255]; };
  const top = []; for (let x = 0; x < w; x += 2) for (const y of [0, 1, 2]) top.push((y * w + x) * 4);
  for (let y = 0; y < h / 3; y += 2) top.push(y * w * 4, (y * w + w - 1) * 4);
  const med = c => { const v = top.map(i => px[i + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const BG = [med(0), med(1), med(2)], [HB, SB] = hsv(...BG);
  if (SB < .45) return img;                                                    // no backdrop: a whole sheet
  const ramp = (v, a, b) => v <= a ? 1 : v >= b ? 0 : (b - v) / (b - a), hd = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 360 - d); };
  const AL = new Float32Array(w * h);
  for (let k = 0; k < w * h; k++) { const i = k * 4, [hh, ss, vv] = hsv(px[i], px[i + 1], px[i + 2]);
    AL[k] = vv < .1 ? 0 : 1 - ramp(hd(hh, HB), 16, 34) * (1 - ramp(ss, SB * .45, SB * .7)); }
  // backdrop reached from the top or sides goes; enclosed patches of clear backdrop (gaps in a fern) go too
  const seen = new Uint8Array(w * h), stack = [];
  for (let x = 0; x < w; x++) stack.push(x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) { const k = stack.pop(); if (seen[k] || AL[k] >= .995) continue; seen[k] = 1;
    const x = k % w; if (x > 0) stack.push(k - 1); if (x < w - 1) stack.push(k + 1); if (k >= w) stack.push(k - w); if (k < w * (h - 1)) stack.push(k + w); }
  for (let k0 = 0; k0 < w * h; k0++) { if (seen[k0] || AL[k0] > .05) continue;
    const cells = [], st = [k0]; seen[k0] = 2;
    while (st.length) { const k = st.pop(); cells.push(k); const x = k % w;
      for (const m of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * h && !seen[m] && AL[m] < .995) { seen[m] = 2; st.push(m); } }
    if (cells.length < 40) for (const k of cells) seen[k] = 0; }
  for (let k = 0; k < w * h; k++) { const i = k * 4, a = seen[k] ? AL[k] : 1;
    if (a > 0 && a < 1) for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(255, (px[i + c] - (1 - a) * BG[c]) / a));   // unmix the backdrop from edge pixels
    const spill = Math.min(px[i], px[i + 2]) - px[i + 1];                                                                      // magenta-ish light on paper edges
    if (a > 0 && spill > 0 && hd(hsv(px[i], px[i + 1], px[i + 2])[0], HB) < 40) { px[i] -= spill; px[i + 2] -= spill; }
    px[i + 3] = Math.round(a * 255); }
  // fill down: below its lowest solid paper, each column repeats the strip of paper just above it, so the grain carries on
  if (fillDown) for (let x = 0; x < w; x++) { let yb = -1; for (let y = h - 1; y >= 0; y--) if (px[(y * w + x) * 4 + 3] > 230) { yb = y; break; }
    if (yb < 0 || yb === h - 1) continue;
    for (let y = yb + 1; y < h; y++) { const s = (Math.max(0, yb - 6 - (y - yb - 1) % 24) * w + x) * 4, i = (y * w + x) * 4;
      px[i] = px[s]; px[i + 1] = px[s + 1]; px[i + 2] = px[s + 2]; px[i + 3] = 255; } }
  return img;
}
function trim(img, pad = 4) {
  const { w, h, px } = img; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error('nothing left after removing the green');
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) px.copy(out, y * W * 4, ((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + W) * 4);
  return { w: W, h: H, px: out };
}
// Area-average downscale with premultiplied alpha, so edges do not pick up dark halos.
function scaleTo(img, H) {
  if (img.h <= H) return img;
  const k = img.h / H, W = Math.max(1, Math.round(img.w / k)), out = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx0 = x * k, sx1 = (x + 1) * k, sy0 = y * k, sy1 = (y + 1) * k; let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let sy = Math.floor(sy0); sy < Math.min(img.h, Math.ceil(sy1)); sy++) for (let sx = Math.floor(sx0); sx < Math.min(img.w, Math.ceil(sx1)); sx++) {
      const i = (sy * img.w + sx) * 4, al = img.px[i + 3] / 255; r += img.px[i] * al; g += img.px[i + 1] * al; b += img.px[i + 2] * al; a += al; n++;
    }
    const o = (y * W + x) * 4; out[o] = a ? r / a : 0; out[o + 1] = a ? g / a : 0; out[o + 2] = a ? b / a : 0; out[o + 3] = Math.round(a / n * 255);
  }
  return { w: W, h: H, px: out };
}

function sprite(args, CASTS_DIR) {
  const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
  const [cast, name, src] = args.filter((a, i) => !a.startsWith('--') && !(i && args[i - 1].startsWith('--') && args[i - 1] !== '--layer'));
  if (!cast || !name || !src) throw new Error('usage: picture-book sprite <cast> <name> <image> [--height 560] [--layer]');
  if (!/^[a-z0-9-]+$/.test(cast) || !/^[a-z0-9-]+$/.test(name)) throw new Error('cast and sprite names are lowercase words joined by dashes');
  let png = src;
  if (!/\.png$/i.test(src)) {
    png = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pb-sprite-')), 'in.png');
    execFileSync('sips', ['-s', 'format', 'png', src, '--out', png], { stdio: 'ignore' });
  }
  const raw = decodePNG(fs.readFileSync(png)), layer = args.includes('--layer');
  const img = layer ? scaleTo(keyLayer(raw), +(opt('height') || raw.h)) : scaleTo(trim(keyGreen(raw)), +(opt('height') || 560));
  const dir = path.join(CASTS_DIR, cast), file = path.join(dir, name + '.png'), man = path.join(dir, 'sprites.json');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, encodePNG(img));
  const m = fs.existsSync(man) ? JSON.parse(fs.readFileSync(man, 'utf8')) : {};
  m[name] = { w: img.w, h: img.h };
  fs.writeFileSync(man, JSON.stringify(Object.fromEntries(Object.entries(m).sort()), null, 2) + '\n');
  return `${path.relative(process.cwd(), file)}  ${img.w}×${img.h}`;
}
module.exports = { sprite, decodePNG, encodePNG, keyLayer };
