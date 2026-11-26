# Rendering a page as a real paper diorama

A page can be rendered in Blender as cut card standing at real depths, under real light. The drawing stays the
source: each sheet is the SVG the page already draws, so the composition, colours and shapes are the ones in code.
What Blender adds is what flat SVG fakes: shadows that fall on the sheet behind, creases that turn from the light,
vellum mist between layers, paper tooth, and light that moves.

```sh
node engine/cli/picture-book.js render <slug> <page> --still 0.5   # one frame to out/render-<slug>-<page>.png
node engine/cli/picture-book.js render <slug> <page>                # every frame, into books/<slug>/renders/<page>/
```

Needs Blender (`brew install --cask blender`) and ffmpeg for loops. A 1200×750 frame takes about 5 seconds on an
M-series GPU at 48–64 samples.

## The spec

`scene.js` gets a `blender` object beside `draw`:

```js
blender: {
  frames: 72,            // how many frames; t runs 0..1 across them
  play: 'loop',          // optional: render a looping video that plays by itself (t runs 0..1 and wraps)
  fps: 12,               // for loops
  size: [1200, 750], lens: 200, focus: 4.6, samples: 64,   // focus: the depth (cm) that exactly fills the frame
  sheets: () => [{ id: 'sky', z: 0, svg: '...' }, { id: 'wheel', z: .7, svg: '...', pivot: [400, 300] }],
  mist: [{ z: 1.8, alpha: .3, color: '#eef2ec' }],          // vellum sheets between layers
  frame: t => ({
    sheets: { wheel: { rot: t * 360 }, surf: { dx: 0, dy: -20 } },          // stage units and degrees
    lights: [{ x: -40, y: -110, z: 32, energy: 1, color: '#fff2dc', size: 12 }],   // stage x, y; z and size in cm
    world: { color: '#9eadb8', strength: .25 },                             // the room's light
    paint: { '#9fd0ee': { color: '#111933', glow: .2, alpha: 1 } },        // repaint a paper colour everywhere
    camera: { dx: 0, dy: 0 },
  }),
}
```

- **Sheets** are drawn with the book's own helpers (`cut`, `folded`, `ridgeD`...). A `folded()` sheet is creased in
  Blender at its fold rather than painted in two colours. Multi-part paths are split into one piece per part.
  Draw sheets without `transform`s; motion belongs in `frame(t)`. Every sheet is complete and runs past the frame
  (see the layered-scenes rule), because sheets move.
- **Depth** is in centimetres from the back wall. The stage is about 23 cm wide, so 1–2 cm between layers reads as
  a real diorama. Card is 0.4 mm thick.
- **Paint** is keyed by the fill colour as written in the SVG, so give anything that changes colour (a sky, stars, a
  lamp) its own hex. `glow` makes a paper emit its colour (a backlit sky, the sun, a lit window); `alpha` fades it.
