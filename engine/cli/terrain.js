// Terrain for a paper world: a park's elevation, from public terrain tiles, as a data file the world page reads.
//   node engine/cli/terrain.js <slug> <park>
// Reads books/<slug>/art/<park>/park.json:
//   { "name": "Yellowstone", "bbox": [south, west, north, east], "zoom": 11, "grid": 220,
//     "landmarks": [{ "name": "Old Faithful", "lat": 44.46047, "lon": -110.82814, "source": "..." }] }
// Source: AWS Open Data "Terrain Tiles" (Tilezen/Joerd), Terrarium PNG, https://registry.opendata.aws/terrain-tiles/.
// metres = R*256 + G + B/256 - 32768. In the US the data is USGS 3DEP, public domain. Attribution: "United States 3DEP
// (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey."
// The tiles are fetched once into art/<park>/tiles/ and pinned in tiles.json (ETag, Last-Modified, SHA-256, access date):
// the source has no version number, so the manifest is the version. A re-run uses the cached tiles and checks their hashes.
// Writes books/<slug>/data/<park>-terrain.js: const <PARK>_TERRAIN = terrainFrom(...) (heights, km size) and <PARK>_PLACES.
'use strict';
const fs = require('fs'), path = require('path'), https = require('https'), crypto = require('crypto');
const { decodePNG } = require('./sprite.js');
const BOOKS = path.join(__dirname, '../../books');
const URL = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;

const tileX = (lon, z) => (lon + 180) / 360 * 2 ** z;
const tileY = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z; };

function get(url) {
  return new Promise((ok, no) => https.get(url, res => {
    if (res.statusCode !== 200) { res.resume(); return no(new Error(`${url}: HTTP ${res.statusCode}`)); }
    const parts = []; res.on('data', d => parts.push(d)); res.on('end', () => ok({ body: Buffer.concat(parts), etag: (res.headers.etag || '').replace(/"/g, ''), modified: res.headers['last-modified'] || '' }));
  }).on('error', no));
}

async function terrain(slug, park) {
  const art = path.join(BOOKS, slug, 'art', park), P = JSON.parse(fs.readFileSync(path.join(art, 'park.json'), 'utf8'));
  const [S, Wd, N, E] = P.bbox, z = P.zoom || 11, dir = path.join(art, 'tiles'), manFile = path.join(art, 'tiles.json');
  fs.mkdirSync(dir, { recursive: true });
  const man = fs.existsSync(manFile) ? JSON.parse(fs.readFileSync(manFile, 'utf8')) : { source: 'https://registry.opendata.aws/terrain-tiles/', format: 'terrarium', zoom: z, tiles: {} };
  const x0 = Math.floor(tileX(Wd, z)), x1 = Math.floor(tileX(E, z)), y0 = Math.floor(tileY(N, z)), y1 = Math.floor(tileY(S, z));
  const tiles = {};
  let fetched = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const key = `${z}/${x}/${y}`, file = path.join(dir, `${z}-${x}-${y}.png`);
    if (!fs.existsSync(file)) {
      const r = await get(URL(z, x, y)); fs.writeFileSync(file, r.body); fetched++;
      man.tiles[key] = { url: URL(z, x, y), etag: r.etag, lastModified: r.modified, sha256: crypto.createHash('sha256').update(r.body).digest('hex'), bytes: r.body.length, accessed: new Date().toISOString().slice(0, 10) };
    } else if (man.tiles[key] && crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== man.tiles[key].sha256) throw new Error(`${file} does not match its pinned SHA-256`);
    tiles[key] = decodePNG(fs.readFileSync(file));
  }
  fs.writeFileSync(manFile, JSON.stringify(man, null, 2) + '\n');
  // sample the box into a grid: the grid's cells are square on the ground, `grid` across the wider side
  const latc = (S + N) / 2, lonc = (Wd + E) / 2, kmX = (E - Wd) * 111.32 * Math.cos(latc * Math.PI / 180), kmZ = (N - S) * 110.57;
  const w = kmX >= kmZ ? P.grid : Math.round(P.grid * kmX / kmZ), h = kmX >= kmZ ? Math.round(P.grid * kmZ / kmX) : P.grid;
  const at = (gx, gy) => { const t = tiles[`${z}/${Math.floor(gx / 256)}/${Math.floor(gy / 256)}`]; const px = Math.floor(gx) % 256, py = Math.floor(gy) % 256, i = (py * 256 + px) * 4;
    return t.px[i] * 256 + t.px[i + 1] + t.px[i + 2] / 256 - 32768; };
  const H = new Int16Array(w * h); let lo = 1e9, hi = -1e9;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const lat = N - (j + .5) / h * (N - S), lon = Wd + (i + .5) / w * (E - Wd), gx = tileX(lon, z) * 256, gy = tileY(lat, z) * 256;
    const fx = gx - Math.floor(gx), fy = gy - Math.floor(gy);   // bilinear between the four nearest pixels
    const m = at(gx, gy) * (1 - fx) * (1 - fy) + at(gx + 1, gy) * fx * (1 - fy) + at(gx, gy + 1) * (1 - fx) * fy + at(gx + 1, gy + 1) * fx * fy;
    H[j * w + i] = Math.round(m); lo = Math.min(lo, m); hi = Math.max(hi, m);
  }
  const places = (P.landmarks || []).map(L => ({ name: L.name, x: +((L.lon - lonc) * 111.32 * Math.cos(latc * Math.PI / 180)).toFixed(2), z: +((latc - L.lat) * 110.57).toFixed(2) }));
  const NAME = park.toUpperCase().replace(/[^A-Z0-9]+/g, '_'), out = path.join(BOOKS, slug, 'data', `${park}-terrain.js`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `/* generated by \`node engine/cli/terrain.js ${slug} ${park}\` from art/${park}/park.json and the tiles pinned in art/${park}/tiles.json.\n`
    + `   Elevation: AWS Terrain Tiles (Terrarium, zoom ${z}); United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. */\n`
    + `const ${NAME}_TERRAIN=terrainFrom(${w},${h},[${kmX.toFixed(2)},${kmZ.toFixed(2)}],'${Buffer.from(H.buffer).toString('base64')}');\n`
    + `const ${NAME}_PLACES=${JSON.stringify(places)};\n`);
  return `${path.relative(process.cwd(), out)}  ${w}×${h} cells over ${kmX.toFixed(0)}×${kmZ.toFixed(0)} km, ${Math.round(lo)}–${Math.round(hi)} m; ${Object.keys(tiles).length} tiles (${fetched} fetched)`;
}
if (require.main === module) {
  const [slug, park] = process.argv.slice(2);
  if (!slug || !park) { console.error('usage: node engine/cli/terrain.js <slug> <park>'); process.exit(2); }
  terrain(slug, park).then(console.log, e => { console.error('error:', e.message); process.exit(1); });
}
module.exports = { terrain };
