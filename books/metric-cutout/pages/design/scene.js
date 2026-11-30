({
  bg: CUT.bg,
  cast: 'cutout',
  tap(S,key){CUT_DESIGN.tap(S,key)},
  drag(S,x,y,key){CUT_DESIGN.drag(S,x,y,key)},
  draw(S){return CUT_DESIGN.draw(S)},
})
