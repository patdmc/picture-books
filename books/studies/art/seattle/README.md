# Seattle from Kerry Park

- `mockup.png`: `mflux-generate-flux2 --model flux2-klein-9b --image-path seattle.jpeg --image-strength .35 --seed 1 --width 1200 --height 752`,
  from a Kerry Park photo (the user's download, 2026-11-25), prompt: "The Seattle skyline from Kerry Park at golden hour as a handmade
  cut-paper diorama with watercolour-painted paper, torn deckled edges with white cores, soft real shadows between stacked layers, matte
  textured paper, tactile and physical, not a cartoon: the Space Needle on the left, downtown towers in layered paper, Mount Rainier in
  pale torn paper on the horizon, a banded watercolour sky of pink, orange and gold, paper clouds, dark paper trees in front."
- `<layer>.png`: each layer isolated from the mockup by `mflux-generate-flux2-edit` (seed in layers.json, prompt in engine/cli/layers-from.js).
- `layers.json`: the layer list; `node engine/cli/picture-book.js layers-from studies seattle` makes `data/seattle.js`.
