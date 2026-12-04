# You Can See Everything: a story template

The scene from the A24 teaser, word for word: one person insists they are being honest, the other is not
so sure. One shot to a page, cut on the speaker, each page turning itself a moment after its line.
Make your own version by changing who sits in the chairs, how they sound, and what is on the table.

    node engine/cli/picture-book.js init <slug> "<Title>" --template you-can-see-everything

1. **The cast.** In `helpers.js`, edit THE CAST: A (the one who insists) and B (the one asking). Hair, skin,
   clothes, eye colour, freckles.
2. **The voices.** In `make-voices.js`, pick THE VOICES, then run `node books/<slug>/make-voices.js`.
   The words are each page's caption in `pages/*/lines.js`; change a caption and run it again.
3. **Clippings (optional).** Put a screenshot at `art/clips.jpg`, list the pieces in `make-clips.js`, and run
   `node books/<slug>/make-clips.js`. Each piece slides up under the speaker on its page.
4. **Build and look.** `node engine/cli/picture-book.js build <slug>`, then open `site/<slug>/index.html`.
5. **A video to share.** `node engine/cli/video.js <slug>` writes `out/<slug>.mp4`: the scene alone, with the
   voices, no board and no buttons.
6. **On the shelf.** Add `'<slug>'` to `books/shelf.js`.

Pages: cover, beach (A, over the sea), her-1, him-1, her-2, him-2, her-3, him-3, her-4 (close-ups, A and B in
turn), road (the title). `kokoro_say.py` runs Kokoro-82M locally for the voices; `--mac` uses the Mac's own.