- **Paper**: `paper: 'watercolour'` paints every sheet with real watercolour washes (`engine/cli/blender/textures/`,
  grey, multiplied into the sheet's colour, varied piece by piece); the default is plain card.
- **Torn edges**: a sheet with `torn: 0..1` has its outline hand-torn, with a wider, rougher pale copy just behind it
  for the white fibrous core a tear shows (`rim: false` to leave that out, as the sky's bands do). Tearing adds about
  a minute to building the scene, once per render, not per frame. Keep it off thin pieces (glints, stars, rays).
- **Light**: Standard view transform, so an energy of about 1 W at 30 cm gives paper its own colour. More washes out.

## What the page shows

`rendered(page, t)` (in `diorama.js`) draws the nearest frame for t, or the looping video; it returns `''` when the
page has not been rendered, so a page keeps its drawing as a fallback: `rendered('coast') || coastCut(.1)`.
Builds copy `books/<slug>/renders/` to the site; Artifact builds embed it; the editor serves it.

Frames are stepped, never blended: blending two neighbours shows a double image of whatever moved. Render enough
frames that a step is small (the forest walk uses 72 for a 760-unit pan).

Examples: `books/studies/pages/old-growth/` (a walk on a slider) and `books/studies/pages/coast/` (a day on a loop).

## A day's sky, for any scene

`engine/runtime/sky.js` is the back of a stage for any outdoor scene, built as a paper theatre would build it:

- **the scroll**: a long backlit strip of cut bands, one day long, cranked steadily down behind the horizon. The band
  at the horizon is the hour; the window shows a little of the hour to come above it, so dusk darkens from the top
  while the gold lingers low, and dawn blues from the top while the horizon is still pink. Stars cut into the night
  section set behind the scene. Nothing is repainted; the strip just moves.
- **the wheel**: the sun and the moon at opposite ends of one wheel turning on a pivot at the horizon.
- **clouds**: two tiled sheets drifting sideways, the nearer faster, a whole number of tiles a day.
- **light**: a key light that follows the sun, warm when low, and a cool moonlight.

```js
const SKY = daySky({ horizon: 300 });     // options: pivot, R (wheel radius), scroll, keys (colour by hour), clouds, stars, glow
sheets: () => [...SKY.sheets(), ...myForegroundSheets],      // mine must cover everything below the horizon
frame: t => mergeFrames(SKY.frame(t), myMoves(t)),
draw(S) { return rendered('my-page') || liveScene(sheets(), frame, { veil: t => .6 * SKY.night(t) }); }
```

`SKY.sun(t)`, `SKY.moon(t)` (`{x, y, up}`), `SKY.day(t)`, `SKY.night(t)`, `SKY.low(t)` and `SKY.colorAt(t)` let a scene
hang its own effects on the hour: the coast uses them for the reflections on the water and the lighthouse lamp.
The sky's sheets use depths 0–1 cm, so a scene's sheets start at about 1.1.

`liveScene` plays any scene with a blender spec as CSS keyframes, so a page moves before it is rendered.

## Live layers on their own clocks

Instead of baking whole frames, a page can bake each sheet on its own and let the browser put them together, each
moving on a clock of its own: the clouds drift and the sea keeps its cadence while the day holds still, or turns slowly.

```sh
node engine/cli/picture-book.js render <slug> <page> --layers             # every sheet, into books/<slug>/renders/<page>-layers/
node engine/cli/picture-book.js render <slug> <page> --layers --only haze  # re-bake one sheet, keep the rest
```

The spec gets `layers` beside `sheets` and `frame`:

```js
layers: {
  hours: [0, .17, .22, .27, .5, .74],     // the hours each lit sheet is baked at; the day clock cross-fades between them
  scale: 1.25,                            // pixels per stage unit
  clocks: { day: { rate: 0, at: .2 }, wind: { rate: 1/90 }, sea: { rate: 1/2.2 } },   // rate: turns a second; at: 0..1
  moves: { surf: { clock: 'sea', move: c => ({ dy: -20 * Math.sin(2 * Math.PI * c) }) },
           cloudsNear: { clock: 'wind', speed: 2, move: c => ({ dx: -c * 1800 }) } },  // also pivot, steps; opacity
  regions: { cloudsNear: [-60, -60, 2660, 300] },   // what of a sheet can come into view as it moves (default: the frame + 60)
  once: { sky: 'glow', wheel: .1 },       // baked once: by its own backlight, or lit at that hour
  shadowless: ['haze'],                   // translucent sheets throw no shadow
}
```

Each sheet is rendered alone, at rest, through a flat camera framing its region, onto transparency, with a shadow
catcher at the depth of the sheet behind, so its own soft shadow is in its picture and travels with it. Moves must be
slides, turns and fades (the layered-scenes rule), and a repeating move must come back to where it began at c = 1.

`renderedLayers(page, spec, clocks)` (diorama.js) composes them as CSS animations. Clocks passed in override the spec's:

```js
draw(S) { return renderedLayers('coast', COAST_LAYERS, { day: { at: .5 } }) || rendered('coast') || coastLive() }  // night
renderedLayers('coast', COAST_LAYERS, { day: { rate: 1/120 } })   // a two-minute day under the same clouds and sea
renderedLayers('coast', COAST_LAYERS, { wind: { rate: 0 }, sea: { rate: 0, at: .3 } })   // everything still
```

`daySky(...).layers` carries the sky's own clocks, moves, regions and once-baked sheets; a scene spreads them into its own.
The coast's 15 layers are 70 pictures, 4.3 MB, about 5½ minutes to bake.

## Worlds: scenes wider than the page

A world is a layer-baked scene with some layers that repeat sideways, so a camera can travel through it
(`engine/runtime/world.js`). The page still shows one frame; the player flies over the whole.

```sh
node engine/cli/picture-book.js render studies hills --layers     # bake (each band is a strip one period + blend wide)
node engine/cli/picture-book.js world studies hills               # site/worlds/studies-hills/index.html
```

- **Tiled layers** repeat every `period` stage units. Draw them periodic: waves with a whole number of cycles per
  period, anything placed modulo the period (`waveY`, and `rollingHills` for the trees). The bake is the strip
  `[0, period + blend]`. Torn edges and washes are not periodic, so the player cross-fades the last `blend` units into
  the first and the seam never shows.
- **Wrapped layers** (the sky's clouds) are already whole tiles; the player only wraps their offset.
- **Parallax** comes from depth: `(eye - front) / (eye - z)`, so the nearest band moves with the camera and the sky
  not at all.
- **Light**: a strip several frames wide needs light that is alike everywhere, so a world's lights are `type: 'sun'`
  (parallel, from where the light stands toward `at`; energy in W/m²). Area lights fall off across the strip and the
  tile would brighten and darken as it scrolls.
- The scene's `world` field carries `{ tiles: {id: {period, blend, parallax}}, wrap: {id: {period, parallax}} }`;
  `playWorld(canvas, page, {layers, world})` plays it on a canvas and returns `{cam: {x, v}, clocks, stop()}` to drive.
