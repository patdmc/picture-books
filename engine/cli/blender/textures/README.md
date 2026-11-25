# Paper textures for Blender renders

Grey watercolour washes, used as the tooth and wash of every sheet when a page's blender spec asks for `paper: 'watercolour'`.
The sheet's own colour is multiplied by the wash, so one texture serves every colour.

Generated 2026-11-25 with `mflux-generate-flux2 --model flux2-klein-9b --width 1024 --height 1024` (mflux 0.24.0), then
cropped to the painted area and normalised to grey with ffmpeg (see crops below). Prompt, seeds 1 and 2:

> Flat top-down scan of white cold-press watercolour paper covered edge to edge with one soft uneven wash of pale neutral
> grey watercolour: pigment blooms, backruns, granulation, darker pooled edges and lighter patches, visible paper tooth.
> No objects, no shapes, no border, evenly lit, seamless texture.

- wash-1.png: seed 1, `crop=600:600:210:210,format=gray,normalize`
- wash-2.png: seed 2, `crop=600:560:160:140,format=gray,normalize`
