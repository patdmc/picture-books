({
  bg: DC.window,
  tap: () => go(1, 1),
  draw() {
    return dcHerWall() + box(150, 150, 500, 170, '#f6ecd2')
      + cutWords(400, 225, 'Why Would I', 60, -1, 'middle') + cutWords(400, 290, 'Fleece You?', 66, 1, 'middle')
      + (typeof VIDEO !== 'undefined' && VIDEO ? '' : hot('Start the scene', box(330, 360, 140, 46, DC.tag) + cutWords(400, 392, 'begin', 28, -2, 'middle')));
  },
})
