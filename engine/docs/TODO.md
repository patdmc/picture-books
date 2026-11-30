# TODO

## Rendering lag

Seen by Pat on 2026-11-30: pages look laggy as they load, and scenes that pan (the forest, `books/studies/pages/old-growth`) lag as the camera moves.

Parked by Pat the same day: the lag was probably on load, and is not urgent. Background scenes are a separate talk, less about speed than about interleaving the pan with the subjects on the screen: how the camera move and the figures' own movement share depth and timing.

**What the code does, from reading it:**

- A baked pan is one JPEG per position (`rendered()` in `engine/runtime/diorama.js`; the forest has 72, 5.9 MB in all). Nothing preloads or decodes them, so each new position can wait on a download and a decode while the finger is moving.
- `pointermove` in `book.js` calls `render(false)` on every event, which rebuilds the whole stage with `innerHTML`, image element included. Several events can land in one frame.
- Page entry animates every `.pc` piece at once, each with its own `drop-shadow` filter, 12 ms apart (`.entering .pc`), under a full-stage `feTurbulence` grain filter (`shell.html`).

**Measured** (headless Chrome, local files, fast Mac): page entry held 60 fps on five pages, apart from one 100 ms frame on the first page shown. Draw plus parse of the forest is about 0.1 ms. So building the SVG is not the cost. The lag did not reproduce there, and frame callbacks do not see raster or image decode time, so the suspects below are not confirmed.

**To try, in this order, measuring each on a phone and over the network:**

1. Preload and `decode()` a pan's frames when its page opens (and the next page's), and keep the last decoded frame on screen until the new one is ready.
2. Redraw at most once per animation frame while dragging, and swap only the image's `href`.
3. Bake the grain once into a tiled image, in place of the live turbulence filter.
4. Animate page entry by group (a whole figure or prop), not by piece, with one shadow per group.
5. For the forest, pan baked layers with CSS transforms (`renderedLayers`) in place of 72 full frames.
