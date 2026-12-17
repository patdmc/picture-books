---
name: paper-scene
description: Make a cut-paper picture-book scene from a painted mockup, with the local image model, depth model, potrace and Blender doing the heavy work. Generates mockups, splits the chosen one into in-place depth layers on the shared day sky, writes the scene's page, renders a still, bakes live layers, and checks each step is done and current. Use when asked for a new scene, a new foreground for the sky, or a picture-book page built from a photo or idea, in ~/github/picture-books.
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
template-version: 2
---

# Paper Scene

## Purpose

Reach for this skill when its description matches the task. The sections below are what
applying it correctly requires.

A scene is a stack of cut-paper sheets in front of the shared day sky (`engine/runtime/sky.js`: the band scroll,
the sun and moon wheel, drifting clouds, a light that follows the sun). This skill makes the sheets from one
painted mockup, so palette, light and scale agree from layer to layer, and keeps the agent's part small: write
prompts, judge mockups and stills, and write a five-line layer list. The local model paints, the local depth model
decides what is near and far, potrace cuts, Blender lights and bakes, and `check_scene.py` says what is left.

## Usage

This skill runs these scripts, all under `~/.claude/skills/`:

- `paper-scene/scripts/check_scene.py`
- `paper-scene/scripts/new_scene.py`

Run them with the repository's interpreter (`./.venv/bin/python`); the system `python3` usually lacks their dependencies.

**One contract for every script.** Exit `0` pass, `1` findings, `2` bad invocation. `--json` for machine output, `--strict` to fail on warnings. A check reported as `skip` did not run: never read `skip` as `pass`. Call the script rather than re-deriving by hand what it reports.

### The scripts

They need only the standard library. Run them with `python3`, or with
`~/github/open-knowledge-graph/.venv/bin/python` (it has pytest, for the tests).

```bash
new_scene.py   <repo> <book> <scene> --mockup PNG --layer ID:Z[:ground][:torn=N] [...] \
               --cap "One sentence." --hint "Look at..." --about "how the mockup was made" [--seed N] [--force]
check_scene.py <repo> <book> <scene> [--json] [--strict]
```

The options after `ID:Z` may come in either order. With `--cap`, `--hint` and `--about` there is nothing left to
edit by hand in `layers.json`.

| check | severity | what it catches |
|---|---|---|
| `spec` | error | `layers.json` missing, unparsable, off-schema, ids repeated or taken by the sky, z not rising, caption still `TODO` |
| `mockup` | error | the mockup the spec names is not on disk |
| `data` | error | `data/<scene>.js` missing, or older than the spec or mockup: run `layers-from` |
| `page` | error | the page is missing or not in `cut.js` |
| `depth` | error/skip | no depth map (skip when every layer is redrawn by the model) |
| `bands` | warn/skip | a layer holding under 2% of the frame, a sky under 3% (the mask failed) or over 75% (land painted over), from `bands.json` |
| `bake` | warn | not baked, or the bake is older than the data |

The allowed fields and ranges live in `scripts/schema.json`, which both scripts read.

### The picture-book commands (run from the repo)

```bash
~/.local/bin/mflux-generate-flux2 --model flux2-klein-9b --width 1200 --height 752 --seed N --output M.png --prompt "..."
~/.local/bin/mflux-generate-flux2 ... --image-path photo.png --image-strength .35     # repaint a photo
node engine/cli/picture-book.js layers-from <book> <scene> [--redo id]                # layers, data, page: about 45 s the first time, 5 s after
node engine/cli/picture-book.js render <book> <scene> --still 0.2                      # one frame, about 70 s
node engine/cli/picture-book.js render <book> <scene> --layers [--only id,id]          # bake for live play, about 5 min
node engine/cli/picture-book.js build <book>                                           # site/<book>/
```

## How it works

When the skill is applied to a subject area, locate the domain first. `domain.py map
<domain>` names the sources of truth, so you read those instead of searching for them.

### 1. Mockups

Make four to six with the local model, about 40 seconds each. Ask for the house style in every prompt: "a handmade
cut-paper diorama with watercolour-painted paper, torn deckled edges with white cores, soft real shadows between
stacked layers, matte textured paper, tactile and physical, not a cartoon". From a photo, repaint it at image
strength `.35`: lower keeps the photo's layout, higher keeps less. Show them in one grid and let the user choose.
Never pick for them.

### 2. The layer list

`new_scene.py` with one `--layer` per depth band, far to near. Name each for what the mockup's depth puts there:
look at the mockup, not at the subject. Three to five layers; depths start at `1.2` (the sky uses 0 to 1) and step
by about `0.6`. Mark the nearest layer `ground`; give hills, trees and water `torn=0.4` to `0.7`; keep buildings
untorn. Then write `page.cap` (one sentence, the picture's line) and `page.hint`, and say in `about` how the mockup
was made.

### 3. Layers, data and page

`layers-from` asks the image model to paint only the sky magenta, in place (`art/<scene>/sky.png`), runs the depth
model on the mockup (`depth.png`), groups the depths outside the sky into one band per layer, traces each band's
outline, and prints the mockup's own pixels on it, in place. Each band runs on under every nearer band, so the cuts
leave no gaps. It finds the horizon from the sky, writes `bands.json` (each band's share of the frame), writes
`data/<scene>.js` (the sheets and a `skyScene`), and the first time makes the page and adds it to `cut.js`.

Read the line it prints: the sky's share and each layer's. Then look at `sky.png` beside the mockup: the magenta
should be the sky and clouds and nothing else.

### Animals and other things that move: pieces

Things that walk across a scene are not cut from the mockup: they are pieces, each made on its own and stood on
the stage. Make each one with the local model alone on flat magenta ("a single ..., facing right, the whole
animal in frame, cut from kraft paper as a mostly flat side-profile cutout ... isolated on a perfectly flat solid
magenta #FF00FF background"), a few poses and seeds; key and trim it (sprite.js `keyLayer` with
`{fillDown:false}`), save it in `art/<scene>/`, and make the landscape mockup with "no animals". Then, after the
depth layers in `layers.json`:

```json
{ "id": "near-1", "split": "piece", "file": "walk-53.png", "at": [160, 352, 130], "z": 2.85,
  "walk": { "from": -200, "to": 1000, "phase": 0.0, "speed": 1, "stride": 34, "bob": 2, "rock": 1 } }
```

`at` is `[centre x, feet y, width]` in stage units (800 x 500). `walk` moves it across from `from` to `to` on the
clock `clock` (default `herd`, set its rate in `"scene": {"clocks": {"herd": {"rate": 0.03}}}`), starting at
`phase` of the way, at `speed` times the clock, with a rocking step every `stride` units. Give pieces depths in
front of every land band; nearer rows larger, lower and a little faster.

### 4. Look, then bake

Render a still at golden hour (`--still 0.2`) and at midnight (`--still 0.5`) and Read each. Both write the same
file, `out/render-<book>-<scene>.png`: copy it away before the next render. Judge whether each band holds one kind
of thing at one distance.

When a band holds the wrong things:

- **A layer is empty or near-empty:** use fewer layers.
- **One continuous surface (a river, a meadow) is cut across:** that is the depth bands following distance, which a
  receding surface spans. Use fewer layers so it falls in one, or accept the step.
- **Land was painted magenta in `sky.png`, or the sky is missing:** `layers-from` already retries an empty sky with
  new seeds. Otherwise delete `sky.png`, set `"skySeed"` in `layers.json` to another number (default 7), and run it
  again. `"seed"` is the model's seed for layers it redraws (`"split": "model"`), not the sky's or the mockup's.
- **The mockup's own clouds are gone:** expected. The sky mask takes them with the sky, and the day sky's clouds
  drift in their place.
- **Something must move, or must be whole behind another layer:** give that layer `"split": "model"` and a `what`.
- **None of these fixes it:** the mockup is the problem. Go back to step 1.

Never edit `data/<scene>.js`. When it looks right, run the bake **in the background**: it takes about five minutes
and prints `layer <id> (<n> pictures)` as it goes, ending with the size of the bake. Then `check_scene.py --strict`.

## Output

What the skill produces or reports, in a shape the caller can act on without
interpretation.

`books/<book>/art/<scene>/` (mockup, layers.json, depth map, cut layers), `books/<book>/data/<scene>.js`,
`books/<book>/pages/<scene>/`, and `books/<book>/renders/<scene>-layers/`, with `check_scene.py --strict` passing.
Report the stills' paths and what you judged in them; the scripts report the rest.

## Constraints

- A result this skill's scripts can decide is decided by the script, not by reading.
- Never report a check as passed that did not run.

- The user picks the mockup.
- Never hand-edit `data/<scene>.js` or a generated page; change `layers.json` and run `layers-from`.
- Keep everything the model made (mockup, layer pictures) under `art/<scene>/`, with how it was made in `about`.
- Never commit unless the user asks.

## After running this skill

Every run is also a test of this skill. One pass afterward:

- **A check fired on something correct.** That is a false positive: name the check and the
  case it should exempt.
- **You found by hand what a script should have caught.** That is a missing check: describe
  it as a new function in the relevant script.
- **You passed the same flags or paths every time.** That wants a default.
- **This skill was wrong or incomplete.** Say which section, and what it should say. Changes
  land in `skills/paper-scene/SKILL.md` in this repository.

Report each as a concrete modification: file, current behavior, correct behavior. Do not
apply it unless asked. If nothing needs changing, say nothing.
